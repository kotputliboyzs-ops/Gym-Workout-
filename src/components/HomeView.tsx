import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Play,
  Sparkles,
  Trophy,
  Utensils,
} from 'lucide-react';
import { getTrainerStepLabel } from '../lib/defaultPlan';
import { tr } from '../lib/i18n';
import { DailyNutritionLog, UserProfile, WorkoutSubTab } from '../types/fitpro';
import {
  DAY_META,
  DAY_ORDER,
  DayIntensity,
  DayKey,
  ExerciseItem,
  FitnessLevel,
  LEVEL_LABELS,
  WeekInfo,
} from '../types/gym';
import { ExerciseCard } from './ExerciseCard';
import { PWAInstallButton } from './PWAInstallButton';

const INTENSITY_TEXT_CLASS: Record<DayIntensity, string> = {
  hardest: 'text-rose-400',
  hard: 'text-amber-400',
  moderate: 'text-sky-400',
  easy: 'text-accent',
};

const DEVELOPER_PHOTO_SRC = '/assets/aistudio/20261230_183423_dc65d59d.jpg';
const LEVELS: FitnessLevel[] = ['beginner', 'intermediate', 'pro'];

interface HomeViewProps {
  profile: UserProfile;
  weekInfo: WeekInfo;
  todayExercises: ExerciseItem[];
  completedSet: Set<string>;
  dayCounts: Record<DayKey, { completed: number; total: number }>;
  weekCompleted: number;
  weekTotal: number;
  streak: number;
  nutrition: DailyNutritionLog;
  level: FitnessLevel;
  onLevelChange: (level: FitnessLevel) => void;
  onOpenGuide: (exercise: ExerciseItem) => void;
  onToggleExercise: (id: string) => void;
  onEditExercise: (ex: ExerciseItem) => void;
  onDeleteExercise: (id: string) => void;
  onOpenWorkout: (subTab: WorkoutSubTab, day?: DayKey) => void;
  onOpenExercises: () => void;
  onOpenCoach: () => void;
}

