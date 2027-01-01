import {
  DailyNutritionLog,
  DietPreference,
  MeasurementEntry,
  PersonalRecord,
  ProgressPhotoItem,
  ReminderSettings,
  UserProfile,
  WeightEntry,
  WorkoutSessionRecord,
} from '../types/fitpro';
import { ExerciseItem } from '../types/gym';
import { buildDefaultMeals } from './dietCatalog';

const KEYS = {
  profile: 'fitpro_profile_v1',
  sessions: 'fitpro_sessions_v1',
  weights: 'fitpro_weights_v1',
  measurements: 'fitpro_measurements_v1',
  photos: 'fitpro_progress_photos_v1',
  nutrition: 'fitpro_nutrition_v1',
  reminders: 'fitpro_reminders_v1',
};

export function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Vikash Ghanghal',
  age: 24,
  heightCm: 175,
  targetWeightKg: 74,
  experience: 'intermediate',
  goal: 'Muscle Gain',
  dietPreference: 'veg',
  waterGoalMl: 3000,
  calorieGoal: 2400,
  proteinGoalG: 140,
  language: 'en',
};

export function loadProfile(): UserProfile {
  return { ...DEFAULT_PROFILE, ...readJson<Partial<UserProfile>>(KEYS.profile, {}) };
}
export function saveProfile(profile: UserProfile): void {
  writeJson(KEYS.profile, profile);
}

export function loadSessions(): WorkoutSessionRecord[] {
  const list = readJson<WorkoutSessionRecord[]>(KEYS.sessions, []);
  return Array.isArray(list) ? list : [];
}
export function saveSessions(sessions: WorkoutSessionRecord[]): void {
  writeJson(KEYS.sessions, sessions.slice(0, 120));
}

export function loadWeights(): WeightEntry[] {
  const list = readJson<WeightEntry[]>(KEYS.weights, []);
  return Array.isArray(list) ? list : [];
}
export function saveWeights(weights: WeightEntry[]): void {
  writeJson(KEYS.weights, weights.slice(-90));
}

export function loadMeasurements(): MeasurementEntry[] {
  const list = readJson<MeasurementEntry[]>(KEYS.measurements, []);
  return Array.isArray(list) ? list : [];
}
export function saveMeasurements(list: MeasurementEntry[]): void {
  writeJson(KEYS.measurements, list.slice(-40));
}

export function loadProgressPhotos(): ProgressPhotoItem[] {
  const list = readJson<ProgressPhotoItem[]>(KEYS.photos, []);
  return Array.isArray(list) ? list : [];
}
export function saveProgressPhotos(list: ProgressPhotoItem[]): void {
  writeJson(KEYS.photos, list.slice(0, 16));
}

export function loadDailyNutrition(dateIso: string, dietPref: DietPreference): DailyNutritionLog {
  const saved = readJson<Record<string, DailyNutritionLog>>(KEYS.nutrition, {});
  const existing = saved[dateIso];
  if (existing && Array.isArray(existing.meals)) return existing;
  return {
    dateIso,
    waterMl: 0,
    meals: buildDefaultMeals(dietPref),
  };
}

export function saveDailyNutrition(log: DailyNutritionLog): void {
  const saved = readJson<Record<string, DailyNutritionLog>>(KEYS.nutrition, {});
  saved[log.dateIso] = log;
  const recentKeys = Object.keys(saved).sort().slice(-30);
  const trimmed: Record<string, DailyNutritionLog> = {};
  recentKeys.forEach((k) => {
    trimmed[k] = saved[k];
  });
  writeJson(KEYS.nutrition, trimmed);
}

export const DEFAULT_REMINDERS: ReminderSettings = {
  enabled: false,
  time: '07:00',
  label: 'Gym time! Warm up & crush your FITPRO plan.',
  lastShownDateIso: '',
};

export function loadReminders(): ReminderSettings {
  return { ...DEFAULT_REMINDERS, ...readJson<Partial<ReminderSettings>>(KEYS.reminders, {}) };
}
export function saveReminders(settings: ReminderSettings): void {
  writeJson(KEYS.reminders, settings);
}

