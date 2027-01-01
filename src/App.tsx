import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  Cloud,
  Dumbbell,
  Flame,
  HeartPulse,
  Home,
  LogOut,
  Plus,
  RotateCcw,
  Sparkles,
  User as UserIcon,
  Utensils,
  Zap,
} from 'lucide-react';
import { AICoachModal } from './components/AICoachModal';
import { DietView } from './components/DietView';
import { ExerciseCard } from './components/ExerciseCard';
import { ExerciseFormModal } from './components/ExerciseFormModal';
import { ExerciseGuideModal } from './components/ExerciseGuideModal';
import { ExercisesLibraryView } from './components/ExercisesLibraryView';
import { FitnessCalendarView } from './components/FitnessCalendarView';
import { FullWeekBoard } from './components/FullWeekBoard';
import { HomeView } from './components/HomeView';
import { LiveWorkoutView } from './components/LiveWorkoutView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileView } from './components/ProfileView';
import { ProgressView } from './components/ProgressView';
import { ResetWeekModal } from './components/ResetWeekModal';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { useTheme } from './hooks/useTheme';
import { DEFAULT_WEEKLY_EXERCISES, getTrainerStepLabel } from './lib/defaultPlan';
import { auth, googleProvider } from './lib/firebase';
import {
  buildPPLPresetExercises,
  computeWorkoutStreak,
  loadDailyNutrition,
  loadMeasurements,
  loadProfile,
  loadProgressPhotos,
  loadReminders,
  loadSessions,
  loadWeights,
  saveDailyNutrition,
  saveMeasurements,
  saveProfile,
  saveProgressPhotos,
  saveReminders,
  saveSessions,
  saveWeights,
  todayIsoDate,
} from './lib/fitproStore';
import {
  createCloudExercise,
  deleteCloudExercise,
  ensureUserProfile,
  fetchUserExercises,
  fetchUserWeekLogs,
  generateSafeExerciseId,
  loadLocalExercises,
  loadLocalWeekLogs,
  sanitizeExerciseInput,
  saveLocalExercises,
  saveLocalWeekLogs,
  savePlanToCloud,
  updateCloudExercise,
  upsertCloudWeekLog,
} from './lib/gymStore';
import { tr } from './lib/i18n';
import { getCurrentWeekInfo } from './lib/weekUtils';
import {
  DailyNutritionLog,
  DietPreference,
  MeasurementEntry,
  ProgressPhotoItem,
  ReminderSettings,
  UserProfile,
  WeightEntry,
  WorkoutSessionRecord,
  WorkoutSubTab,
} from './types/fitpro';
import {
  AppTab,
  DAY_META,
  DAY_ORDER,
  DayIntensity,
  DayKey,
  ExerciseInput,
  ExerciseItem,
  FitnessLevel,
  LEVEL_LABELS,
  WeeklyLogRecord,
} from './types/gym';

const INTENSITY_TEXT_CLASS: Record<DayIntensity, string> = {
  hardest: 'text-rose-400',
  hard: 'text-amber-400',
  moderate: 'text-sky-400',
  easy: 'text-accent',
};

const LEVELS: FitnessLevel[] = ['beginner', 'intermediate', 'pro'];

