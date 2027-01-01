import { Check, ChevronRight } from 'lucide-react';
import {
  DAY_META,
  DAY_ORDER,
  DayIntensity,
  DayKey,
  EXERCISE_IMAGES,
  WeekInfo,
} from '../types/gym';

const INTENSITY_TEXT_CLASS: Record<DayIntensity, string> = {
  hardest: 'text-rose-700 dark:text-rose-300',
  hard: 'text-amber-700 dark:text-amber-300',
  moderate: 'text-sky-700 dark:text-sky-300',
  easy: 'text-emerald-700 dark:text-emerald-300',
};

interface FullWeekBoardProps {
  weekInfo: WeekInfo;
  selectedDay: DayKey;
  dayCounts: Record<DayKey, { completed: number; total: number }>;
  onSelectDay: (day: DayKey) => void;
}

export function FullWeekBoard({
  weekInfo,
  selectedDay,
  dayCounts,
  onSelectDay,
}: FullWeekBoardProps) {
  return (
    <section aria-label="Full week schedule" className="space-y-3">
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Pura Hafta — Date par tap karein
        </h2>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
          {weekInfo.daysUntilReset} din baaki
        </span>
      </div>

      {/* All 7 days clearly visible with highlighted Monday–Sunday + Date + Workout */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {DAY_ORDER.map((dayKey) => {
          const meta = DAY_META[dayKey];
          const date = weekInfo.datesByDay[dayKey];
          const counts = dayCounts[dayKey] || { completed: 0, total: 0 };
          const isSelected = selectedDay === dayKey;
          const isToday = weekInfo.todayDayKey === dayKey;
          const isAllDone = counts.total > 0 && counts.completed === counts.total;
          const pct = counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;
          const thumbSrc = EXERCISE_IMAGES[meta.defaultImageKey].src;

          return (
            <button
              key={dayKey}
              type="button"
              onClick={() => onSelectDay(dayKey)}
              aria-pressed={isSelected}
              className={`group flex items-center gap-3 rounded-2xl p-3 text-left transition-all duration-150 cursor-pointer xl:flex-col xl:items-start xl:gap-2.5 ${
                isSelected
                  ? 'glass-accent'
                  : isAllDone
                  ? 'glass-accent-soft text-slate-900 dark:text-white'
                  : 'glass-surface glass-surface-hover text-slate-900 dark:text-white'
              }`}
            >
              {/* Mini workout preview photo */}
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-black/40 xl:h-auto xl:w-full xl:aspect-[16/10]">
                <img
                  src={thumbSrc}
                  alt={meta.focusTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                {isAllDone && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black shadow-sm">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  </div>
                )}
              </div>

              {/* Highlighted Day Name + Date + Workout Name */}
              <div className="min-w-0 flex-1 xl:w-full">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`font-display text-sm font-bold tracking-tight ${
                      isSelected
                        ? ''
                        : isToday || isAllDone
                        ? 'text-accent'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {meta.fullLabel}
                  </span>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isSelected
                        ? 'opacity-80'
                        : isToday
                        ? 'text-accent'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    · {date.dayNum} {date.monthShort}
                  </span>
                  {isToday && (
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wide ${
                        isSelected ? 'underline underline-offset-2' : 'text-accent'
                      }`}
                    >
                      Today
                    </span>
                  )}
                </div>

                <p
                  className={`mt-0.5 text-xs font-medium leading-snug truncate ${
                    isSelected ? 'opacity-85' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {meta.focusTitle}
                </p>

                <p
                  className={`mt-0.5 text-[11px] font-semibold tracking-tight tabular-nums ${
                    isSelected ? 'opacity-90' : INTENSITY_TEXT_CLASS[meta.intensity]
                  }`}
                >
                  {meta.shortIntensity} · {meta.duration}
                </p>

                <div className="mt-1.5 flex items-center gap-2">
                  <div
                    className={`h-1.5 flex-1 overflow-hidden rounded-full ${
                      isSelected ? 'bg-black/25' : 'bg-white/15'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        isSelected ? 'bg-black/75' : 'accent-bar'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                      isSelected
                        ? ''
                        : isAllDone
                        ? 'text-accent'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {counts.completed}/{counts.total}
                  </span>
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 xl:hidden ${
                  isSelected ? '' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