export function computePersonalRecords(sessions: WorkoutSessionRecord[]): PersonalRecord[] {
  const map = new Map<string, PersonalRecord>();
  sessions.forEach((s) => {
    s.exercises.forEach((ex) => {
      ex.sets.forEach((set) => {
        if (!set.done) return;
        const w = parseFloat(set.weightKg);
        const r = parseInt(set.reps, 10);
        if (!Number.isFinite(w) || w <= 0) return;
        const cur = map.get(ex.name);
        if (!cur || w > cur.bestWeightKg || (w === cur.bestWeightKg && (r || 0) > cur.repsAtBest)) {
          map.set(ex.name, {
            exerciseName: ex.name,
            bestWeightKg: w,
            repsAtBest: Number.isFinite(r) ? r : 0,
            dateIso: s.dateIso,
          });
        }
      });
    });
  });
  return Array.from(map.values()).sort((a, b) => b.bestWeightKg - a.bestWeightKg);
}

export function getPreviousPerformance(
  sessions: WorkoutSessionRecord[],
  exerciseName: string
): string | null {
  for (const s of sessions) {
    const match = s.exercises.find((e) => e.name.toLowerCase() === exerciseName.toLowerCase());
    if (match) {
      const doneSets = match.sets.filter((st) => st.done && (st.weightKg || st.reps));
      if (doneSets.length > 0) {
        const best = doneSets.reduce((acc, cur) =>
          (parseFloat(cur.weightKg) || 0) > (parseFloat(acc.weightKg) || 0) ? cur : acc
        );
        return `${best.weightKg || 'BW'} kg × ${best.reps || '?'} (${doneSets.length} sets)`;
      }
    }
  }
  return null;
}

