import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { WorkoutSessionRecord } from '../types/fitpro';

interface FitnessCalendarViewProps {
  sessions: WorkoutSessionRecord[];
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function FitnessCalendarView({ sessions }: FitnessCalendarViewProps) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, WorkoutSessionRecord[]>();
    sessions.forEach((s) => {
      const list = map.get(s.dateIso) || [];
      list.push(s);
      map.set(s.dateIso, list);
    });
    return map;
  }, [sessions]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayJs = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
  const leadingBlanks = (firstDayJs + 6) % 7; // Mon-first

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  const [selectedIso, setSelectedIso] = useState(todayIso);
  const selectedSessions = sessionsByDate.get(selectedIso) || [];

  const activeThisMonth = Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return sessionsByDate.has(iso);
  }).filter(Boolean).length;

  return (
    <section className="glass-surface rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {monthLabel}
          </h2>
          <p className="text-xs text-accent tabular-nums">
            {activeThisMonth} active workout days logged this month
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            aria-label="Previous month"
            className="glass-surface flex h-9 w-9 items-center justify-center rounded-xl text-slate-800 dark:text-white cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            aria-label="Next month"
            className="glass-surface flex h-9 w-9 items-center justify-center rounded-xl text-slate-800 dark:text-white cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: leadingBlanks }).map((_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const d = i + 1;
          const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const hasWorkout = sessionsByDate.has(iso);
          const isToday = iso === todayIso;
          const isSelected = iso === selectedIso;

          return (
            <button
              key={iso}
              type="button"
              onClick={() => setSelectedIso(iso)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                isSelected
                  ? 'glass-accent'
                  : hasWorkout
                  ? 'glass-accent-soft text-accent border border-accent'
                  : isToday
                  ? 'border border-accent/60 text-slate-900 dark:text-white'
                  : 'bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-white/10'
              }`}
            >
              <span>{d}</span>
              {hasWorkout && !isSelected && (
                <Flame className="h-2.5 w-2.5 text-accent" />
              )}
            </button>
          );
        })}
      </div>

      <div className="border-t border-white/10 pt-3">
        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
          {selectedIso}
        </p>
        {selectedSessions.length === 0 ? (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            No live workout session recorded on this date.
          </p>
        ) : (
          <div className="mt-2 space-y-2">
            {selectedSessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/15 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-slate-900 dark:text-white">{s.title}</span>
                <span className="font-semibold text-accent tabular-nums">
                  {s.completedSets} sets · {s.totalVolumeKg} kg
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
