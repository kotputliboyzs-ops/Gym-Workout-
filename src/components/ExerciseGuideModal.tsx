import { useEffect, useState } from 'react';
import { AlertCircle, Check, Dumbbell, ExternalLink, X } from 'lucide-react';
import { getExerciseGuide } from '../lib/exerciseGuides';
import {
  EXERCISE_IMAGES,
  ExerciseItem,
  FitnessLevel,
  LEVEL_LABELS,
} from '../types/gym';

interface ExerciseGuideModalProps {
  exercise: ExerciseItem | null;
  completed: boolean;
  activeLevel: FitnessLevel;
  onClose: () => void;
  onToggleComplete: (id: string) => void;
}

const LEVELS: FitnessLevel[] = ['beginner', 'intermediate', 'pro'];

export function ExerciseGuideModal({
  exercise,
  completed,
  activeLevel,
  onClose,
  onToggleComplete,
}: ExerciseGuideModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [exercise?.id]);

  useEffect(() => {
    if (!exercise) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [exercise, onClose]);

  if (!exercise) return null;

  const fallbackMeta = EXERCISE_IMAGES[exercise.imageKey] || EXERCISE_IMAGES.chest;
  const imgSrc =
    !imgFailed && exercise.customImageUrl ? exercise.customImageUrl : fallbackMeta.src;
  const guide = getExerciseGuide(exercise);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-modal max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero Exercise Photo */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200/70 dark:bg-slate-900/70 sm:aspect-[16/9]">
          {!imgFailed || (exercise.customImageUrl && imgSrc === fallbackMeta.src) ? (
            <img
              src={imgSrc}
              alt={exercise.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-300">
              <Dumbbell className="h-10 w-10 stroke-[1.75]" />
              <span className="mt-2 text-xs font-medium">{exercise.muscleGroup}</span>
            </div>
          )}

          <div
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/55 text-white backdrop-blur-md border border-white/25 hover:bg-slate-950/75 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-0 bottom-0 px-5 pb-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">
              {exercise.muscleGroup}
            </p>
            <h2
              id="guide-modal-title"
              className="mt-0.5 font-display text-2xl font-bold leading-tight text-white sm:text-3xl"
            >
              {exercise.name}
            </h2>
          </div>
        </div>

        {/* Body Content */}
        <div className="space-y-5 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {guide.summary}
          </p>

          {/* Step-by-Step Instructions */}
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Kaise Karein (Step-by-Step)
            </h3>
            <ol className="mt-3 space-y-2.5">
              {guide.steps.map((step, index) => (
                <li
                  key={index}
                  className="glass-surface flex items-start gap-3 rounded-xl px-3.5 py-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white tabular-nums">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Avoid Mistake Note */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/70 dark:border-amber-400/30 bg-amber-50/80 dark:bg-amber-950/35 px-4 py-3 text-xs leading-relaxed text-amber-950 dark:text-amber-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              <strong className="font-semibold">Dhyan rakhein:</strong> {guide.mistakes}
            </p>
          </div>

          {/* Beginner / Intermediate / Pro Rep Comparison */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Kitna Set aur Rep Karein
              </h3>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Beginner se Pro tak
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {LEVELS.map((lvl) => {
                const plan = guide.levels[lvl];
                const isActive = lvl === activeLevel;
                return (
                  <div
                    key={lvl}
                    className={`rounded-2xl p-3.5 transition-all ${
                      isActive
                        ? 'glass-blue-soft ring-2 ring-blue-500/70 text-slate-900 dark:text-white'
                        : 'glass-surface text-slate-900 dark:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-display text-sm font-bold ${
                          isActive
                            ? 'text-blue-700 dark:text-blue-300'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {LEVEL_LABELS[lvl]}
                      </span>
                      {isActive && (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                          Selected
                        </span>
                      )}
                    </div>

                    <p className="mt-2 font-display text-base font-bold tabular-nums text-slate-900 dark:text-white">
                      {plan.sets}
                    </p>
                    <p className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {plan.reps} · {plan.rest}
                    </p>
                    <p className="mt-2 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                      {plan.tip}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {exercise.notes && exercise.notes.trim() !== '' && (
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                Note:
              </strong>{' '}
              {exercise.notes}
            </p>
          )}

          {/* Footer Buttons */}
          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} proper form tutorial`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-surface glass-surface-hover inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-accent"
            >
              Tutorial Video
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="glass-surface glass-surface-hover min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onToggleComplete(exercise.id)}
                aria-pressed={completed}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-xs font-bold transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                  completed
                    ? 'glass-accent-soft text-accent border border-accent'
                    : 'glass-accent'
                }`}
              >
                <Check className="h-4 w-4 stroke-[3]" />
                {completed ? 'Completed' : 'Mark Done'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