export function computeWorkoutStreak(
  sessions: WorkoutSessionRecord[],
  weekCompletedCount: number
): number {
  const activeDates = new Set(sessions.map((s) => s.dateIso));
  if (weekCompletedCount > 0) {
    activeDates.add(todayIsoDate());
  }
  if (activeDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(
      cursor.getDate()
    ).padStart(2, '0')}`;
    if (activeDates.has(iso)) {
      streak++;
    } else if (i === 0) {
      // Allow today to be unlogged yet if yesterday was active
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Push / Pull / Legs 6-day routine preset for the Workout Planner quick switcher.
 */
export function buildPPLPresetExercises(): ExerciseItem[] {
  return [
    { id: 'ppl-mon-1', name: 'Barbell Bench Press', dayOfWeek: 'mon', muscleGroup: 'Push · Chest', sets: '4 sets', reps: '8–10 reps', rest: '90s rest', notes: 'Heavy compound press first.', imageKey: 'chest', customImageUrl: '', sortOrder: 1 },
    { id: 'ppl-mon-2', name: 'Incline Dumbbell Press', dayOfWeek: 'mon', muscleGroup: 'Push · Upper Chest', sets: '3 sets', reps: '10–12 reps', rest: '75s rest', notes: '30° bench angle.', imageKey: 'incline_chest', customImageUrl: '', sortOrder: 2 },
    { id: 'ppl-mon-3', name: 'Seated Dumbbell Press', dayOfWeek: 'mon', muscleGroup: 'Push · Shoulders', sets: '3 sets', reps: '10 reps', rest: '75s rest', notes: 'Controlled overhead lockout.', imageKey: 'shoulders', customImageUrl: '', sortOrder: 3 },
    { id: 'ppl-mon-4', name: 'Tricep Rope Pushdown', dayOfWeek: 'mon', muscleGroup: 'Push · Triceps', sets: '3 sets', reps: '12–15 reps', rest: '60s rest', notes: 'Flare rope outward.', imageKey: 'tricep_rope', customImageUrl: '', sortOrder: 4 },

    { id: 'ppl-tue-1', name: 'Wide-Grip Lat Pulldown', dayOfWeek: 'tue', muscleGroup: 'Pull · Lats', sets: '4 sets', reps: '10–12 reps', rest: '90s rest', notes: 'Drive elbows down.', imageKey: 'back', customImageUrl: '', sortOrder: 1 },
    { id: 'ppl-tue-2', name: 'Seated Cable Row', dayOfWeek: 'tue', muscleGroup: 'Pull · Mid Back', sets: '4 sets', reps: '10–12 reps', rest: '75s rest', notes: 'Squeeze shoulder blades.', imageKey: 'seated_row', customImageUrl: '', sortOrder: 2 },
    { id: 'ppl-tue-3', name: 'Alternating Dumbbell Curl', dayOfWeek: 'tue', muscleGroup: 'Pull · Biceps', sets: '3 sets', reps: '10–12 reps', rest: '60s rest', notes: 'No shoulder swing.', imageKey: 'arms', customImageUrl: '', sortOrder: 3 },
    { id: 'ppl-tue-4', name: 'Forearm Plank Hold', dayOfWeek: 'tue', muscleGroup: 'Core', sets: '3 sets', reps: '45–60s', rest: '45s rest', notes: 'Tight glutes.', imageKey: 'core', customImageUrl: '', sortOrder: 4 },

    { id: 'ppl-wed-1', name: 'Barbell Back Squat', dayOfWeek: 'wed', muscleGroup: 'Legs · Quads', sets: '4 sets', reps: '8–10 reps', rest: '120s rest', notes: 'Peak leg day lift.', imageKey: 'legs', customImageUrl: '', sortOrder: 1 },
    { id: 'ppl-wed-2', name: 'Barbell Romanian Deadlift', dayOfWeek: 'wed', muscleGroup: 'Legs · Hamstrings', sets: '4 sets', reps: '8–10 reps', rest: '90s rest', notes: 'Flat back hinge.', imageKey: 'rdl', customImageUrl: '', sortOrder: 2 },
    { id: 'ppl-wed-3', name: '45° Leg Press', dayOfWeek: 'wed', muscleGroup: 'Legs · Volume', sets: '3 sets', reps: '12 reps', rest: '90s rest', notes: 'Do not lock knees.', imageKey: 'leg_press', customImageUrl: '', sortOrder: 3 },

    { id: 'ppl-thu-1', name: 'Incline Dumbbell Press', dayOfWeek: 'thu', muscleGroup: 'Push · Chest', sets: '4 sets', reps: '10 reps', rest: '75s rest', notes: 'Upper chest focus.', imageKey: 'incline_chest', customImageUrl: '', sortOrder: 1 },
    { id: 'ppl-thu-2', name: 'Dumbbell Lateral Raises', dayOfWeek: 'thu', muscleGroup: 'Push · Side Delts', sets: '4 sets', reps: '12–15 reps', rest: '60s rest', notes: 'Strict elbow lead.', imageKey: 'lateral_raise', customImageUrl: '', sortOrder: 2 },
    { id: 'ppl-thu-3', name: 'Tricep Rope Pushdown', dayOfWeek: 'thu', muscleGroup: 'Push · Triceps', sets: '3 sets', reps: '12–15 reps', rest: '60s rest', notes: 'Peak bottom hold.', imageKey: 'tricep_rope', customImageUrl: '', sortOrder: 3 },

    { id: 'ppl-fri-1', name: 'Seated Cable Row', dayOfWeek: 'fri', muscleGroup: 'Pull · Back', sets: '4 sets', reps: '10–12 reps', rest: '75s rest', notes: 'Mid-back strength.', imageKey: 'seated_row', customImageUrl: '', sortOrder: 1 },
    { id: 'ppl-fri-2', name: 'Wide-Grip Lat Pulldown', dayOfWeek: 'fri', muscleGroup: 'Pull · Lats', sets: '3 sets', reps: '12 reps', rest: '75s rest', notes: 'Full stretch at top.', imageKey: 'back', customImageUrl: '', sortOrder: 2 },
    { id: 'ppl-fri-3', name: 'Standing Dumbbell Bicep Curl', dayOfWeek: 'fri', muscleGroup: 'Pull · Biceps', sets: '3 sets', reps: '10–12 reps', rest: '60s rest', notes: 'Slow negative.', imageKey: 'arms', customImageUrl: '', sortOrder: 3 },

    { id: 'ppl-sat-1', name: '45° Leg Press', dayOfWeek: 'sat', muscleGroup: 'Legs · Conditioning', sets: '4 sets', reps: '12–15 reps', rest: '75s rest', notes: 'Tempo reps.', imageKey: 'leg_press', customImageUrl: '', sortOrder: 1 },
    { id: 'ppl-sat-2', name: 'Tempo Romanian Deadlift', dayOfWeek: 'sat', muscleGroup: 'Legs · Hamstrings', sets: '3 sets', reps: '12 reps', rest: '75s rest', notes: 'Slow 3 sec lower.', imageKey: 'rdl', customImageUrl: '', sortOrder: 2 },
    { id: 'ppl-sat-3', name: 'Core Plank Circuit', dayOfWeek: 'sat', muscleGroup: 'Core · Burn', sets: '3 sets', reps: '60s hold', rest: '45s rest', notes: 'Steady breathing.', imageKey: 'core', customImageUrl: '', sortOrder: 3 },

    { id: 'ppl-sun-1', name: 'Full-Body Mobility & Easy Plank', dayOfWeek: 'sun', muscleGroup: 'Recovery', sets: '2 sets', reps: '40s hold', rest: '30s rest', notes: 'Gentle stretching.', imageKey: 'core', customImageUrl: '', sortOrder: 1 },
  ];
}
