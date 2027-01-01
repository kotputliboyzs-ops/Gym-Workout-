import { Check, ChevronRight } from 'lucide-react';
import {
  DAY_META,
  DAY_ORDER,
  DayKey,
  EXERCISE_IMAGES,
  ExerciseItem,
  WeekInfo,
} from '../types/gym';

interface FullWeekBoardProps {
  weekInfo: WeekInfo;
  selectedDay: DayKey;
  exercisesByDay: Record<DayKey, ExerciseItem[]>;
  dayCounts: Record<DayKey, { completed: number; total: number }>;
  onSelectDay: (day: DayKey) => void;
}

export function FullWeekBoard({
  weekInfo,
  selectedDay,
  exercisesByDay,
  dayCounts,
  onSelectDay,
}: FullWeekBoardProps) {
  return (
    <section aria-label="Full week schedule" className="space-y-3">
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Pura Hafta — Date par tap karein
        </h2>
        <span className="text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
          {weekInfo.daysUntilReset} {weekInfo.daysUntilReset === 1 ? 'din' : 'din'} baaki
        </span>
      </div>

      {/* All 7 days clearly visible with Date + Vaar + Workout + Photo thumbnail */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {DAY_ORDER.map((dayKey) => {
          const meta = DAY_META[dayKey];
          const date = weekInfo.datesByDay[dayKey];
          const counts = dayCounts[dayKey] || { completed: 0, total: 0 };
          const items = exercisesByDay[dayKey] || [];
          const isSelected = selectedDay === dayKey;
          const isToday = weekInfo.todayDayKey === dayKey;
          const isAllDone = counts.total > 0 && counts.completed === counts.total;
          const pct = counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;
          const thumbSrc =
            items[0]?.customImageUrl ||
            EXERCISE_IMAGES[items[0]?.imageKey || meta.defaultImageKey].src;

          return (
            <button
              key={dayKey}
              type="button"
              onClick={() => onSelectDay(dayKey)}
              aria-pressed={isSelected}
              className={`group flex items-center gap-3 rounded-2xl p-3 text-left transition-all duration-150 cursor-pointer xl:flex-col xl:items-start xl:gap-2.5 ${
                isSelected
                  ? 'glass-blue text-white'
                  : isAllDone
                  ? 'glass-blue-soft text-slate-900 hover:border-blue-400'
                  : 'glass-surface text-slate-900 hover:bg-white/85'
              }`}
            >
              {/* Mini workout preview photo */}
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-200 xl:h-auto xl:w-full xl:aspect-[16/10]">
                <img
                  src={thumbSrc}
                  alt={meta.focusTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                {isAllDone && (
                  <div className="absolute inset-0 flex items-center justify-center bg-blue-600/55">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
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
                        ? 'text-white'
                        : isToday
                        ? 'text-blue-700'
                        : isAllDone
                        ? 'text-blue-800'
                        : 'text-slate-900'
                    }`}
                  >
                    {meta.fullLabel}
                  </span>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isSelected
                        ? 'text-blue-100'
                        : isToday
                        ? 'text-blue-600'
                        : 'text-slate-600'
                    }`}
                  >
                    · {date.dayNum} {date.monthShort}
                  </span>
                  {isToday && (
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wide ${
                        isSelected ? 'text-white underline underline-offset-2' : 'text-blue-700'
                      }`}
                    >
                      Today
                    </span>
                  )}
                </div>

                <p
                  className={`mt-0.5 text-xs font-medium leading-snug truncate ${
                    isSelected ? 'text-blue-100' : 'text-slate-600'
                  }`}
                >
                  {meta.focusTitle}
                </p>

                <div className="mt-1.5 flex items-center gap-2">
                  <div
                    className={`h-1.5 flex-1 overflow-hidden rounded-full ${
                      isSelected ? 'bg-blue-400/50' : 'bg-slate-200/80'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        isSelected ? 'bg-white' : 'bg-blue-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                      isSelected
                        ? 'text-blue-50'
                        : isAllDone
                        ? 'text-blue-700'
                        : 'text-slate-600'
                    }`}
                  >
                    {counts.completed}/{counts.total}
                  </span>
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 xl:hidden ${
                  isSelected ? 'text-white' : 'text-slate-400'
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
