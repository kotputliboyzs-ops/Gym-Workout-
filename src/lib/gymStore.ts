import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DayKey,
  ExerciseInput,
  ExerciseItem,
  ImageKey,
  WeekInfo,
  WeeklyLogRecord,
} from '../types/gym';
import { DEFAULT_WEEKLY_EXERCISES } from './defaultPlan';
import { db, handleFirestoreError, OperationType } from './firebase';

const STORAGE_EXERCISES_KEY = 'ironweek_exercises_v3';
const STORAGE_WEEKS_KEY = 'ironweek_weeks_v1';

const VALID_DAYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const VALID_IMAGES: ImageKey[] = [
  'chest',
  'incline_chest',
  'tricep_rope',
  'back',
  'seated_row',
  'legs',
  'leg_press',
  'rdl',
  'shoulders',
  'lateral_raise',
  'arms',
  'core',
];
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function sanitizeText(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function sanitizeImageUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, 500);
  if (!trimmed) return '';
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  return '';
}

export function sanitizeExerciseInput(input: ExerciseInput): ExerciseInput {
  const dayOfWeek: DayKey = VALID_DAYS.includes(input.dayOfWeek) ? input.dayOfWeek : 'mon';
  const imageKey: ImageKey = VALID_IMAGES.includes(input.imageKey) ? input.imageKey : 'chest';
  return {
    name: sanitizeText(input.name, 100) || 'Untitled Exercise',
    dayOfWeek,
    muscleGroup: sanitizeText(input.muscleGroup, 40) || 'General',
    sets: sanitizeText(input.sets, 20) || '3 sets',
    reps: sanitizeText(input.reps, 30) || '10 reps',
    rest: sanitizeText(input.rest, 30),
    notes: sanitizeText(input.notes, 240),
    imageKey,
    customImageUrl: sanitizeImageUrl(input.customImageUrl),
  };
}

export function generateSafeExerciseId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  const id = `ex-${ts}-${rand}`;
  return SAFE_ID_RE.test(id) ? id : `ex-${ts}`;
}

/* -------------------------------------------------------------------------- */
/* Local Guest Persistence (instant preview & offline fallback before login)  */
/* -------------------------------------------------------------------------- */

export function loadLocalExercises(): ExerciseItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_EXERCISES_KEY);
    if (!raw) return DEFAULT_WEEKLY_EXERCISES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_WEEKLY_EXERCISES;
  } catch {
    return DEFAULT_WEEKLY_EXERCISES;
  }
}