export function HomeView({
  profile,
  weekInfo,
  todayExercises,
  completedSet,
  dayCounts,
  weekCompleted,
  weekTotal,
  streak,
  nutrition,
  level,
  onLevelChange,
  onOpenGuide,
  onToggleExercise,
  onEditExercise,
  onDeleteExercise,
  onOpenWorkout,
  onOpenExercises,
  onOpenCoach,
}: HomeViewProps) {
  const [photoFailed, setPhotoFailed] = useState(false);

  const todayMeta = DAY_META[weekInfo.todayDayKey];
  const todayDate = weekInfo.datesByDay[weekInfo.todayDayKey];
  const todayDone = todayExercises.filter((ex) => completedSet.has(ex.id)).length;
  const todayPct =
    todayExercises.length > 0 ? Math.round((todayDone / todayExercises.length) * 100) : 0;
  const weekPct = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0;
  const waterL = (nutrition.waterMl / 1000).toFixed(1);

  return (
    <div className="space-y-5">
      {/* Hero Dashboard Banner */}
      <section className="glass-surface overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-5 lg:col-span-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">
                FITPRO · {tr(profile.language, 'developedBy')}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {tr(profile.language, 'welcomeBack')},{' '}
                <span className="text-accent">{profile.name.split(' ')[0]}</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {todayMeta.fullLabel}, {todayDate.dayNum} {todayDate.monthShort} —{' '}
                <strong className="text-slate-900 dark:text-white">{todayMeta.focusTitle}</strong>{' '}
                ({todayMeta.intensityLabel})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenWorkout('live', weekInfo.todayDayKey)}
                className="glass-accent inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-all hover:brightness-110 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                {tr(profile.language, 'startLive')}
              </button>
              <button
                type="button"
                onClick={onOpenCoach}
                className="glass-surface glass-surface-hover inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-accent whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {tr(profile.language, 'aiCoach')}
              </button>
              <PWAInstallButton />
            </div>
          </div>

          {/* Attached Developer Gym Photo */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] h-full w-full overflow-hidden rounded-2xl border border-accent/30 bg-black/50 lg:aspect-auto lg:min-h-[240px]">
              {!photoFailed ? (
                <img
                  src={DEVELOPER_PHOTO_SRC}
                  alt="Vikash Ghanghal in the gym"
                  onError={() => setPhotoFailed(true)}
                  className="h-full w-full object-cover object-[50%_36%] [image-orientation:from-image]"
                />
              ) : (
                <div className="flex h-full min-h-[200px] items-center justify-center bg-emerald-950/30">
                  <Dumbbell className="h-10 w-10 text-accent" />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-4 py-3">
                <p className="font-display text-sm font-bold text-white">Vikash Ghanghal</p>
                <p className="text-[11px] font-medium text-accent">
                  FITPRO · Gym & Fitness Tracker
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key KPI Cards: Completion %, Streak, Weekly Progress, Water */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-surface rounded-2xl p-4">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {tr(profile.language, 'dailyCompletion')}
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-accent tabular-nums">
            {todayPct}%
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="accent-bar h-full rounded-full transition-all" style={{ width: `${todayPct}%` }} />
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            {tr(profile.language, 'streak')}
          </div>
          <p className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {streak}{' '}
            <span className="text-sm font-semibold text-slate-400">
              {tr(profile.language, 'days')}
            </span>
          </p>
          <p className="mt-1 text-[11px] font-medium text-accent">Keep pushing!</p>
        </div>

        <button
          type="button"
          onClick={() => onOpenWorkout('planner')}
          className="glass-surface glass-surface-hover rounded-2xl p-4 text-left cursor-pointer"
        >
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {tr(profile.language, 'weeklyActivity')}
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {weekCompleted}/{weekTotal}
            <span className="ml-1.5 text-xs font-bold text-accent">{weekPct}%</span>
          </p>
          <div className="mt-2 flex items-end gap-1 h-6">
            {DAY_ORDER.map((dk) => {
              const c = dayCounts[dk] || { completed: 0, total: 1 };
              const pct = c.total > 0 ? Math.max(16, Math.round((c.completed / c.total) * 100)) : 16;
              return (
                <div
                  key={dk}
                  className={`flex-1 rounded-sm transition-all ${
                    c.completed > 0 ? 'accent-bar' : 'bg-white/15'
                  }`}
                  style={{ height: `${pct}%` }}
                  title={`${DAY_META[dk].fullLabel}: ${c.completed}/${c.total}`}
                />
              );
            })}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenWorkout('diet')}
          className="glass-surface glass-surface-hover rounded-2xl p-4 text-left cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Droplets className="h-3.5 w-3.5 text-sky-400" />
            Hydration
          </div>
          <p className="mt-1 font-display text-3xl font-extrabold text-sky-400 tabular-nums">
            {waterL}L
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Goal {(profile.waterGoalMl / 1000).toFixed(1)}L
          </p>
        </button>
      </section>

      {/* Quick Access Feature Tiles */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: tr(profile.language, 'navExercises'), sub: 'All 9 muscles', icon: Dumbbell, action: onOpenExercises },
          { label: tr(profile.language, 'dietWater'), sub: `${profile.dietPreference === 'veg' ? 'Veg' : 'Non-Veg'} meals`, icon: Utensils, action: () => onOpenWorkout('diet') },
          { label: tr(profile.language, 'calendar'), sub: 'Workout dates', icon: CalendarDays, action: () => onOpenWorkout('calendar') },
          { label: tr(profile.language, 'aiCoach'), sub: 'Ask trainer AI', icon: Sparkles, action: onOpenCoach },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.label}
              type="button"
              onClick={tile.action}
              className="glass-surface glass-surface-hover flex items-center gap-3 rounded-2xl p-3.5 text-left transition-all cursor-pointer"
            >
              <span className="glass-accent-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-accent">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-slate-900 dark:text-white">
                  {tile.label}
                </span>
                <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {tile.sub}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Today's Plan Cards */}
      <section className="space-y-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {tr(profile.language, 'todayPlan')} —{' '}
              <span className="text-accent">{todayMeta.fullLabel}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {todayMeta.focusTitle} · {todayDone}/{todayExercises.length} done
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="glass-surface inline-flex items-center gap-1 rounded-xl p-1">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onLevelChange(lvl)}
                  className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                    level === lvl ? 'glass-accent' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {LEVEL_LABELS[lvl]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenWorkout('planner')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline cursor-pointer"
            >
              Full Week
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="glass-surface flex flex-col gap-2 rounded-2xl px-4 py-3 text-xs text-slate-700 dark:text-slate-200 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-start gap-2">
            <Flame className={`mt-0.5 h-4 w-4 shrink-0 ${INTENSITY_TEXT_CLASS[todayMeta.intensity]}`} />
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">Warm-up:</strong>{' '}
              {todayMeta.warmup}
            </span>
          </p>
          <p className="inline-flex items-center gap-1.5 shrink-0 font-semibold tabular-nums">
            <Clock className="h-3.5 w-3.5 text-accent" />
            <span className={INTENSITY_TEXT_CLASS[todayMeta.intensity]}>{todayMeta.intensityLabel}</span>
            <span className="opacity-40">·</span>
            <span>{todayMeta.duration}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {todayExercises.map((ex, idx) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              completed={completedSet.has(ex.id)}
              level={level}
              orderNumber={idx + 1}
              roleLabel={getTrainerStepLabel(weekInfo.todayDayKey, idx, todayExercises.length)}
              onToggle={onToggleExercise}
              onOpenGuide={onOpenGuide}
              onEdit={onEditExercise}
              onDelete={onDeleteExercise}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
