import React, { useState } from 'react';
import { Check, Droplets, Plus, Trash2 } from 'lucide-react';
import { PROTEIN_FOOD_SUGGESTIONS, buildDefaultMeals } from '../lib/dietCatalog';
import {
  DailyNutritionLog,
  DietPreference,
  MealItem,
  MealSlot,
  UserProfile,
} from '../types/fitpro';

interface DietViewProps {
  profile: UserProfile;
  nutrition: DailyNutritionLog;
  onUpdateNutrition: (next: DailyNutritionLog) => void;
  onChangeDietPref: (pref: DietPreference) => void;
}

const SLOTS: Array<{ id: MealSlot; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack' },
];

export function DietView({
  profile,
  nutrition,
  onUpdateNutrition,
  onChangeDietPref,
}: DietViewProps) {
  const [slot, setSlot] = useState<MealSlot>('breakfast');
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('350');
  const [protein, setProtein] = useState('25');

  const eatenMeals = nutrition.meals.filter((m) => m.eaten);
  const totals = eatenMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.proteinG,
      carbs: acc.carbs + m.carbsG,
      fat: acc.fat + m.fatG,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const waterPct = Math.min(
    100,
    Math.round((nutrition.waterMl / Math.max(profile.waterGoalMl, 500)) * 100)
  );
  const calPct = Math.min(
    100,
    Math.round((totals.calories / Math.max(profile.calorieGoal, 500)) * 100)
  );
  const proPct = Math.min(
    100,
    Math.round((totals.protein / Math.max(profile.proteinGoalG, 30)) * 100)
  );

  const toggleMeal = (id: string) => {
    onUpdateNutrition({
      ...nutrition,
      meals: nutrition.meals.map((m) => (m.id === id ? { ...m, eaten: !m.eaten } : m)),
    });
  };

  const deleteMeal = (id: string) => {
    onUpdateNutrition({
      ...nutrition,
      meals: nutrition.meals.filter((m) => m.id !== id),
    });
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = mealName.trim();
    if (!clean) return;
    const item: MealItem = {
      id: `meal-${Date.now()}`,
      slot,
      name: clean,
      calories: Math.max(0, parseInt(calories, 10) || 0),
      proteinG: Math.max(0, parseInt(protein, 10) || 0),
      carbsG: 30,
      fatG: 10,
      dietType: profile.dietPreference,
      eaten: false,
    };
    onUpdateNutrition({ ...nutrition, meals: [...nutrition.meals, item] });
    setMealName('');
  };

  const addSuggested = (s: (typeof PROTEIN_FOOD_SUGGESTIONS)[number]) => {
    const item: MealItem = {
      id: `meal-sug-${Date.now()}`,
      slot: s.slot,
      name: s.name,
      calories: s.calories,
      proteinG: s.proteinG,
      carbsG: s.carbsG,
      fatG: s.fatG,
      dietType: s.dietType,
      eaten: false,
    };
    onUpdateNutrition({ ...nutrition, meals: [...nutrition.meals, item] });
  };

  const adjustWater = (delta: number) => {
    onUpdateNutrition({
      ...nutrition,
      waterMl: Math.max(0, Math.min(8000, nutrition.waterMl + delta)),
    });
  };

  const switchDiet = (pref: DietPreference) => {
    onChangeDietPref(pref);
    onUpdateNutrition({
      ...nutrition,
      meals: buildDefaultMeals(pref),
    });
  };

  const suggestions = PROTEIN_FOOD_SUGGESTIONS.filter(
    (s) => s.dietType === profile.dietPreference
  );

  return (
    <div className="space-y-4">
      {/* Nutrition Summary & Water Tracker */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="glass-surface rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Daily Nutrition
            </h2>
            <div className="glass-surface inline-flex rounded-xl p-1">
              {(['veg', 'nonveg'] as DietPreference[]).map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => switchDiet(pref)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    profile.dietPreference === pref
                      ? 'glass-accent'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {pref === 'veg' ? 'Veg' : 'Non-Veg'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold tabular-nums">
                <span className="text-slate-700 dark:text-slate-200">Calories</span>
                <span className="text-accent">
                  {totals.calories} / {profile.calorieGoal} kcal
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="accent-bar h-full rounded-full transition-all" style={{ width: `${calPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold tabular-nums">
                <span className="text-slate-700 dark:text-slate-200">Protein</span>
                <span className="text-accent">
                  {totals.protein}g / {profile.proteinGoalG}g
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="accent-bar h-full rounded-full transition-all" style={{ width: `${proPct}%` }} />
              </div>
            </div>

            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              <span>Carbs: {totals.carbs}g</span>
              <span>Fat: {totals.fat}g</span>
            </div>
          </div>
        </section>

        {/* Water Intake Tracker */}
        <section className="glass-surface flex flex-col justify-between rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-sky-400" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Water Intake
              </h2>
            </div>
            <span className="font-mono text-sm font-bold text-sky-400 tabular-nums">
              {(nutrition.waterMl / 1000).toFixed(2)}L / {(profile.waterGoalMl / 1000).toFixed(1)}L
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-300"
              style={{ width: `${waterPct}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustWater(-250)}
              className="glass-surface glass-surface-hover min-h-[42px] flex-1 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              -250 ml
            </button>
            <button
              type="button"
              onClick={() => adjustWater(250)}
              className="glass-accent min-h-[42px] flex-1 rounded-xl text-xs font-bold cursor-pointer"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => adjustWater(500)}
              className="glass-surface glass-surface-hover min-h-[42px] flex-1 rounded-xl text-xs font-bold text-sky-400 cursor-pointer"
            >
              +500 ml
            </button>
          </div>
        </section>
      </div>

      {/* Daily Meal Planner */}
      <section className="glass-surface rounded-3xl p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Today&apos;s Meals
        </h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {SLOTS.map((s) => {
            const items = nutrition.meals.filter((m) => m.slot === s.id);
            return (
              <div key={s.id} className="rounded-2xl border border-white/10 bg-black/15 p-3.5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
                  {s.label}
                </h3>
                {items.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">No meal added yet.</p>
                ) : (
                  items.map((m) => (
                    <div
                      key={m.id}
                      className={`flex items-start justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                        m.eaten ? 'glass-accent-soft' : 'bg-white/5'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleMeal(m.id)}
                        className="flex flex-1 items-start gap-2 text-left cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            m.eaten
                              ? 'glass-accent'
                              : 'border-white/30 text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                        <span>
                          <span className={`block text-xs font-semibold ${m.eaten ? 'line-through opacity-80' : 'text-slate-900 dark:text-white'}`}>
                            {m.name}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {m.calories} kcal · {m.proteinG}g protein
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMeal(m.id)}
                        aria-label="Delete meal"
                        className="text-slate-400 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>

        {/* Add Custom Meal */}
        <form onSubmit={handleAddMeal} className="grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-[120px_1fr_90px_90px_auto]">
          <select
            value={slot}
            onChange={(e) => setSlot(e.target.value as MealSlot)}
            className="glass-input h-10 rounded-xl px-3 text-xs font-semibold text-slate-900 dark:text-white"
          >
            {SLOTS.map((s) => (
              <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                {s.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            placeholder="Custom meal name..."
            className="glass-input h-10 rounded-xl px-3 text-xs text-slate-900 dark:text-white"
          />
          <input
            type="number"
            min="0"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="kcal"
            className="glass-input h-10 rounded-xl px-3 text-xs tabular-nums text-slate-900 dark:text-white"
          />
          <input
            type="number"
            min="0"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            placeholder="g pro"
            className="glass-input h-10 rounded-xl px-3 text-xs tabular-nums text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="glass-accent inline-flex h-10 items-center justify-center gap-1 rounded-xl px-4 text-xs font-bold cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>
      </section>

      {/* High-Protein Suggestions */}
      <section className="glass-surface rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Protein-Rich {profile.dietPreference === 'veg' ? 'Vegetarian' : 'Non-Veg'} Suggestions
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {suggestions.map((s) => (
            <div
              key={s.name}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/15 px-3.5 py-2.5"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{s.name}</p>
                <p className="text-[11px] text-accent tabular-nums">
                  {s.proteinG}g protein · {s.calories} kcal · {s.slot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => addSuggested(s)}
                className="glass-surface glass-surface-hover flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-accent cursor-pointer"
                aria-label={`Add ${s.name}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