export default function App() {
  const { theme, setTheme } = useTheme();
  const [weekInfo, setWeekInfo] = useState(() => getCurrentWeekInfo());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [workoutSubTab, setWorkoutSubTab] = useState<WorkoutSubTab>('planner');
  const [selectedDay, setSelectedDay] = useState<DayKey>(() => getCurrentWeekInfo().todayDayKey);
  const dayDetailRef = useRef<HTMLElement | null>(null);

  // FITPRO Persistent Client State
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [sessions, setSessions] = useState<WorkoutSessionRecord[]>(() => loadSessions());
  const [weights, setWeights] = useState<WeightEntry[]>(() => loadWeights());
  const [measurements, setMeasurements] = useState<MeasurementEntry[]>(() => loadMeasurements());
  const [photos, setPhotos] = useState<ProgressPhotoItem[]>(() => loadProgressPhotos());
  const [nutrition, setNutrition] = useState<DailyNutritionLog>(() =>
    loadDailyNutrition(todayIsoDate(), loadProfile().dietPreference)
  );
  const [reminders, setReminders] = useState<ReminderSettings>(() => loadReminders());
  const [reminderBanner, setReminderBanner] = useState<string | null>(null);

  // Firebase Auth & Cloud State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [needsCloudSync, setNeedsCloudSync] = useState(false);
  const [cloudWeekKeys, setCloudWeekKeys] = useState<Set<string>>(new Set());
  const [syncBusy, setSyncBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  // Workout Plan State
  const [exercises, setExercises] = useState<ExerciseItem[]>(() => loadLocalExercises());
  const [weekLogs, setWeekLogs] = useState<Record<string, WeeklyLogRecord>>(() =>
    loadLocalWeekLogs()
  );

  // Modals & Toast
  const [formOpen, setFormOpen] = useState(false);
  const [formDay, setFormDay] = useState<DayKey>(weekInfo.todayDayKey);
  const [editingExercise, setEditingExercise] = useState<ExerciseItem | null>(null);
  const [guideExercise, setGuideExercise] = useState<ExerciseItem | null>(null);
  const [coachOpen, setCoachOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist FITPRO data locally
  useEffect(() => saveProfile(profile), [profile]);
  useEffect(() => saveSessions(sessions), [sessions]);
  useEffect(() => saveWeights(weights), [weights]);
  useEffect(() => saveMeasurements(measurements), [measurements]);
  useEffect(() => saveProgressPhotos(photos), [photos]);
  useEffect(() => saveDailyNutrition(nutrition), [nutrition]);
  useEffect(() => saveReminders(reminders), [reminders]);

  // Automatic Monday rollover check + Workout Reminder checker
  useEffect(() => {
    const check = () => {
      const next = getCurrentWeekInfo();
      setWeekInfo((prev) => {
        if (prev.weekKey !== next.weekKey) {
          setSelectedDay(next.todayDayKey);
          showToast(`New week started (${next.weekKey})!`);
          return next;
        }
        return prev;
      });

      if (reminders.enabled && reminders.time) {
        const now = new Date();
        const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const today = todayIsoDate();
        if (hhmm >= reminders.time && reminders.lastShownDateIso !== today) {
          setReminderBanner(reminders.label);
          setReminders((prev) => ({ ...prev, lastShownDateIso: today }));
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              new Notification('FITPRO Workout Reminder', { body: reminders.label });
            } catch {
              // ignore notification block
            }
          }
        }
      }
    };

    check();
    const interval = window.setInterval(check, 60_000);
    return () => window.clearInterval(interval);
  }, [reminders.enabled, reminders.time, reminders.lastShownDateIso, reminders.label]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError('');

      if (!nextUser) {
        setCloudReady(false);
        setNeedsCloudSync(false);
        setCloudWeekKeys(new Set());
        setExercises(loadLocalExercises());
        setWeekLogs(loadLocalWeekLogs());
        return;
      }

      setCloudLoading(true);
      try {
        await ensureUserProfile(nextUser.uid, nextUser.displayName || profile.name);
        const [cloudExercises, cloudLogs] = await Promise.all([
          fetchUserExercises(nextUser.uid),
          fetchUserWeekLogs(nextUser.uid),
        ]);
        setCloudWeekKeys(new Set(Object.keys(cloudLogs)));
        if (cloudExercises.length > 0) {
          setExercises(cloudExercises);
          setWeekLogs(cloudLogs);
          setNeedsCloudSync(false);
          setCloudReady(true);
        } else {
          setNeedsCloudSync(true);
          setCloudReady(false);
          if (Object.keys(cloudLogs).length > 0) setWeekLogs(cloudLogs);
        }
      } catch (err) {
        console.error('Cloud sync failed:', err);
        setAuthError('Cloud sync unavailable — using offline saved plan.');
        setCloudReady(false);
      } finally {
        setCloudLoading(false);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!user) saveLocalExercises(exercises);
  }, [exercises, user]);

  useEffect(() => {
    if (!user) saveLocalWeekLogs(weekLogs);
  }, [weekLogs, user]);

  // Derived metrics
  const currentLog = weekLogs[weekInfo.weekKey];
  const completedIds = currentLog?.completedIds ?? [];
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const exercisesByDay = useMemo(() => {
    const grouped: Record<DayKey, ExerciseItem[]> = {
      mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [],
    };
    exercises.forEach((ex) => {
      if (grouped[ex.dayOfWeek]) grouped[ex.dayOfWeek].push(ex);
    });
    DAY_ORDER.forEach((key) => {
      grouped[key].sort((a, b) => a.sortOrder - b.sortOrder);
    });
    return grouped;
  }, [exercises]);

  const dayCounts = useMemo(() => {
    const result = {} as Record<DayKey, { completed: number; total: number }>;
    DAY_ORDER.forEach((key) => {
      const list = exercisesByDay[key];
      result[key] = {
        completed: list.filter((ex) => completedSet.has(ex.id)).length,
        total: list.length,
      };
    });
    return result;
  }, [exercisesByDay, completedSet]);

  const selectedDayExercises = exercisesByDay[selectedDay];
  const selectedDayMeta = DAY_META[selectedDay];
  const selectedDateInfo = weekInfo.datesByDay[selectedDay];
  const selectedCounts = dayCounts[selectedDay];
  const isSelectedDayComplete =
    selectedCounts.total > 0 && selectedCounts.completed === selectedCounts.total;

  const weekTotal = exercises.length;
  const weekCompleted = useMemo(
    () => exercises.filter((ex) => completedSet.has(ex.id)).length,
    [exercises, completedSet]
  );
  const weekPct = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0;
  const streak = useMemo(
    () => computeWorkoutStreak(sessions, weekCompleted),
    [sessions, weekCompleted]
  );

  // Navigation helpers
  const handleOpenWorkout = (subTab: WorkoutSubTab, day?: DayKey) => {
    setActiveTab('workout');
    setWorkoutSubTab(subTab);
    if (day) setSelectedDay(day);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDay = (day: DayKey) => {
    setSelectedDay(day);
    window.requestAnimationFrame(() => {
      dayDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleLevelChange = (next: FitnessLevel) => {
    setProfile((prev) => ({ ...prev, experience: next }));
    showToast(`${LEVEL_LABELS[next]} sets & reps active`);
  };

  // Auth handlers
  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed')) {
        setAuthError('Google sign-in could not complete.');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('Signed out');
    } catch {
      setAuthError('Could not sign out.');
    }
  };

  const handleSyncLocalPlanToCloud = async () => {
    if (!user || syncBusy) return;
    setSyncBusy(true);
    try {
      const starterList = exercises.length > 0 ? exercises : DEFAULT_WEEKLY_EXERCISES;
      await savePlanToCloud(user.uid, user.displayName || profile.name, starterList, weekInfo, completedIds);
      setCloudReady(true);
      setNeedsCloudSync(false);
      setCloudWeekKeys((prev) => new Set(prev).add(weekInfo.weekKey));
      showToast('Weekly plan synced to Cloud!');
    } catch {
      setAuthError('Could not sync plan to cloud.');
    } finally {
      setSyncBusy(false);
    }
  };

  // Completion & CRUD
  const persistWeekCompleted = async (nextCompletedIds: string[], totalPlanned: number) => {
    setWeekLogs((prev) => ({
      ...prev,
      [weekInfo.weekKey]: {
        weekKey: weekInfo.weekKey,
        weekStart: weekInfo.weekStart,
        weekEnd: weekInfo.weekEnd,
        completedIds: nextCompletedIds,
        totalPlanned,
        updatedAtIso: new Date().toISOString(),
      },
    }));

    if (user && cloudReady) {
      const existsInCloud = cloudWeekKeys.has(weekInfo.weekKey);
      try {
        await upsertCloudWeekLog(user.uid, weekInfo, nextCompletedIds, totalPlanned, existsInCloud);
        if (!existsInCloud) setCloudWeekKeys((prev) => new Set(prev).add(weekInfo.weekKey));
      } catch {
        setAuthError('Saved offline — cloud sync pending.');
      }
    }
  };

  const handleToggleExercise = async (exerciseId: string) => {
    const exists = completedSet.has(exerciseId);
    const nextIds = exists
      ? completedIds.filter((id) => id !== exerciseId)
      : [...completedIds, exerciseId].slice(0, 100);
    await persistWeekCompleted(nextIds, exercises.length);
  };

  const handleToggleAllForSelectedDay = async () => {
    const dayIds = new Set(selectedDayExercises.map((ex) => ex.id));
    const nextIds = isSelectedDayComplete
      ? completedIds.filter((id) => !dayIds.has(id))
      : Array.from(new Set([...completedIds, ...Array.from(dayIds)])).slice(0, 100);
    await persistWeekCompleted(nextIds, exercises.length);
    showToast(isSelectedDayComplete ? 'Day reset' : `${selectedDayMeta.fullLabel} completed!`);
  };

  const handleResetCurrentWeek = async () => {
    await persistWeekCompleted([], exercises.length);
    showToast('Weekly checklist refreshed');
  };

  const handleSaveExercise = async (input: ExerciseInput, editingId?: string) => {
    const clean = sanitizeExerciseInput(input);
    if (editingId) {
      const existing = exercises.find((e) => e.id === editingId);
      const sortOrder = existing?.sortOrder ?? 0;
      setExercises((prev) =>
        prev.map((e) => (e.id === editingId ? { id: editingId, ...clean, sortOrder } : e))
      );
      if (user && cloudReady) {
        try {
          await updateCloudExercise(user.uid, editingId, clean, sortOrder);
        } catch {
          setAuthError('Updated locally — cloud update failed.');
        }
      }
      showToast('Exercise updated');
      return;
    }

    const dayList = exercises.filter((e) => e.dayOfWeek === clean.dayOfWeek);
    const nextSort = dayList.length > 0 ? Math.max(...dayList.map((e) => e.sortOrder)) + 1 : 1;
    const newId = generateSafeExerciseId();
    setExercises((prev) => [...prev, { id: newId, ...clean, sortOrder: nextSort }]);
    setSelectedDay(clean.dayOfWeek);
    if (user && cloudReady) {
      try {
        await createCloudExercise(user.uid, newId, clean, nextSort);
      } catch {
        setAuthError('Added locally — cloud save failed.');
      }
    }
    showToast(`Added to ${DAY_META[clean.dayOfWeek].fullLabel}`);
  };

  const handleDeleteExercise = async (exerciseId: string) => {
    const nextExercises = exercises.filter((e) => e.id !== exerciseId);
    setExercises(nextExercises);
    if (completedSet.has(exerciseId)) {
      await persistWeekCompleted(completedIds.filter((id) => id !== exerciseId), nextExercises.length);
    }
    if (user && cloudReady) {
      try {
        await deleteCloudExercise(user.uid, exerciseId);
      } catch {
        setAuthError('Deleted locally — cloud delete failed.');
      }
    }
    showToast('Exercise removed');
  };

  const handleMoveExercise = (day: DayKey, index: number, direction: -1 | 1) => {
    const list = [...exercisesByDay[day]];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    [list[index], list[targetIdx]] = [list[targetIdx], list[index]];
    const reordered = list.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    const updatedMap = new Map(reordered.map((it) => [it.id, it]));
    setExercises((prev) => prev.map((ex) => updatedMap.get(ex.id) ?? ex));
  };

  const handleApplyPreset = (preset: 'trainer' | 'ppl') => {
    const next = preset === 'ppl' ? buildPPLPresetExercises() : DEFAULT_WEEKLY_EXERCISES;
    setExercises(next);
    showToast(preset === 'ppl' ? 'Push / Pull / Legs split loaded!' : 'Hard/Recovery Trainer split loaded!');
  };

  const handleFinishLiveSession = (record: WorkoutSessionRecord) => {
    setSessions((prev) => [record, ...prev]);
    if (record.prsHit.length > 0) {
      showToast(`Workout saved! New PR: ${record.prsHit[0]}`);
    } else {
      showToast(`Workout saved (${record.completedSets} sets)!`);
    }
    setActiveTab('progress');
  };

  const navItems: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: tr(profile.language, 'navHome'), icon: Home },
    { id: 'exercises', label: tr(profile.language, 'navExercises'), icon: BookOpen },
    { id: 'workout', label: tr(profile.language, 'navWorkout'), icon: Dumbbell },
    { id: 'progress', label: tr(profile.language, 'navProgress'), icon: BarChart3 },
    { id: 'profile', label: tr(profile.language, 'navProfile'), icon: UserIcon },
  ];

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 pb-24 md:pb-14">
      {/* Top Glass Header */}
      <header className="glass-header sticky top-0 z-30">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-16">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Zap className="h-5 w-5 text-accent fill-current" />
            FIT<span className="text-accent">PRO</span>
          </button>

          {/* Desktop 5-tab Nav */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-accent' : 'text-slate-600 dark:text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && <span className="accent-bar absolute inset-x-0 -bottom-[19px] h-0.5 rounded-full lg:-bottom-[22px]" />}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCoachOpen(true)}
              aria-label="Open AI Coach"
              className="glass-accent-soft inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-accent border border-accent/40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI</span>
            </button>
            <ThemeSwitcher theme={theme} onSelect={setTheme} />
            {authReady &&
              (user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="glass-surface hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="glass-accent hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold cursor-pointer"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  Sign In
                </button>
              ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:pt-6 space-y-5">
        {reminderBanner && (
          <div className="glass-accent-soft flex items-center justify-between gap-3 rounded-2xl border border-accent px-4 py-3 text-xs font-semibold text-accent">
            <span className="inline-flex items-center gap-2">
              <Bell className="h-4 w-4 shrink-0" />
              {reminderBanner}
            </span>
            <button type="button" onClick={() => setReminderBanner(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {authError && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-400/40 bg-red-950/60 px-4 py-3 text-xs text-red-200">
            <span>{authError}</span>
            <button type="button" onClick={() => setAuthError('')} className="underline cursor-pointer">
              Close
            </button>
          </div>
        )}

        {user && needsCloudSync && !cloudLoading && (
          <section className="glass-accent-soft flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-white">Sync weekly plan to Google Cloud</h2>
              <p className="text-xs text-slate-300">Keep your workout ticks safe across devices.</p>
            </div>
            <button
              type="button"
              onClick={handleSyncLocalPlanToCloud}
              disabled={syncBusy}
              className="glass-accent inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold cursor-pointer"
            >
              <Cloud className="h-4 w-4" />
              {syncBusy ? 'Syncing...' : 'Sync Now'}
            </button>
          </section>
        )}

        {cloudLoading ? (
          <div className="glass-surface rounded-2xl p-12 text-center">
            <Dumbbell className="mx-auto h-7 w-7 text-accent animate-pulse" />
            <p className="mt-3 text-sm font-medium text-slate-400">Loading FITPRO...</p>
          </div>
        ) : activeTab === 'home' ? (
          <HomeView
            profile={profile}
            weekInfo={weekInfo}
            todayExercises={exercisesByDay[weekInfo.todayDayKey]}
            completedSet={completedSet}
            dayCounts={dayCounts}
            weekCompleted={weekCompleted}
            weekTotal={weekTotal}
            streak={streak}
            nutrition={nutrition}
            level={profile.experience}
            onLevelChange={handleLevelChange}
            onOpenGuide={setGuideExercise}
            onToggleExercise={handleToggleExercise}
            onEditExercise={(ex) => {
              setEditingExercise(ex);
              setFormDay(ex.dayOfWeek);
              setFormOpen(true);
            }}
            onDeleteExercise={handleDeleteExercise}
            onOpenWorkout={handleOpenWorkout}
            onOpenExercises={() => setActiveTab('exercises')}
            onOpenCoach={() => setCoachOpen(true)}
          />
        ) : activeTab === 'exercises' ? (
          <ExercisesLibraryView
            language={profile.language}
            onAddToPlan={(input) => {
              void handleSaveExercise(input);
              setActiveTab('workout');
              setWorkoutSubTab('planner');
            }}
          />
        ) : activeTab === 'workout' ? (
          <div className="space-y-5">
            {/* Workout Hub Sub-Tabs */}
            <div className="no-scrollbar glass-surface flex items-center gap-1.5 overflow-x-auto rounded-2xl p-1.5">
              {([
                { id: 'planner', label: tr(profile.language, 'planner'), icon: CalendarDays },
                { id: 'live', label: tr(profile.language, 'liveTracker'), icon: Activity },
                { id: 'diet', label: tr(profile.language, 'dietWater'), icon: Utensils },
                { id: 'calendar', label: tr(profile.language, 'calendar'), icon: Clock },
              ] as const).map((sub) => {
                const Icon = sub.icon;
                const active = workoutSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setWorkoutSubTab(sub.id)}
                    className={`inline-flex min-h-[40px] flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap cursor-pointer ${
                      active ? 'glass-accent' : 'text-slate-600 dark:text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {sub.label}
                  </button>
                );
              })}
            </div>

            {workoutSubTab === 'planner' ? (
              <div className="space-y-5">
                {/* Summary + Routine Preset Switcher */}
                <section className="glass-surface rounded-3xl p-5 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {weekInfo.rangeLabel} · Auto refresh every Monday
                      </p>
                      <h1 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                        {weekCompleted}/{weekTotal} exercises done ({weekPct}%)
                      </h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleApplyPreset('trainer')}
                        className="glass-surface min-h-[38px] rounded-xl px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Trainer Split
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset('ppl')}
                        className="glass-surface min-h-[38px] rounded-xl px-3 text-xs font-semibold text-accent cursor-pointer"
                      >
                        Push/Pull/Legs
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetOpen(true)}
                        className="glass-surface inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 text-xs font-semibold cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExercise(null);
                          setFormDay(selectedDay);
                          setFormOpen(true);
                        }}
                        className="glass-accent inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3.5 text-xs font-bold cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                    <div className="accent-bar h-full rounded-full transition-all" style={{ width: `${weekPct}%` }} />
                  </div>
                </section>

                <FullWeekBoard
                  weekInfo={weekInfo}
                  selectedDay={selectedDay}
                  dayCounts={dayCounts}
                  onSelectDay={handleSelectDay}
                />

                <section ref={dayDetailRef} className="scroll-mt-20 space-y-4">
                  <div className="glass-surface rounded-2xl px-5 py-4 space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
                          <span className="font-display text-sm text-accent">{selectedDayMeta.fullLabel}</span>
                          <span className="text-slate-400">· {selectedDateInfo.dayNum} {selectedDateInfo.monthShort}</span>
                          <span className={INTENSITY_TEXT_CLASS[selectedDayMeta.intensity]}>
                            · {selectedDayMeta.intensityLabel}
                          </span>
                        </div>
                        <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                          {selectedDayMeta.focusTitle}
                        </h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="glass-surface inline-flex rounded-xl p-1">
                          {LEVELS.map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => handleLevelChange(lvl)}
                              className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                                profile.experience === lvl ? 'glass-accent' : 'text-slate-400'
                              }`}
                            >
                              {LEVEL_LABELS[lvl]}
                            </button>
                          ))}
                        </div>
                        {selectedDayExercises.length > 0 && (
                          <button
                            type="button"
                            onClick={handleToggleAllForSelectedDay}
                            className="glass-accent inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                            {isSelectedDayComplete ? 'Reset Day' : 'Complete All'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3 text-xs sm:grid-cols-3">
                      <p className="flex items-start gap-2 text-slate-300">
                        <Flame className={`mt-0.5 h-4 w-4 shrink-0 ${INTENSITY_TEXT_CLASS[selectedDayMeta.intensity]}`} />
                        <span><strong className="text-white">Warm-up:</strong> {selectedDayMeta.warmup}</span>
                      </p>
                      <p className="flex items-start gap-2 text-slate-300">
                        <Dumbbell className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span><strong className="text-white">Trainer Tip:</strong> {selectedDayMeta.trainerTip}</span>
                      </p>
                      <p className="flex items-start gap-2 text-slate-300">
                        <HeartPulse className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span><strong className="text-white">Recovery:</strong> {selectedDayMeta.recoveryNote}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {selectedDayExercises.map((ex, idx) => (
                      <ExerciseCard
                        key={ex.id}
                        exercise={ex}
                        completed={completedSet.has(ex.id)}
                        level={profile.experience}
                        orderNumber={idx + 1}
                        roleLabel={getTrainerStepLabel(selectedDay, idx, selectedDayExercises.length)}
                        onToggle={handleToggleExercise}
                        onOpenGuide={setGuideExercise}
                        onEdit={(item) => {
                          setEditingExercise(item);
                          setFormDay(item.dayOfWeek);
                          setFormOpen(true);
                        }}
                        onDelete={handleDeleteExercise}
                        onMoveUp={idx > 0 ? () => handleMoveExercise(selectedDay, idx, -1) : undefined}
                        onMoveDown={
                          idx < selectedDayExercises.length - 1
                            ? () => handleMoveExercise(selectedDay, idx, 1)
                            : undefined
                        }
                      />
                    ))}
                  </div>
                </section>
              </div>
            ) : workoutSubTab === 'live' ? (
              <LiveWorkoutView
                language={profile.language}
                selectedDay={selectedDay}
                exercisesByDay={exercisesByDay}
                sessions={sessions}
                onFinishSession={handleFinishLiveSession}
              />
            ) : workoutSubTab === 'diet' ? (
              <DietView
                profile={profile}
                nutrition={nutrition}
                onUpdateNutrition={setNutrition}
                onChangeDietPref={(pref: DietPreference) =>
                  setProfile((prev) => ({ ...prev, dietPreference: pref }))
                }
              />
            ) : (
              <FitnessCalendarView sessions={sessions} />
            )}
          </div>
        ) : activeTab === 'progress' ? (
          <ProgressView
            language={profile.language}
            currentWeekKey={weekInfo.weekKey}
            weekLogs={weekLogs}
            exercisesCount={exercises.length}
            dayCounts={dayCounts}
            sessions={sessions}
            weights={weights}
            measurements={measurements}
            photos={photos}
            streak={streak}
            onAddWeight={(weightKg) =>
              setWeights((prev) => [...prev, { id: `w-${Date.now()}`, dateIso: todayIsoDate(), weightKg }])
            }
            onAddMeasurement={(entry) =>
              setMeasurements((prev) => [...prev, { id: `m-${Date.now()}`, dateIso: todayIsoDate(), ...entry }])
            }
            onAddPhoto={(photo) => setPhotos((prev) => [photo, ...prev])}
            onDeletePhoto={(id) => setPhotos((prev) => prev.filter((p) => p.id !== id))}
          />
        ) : (
          <ProfileView
            profile={profile}
            theme={theme}
            reminders={reminders}
            sessions={sessions}
            signedInEmail={user?.email ?? null}
            onUpdateProfile={setProfile}
            onSelectTheme={setTheme}
            onUpdateReminders={setReminders}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onOpenCoach={() => setCoachOpen(true)}
          />
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-black/90 border border-accent/50 px-4 py-2.5 text-xs font-semibold text-accent shadow-lg md:bottom-6 whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="glass-header fixed bottom-0 inset-x-0 z-40 border-t border-white/10 border-b-0 pb-safe md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-accent' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-bold leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <ExerciseFormModal
        isOpen={formOpen}
        defaultDay={formDay}
        editingExercise={editingExercise}
        onClose={() => {
          setFormOpen(false);
          setEditingExercise(null);
        }}
        onSave={handleSaveExercise}
      />

      <ExerciseGuideModal
        exercise={guideExercise}
        completed={guideExercise ? completedSet.has(guideExercise.id) : false}
        activeLevel={profile.experience}
        onClose={() => setGuideExercise(null)}
        onToggleComplete={handleToggleExercise}
      />

      <AICoachModal
        isOpen={coachOpen}
        profile={profile}
        todayFocus={DAY_META[weekInfo.todayDayKey].focusTitle}
        onClose={() => setCoachOpen(false)}
      />

      <ResetWeekModal
        isOpen={resetOpen}
        weekLabel={weekInfo.rangeLabel}
        completedCount={weekCompleted}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetCurrentWeek}
      />

      <OfflineIndicator />
    </div>
  );
}
