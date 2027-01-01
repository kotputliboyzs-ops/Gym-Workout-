import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  computePersonalRecords,
  getPreviousPerformance,
  todayIsoDate,
} from '../lib/fitproStore';
import {
  AppLanguage,
  LiveExerciseLog,
  WorkoutSessionRecord,
} from '../types/fitpro';
import { DAY_META, DAY_ORDER, DayKey, ExerciseItem } from '../types/gym';
import { tr } from '../lib/i18n';

interface LiveWorkoutViewProps {
  language: AppLanguage;
  selectedDay: DayKey;
  exercisesByDay: Record<DayKey, ExerciseItem[]>;
  sessions: WorkoutSessionRecord[];
  onFinishSession: (record: WorkoutSessionRecord) => void;
}

function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function playBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  } catch {
    // ignore audio block
  }
}

export function LiveWorkoutView({
  language,
  selectedDay,
  exercisesByDay,
  sessions,
  onFinishSession,
}: LiveWorkoutViewProps) {
  const [dayKey, setDayKey] = useState<DayKey>(selectedDay);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [logs, setLogs] = useState<LiveExerciseLog[]>([]);

  // Rest timer state
  const [restSeconds, setRestSeconds] = useState(60);
  const [restLeft, setRestLeft] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const beepedRef = useRef(false);

  const buildInitialLogs = (dk: DayKey): LiveExerciseLog[] => {
    const list = exercisesByDay[dk] || [];
    return list.map((ex) => ({
      exerciseId: ex.id,
      name: ex.name,
      imageKey: ex.imageKey,
      muscleGroup: ex.muscleGroup,
      sets: [
        { id: `${ex.id}-s1`, weightKg: '', reps: '10', done: false },
        { id: `${ex.id}-s2`, weightKg: '', reps: '10', done: false },
        { id: `${ex.id}-s3`, weightKg: '', reps: '10', done: false },
      ],
    }));
  };

  useEffect(() => {
    if (!running) {
      setDayKey(selectedDay);
      setLogs(buildInitialLogs(selectedDay));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDay]);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!restRunning || restLeft <= 0) return;
    const t = window.setInterval(() => {
      setRestLeft((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          if (!beepedRef.current) {
            beepedRef.current = true;
            playBeep();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [restRunning, restLeft]);

  const startRestTimer = (seconds: number) => {
    beepedRef.current = false;
    setRestSeconds(seconds);
    setRestLeft(seconds);
    setRestRunning(true);
  };

  const handleStart = () => {
    if (logs.length === 0) setLogs(buildInitialLogs(dayKey));
    setElapsedSec(0);
    setRunning(true);
  };

  const handleSwitchDay = (dk: DayKey) => {
    setDayKey(dk);
    setLogs(buildInitialLogs(dk));
    setRunning(false);
    setElapsedSec(0);
  };

  const updateSet = (exIdx: number, setIdx: number, patch: Partial<{ weightKg: string; reps: string; done: boolean }>) => {
    setLogs((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((st, si) => {
            if (si !== setIdx) return st;
            const next = { ...st, ...patch };
            if (patch.done === true && !st.done) {
              startRestTimer(restSeconds);
            }
            return next;
          }),
        };
      })
    );
  };

  const addSet = (exIdx: number) => {
    setLogs((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `${ex.exerciseId}-s${Date.now()}`,
              weightKg: last?.weightKg || '',
              reps: last?.reps || '10',
              done: false,
            },
          ],
        };
      })
    );
  };

  const removeSet = (exIdx: number, setIdx: number) => {
    setLogs((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        return { ...ex, sets: ex.sets.filter((_, si) => si !== setIdx) };
      })
    );
  };

  const handleFinish = () => {
    const existingPRs = new Map(
      computePersonalRecords(sessions).map((p) => [p.exerciseName.toLowerCase(), p.bestWeightKg])
    );

    let totalVolumeKg = 0;
    let completedSets = 0;
    const prsHit: string[] = [];

    logs.forEach((ex) => {
      let sessionMax = 0;
      ex.sets.forEach((st) => {
        if (!st.done) return;
        completedSets++;
        const w = parseFloat(st.weightKg) || 0;
        const r = parseInt(st.reps, 10) || 0;
        totalVolumeKg += w * r;
        if (w > sessionMax) sessionMax = w;
      });
      const prevBest = existingPRs.get(ex.name.toLowerCase()) ?? 0;
      if (sessionMax > prevBest && sessionMax > 0) {
        prsHit.push(`${ex.name}: ${sessionMax} kg`);
      }
    });

    const record: WorkoutSessionRecord = {
      id: `sess-${Date.now()}`,
      dateIso: todayIsoDate(),
      dayKey,
      title: DAY_META[dayKey].focusTitle,
      durationSec: Math.max(elapsedSec, 60),
      totalVolumeKg: Math.round(totalVolumeKg),
      completedSets,
      exercises: logs,
      prsHit,
    };

    onFinishSession(record);
    setRunning(false);
    setElapsedSec(0);
    setRestRunning(false);
    setRestLeft(0);
  };

  const doneSetsTotal = logs.reduce(
    (sum, ex) => sum + ex.sets.filter((st) => st.done).length,
    0
  );

  return (
    <div className="space-y-4">
      {/* Live Session Header Card */}
      <section className="glass-surface rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-accent">
              {running ? 'Session In Progress' : 'Live Workout Tracker'}
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {DAY_META[dayKey].fullLabel} · {DAY_META[dayKey].focusTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="glass-surface inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-sm font-bold text-accent tabular-nums">
              <Clock className="h-4 w-4" />
              {formatClock(elapsedSec)}
            </span>
            {!running ? (
              <button
                type="button"
                onClick={handleStart}
                className="glass-accent inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Start
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="glass-accent inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold cursor-pointer"
              >
                <Check className="h-4 w-4 stroke-[3]" />
                {tr(language, 'finishWorkout')}
              </button>
            )}
          </div>
        </div>

        {/* Select Day before starting */}
        {!running && (
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {DAY_ORDER.map((dk) => (
              <button
                key={dk}
                type="button"
                onClick={() => handleSwitchDay(dk)}
                className={`min-h-[34px] shrink-0 rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                  dayKey === dk
                    ? 'glass-accent'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-white/10'
                }`}
              >
                {DAY_META[dk].shortLabel}
              </button>
            ))}
          </div>
        )}

        {/* Automatic Rest Timer Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {tr(language, 'restTimer')}:
            </span>
            <span className="font-mono text-base font-bold text-accent tabular-nums">
              {restLeft > 0 ? formatClock(restLeft) : `${restSeconds}s`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[30, 60, 90, 120].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => startRestTimer(sec)}
                className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold cursor-pointer ${
                  restSeconds === sec && restLeft > 0
                    ? 'glass-accent'
                    : 'glass-surface text-slate-700 dark:text-slate-200'
                }`}
              >
                {sec}s
              </button>
            ))}
            {restLeft > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setRestRunning((p) => !p)}
                  aria-label="Pause or resume rest timer"
                  className="glass-surface flex h-8 w-8 items-center justify-center rounded-lg text-slate-800 dark:text-white cursor-pointer"
                >
                  {restRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestRunning(false);
                    setRestLeft(0);
                  }}
                  aria-label="Reset rest timer"
                  className="glass-surface flex h-8 w-8 items-center justify-center rounded-lg text-slate-800 dark:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Exercise Set Logger Cards */}
      <div className="space-y-3">
        {logs.map((ex, exIdx) => {
          const prevPerf = getPreviousPerformance(sessions, ex.name);
          return (
            <section key={ex.exerciseId} className="glass-surface rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {exIdx + 1}. {ex.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {prevPerf ? `Previous: ${prevPerf}` : 'First logged session for this lift'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addSet(exIdx)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Set
                </button>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-[44px_1fr_1fr_44px_34px] gap-2 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <span>Set</span>
                  <span>Weight (kg)</span>
                  <span>Reps</span>
                  <span className="text-center">Done</span>
                  <span />
                </div>

                {ex.sets.map((st, setIdx) => (
                  <div
                    key={st.id}
                    className={`grid grid-cols-[44px_1fr_1fr_44px_34px] items-center gap-2 rounded-xl px-1.5 py-1.5 transition-colors ${
                      st.done ? 'glass-accent-soft' : ''
                    }`}
                  >
                    <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300 pl-1">
                      #{setIdx + 1}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      inputMode="decimal"
                      value={st.weightKg}
                      onChange={(e) => updateSet(exIdx, setIdx, { weightKg: e.target.value })}
                      placeholder="kg"
                      className="glass-input h-10 w-full rounded-lg px-2.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                    />
                    <input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      value={st.reps}
                      onChange={(e) => updateSet(exIdx, setIdx, { reps: e.target.value })}
                      placeholder="reps"
                      className="glass-input h-10 w-full rounded-lg px-2.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => updateSet(exIdx, setIdx, { done: !st.done })}
                      aria-label={`Mark set ${setIdx + 1} done`}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                        st.done
                          ? 'glass-accent'
                          : 'border-white/20 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Check className="h-4 w-4 stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSet(exIdx, setIdx)}
                      aria-label="Remove set"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Bottom Finish Bar */}
      {logs.length > 0 && (
        <div className="glass-surface flex items-center justify-between gap-3 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            {doneSetsTotal} sets completed
          </p>
          <button
            type="button"
            onClick={handleFinish}
            className="glass-accent inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold cursor-pointer"
          >
            <Check className="h-4 w-4 stroke-[3]" />
            {tr(language, 'finishWorkout')}
          </button>
        </div>
      )}

      {/* Recent Logged Sessions */}
      {sessions.length > 0 && (
        <section className="glass-surface rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Recent Live Sessions
          </h3>
          <div className="space-y-2">
            {sessions.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/15 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{s.title}</p>
                  <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {s.dateIso} · {formatClock(s.durationSec)} · {s.completedSets} sets
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-bold text-accent">{s.totalVolumeKg.toLocaleString()} kg vol</p>
                  {s.prsHit.length > 0 && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                      <Trophy className="h-3 w-3" />
                      {s.prsHit.length} PR
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