export function saveLocalExercises(items: ExerciseItem[]): void {
  try {
    localStorage.setItem(STORAGE_EXERCISES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadLocalWeekLogs(): Record<string, WeeklyLogRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_WEEKS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveLocalWeekLogs(logs: Record<string, WeeklyLogRecord>): void {
  try {
    localStorage.setItem(STORAGE_WEEKS_KEY, JSON.stringify(logs));
  } catch {
    // Ignore storage quota issues
  }
}

/* -------------------------------------------------------------------------- */
/* Firestore Cloud Persistence (strict owner isolation + hardened payloads)   */
/* -------------------------------------------------------------------------- */

export async function ensureUserProfile(
  uid: string,
  displayName: string
): Promise<{ planSeeded: boolean }> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return { planSeeded: Boolean(data.planSeeded) };
    }
    await setDoc(ref, {
      uid,
      displayName: sanitizeText(displayName || 'Gym Athlete', 100),
      planSeeded: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { planSeeded: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserExercises(uid: string): Promise<ExerciseItem[]> {
  const path = `users/${uid}/exercises`;
  try {
    const q = query(
      collection(db, 'users', uid, 'exercises'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const list: ExerciseItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        dayOfWeek: (VALID_DAYS.includes(data.dayOfWeek) ? data.dayOfWeek : 'mon') as DayKey,
        muscleGroup: String(data.muscleGroup ?? 'General'),
        sets: String(data.sets ?? '3 sets'),
        reps: String(data.reps ?? '10 reps'),
        rest: String(data.rest ?? ''),
        notes: String(data.notes ?? ''),
        imageKey: (VALID_IMAGES.includes(data.imageKey) ? data.imageKey : 'chest') as ImageKey,
        customImageUrl: sanitizeImageUrl(String(data.customImageUrl ?? '')),
        sortOrder: Number.isFinite(data.sortOrder) ? Number(data.sortOrder) : 0,
      };
    });
    return list.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserWeekLogs(uid: string): Promise<Record<string, WeeklyLogRecord>> {
  const path = `users/${uid}/weeks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'weeks'),
      where('ownerId', '==', uid),
      limit(12)
    );
    const snap = await getDocs(q);
    const map: Record<string, WeeklyLogRecord> = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      const ids = Array.isArray(data.completedIds)
        ? data.completedIds.filter((x): x is string => typeof x === 'string').slice(0, 100)
        : [];
      const updatedTs = data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined;
      map[d.id] = {
        weekKey: String(data.weekKey ?? d.id),
        weekStart: String(data.weekStart ?? ''),
        weekEnd: String(data.weekEnd ?? ''),
        completedIds: ids,
        totalPlanned: Number.isFinite(data.totalPlanned) ? Number(data.totalPlanned) : 0,
        updatedAtIso: updatedTs,
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Explicitly saves starter (or current local) exercises to Firestore inside a single batch,
 * guarded by the profile's `planSeeded` flag so it only runs when the user chooses to sync.
 */
export async function savePlanToCloud(
  uid: string,
  displayName: string,
  exercises: ExerciseItem[],
  currentWeek: WeekInfo,
  currentCompletedIds: string[]
): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    await ensureUserProfile(uid, displayName);
    const batch = writeBatch(db);
    const bounded = exercises.slice(0, 100);

    bounded.forEach((item, idx) => {
      const cleanId = SAFE_ID_RE.test(item.id) ? item.id : generateSafeExerciseId();
      const clean = sanitizeExerciseInput(item);
      const exRef = doc(db, 'users', uid, 'exercises', cleanId);
      batch.set(exRef, {
        ownerId: uid,
        name: clean.name,
        dayOfWeek: clean.dayOfWeek,
        muscleGroup: clean.muscleGroup,
        sets: clean.sets,
        reps: clean.reps,
        rest: clean.rest,
        notes: clean.notes,
        imageKey: clean.imageKey,
        customImageUrl: clean.customImageUrl,
        sortOrder: Math.min(Math.max(0, Number.isFinite(item.sortOrder) ? item.sortOrder : idx), 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    const boundedCompleted = currentCompletedIds
      .filter((id) => typeof id === 'string' && SAFE_ID_RE.test(id))
      .slice(0, 100);

    const weekRef = doc(db, 'users', uid, 'weeks', currentWeek.weekKey);
    batch.set(weekRef, {
      ownerId: uid,
      weekKey: currentWeek.weekKey,
      weekStart: currentWeek.weekStart,
      weekEnd: currentWeek.weekEnd,
      completedIds: boundedCompleted,
      totalPlanned: Math.min(bounded.length, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const userRef = doc(db, 'users', uid);
    batch.update(userRef, {
      displayName: sanitizeText(displayName || 'Gym Athlete', 100),
      planSeeded: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function createCloudExercise(
  uid: string,
  exerciseId: string,
  input: ExerciseInput,
  sortOrder: number
): Promise<void> {
  const path = `users/${uid}/exercises/${exerciseId}`;
  const clean = sanitizeExerciseInput(input);
  try {
    await setDoc(doc(db, 'users', uid, 'exercises', exerciseId), {
      ownerId: uid,
      name: clean.name,
      dayOfWeek: clean.dayOfWeek,
      muscleGroup: clean.muscleGroup,
      sets: clean.sets,
      reps: clean.reps,
      rest: clean.rest,
      notes: clean.notes,
      imageKey: clean.imageKey,
      customImageUrl: clean.customImageUrl,
      sortOrder: Math.min(Math.max(0, sortOrder), 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudExercise(
  uid: string,
  exerciseId: string,
  input: ExerciseInput,
  sortOrder: number
): Promise<void> {
  const path = `users/${uid}/exercises/${exerciseId}`;
  const clean = sanitizeExerciseInput(input);
  try {
    await updateDoc(doc(db, 'users', uid, 'exercises', exerciseId), {
      name: clean.name,
      dayOfWeek: clean.dayOfWeek,
      muscleGroup: clean.muscleGroup,
      sets: clean.sets,
      reps: clean.reps,
      rest: clean.rest,
      notes: clean.notes,
      imageKey: clean.imageKey,
      customImageUrl: clean.customImageUrl,
      sortOrder: Math.min(Math.max(0, sortOrder), 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudExercise(uid: string, exerciseId: string): Promise<void> {
  const path = `users/${uid}/exercises/${exerciseId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'exercises', exerciseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertCloudWeekLog(
  uid: string,
  weekInfo: WeekInfo,
  completedIds: string[],
  totalPlanned: number,
  existsInCloud: boolean
): Promise<void> {
  const path = `users/${uid}/weeks/${weekInfo.weekKey}`;
  const boundedIds = Array.from(
    new Set(completedIds.filter((id) => typeof id === 'string' && SAFE_ID_RE.test(id)))
  ).slice(0, 100);
  const clampedTotal = Math.min(Math.max(0, totalPlanned), 500);
  const ref = doc(db, 'users', uid, 'weeks', weekInfo.weekKey);

  try {
    if (existsInCloud) {
      await updateDoc(ref, {
        completedIds: boundedIds,
        totalPlanned: clampedTotal,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        weekKey: weekInfo.weekKey,
        weekStart: weekInfo.weekStart,
        weekEnd: weekInfo.weekEnd,
        completedIds: boundedIds,
        totalPlanned: clampedTotal,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
