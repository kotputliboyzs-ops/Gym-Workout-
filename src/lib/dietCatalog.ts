import { DietPreference, MealItem, MealSlot } from '../types/fitpro';

export interface SuggestedFood {
  name: string;
  slot: MealSlot;
  dietType: DietPreference;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export const PROTEIN_FOOD_SUGGESTIONS: SuggestedFood[] = [
  // Vegetarian
  { name: 'Masala Oats + 1 Scoop Whey + Almonds', slot: 'breakfast', dietType: 'veg', calories: 420, proteinG: 32, carbsG: 48, fatG: 10 },
  { name: 'Paneer Bhurji (150g) + 2 Multigrain Roti', slot: 'lunch', dietType: 'veg', calories: 540, proteinG: 32, carbsG: 42, fatG: 26 },
  { name: 'Soya Chunks Curry (60g dry) + Jeera Rice', slot: 'dinner', dietType: 'veg', calories: 490, proteinG: 36, carbsG: 62, fatG: 8 },
  { name: 'Greek Yogurt / Hung Curd + Banana + Chia', slot: 'snack', dietType: 'veg', calories: 250, proteinG: 18, carbsG: 30, fatG: 6 },
  { name: 'Moong Dal Chilla (3) + Mint Chutney', slot: 'breakfast', dietType: 'veg', calories: 360, proteinG: 20, carbsG: 46, fatG: 9 },
  { name: 'Rajma Chawal + Roasted Paneer Cubes', slot: 'lunch', dietType: 'veg', calories: 580, proteinG: 29, carbsG: 72, fatG: 16 },
  { name: 'Tofu & Broccoli Stir Fry + 2 Roti', slot: 'dinner', dietType: 'veg', calories: 430, proteinG: 28, carbsG: 44, fatG: 14 },
  { name: 'Roasted Chana (50g) + Peanut Butter Toast', slot: 'snack', dietType: 'veg', calories: 310, proteinG: 14, carbsG: 32, fatG: 14 },

  // Non-Vegetarian
  { name: '4 Egg Whites + 2 Whole Eggs + 2 Toast', slot: 'breakfast', dietType: 'nonveg', calories: 410, proteinG: 32, carbsG: 32, fatG: 16 },
  { name: 'Grilled Chicken Breast (180g) + Rice + Salad', slot: 'lunch', dietType: 'nonveg', calories: 560, proteinG: 46, carbsG: 56, fatG: 12 },
  { name: 'Fish Curry / Grilled Fish (180g) + 2 Roti', slot: 'dinner', dietType: 'nonveg', calories: 470, proteinG: 38, carbsG: 38, fatG: 16 },
  { name: '3 Boiled Eggs + Black Coffee / Fruit', slot: 'snack', dietType: 'nonveg', calories: 280, proteinG: 20, carbsG: 18, fatG: 14 },
  { name: 'Egg Bhurji (3 Eggs) + 2 Multigrain Roti', slot: 'breakfast', dietType: 'nonveg', calories: 430, proteinG: 24, carbsG: 40, fatG: 18 },
  { name: 'Chicken Tikka (160g) + Curd + Brown Rice', slot: 'lunch', dietType: 'nonveg', calories: 540, proteinG: 44, carbsG: 50, fatG: 15 },
];

export function buildDefaultMeals(pref: DietPreference): MealItem[] {
  const pool = PROTEIN_FOOD_SUGGESTIONS.filter((f) => f.dietType === pref);
  const pick = (slot: MealSlot) => pool.find((f) => f.slot === slot);
  const list: MealItem[] = [];
  (['breakfast', 'lunch', 'dinner', 'snack'] as MealSlot[]).forEach((slot) => {
    const f = pick(slot);
    if (f) {
      list.push({
        id: `meal-${pref}-${slot}`,
        slot,
        name: f.name,
        calories: f.calories,
        proteinG: f.proteinG,
        carbsG: f.carbsG,
        fatG: f.fatG,
        dietType: pref,
        eaten: false,
      });
    }
  });
  return list;
}
