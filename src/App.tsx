import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  CalendarDays,
  Check,
  Cloud,
  Dumbbell,
  History,
  Home,
  LogOut,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { ExerciseCard } from './components/ExerciseCard';
import { ExerciseFormModal } from './components/ExerciseFormModal';
import { FullWeekBoard } from './components/FullWeekBoard';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ResetWeekModal } from './components/ResetWeekModal';
import { DEFAULT_WEEKLY_EXERCISES } from './lib/defaultPlan';
import { auth, googleProvider } from './lib/firebase';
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
import { getCurrentWeekInfo } from './lib/weekUtils';
import {
  AppTab,
  DAY_META,
  DAY_ORDER,
  DayKey,
  ExerciseInput,
  ExerciseItem,
  WeeklyLogRecord,
} from './types/gym';

export default function App() {
  const [weekInfo, setWeekInfo] = useState(() => getCurrentWeekInfo());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedDay, setSelectedDay] = useState<DayKey>(() => getCurrentWeekInfo().todayDayKey);
  const dayDetailRef = useRef<HTMLElement | null>(null);

  // Auth & cloud state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [needsCloudSync, setNeedsCloudSync] = useState(false);
  const [cloudWeekKeys, setCloudWeekKeys] = useState<Set<string>>(new Set());
  const [syncBusy, setSyncBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  // Workout data
  const [exercises, setExercises] = useState<ExerciseItem[]>(() => loadLocalExercises());
  const [weekLogs, setWeekLogs] = useState<Record<string, WeeklyLogRecord>>(() =>
    loadLocalWeekLogs()
  );

  // Modals & toast
  const [formOpen, setFormOpen] = useState(false);
  const [formDay, setFormDay] = useState<DayKey>(weekInfo.todayDayKey);
  const [editingExercise, setEditingExercise] = useState<ExerciseItem | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Automatic Monday-to-Sunday weekly refresh watcher
  useEffect(() => {
    const checkRollover = () => {
      const next = getCurrentWeekInfo();
      setWeekInfo((prev) => {
        if (prev.weekKey !== next.weekKey) {
          setSelectedDay(next.todayDayKey);
          showToast(`Naya hafta shuru (${next.weekKey}) — ticks refresh ho gayi!`);
          return next;
        }
        return prev;
      });
    };

    const interval = window.setInterval(checkRollover, 60_000);
    window.addEventListener('focus', checkRollover);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', checkRollover);
    };
  }, []);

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
        await ensureUserProfile(nextUser.uid, nextUser.displayName || 'Gym Athlete');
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
          if (Object.keys(cloudLogs).length > 0) {
            setWeekLogs(cloudLogs);
          }
        }
      } catch (err) {
        console.error('Failed to sync from cloud:', err);
        setAuthError('Cloud storage se connect nahi ho paya. Local plan dikha raha hai.');
        setCloudReady(false);
      } finally {
        setCloudLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Keep guest changes persisted locally
  useEffect(() => {
    if (!user) {
      saveLocalExercises(exercises);
    }
  }, [exercises, user]);

  useEffect(() => {
    if (!user) {
      saveLocalWeekLogs(weekLogs);
    }
  }, [weekLogs, user]);

  // Derived metrics for current week
  const currentLog = weekLogs[weekInfo.weekKey];
  const completedIds = currentLog?.completedIds ?? [];
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const exercisesByDay = useMemo(() => {
    const grouped: Record<DayKey, ExerciseItem[]> = {
      mon: [],
      tue: [],
      wed: [],
      thu: [],
      fri: [],
      sat: [],
      sun: [],
    };
    exercises.forEach((ex) => {
      if (grouped[ex.dayOfWeek]) {
        grouped[ex.dayOfWeek].push(ex);
      }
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
      const done = list.filter((ex) => completedSet.has(ex.id)).length;
      result[key] = { completed: done, total: list.length };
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

  // Tap a day on the full week board -> highlight blue & smoothly show its exercises
  const handleSelectDay = (day: DayKey) => {
    setSelectedDay(day);
    window.requestAnimationFrame(() => {
      dayDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleOpenWeek = (day?: DayKey) => {
    setActiveTab('week');
    if (day) {
      setSelectedDay(day);
      window.setTimeout(() => {
        dayDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handlers
  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Google se sign in ho gaya');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed')) {
        setAuthError('Google sign-in poora nahi ho saka. Dobara try karein.');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('Signed out');
    } catch {
      setAuthError('Sign out nahi ho paya.');
    }
  };

  const handleSyncLocalPlanToCloud = async () => {
    if (!user || syncBusy) return;
    setSyncBusy(true);
    setAuthError('');
    try {
      const starterList = exercises.length > 0 ? exercises : DEFAULT_WEEKLY_EXERCISES;
      await savePlanToCloud(
        user.uid,
        user.displayName || 'Gym Athlete',
        starterList,
        weekInfo,
        completedIds
      );
      setCloudReady(true);
      setNeedsCloudSync(false);
      setCloudWeekKeys((prev) => new Set(prev).add(weekInfo.weekKey));
      showToast('Plan aapke account par save ho gaya!');
    } catch (err) {
      console.error('Sync plan failed:', err);
      setAuthError('Plan cloud par save nahi ho paya.');
    } finally {
      setSyncBusy(false);
    }
  };

  const persistWeekCompleted = async (nextCompletedIds: string[], totalPlanned: number) => {
    const nextRecord: WeeklyLogRecord = {
      weekKey: weekInfo.weekKey,
      weekStart: weekInfo.weekStart,
      weekEnd: weekInfo.weekEnd,
      completedIds: nextCompletedIds,
      totalPlanned,
      updatedAtIso: new Date().toISOString(),
    };

    setWeekLogs((prev) => ({
      ...prev,
      [weekInfo.weekKey]: nextRecord,
    }));

    if (user && cloudReady) {
      const existsInCloud = cloudWeekKeys.has(weekInfo.weekKey);
      try {
        await upsertCloudWeekLog(user.uid, weekInfo, nextCompletedIds, totalPlanned, existsInCloud);
        if (!existsInCloud) {
          setCloudWeekKeys((prev) => new Set(prev).add(weekInfo.weekKey));
        }
      } catch (err) {
        console.error('Failed to persist tick:', err);
        setAuthError('Tick screen par save hai, cloud sync fail hua.');
      }
    }
  };

  const handleToggleExercise = async (exerciseId: string) => {
    const exists = completedSet.has(exerciseId);
    const nextIds = exists
      ? completedIds.filter((id) => id !== exerciseId)
      : [...completedIds, exerciseId].slice(0, 100);

    await persistWeekCompleted(nextIds, exercises.length);
    if (!exists) {
      const ex = exercises.find((item) => item.id === exerciseId);
      if (ex) {
        showToast(`${ex.name} done — blue tick!`);
      }
    }
  };

  const handleToggleAllForSelectedDay = async () => {
    if (selectedDayExercises.length === 0) return;
    const dayIds = new Set(selectedDayExercises.map((ex) => ex.id));
    const nextIds = isSelectedDayComplete
      ? completedIds.filter((id) => !dayIds.has(id))
      : Array.from(new Set([...completedIds, ...Array.from(dayIds)])).slice(0, 100);

    await persistWeekCompleted(nextIds, exercises.length);
    showToast(
      isSelectedDayComplete
        ? `${selectedDayMeta.fullLabel} ticks hata di`
        : `${selectedDayMeta.fullLabel} poora done — blue!`
    );
  };

  const handleResetCurrentWeek = async () => {
    await persistWeekCompleted([], exercises.length);
    showToast('Is hafte ki sabhi ticks refresh ho gayi!');
  };

  const handleOpenAddModal = (day: DayKey) => {
    setEditingExercise(null);
    setFormDay(day);
    setFormOpen(true);
  };

  const handleOpenEditModal = (ex: ExerciseItem) => {
    setEditingExercise(ex);
    setFormDay(ex.dayOfWeek);
    setFormOpen(true);
  };

  const handleSaveExercise = async (input: ExerciseInput, editingId?: string) => {
    const clean = sanitizeExerciseInput(input);

    if (editingId) {
      const existing = exercises.find((e) => e.id === editingId);
      const sortOrder = existing?.sortOrder ?? 0;
      const updatedItem: ExerciseItem = {
        id: editingId,
        ...clean,
        sortOrder,
      };
      setExercises((prev) => prev.map((e) => (e.id === editingId ? updatedItem : e)));
      if (user && cloudReady) {
        try {
          await updateCloudExercise(user.uid, editingId, clean, sortOrder);
        } catch (err) {
          console.error('Failed to update exercise:', err);
          setAuthError('Exercise cloud par update nahi hui.');
        }
      }
      showToast('Exercise update ho gayi');
      return;
    }

    const dayList = exercises.filter((e) => e.dayOfWeek === clean.dayOfWeek);
    const nextSort =
      dayList.length > 0 ? Math.max(...dayList.map((e) => e.sortOrder)) + 1 : 1;
    const newId = generateSafeExerciseId();
    const newItem: ExerciseItem = {
      id: newId,
      ...clean,
      sortOrder: nextSort,
    };

    const nextExercises = [...exercises, newItem];
    setExercises(nextExercises);
    setSelectedDay(clean.dayOfWeek);
    setActiveTab('week');

    if (user && cloudReady) {
      try {
        await createCloudExercise(user.uid, newId, clean, nextSort);
      } catch (err) {
        console.error('Failed to create exercise:', err);
        setAuthError('Nayi exercise cloud par save nahi hui.');
      }
    }
    showToast(`${DAY_META[clean.dayOfWeek].fullLabel} mein add ho gayi`);
  };

  const handleDeleteExercise = async (exerciseId: string) => {
    const target = exercises.find((e) => e.id === exerciseId);
    const nextExercises = exercises.filter((e) => e.id !== exerciseId);
    setExercises(nextExercises);

    if (completedSet.has(exerciseId)) {
      const nextCompleted = completedIds.filter((id) => id !== exerciseId);
      await persistWeekCompleted(nextCompleted, nextExercises.length);
    }

    if (user && cloudReady) {
      try {
        await deleteCloudExercise(user.uid, exerciseId);
      } catch (err) {
        console.error('Failed to delete exercise:', err);
        setAuthError('Exercise cloud se delete nahi hui.');
      }
    }
    if (target) {
      showToast(`${target.name} hata di`);
    }
  };

  return (
    <div className="min-h-screen text-[#0F172A] pb-24 md:pb-14">
      {/* Frosted Glass Header — clean 3-zone bar */}
      <header className="glass-header sticky top-0 z-30">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-16">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            IronWeek
          </button>

          {/* Zone 2: Clean 3-tab Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {[
              { id: 'home' as AppTab, label: 'Home' },
              { id: 'week' as AppTab, label: 'This Week' },
              { id: 'history' as AppTab, label: 'History' },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-blue-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-blue-600 lg:-bottom-[22px]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Auth Action */}
          <div className="flex items-center shrink-0">
            {!authReady ? (
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                Loading
              </span>
            ) : user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-white bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Cloud className="h-3.5 w-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:pt-7 space-y-6">
        {authError && (
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/90 backdrop-blur-md px-4 py-3 text-sm text-red-700">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError('')}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {user && needsCloudSync && !cloudLoading && (
          <section className="glass-blue-soft flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-blue-950">
                Apna weekly plan Google Cloud par save karein
              </h2>
              <p className="mt-0.5 text-xs text-blue-900/80">
                Sign in ke baad har device par aapki blue ticks safe rahengi.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSyncLocalPlanToCloud}
              disabled={syncBusy}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Cloud className="h-4 w-4" />
              {syncBusy ? 'Saving...' : 'Sync Plan'}
            </button>
          </section>
        )}

        {cloudLoading ? (
          <div className="glass-surface rounded-2xl p-12 text-center">
            <Dumbbell className="mx-auto h-7 w-7 text-blue-600 animate-pulse" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              Workout plan load ho raha hai...
            </p>
          </div>
        ) : activeTab === 'home' ? (
          <HomeView
            weekInfo={weekInfo}
            todayExercises={exercisesByDay[weekInfo.todayDayKey]}
            completedSet={completedSet}
            weekCompleted={weekCompleted}
            weekTotal={weekTotal}
            onToggleExercise={handleToggleExercise}
            onEditExercise={handleOpenEditModal}
            onDeleteExercise={handleDeleteExercise}
            onOpenWeek={handleOpenWeek}
            onOpenReset={() => setResetOpen(true)}
          />
        ) : activeTab === 'week' ? (
          <>
            {/* Compact top credit bar on Week view */}
            <div className="flex items-center justify-between gap-3 px-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/assets/aistudio/20261230_183423_dc65d59d.jpg"
                  alt="Vikash Ghanghal"
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full border border-white object-cover object-[50%_32%] shadow-sm [image-orientation:from-image] shrink-0"
                />
                <p className="text-xs font-semibold text-slate-700 truncate">
                  Developed by Vikash Ghanghal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Home
              </button>
            </div>

            {/* Simple Glass Summary Header */}
            <section className="glass-surface rounded-3xl p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-600 tabular-nums">
                    {weekInfo.rangeLabel}
                    <span aria-hidden="true" className="mx-2 text-slate-400">
                      ·
                    </span>
                    Har Monday refresh
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {weekCompleted}/{weekTotal} exercise done
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setResetOpen(true)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Refresh Week
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenAddModal(selectedDay)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Exercise
                  </button>
                </div>
              </div>

              {/* Clean Blue Progress Bar */}
              <div className="mt-4 flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200/75">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${weekPct}%` }}
                  />
                </div>
                <span className="font-display text-sm font-bold text-blue-700 tabular-nums w-10 text-right">
                  {weekPct}%
                </span>
              </div>
            </section>

            {/* Full Week Schedule — All 7 dates + vaar + workout visible at once */}
            <FullWeekBoard
              weekInfo={weekInfo}
              selectedDay={selectedDay}
              exercisesByDay={exercisesByDay}
              dayCounts={dayCounts}
              onSelectDay={handleSelectDay}
            />

            {/* Tapped Date's Photo Exercise List + Blue Tick Buttons */}
            <section
              ref={dayDetailRef}
              aria-label={`${selectedDayMeta.fullLabel} workout`}
              className="scroll-mt-20 space-y-4 pt-1"
            >
              <div className="glass-surface flex flex-col gap-3 rounded-2xl px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-sm font-bold text-blue-700 tabular-nums">
                    {selectedDayMeta.fullLabel}
                    <span className="font-sans font-semibold text-slate-600">
                      {' '}· {selectedDateInfo.dayNum} {selectedDateInfo.monthShort}
                      {weekInfo.todayDayKey === selectedDay ? ' · Today' : ''}
                    </span>
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900 sm:text-2xl">
                    {selectedDayMeta.focusTitle}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-slate-700 tabular-nums">
                    {selectedCounts.completed}/{selectedCounts.total} ticked
                  </span>
                  {selectedDayExercises.length > 0 && (
                    <button
                      type="button"
                      onClick={handleToggleAllForSelectedDay}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isSelectedDayComplete
                          ? 'bg-blue-100 text-blue-800 hover:bg-blue-200/80'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                      {isSelectedDayComplete ? 'Sab Untick Karein' : 'Sab Blue Tick Karein'}
                    </button>
                  )}
                </div>
              </div>

              {selectedDayExercises.length === 0 ? (
                <div className="glass-surface rounded-2xl p-10 text-center">
                  <Dumbbell className="mx-auto h-8 w-8 text-slate-400" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                    {selectedDayMeta.fullLabel} ke liye koi exercise nahi hai
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleOpenAddModal(selectedDay)}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Exercise
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {selectedDayExercises.map((ex) => (
                    <ExerciseCard
                      key={ex.id}
                      exercise={ex}
                      completed={completedSet.has(ex.id)}
                      onToggle={handleToggleExercise}
                      onEdit={handleOpenEditModal}
                      onDelete={handleDeleteExercise}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 px-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/assets/aistudio/20261230_183423_dc65d59d.jpg"
                  alt="Vikash Ghanghal"
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full border border-white object-cover object-[50%_32%] shadow-sm [image-orientation:from-image] shrink-0"
                />
                <p className="text-xs font-semibold text-slate-700 truncate">
                  Developed by Vikash Ghanghal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Home
              </button>
            </div>
            <HistoryView
              currentWeekKey={weekInfo.weekKey}
              weekLogs={weekLogs}
              exercises={exercises}
            />
          </div>
        )}
      </main>

      {/* Crisp Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-slate-900/92 backdrop-blur-md px-4 py-2.5 text-xs font-medium text-white shadow-lg md:bottom-6 whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Mobile Glass Bottom Navigation (4 simple buttons) */}
      <nav
        aria-label="Mobile navigation"
        className="glass-header fixed bottom-0 inset-x-0 z-40 border-t border-white/90 border-b-0 pb-safe md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex h-full flex-col items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'home' ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="text-[11px] font-semibold leading-none">Home</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('week')}
            className={`flex h-full flex-col items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'week' ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            <CalendarDays className="h-5 w-5" />
            <span className="text-[11px] font-semibold leading-none">Week</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex h-full flex-col items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'history' ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            <History className="h-5 w-5" />
            <span className="text-[11px] font-semibold leading-none">History</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAddModal(selectedDay)}
            className="flex h-full flex-col items-center justify-center gap-1 text-blue-600 cursor-pointer"
          >
            <Plus className="h-5 w-5 stroke-[2.5]" />
            <span className="text-[11px] font-semibold leading-none">Add</span>
          </button>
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
