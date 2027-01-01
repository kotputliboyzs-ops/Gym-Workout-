import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Camera,
  Plus,
  Ruler,
  Scale,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computePersonalRecords, todayIsoDate } from '../lib/fitproStore';
import { tr } from '../lib/i18n';
import {
  AppLanguage,
  MeasurementEntry,
  ProgressPhotoItem,
  WeightEntry,
  WorkoutSessionRecord,
} from '../types/fitpro';
import { DAY_META, DAY_ORDER, DayKey, WeeklyLogRecord } from '../types/gym';
import { HistoryView } from './HistoryView';

interface ProgressViewProps {
  language: AppLanguage;
  currentWeekKey: string;
  weekLogs: Record<string, WeeklyLogRecord>;
  exercisesCount: number;
  dayCounts: Record<DayKey, { completed: number; total: number }>;
  sessions: WorkoutSessionRecord[];
  weights: WeightEntry[];
  measurements: MeasurementEntry[];
  photos: ProgressPhotoItem[];
  streak: number;
  onAddWeight: (weightKg: number) => void;
  onAddMeasurement: (entry: Omit<MeasurementEntry, 'id' | 'dateIso'>) => void;
  onAddPhoto: (photo: ProgressPhotoItem) => void;
  onDeletePhoto: (id: string) => void;
}

