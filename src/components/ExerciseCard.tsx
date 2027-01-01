import { useState } from 'react';
import { Check, Dumbbell, Pencil, Trash2 } from 'lucide-react';
import { EXERCISE_IMAGES, ExerciseItem } from '../types/gym';

interface ExerciseCardProps {
  exercise: ExerciseItem;
  completed: boolean;
  onToggle: (id: string) => void;
  onEdit: (exercise: ExerciseItem) => void;
  onDelete: (id: string) => void;
}

export function ExerciseCard({
  exercise,
  completed,
  onToggle,
  onEdit,
  onDelete,
}: ExerciseCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const fallbackMeta = EXERCISE_IMAGES[exercise.imageKey] || EXERCISE_IMAGES.chest;
  const imgSrc =
    !imgFailed && exercise.customImageUrl ? exercise.customImageUrl : fallbackMeta.src;

  const metaParts = [exercise.sets, exercise.reps].filter(
    (part) => part && part.trim() !== '' && part.trim() !== '—'
  );

  return (
    <article
      className={`group flex flex-col rounded-2xl overflow-hidden transition-all duration-200 ${
        completed
          ? 'glass-blue text-white'
          : 'glass-surface text-slate-900 hover:bg-white/85'
      }`}
    >
      {/* Clear Exercise Photo (tapping photo also ticks blue) */}
      <button
        type="button"
        onClick={() => onToggle(exercise.id)}
        aria-label={completed ? `Untick ${exercise.name}` : `Tick ${exercise.name} done`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200/70 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset cursor-pointer"
      >
        {!imgFailed || (exercise.customImageUrl && imgSrc === fallbackMeta.src) ? (
          <img
            src={imgSrc}
            alt={exercise.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-300 ${
              completed ? 'scale-[1.02] brightness-90 saturate-75' : 'group-hover:scale-[1.03]'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-slate-200 text-slate-500">
            <Dumbbell className="h-9 w-9 stroke-[1.75]" />
            <span className="mt-2 text-xs font-medium">{exercise.muscleGroup}</span>
          </div>
        )}

        {completed && (
          <div
            className="absolute inset-0 bg-blue-700/35 transition-opacity duration-200"
            aria-hidden="true"
          />
        )}

        <div
          className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Corner Tick Circle */}
        <span
          className={`absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-150 ${
            completed
              ? 'bg-white border-white text-blue-600 shadow-md'
              : 'bg-white/80 backdrop-blur-sm border-white text-transparent'
          }`}
          aria-hidden="true"
        >
          <Check className={`h-5 w-5 stroke-[3] ${completed ? 'opacity-100' : 'opacity-0'}`} />
        </span>
      </button>

      {/* Clean Simple Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3
              className={`font-display text-lg font-semibold leading-snug tracking-tight ${
                completed ? 'text-white' : 'text-slate-900'
              }`}
            >
              {exercise.name}
            </h3>
            <p
              className={`mt-0.5 text-xs font-medium tabular-nums ${
                completed ? 'text-blue-100' : 'text-slate-600'
              }`}
            >
              {exercise.muscleGroup}
              {metaParts.map((part, idx) => (
                <span key={`${part}-${idx}`}>
                  <span aria-hidden="true" className="mx-1.5 opacity-60">
                    ·
                  </span>
                  {part}
                </span>
              ))}
            </p>
          </div>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => onEdit(exercise)}
              aria-label={`Edit ${exercise.name}`}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                completed
                  ? 'text-blue-100 hover:bg-white/15 hover:text-white'
                  : 'text-slate-400 hover:bg-white hover:text-slate-700'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(exercise.id)}
              aria-label={`Delete ${exercise.name}`}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                completed
                  ? 'text-blue-100 hover:bg-white/15 hover:text-white'
                  : 'text-slate-400 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Big One-Tap Blue Tick Button */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => onToggle(exercise.id)}
            aria-pressed={completed}
            className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
              completed
                ? 'bg-white text-blue-700 shadow-sm hover:bg-blue-50'
                : 'bg-slate-900/90 text-white hover:bg-blue-600'
            }`}
          >
            <Check
              className={`h-4 w-4 stroke-[3] ${
                completed ? 'text-blue-600' : 'text-white/75'
              }`}
            />
            {completed ? 'Ho Gaya — Blue Ticked' : 'Tick Karein (Done)'}
          </button>
        </div>
      </div>
    </article>
  );
}
