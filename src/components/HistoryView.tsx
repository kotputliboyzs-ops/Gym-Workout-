import { Calendar, Check } from 'lucide-react';
import { formatWeekRangeLabel } from '../lib/weekUtils';
import { ExerciseItem, WeeklyLogRecord } from '../types/gym';

interface HistoryViewProps {
  currentWeekKey: string;
  weekLogs: Record<string, WeeklyLogRecord>;
  exercises: ExerciseItem[];
}

export function HistoryView({
  currentWeekKey,
  weekLogs,
  exercises,
}: HistoryViewProps) {
  const exerciseById = new Map(exercises.map((e) => [e.id, e]));
  const records = Object.values(weekLogs).sort((a, b) =>
    b.weekKey.localeCompare(a.weekKey)
  );

  return (
    <section aria-label="Weekly history" className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Pichle Hafton Ka Record
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Har <strong className="font-semibold text-slate-900 dark:text-white">Monday</strong> naya hafta fresh start hota hai aur pichla data yahan save rehta hai.
        </p>
      </div>

      {records.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100/80 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
            <Calendar className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
            Abhi koi record nahi hai
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            This Week mein jaakar apni exercise par blue tick lagayein.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {records.map((log) => {
            const isCurrent = log.weekKey === currentWeekKey;
            const total = log.totalPlanned || exercises.length;
            const count = log.completedIds.length;
            const pct = total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;
            const rangeText =
              log.weekStart && log.weekEnd
                ? formatWeekRangeLabel(log.weekStart, log.weekEnd)
                : log.weekKey;

            return (
              <article key={log.weekKey} className="glass-surface rounded-2xl p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                      {log.weekKey}
                      {isCurrent ? ' · Is hafte ka' : ''}
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {rangeText}
                    </h2>
                  </div>

                  <p className="font-display text-xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                    {pct}%{' '}
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      ({count}/{total})
                    </span>
                  </p>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/75 dark:bg-white/15">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {count > 0 && (
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/60 dark:border-white/10 pt-3">
                    {log.completedIds.slice(0, 12).map((id) => {
                      const ex = exerciseById.get(id);
                      if (!ex) return null;
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                        >
                          <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 stroke-[3]" />
                          {ex.name}
                        </span>
                      );
                    })}
                    {count > 12 && (
                      <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        +{count - 12} aur
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
