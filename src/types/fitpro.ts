import { DayKey, FitnessLevel, ImageKey } from './gym';

export type AppLanguage = 'en' | 'hi';

export type MuscleCategory =
  | 'All'
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Legs'
  | 'Abs'
  | 'Forearms'
  | 'Cardio';

export const MUSCLE_CATEGORIES: MuscleCategory[] = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Abs',
  'Forearms',
  'Cardio',
];

export type WorkoutSubTab = 'planner' | 'live' | 'diet' | 'calendar';

export interface CatalogExercise {
  id: string;
  name: string;
  category: Exclude<MuscleCategory, 'All'>;
  targetMuscle: string;
  equipment: string;
  difficulty: FitnessLevel;
  imageKey: ImageKey;
  sets: string;
  reps: string;
  rest: string;
  videoUrl: string;
  summary: string;
  steps: string[];
  mistake: string;
  defaultDay: DayKey;
}

export interface LiveSetLog {
  id: string;
  weightKg: string;
  reps: string;
  done: boolean;
}

export interface LiveExerciseLog {
  exerciseId: string;
  name: string;
  imageKey: ImageKey;
  muscleGroup: string;
  sets: LiveSetLog[];
}

export interface WorkoutSessionRecord {
  id: string;
  dateIso: string; // YYYY-MM-DD
  dayKey: DayKey;
  title: string;
  durationSec: number;
  totalVolumeKg: number;
  completedSets: number;
  exercises: LiveExerciseLog[];
  prsHit: string[];
}

export interface PersonalRecord {
  exerciseName: string;
  bestWeightKg: number;
  repsAtBest: number;
  dateIso: string;
}

export interface WeightEntry {
  id: string;
  dateIso: string;
  weightKg: number;
}

export interface MeasurementEntry {
  id: string;
  dateIso: string;
  chestCm: number;
  armsCm: number;
  waistCm: number;
  thighsCm: number;
  shouldersCm: number;
}

export interface ProgressPhotoItem {
  id: string;
  dateIso: string;
  note: string;
  dataUrl: string;
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type DietPreference = 'veg' | 'nonveg';

export interface MealItem {
  id: string;
  slot: MealSlot;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  dietType: DietPreference;
  eaten: boolean;
}

export interface DailyNutritionLog {
  dateIso: string;
  waterMl: number;
  meals: MealItem[];
}

export interface UserProfile {
  name: string;
  age: number;
  heightCm: number;
  targetWeightKg: number;
  experience: FitnessLevel;
  goal: 'Muscle Gain' | 'Fat Loss' | 'Strength' | 'Stay Fit';
  dietPreference: DietPreference;
  waterGoalMl: number;
  calorieGoal: number;
  proteinGoalG: number;
  language: AppLanguage;
}

export interface ReminderSettings {
  enabled: boolean;
  time: string; // HH:MM
  label: string;
  lastShownDateIso: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}
