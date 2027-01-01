import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  DAY_META,
  DAY_ORDER,
  DayKey,
  EXERCISE_IMAGES,
  ExerciseInput,
  ExerciseItem,
  ImageKey,
} from '../types/gym';

interface ExerciseFormModalProps {
  isOpen: boolean;
  defaultDay: DayKey;
  editingExercise: ExerciseItem | null;
  onClose: () => void;
  onSave: (input: ExerciseInput, editingId?: string) => void;
}

const IMAGE_KEYS: ImageKey[] = [
  'chest',
  'incline_chest',
  'tricep_rope',
  'back',
  'seated_row',
  'legs',
  'leg_press',
  'rdl',
  'shoulders',
  'lateral_raise',
  'arms',
  'core',
];

export function ExerciseFormModal({
  isOpen,
  defaultDay,
  editingExercise,
  onClose,
  onSave,
}: ExerciseFormModalProps) {
  const [name, setName] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<DayKey>(defaultDay);
  const [muscleGroup, setMuscleGroup] = useState('');
  const [sets, setSets] = useState('3 sets');
  const [reps, setReps] = useState('10–12 reps');
  const [rest, setRest] = useState('60s rest');
  const [notes, setNotes] = useState('');
  const [imageKey, setImageKey] = useState<ImageKey>(DAY_META[defaultDay].defaultImageKey);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingExercise) {
      setName(editingExercise.name);
      setDayOfWeek(editingExercise.dayOfWeek);
      setMuscleGroup(editingExercise.muscleGroup);
      setSets(editingExercise.sets);
      setReps(editingExercise.reps);
      setRest(editingExercise.rest);
      setNotes(editingExercise.notes);
      setImageKey(editingExercise.imageKey);
      setCustomImageUrl(editingExercise.customImageUrl);
    } else {
      setName('');
      setDayOfWeek(defaultDay);
      setMuscleGroup(DAY_META[defaultDay].focusTitle.split(' ')[0]);
      setSets('3 sets');
      setReps('10–12 reps');
      setRest('60s rest');
      setNotes('');
      setImageKey(DAY_META[defaultDay].defaultImageKey);
      setCustomImageUrl('');
    }
    setError('');
  }, [isOpen, defaultDay, editingExercise]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter an exercise name.');
      return;
    }
    const cleanUrl = customImageUrl.trim();
    if (cleanUrl && !cleanUrl.startsWith('https://')) {
      setError('Custom photo link must start with https://');
      return;
    }
    onSave(
      {
        name: cleanName.slice(0, 100),
        dayOfWeek,
        muscleGroup: muscleGroup.trim().slice(0, 40) || 'General',
        sets: sets.trim().slice(0, 20) || '3 sets',
        reps: reps.trim().slice(0, 30) || '10 reps',
        rest: rest.trim().slice(0, 30),
        notes: notes.trim().slice(0, 240),
        imageKey,
        customImageUrl: cleanUrl.slice(0, 500),
      },
      editingExercise?.id
    );
    onClose();
  };

  const inputClass =
    'glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25';

  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
    >
      <div className="glass-modal max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-6 sm:rounded-2xl">
        {/* Mobile drag handle */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300/70 dark:bg-white/20 sm:hidden" />

        <div className="flex items-center justify-between gap-4">
          <h2 id="exercise-modal-title" className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            {editingExercise ? 'Edit Exercise' : 'Add Exercise'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className={labelClass}>Exercise name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Incline Barbell Press"
              maxLength={100}
              required
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Day</label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value as DayKey)}
                className={inputClass}
              >
                {DAY_ORDER.map((key) => (
                  <option
                    key={key}
                    value={key}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                  >
                    {DAY_META[key].fullLabel}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Target muscle</label>
              <input
                type="text"
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value)}
                placeholder="Chest, Lats, Quads..."
                maxLength={40}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Sets</label>
              <input
                type="text"
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                placeholder="4 sets"
                maxLength={20}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Reps</label>
              <input
                type="text"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="10–12 reps"
                maxLength={30}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Rest</label>
              <input
                type="text"
                value={rest}
                onChange={(e) => setRest(e.target.value)}
                placeholder="60s rest"
                maxLength={30}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Choose workout photo</label>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {IMAGE_KEYS.map((key) => {
                const img = EXERCISE_IMAGES[key];
                const active = imageKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setImageKey(key)}
                    className={`relative overflow-hidden rounded-xl border-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-blue-500 ring-2 ring-blue-500/30'
                        : 'border-white/50 dark:border-white/15 hover:border-blue-300'
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.label}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="bg-gradient-to-t from-black/75 to-transparent px-2 py-1 absolute inset-x-0 bottom-0">
                      <span className="text-[11px] font-medium text-white">{img.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={labelClass}>Optional custom photo URL (https://)</label>
            <input
              type="url"
              value={customImageUrl}
              onChange={(e) => setCustomImageUrl(e.target.value)}
              placeholder="https://example.com/exercise-photo.jpg"
              maxLength={500}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Form tip / note</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              maxLength={240}
              placeholder="Keep your back flat and control every rep."
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="glass-surface glass-surface-hover min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="glass-blue min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold text-white hover:brightness-110 transition-all cursor-pointer"
            >
              {editingExercise ? 'Save Changes' : 'Add Exercise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
