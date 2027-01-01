import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { EXERCISE_CATALOG } from '../lib/exerciseCatalog';
import {
  AppLanguage,
  CatalogExercise,
  MUSCLE_CATEGORIES,
  MuscleCategory,
} from '../types/fitpro';
import {
  DAY_META,
  DAY_ORDER,
  DayKey,
  EXERCISE_IMAGES,
  ExerciseInput,
  FitnessLevel,
  LEVEL_LABELS,
} from '../types/gym';
import { tr } from '../lib/i18n';

interface ExercisesLibraryViewProps {
  language: AppLanguage;
  onAddToPlan: (input: ExerciseInput) => void;
}

const DIFFICULTIES: Array<FitnessLevel | 'all'> = ['all', 'beginner', 'intermediate', 'pro'];

export function ExercisesLibraryView({
  language,
  onAddToPlan,
}: ExercisesLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<MuscleCategory>('All');
  const [difficulty, setDifficulty] = useState<FitnessLevel | 'all'>('all');
  const [selected, setSelected] = useState<CatalogExercise | null>(null);
  const [addDay, setAddDay] = useState<DayKey>('mon');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISE_CATALOG.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (difficulty !== 'all' && item.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.targetMuscle.toLowerCase().includes(q) ||
        item.equipment.toLowerCase().includes(q)
      );
    });
  }, [query, category, difficulty]);

  const handleOpenDetail = (item: CatalogExercise) => {
    setSelected(item);
    setAddDay(item.defaultDay);
  };

  const handleConfirmAdd = () => {
    if (!selected) return;
    onAddToPlan({
      name: selected.name,
      dayOfWeek: addDay,
      muscleGroup: selected.category,
      sets: selected.sets,
      reps: selected.reps,
      rest: `${selected.rest} rest`,
      notes: selected.steps[0] || selected.summary,
      imageKey: selected.imageKey,
      customImageUrl: '',
    });
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      {/* Header & Search */}
      <section className="glass-surface rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {tr(language, 'exerciseLibrary')}
            </h1>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              {filtered.length} exercises across Chest, Back, Legs, Arms, Forearms & Cardio
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr(language, 'searchPlaceholder')}
            className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
          />
        </div>

        {/* Muscle Category Filter Row */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {MUSCLE_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'glass-accent'
                    : 'glass-surface glass-surface-hover text-slate-700 dark:text-slate-200'
                }`}
              >
                {cat === 'All' ? tr(language, 'allCategories') : cat}
              </button>
            );
          })}
        </div>

        {/* Difficulty Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {DIFFICULTIES.map((lvl) => {
            const active = difficulty === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`min-h-[32px] rounded-lg px-3 text-[11px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'glass-accent-soft text-accent border border-accent'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : lvl === 'pro' ? 'Advanced' : LEVEL_LABELS[lvl]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Exercise Cards Grid */}
      {filtered.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center text-sm text-slate-600 dark:text-slate-300">
          No matching exercises found. Try clearing filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const img = EXERCISE_IMAGES[item.imageKey] || EXERCISE_IMAGES.chest;
            return (
              <article
                key={item.id}
                className="glass-surface glass-surface-hover flex flex-col overflow-hidden rounded-2xl transition-all"
              >
                <button
                  type="button"
                  onClick={() => handleOpenDetail(item)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-black/40 text-left cursor-pointer"
                >
                  <img
                    src={img.src}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-3.5 py-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-accent">
                      {item.category}
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug">
                        {item.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {item.targetMuscle}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold capitalize text-accent">
                      {item.difficulty === 'pro' ? 'Advanced' : item.difficulty}
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                    {item.sets} · {item.reps} · Rest {item.rest}
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(item)}
                      className="glass-surface glass-surface-hover min-h-[40px] flex-1 rounded-xl px-3 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
                    >
                      Steps & Form
                    </button>
                    <a
                      href={item.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-accent inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-3 text-xs font-semibold whitespace-nowrap"
                    >
                      Video
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail & Add-to-Plan Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-modal max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/50">
              <img
                src={(EXERCISE_IMAGES[selected.imageKey] || EXERCISE_IMAGES.chest).src}
                alt={selected.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-5 pb-4 pt-12">
                <p className="text-xs font-bold uppercase tracking-wide text-accent">
                  {selected.category} · {selected.equipment}
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {selected.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-sm text-slate-700 dark:text-slate-200">{selected.summary}</p>
              <p className="text-xs font-semibold text-accent tabular-nums">
                Target: {selected.targetMuscle} · {selected.sets} × {selected.reps} · Rest {selected.rest}
              </p>

              <ol className="space-y-2">
                {selected.steps.map((step, i) => (
                  <li
                    key={i}
                    className="glass-surface flex items-start gap-3 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-solid text-[11px] font-bold text-black">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="flex items-start gap-2 rounded-xl border border-amber-400/35 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-100">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{selected.mistake}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                <select
                  value={addDay}
                  onChange={(e) => setAddDay(e.target.value as DayKey)}
                  className="glass-input min-h-[42px] rounded-xl px-3 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  {DAY_ORDER.map((dk) => (
                    <option key={dk} value={dk} className="bg-slate-900 text-white">
                      {DAY_META[dk].fullLabel}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleConfirmAdd}
                  className="glass-accent inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  {tr(language, 'addToPlan')}
                </button>

                <a
                  href={selected.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-surface glass-surface-hover inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  {tr(language, 'watchVideo')}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
