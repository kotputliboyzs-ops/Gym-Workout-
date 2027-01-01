import { useState } from 'react';
import { ArrowRight, CalendarDays, Check, Dumbbell, RotateCcw } from 'lucide-react';
import {
  DAY_META,
  DayKey,
  ExerciseItem,
  WeekInfo,
} from '../types/gym';
import { ExerciseCard } from './ExerciseCard';
import { PWAInstallButton } from './PWAInstallButton';

const DEVELOPER_PHOTO_SRC = '/assets/aistudio/20261230_183423_dc65d59d.jpg';

interface HomeViewProps {
  weekInfo: WeekInfo;
  todayExercises: ExerciseItem[];
  completedSet: Set<string>;
  weekCompleted: number;
  weekTotal: number;
  onToggleExercise: (id: string) => void;
  onEditExercise: (ex: ExerciseItem) => void;
  onDeleteExercise: (id: string) => void;
  onOpenWeek: (day?: DayKey) => void;
  onOpenReset: () => void;
}

export function HomeView({
  weekInfo,
  todayExercises,
  completedSet,
  weekCompleted,
  weekTotal,
  onToggleExercise,
  onEditExercise,
  onDeleteExercise,
  onOpenWeek,
  onOpenReset,
}: HomeViewProps) {
  const [photoFailed, setPhotoFailed] = useState(false);

  const todayMeta = DAY_META[weekInfo.todayDayKey];
  const todayDate = weekInfo.datesByDay[weekInfo.todayDayKey];
  const todayDone = todayExercises.filter((ex) => completedSet.has(ex.id)).length;
  const weekPct = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Frosted Glass Hero Section with Developer Credit & Attached Gym Photo */}
      <section className="glass-surface overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Content Column */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold tracking-wide text-blue-700">
                Developed by Vikash Ghanghal
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                IronWeek Gym Tracker
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Apni daily workout activity photo ke saath dekhein, complete hone par blue tick lagayein, aur har <strong className="font-semibold text-slate-900">Monday</strong> naya week fresh start karein.
              </p>
            </div>

            {/* Clean Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenWeek(weekInfo.todayDayKey)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                Aaj Ki Exercise ({todayMeta.fullLabel})
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenWeek()}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white bg-white/80 px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <CalendarDays className="h-4 w-4 text-blue-600" />
                Pura Hafta Dekhein
              </button>
              <PWAInstallButton />
            </div>
          </div>

          {/* Right Column: User's Attached Gym Photo */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] h-full w-full overflow-hidden rounded-2xl border border-white/80 bg-slate-200/70 shadow-sm lg:aspect-auto lg:min-h-[260px]">
              {!photoFailed ? (
                <img
                  src={DEVELOPER_PHOTO_SRC}
                  alt="Vikash Ghanghal in the gym"
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="h-full w-full object-cover object-[50%_36%] [image-orientation:from-image]"
                />
              ) : (
                <div className="flex h-full min-h-[220px] w-full flex-col items-center justify-center bg-gradient-to-br from-blue-100 to-slate-200 text-slate-600">
                  <Dumbbell className="h-10 w-10 text-blue-600" />
                  <p className="mt-2 font-display text-sm font-semibold text-slate-800">
                    Vikash Ghanghal
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/70 via-slate-950/25 to-transparent px-4 py-3">
                <p className="font-display text-sm font-semibold text-white">
                  Vikash Ghanghal
                </p>
                <p className="text-[11px] font-medium text-blue-100">
                  IronWeek · Daily Gym Routine
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple 3-Card Glass Overview */}
      <section aria-label="Quick overview" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onOpenWeek(weekInfo.todayDayKey)}
          className="glass-surface flex flex-col justify-between rounded-2xl p-5 text-left hover:bg-white/85 transition-colors cursor-pointer"
        >
          <p className="text-xs font-bold text-blue-700 tabular-nums">
            {todayMeta.fullLabel} · {todayDate.dayNum} {todayDate.monthShort} (Today)
          </p>
          <p className="mt-1 font-display text-lg font-bold text-slate-900">
            {todayMeta.focusTitle}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 tabular-nums">
            {todayDone === todayExercises.length && todayExercises.length > 0 && (
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            )}
            {todayDone}/{todayExercises.length} exercise done
          </p>
        </button>

        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-600 tabular-nums">
            Is Hafte · {weekInfo.rangeLabel}
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {weekCompleted}
            <span className="text-base font-medium text-slate-500">/{weekTotal}</span>
          </p>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${weekPct}%` }}
            />
          </div>
        </div>

        <div className="glass-surface flex items-center justify-between gap-3 rounded-2xl p-5">
          <div>
            <p className="text-xs font-medium text-slate-600">Weekly auto refresh</p>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums">
              {weekInfo.daysUntilReset} din baaki
            </p>
            <p className="mt-1 text-xs text-slate-600"><strong className="font-semibold text-slate-800">Monday</strong> ko fresh start</p>
          </div>
          <button
            type="button"
            onClick={onOpenReset}
            aria-label="Refresh week ticks"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white bg-white/80 text-slate-700 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Today's Workout Preview right on Home so user can tick blue immediately */}
      <section aria-label="Today's workout preview" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Aaj Ki Activity — <span className="text-blue-700">{todayMeta.fullLabel}</span>, {todayDate.dayNum} {todayDate.monthShort}
            </h2>
            <p className="text-xs text-slate-600">{todayMeta.hinglishFocus}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenWeek()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
          >
            Sabhi 7 din dekhein
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {todayExercises.length === 0 ? (
          <div className="glass-surface rounded-2xl p-8 text-center">
            <p className="text-sm text-slate-600">
              Aaj ke liye koi exercise add nahi hai.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {todayExercises.map((ex) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                completed={completedSet.has(ex.id)}
                onToggle={onToggleExercise}
                onEdit={onEditExercise}
                onDelete={onDeleteExercise}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