export function ProgressView({
  language,
  currentWeekKey,
  weekLogs,
  exercisesCount,
  dayCounts,
  sessions,
  weights,
  measurements,
  photos,
  streak,
  onAddWeight,
  onAddMeasurement,
  onAddPhoto,
  onDeletePhoto,
}: ProgressViewProps) {
  const [weightInput, setWeightInput] = useState('');
  const [chest, setChest] = useState('');
  const [arms, setArms] = useState('');
  const [waist, setWaist] = useState('');
  const [thighs, setThighs] = useState('');
  const [shoulders, setShoulders] = useState('');
  const [photoNote, setPhotoNote] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const prs = useMemo(() => computePersonalRecords(sessions), [sessions]);

  const weeklyBarData = useMemo(
    () =>
      DAY_ORDER.map((dk) => ({
        day: DAY_META[dk].shortLabel,
        done: dayCounts[dk]?.completed ?? 0,
        planned: dayCounts[dk]?.total ?? 0,
      })),
    [dayCounts]
  );

  const monthlyStats = useMemo(() => {
    const map = new Map<string, number>();
    sessions.forEach((s) => {
      const month = s.dateIso.slice(0, 7);
      map.set(month, (map.get(month) || 0) + s.totalVolumeKg);
    });
    return Array.from(map.entries())
      .sort()
      .slice(-6)
      .map(([month, volume]) => ({ month, volume }));
  }, [sessions]);

  const latestWeight = weights.length > 0 ? weights[weights.length - 1].weightKg : null;
  const firstWeight = weights.length > 1 ? weights[0].weightKg : null;
  const weightDelta =
    latestWeight !== null && firstWeight !== null
      ? Number((latestWeight - firstWeight).toFixed(1))
      : null;

  const latestMeasurement =
    measurements.length > 0 ? measurements[measurements.length - 1] : null;

  const milestones = [
    { label: 'First Workout Logged', done: sessions.length >= 1 },
    { label: '3-Day Consistency Streak', done: streak >= 3 },
    { label: '7-Day Iron Streak', done: streak >= 7 },
    { label: '5 Live Sessions Completed', done: sessions.length >= 5 },
    { label: 'First Personal Record (PR)', done: prs.length >= 1 },
    { label: 'Body Weight Check-In', done: weights.length >= 1 },
  ];

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(weightInput);
    if (!Number.isFinite(num) || num < 20 || num > 300) return;
    onAddWeight(Number(num.toFixed(1)));
    setWeightInput('');
  };

  const handleLogMeasurements = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = {
      chestCm: parseFloat(chest) || 0,
      armsCm: parseFloat(arms) || 0,
      waistCm: parseFloat(waist) || 0,
      thighsCm: parseFloat(thighs) || 0,
      shouldersCm: parseFloat(shoulders) || 0,
    };
    if (Object.values(entry).every((v) => v <= 0)) return;
    onAddMeasurement(entry);
    setChest('');
    setArms('');
    setWaist('');
    setThighs('');
    setShoulders('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        onAddPhoto({
          id: `ph-${Date.now()}`,
          dateIso: todayIsoDate(),
          note: photoNote.trim() || 'Progress check-in',
          dataUrl,
        });
        setPhotoNote('');
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <section className="glass-surface rounded-3xl p-5">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {tr(language, 'progressTitle')}
        </h1>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-3.5">
            <p className="text-[11px] font-medium text-slate-400">Sessions</p>
            <p className="mt-1 font-display text-2xl font-bold text-accent tabular-nums">
              {sessions.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-3.5">
            <p className="text-[11px] font-medium text-slate-400">Streak</p>
            <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
              {streak}d
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-3.5">
            <p className="text-[11px] font-medium text-slate-400">PRs Set</p>
            <p className="mt-1 font-display text-2xl font-bold text-amber-400 tabular-nums">
              {prs.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-3.5">
            <p className="text-[11px] font-medium text-slate-400">Latest Weight</p>
            <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
              {latestWeight !== null ? `${latestWeight} kg` : '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Weekly Exercise Completion Chart */}
        <section className="glass-surface rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Weekly Activity (Done vs Planned)
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0F0C',
                    border: '1px solid rgba(74,222,128,0.35)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="planned" fill="rgba(148,163,184,0.28)" radius={[6, 6, 0, 0]} name="Planned" />
                <Bar dataKey="done" fill="#22C55E" radius={[6, 6, 0, 0]} name="Done" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Body Weight Trend Chart */}
        <section className="glass-surface rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-accent" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Body Weight Tracking
              </h2>
            </div>
            {weightDelta !== null && (
              <span className="text-xs font-bold text-accent tabular-nums">
                {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
              </span>
            )}
          </div>

          <form onSubmit={handleLogWeight} className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              min="20"
              max="300"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Today's weight (kg)"
              className="glass-input h-10 flex-1 rounded-xl px-3 text-xs tabular-nums text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="glass-accent inline-flex h-10 items-center gap-1 rounded-xl px-4 text-xs font-bold cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Log
            </button>
          </form>

          {weights.length < 2 ? (
            <p className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              Log at least 2 weight check-ins to plot your trend line.
            </p>
          ) : (
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weights.slice(-14)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="dateIso" tickFormatter={(v) => String(v).slice(5)} stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} stroke="#94A3B8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A0F0C',
                      border: '1px solid rgba(74,222,128,0.35)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Line type="monotone" dataKey="weightKg" stroke="#4ADE80" strokeWidth={2.5} dot={{ r: 3 }} name="kg" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Monthly Volume Chart */}
      {monthlyStats.length > 0 && (
        <section className="glass-surface rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Monthly Training Volume (kg)
          </h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0F0C',
                    border: '1px solid rgba(74,222,128,0.35)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="volume" fill="#4ADE80" radius={[6, 6, 0, 0]} name="Volume (kg)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Body Measurements & PRs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="glass-surface rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Body Measurements (cm)
            </h2>
          </div>

          {latestMeasurement && (
            <div className="grid grid-cols-5 gap-1.5 text-center text-[11px]">
              {[
                ['Chest', latestMeasurement.chestCm],
                ['Arms', latestMeasurement.armsCm],
                ['Waist', latestMeasurement.waistCm],
                ['Thighs', latestMeasurement.thighsCm],
                ['Shoulders', latestMeasurement.shouldersCm],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-xl bg-white/5 p-2">
                  <p className="text-slate-400">{label}</p>
                  <p className="mt-0.5 font-bold text-accent tabular-nums">
                    {Number(val) > 0 ? val : '—'}
                  </p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleLogMeasurements} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            <input type="number" step="0.5" placeholder="Chest" value={chest} onChange={(e) => setChest(e.target.value)} className="glass-input h-9 rounded-lg px-2 text-xs text-white" />
            <input type="number" step="0.5" placeholder="Arms" value={arms} onChange={(e) => setArms(e.target.value)} className="glass-input h-9 rounded-lg px-2 text-xs text-white" />
            <input type="number" step="0.5" placeholder="Waist" value={waist} onChange={(e) => setWaist(e.target.value)} className="glass-input h-9 rounded-lg px-2 text-xs text-white" />
            <input type="number" step="0.5" placeholder="Thighs" value={thighs} onChange={(e) => setThighs(e.target.value)} className="glass-input h-9 rounded-lg px-2 text-xs text-white" />
            <input type="number" step="0.5" placeholder="Shldrs" value={shoulders} onChange={(e) => setShoulders(e.target.value)} className="glass-input h-9 rounded-lg px-2 text-xs text-white" />
            <button type="submit" className="glass-accent col-span-3 h-9 rounded-xl text-xs font-bold sm:col-span-5 cursor-pointer">
              Save Measurements
            </button>
          </form>
        </section>

        <section className="glass-surface rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Personal Records (PRs)
            </h2>
          </div>
          {prs.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Complete a Live Workout session with weights to record PRs automatically.
            </p>
          ) : (
            <div className="space-y-2">
              {prs.slice(0, 6).map((p) => (
                <div
                  key={p.exerciseName}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/15 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {p.exerciseName}
                  </span>
                  <span className="font-bold text-amber-400 tabular-nums">
                    {p.bestWeightKg} kg × {p.repsAtBest}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Progress Photo Gallery */}
      <section className="glass-surface rounded-3xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Progress Photo Gallery
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={photoNote}
              onChange={(e) => setPhotoNote(e.target.value)}
              placeholder="Note (e.g. Week 4)"
              className="glass-input h-9 w-36 rounded-lg px-2.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="glass-accent inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Photo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>
        </div>

        {photos.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Upload your own progress photos (saved privately on this device).
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((ph) => (
              <div key={ph.id} className="group relative overflow-hidden rounded-2xl border border-white/10">
                <img src={ph.dataUrl} alt={ph.note} className="aspect-[3/4] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2.5">
                  <p className="text-[11px] font-semibold text-white truncate">{ph.note}</p>
                  <p className="text-[10px] text-accent tabular-nums">{ph.dateIso}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePhoto(ph.id)}
                  aria-label="Delete progress photo"
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Milestones */}
      <section className="glass-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-accent" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Personal Milestones
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {milestones.map((m) => (
            <div
              key={m.label}
              className={`rounded-2xl border p-3 text-xs font-semibold ${
                m.done
                  ? 'glass-accent-soft border-accent text-accent'
                  : 'border-white/10 bg-black/15 text-slate-500 dark:text-slate-400'
              }`}
            >
              {m.done ? '✓ ' : '○ '}
              {m.label}
            </div>
          ))}
        </div>
      </section>

      {/* Weekly Log History */}
      <HistoryView
        currentWeekKey={currentWeekKey}
        weekLogs={weekLogs}
        exercises={Array.from({ length: exercisesCount }, (_, i) => ({
          id: `stub-${i}`,
          name: '',
          dayOfWeek: 'mon',
          muscleGroup: '',
          sets: '',
          reps: '',
          rest: '',
          notes: '',
          imageKey: 'chest',
          customImageUrl: '',
          sortOrder: i,
        }))}
      />
    </div>
  );
}
