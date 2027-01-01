import { useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, Check, Dumbbell, Pencil, Trash2 } from 'lucide-react';
import { getExerciseGuide } from '../lib/exerciseGuides';
import {
  EXERCISE_IMAGES,
  ExerciseItem,
  FitnessLevel,
  LEVEL_LABELS,
} from '../types/gym';

interface ExerciseCardProps {
  exercise: ExerciseItem;
  completed: boolean;
  level: FitnessLevel;
  orderNumber?: number;
  roleLabel?: string;
  onToggle: (id: string) => void;
  onOpenGuide: (exercise: ExerciseItem) => void;
  onEdit: (exercise: ExerciseItem) => void;
  onDelete: (id: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function ExerciseCard({
  exercise,
  completed,
  level,
  orderNumber,
  roleLabel,
  onToggle,
  onOpenGuide,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}: ExerciseCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const fallbackMeta = EXERCISE_IMAGES[exercise.imageKey] || EXERCISE_IMAGES.chest;
  const imgSrc =
    !imgFailed && exercise.customImageUrl ? exercise.customImageUrl : fallbackMeta.src;

  const guide = getExerciseGuide(exercise);
  const levelPlan = guide.levels[level];

  return (
    <article
      className={`group flex flex-col rounded-2xl overflow-hidden transition-all duration-200 ${
        completed
          ? 'glass-accent'
          : 'glass-surface glass-surface-hover text-slate-900 dark:text-white'
      }`}
    >
      {/* Clear Exercise Photo (tapping photo also ticks) */}
      <button
        type="button"
        onClick={() => onToggle(exercise.id)}
        aria-label={completed ? `Untick ${exercise.name}` : `Tick ${exercise.name} done`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200/70 dark:bg-black/50 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-inset cursor-pointer"
      >
        {!imgFailed || (exercise.customImageUrl && imgSrc === fallbackMeta.src) ? (
          <img
            src={imgSrc}
            alt={exercise.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-300 ${
              completed ? 'scale-[1.02] brightness-90 saturate-90' : 'group-hover:scale-[1.03]'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-950/60 to-black text-slate-300">
            <Dumbbell className="h-9 w-9 stroke-[1.75]" />
            <span className="mt-2 text-xs font-medium">{exercise.muscleGroup}</span>
          </div>
        )}

        {completed && (
          <div
            className="absolute inset-0 bg-black/25 transition-opacity duration-200"
            aria-hidden="true"
          />
        )}

        <div
          className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/40 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Corner Tick Circle */}
        <span
          className={`absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-150 ${
            completed
              ? 'bg-black/85 border-white text-accent shadow-md'
              : 'bg-white/75 dark:bg-black/55 backdrop-blur-sm border-white/85 text-transparent'
          }`}
          aria-hidden="true"
        >
          <Check className={`h-5 w-5 stroke-[3] ${completed ? 'opacity-100' : 'opacity-0'}`} />
        </span>
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {orderNumber !== undefined && roleLabel && (
              <p
                className={`text-[10px] font-bold uppercase tracking-wider tabular-nums ${
                  completed ? 'opacity-80' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                #{orderNumber} · {roleLabel}
              </p>
            )}
            <h3
              className={`font-display text-lg font-bold leading-snug tracking-tight ${
                orderNumber !== undefined && roleLabel ? 'mt-0.5' : ''
              }`}
            >
              {exercise.name}
            </h3>
            <p
              className={`mt-0.5 text-xs font-semibold tabular-nums ${
                completed ? 'opacity-90' : 'text-accent'
              }`}
            >
              {LEVEL_LABELS[level]} · {levelPlan.sets} · {levelPlan.reps}
            </p>
            <p
              className={`mt-0.5 text-[11px] font-medium tabular-nums ${
                completed ? 'opacity-80' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {exercise.muscleGroup} · {levelPlan.rest}
            </p>
          </div>

          <div className="flex shrink-0 items-center">
            {onMoveUp && (
              <button
                type="button"
                onClick={onMoveUp}
                aria-label={`Move ${exercise.name} up`}
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  completed ? 'hover:bg-black/15' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            )}
            {onMoveDown && (
              <button
                type="button"
                onClick={onMoveDown}
                aria-label={`Move ${exercise.name} down`}
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  completed ? 'hover:bg-black/15' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onEdit(exercise)}
              aria-label={`Edit ${exercise.name}`}
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                completed ? 'hover:bg-black/15' : 'text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(exercise.id)}
              aria-label={`Delete ${exercise.name}`}
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                completed ? 'hover:bg-black/15' : 'text-slate-400 hover:bg-red-500/20 hover:text-red-300'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <p
          className={`mt-2 line-clamp-1 text-xs ${
            completed ? 'opacity-85' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {levelPlan.tip}
        </p>

        {/* Action Row */}
        <div className="mt-auto flex items-center gap-2 pt-3.5">
          <button
            type="button"
            onClick={() => onOpenGuide(exercise)}
            className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer ${
              completed
                ? 'bg-black/20 border border-black/20 hover:bg-black/30'
                : 'glass-surface glass-surface-hover text-slate-800 dark:text-slate-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Guide
          </button>

          <button
            type="button"
            onClick={() => onToggle(exercise.id)}
            aria-pressed={completed}
            className={`flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
              completed
                ? 'bg-black/85 text-white hover:bg-black'
                : 'bg-white/10 text-slate-900 dark:text-white border border-white/15 hover:border-accent hover:text-accent'
            }`}
          >
            <Check className="h-4 w-4 stroke-[3]" />
            {completed ? 'Completed' : 'Mark Done'}
          </button>
        </div>
      </div>
    </article>
  );
}
