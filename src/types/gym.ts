export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type ImageKey = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core';

export type AppTab = 'home' | 'week' | 'history';

export interface ExerciseItem {
  id: string;
  name: string;
  dayOfWeek: DayKey;
  muscleGroup: string;
  sets: string;
  reps: string;
  rest: string;
  notes: string;
  imageKey: ImageKey;
  customImageUrl: string;
  sortOrder: number;
}

export interface ExerciseInput {
  name: string;
  dayOfWeek: DayKey;
  muscleGroup: string;
  sets: string;
  reps: string;
  rest: string;
  notes: string;
  imageKey: ImageKey;
  customImageUrl: string;
}

export interface WeeklyLogRecord {
  weekKey: string;
  weekStart: string;
  weekEnd: string;
  completedIds: string[];
  totalPlanned: number;
  updatedAtIso?: string;
}

export interface DayMeta {
  key: DayKey;
  shortLabel: string;
  fullLabel: string;
  vaarLabel: string;
  focusTitle: string;
  hinglishFocus: string;
  defaultImageKey: ImageKey;
}

export interface WeekInfo {
  weekKey: string;
  weekStart: string;
  weekEnd: string;
  rangeLabel: string;
  todayDayKey: DayKey;
  daysUntilReset: number;
  datesByDay: Record<DayKey, { dayNum: number; monthShort: string; iso: string }>;
}

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const DAY_META: Record<DayKey, DayMeta> = {
  mon: {
    key: 'mon',
    shortLabel: 'Mon',
    fullLabel: 'Monday',
    vaarLabel: 'Monday',
    focusTitle: 'Chest & Triceps',
    hinglishFocus: 'Chest aur Triceps',
    defaultImageKey: 'chest',
  },
  tue: {
    key: 'tue',
    shortLabel: 'Tue',
    fullLabel: 'Tuesday',
    vaarLabel: 'Tuesday',
    focusTitle: 'Back & Biceps',
    hinglishFocus: 'Back aur Biceps',
    defaultImageKey: 'back',
  },
  wed: {
    key: 'wed',
    shortLabel: 'Wed',
    fullLabel: 'Wednesday',
    vaarLabel: 'Wednesday',
    focusTitle: 'Legs & Calves',
    hinglishFocus: 'Legs aur Calves',
    defaultImageKey: 'legs',
  },
  thu: {
    key: 'thu',
    shortLabel: 'Thu',
    fullLabel: 'Thursday',
    vaarLabel: 'Thursday',
    focusTitle: 'Shoulders & Abs',
    hinglishFocus: 'Shoulders aur Core',
    defaultImageKey: 'shoulders',
  },
  fri: {
    key: 'fri',
    shortLabel: 'Fri',
    fullLabel: 'Friday',
    vaarLabel: 'Friday',
    focusTitle: 'Arms & Forearms',
    hinglishFocus: 'Biceps, Triceps & Grip',
    defaultImageKey: 'arms',
  },
  sat: {
    key: 'sat',
    shortLabel: 'Sat',
    fullLabel: 'Saturday',
    vaarLabel: 'Saturday',
    focusTitle: 'Full Body & Cardio',
    hinglishFocus: 'Strength + Cardio',
    defaultImageKey: 'core',
  },
  sun: {
    key: 'sun',
    shortLabel: 'Sun',
    fullLabel: 'Sunday',
    vaarLabel: 'Sunday',
    focusTitle: 'Recovery & Stretch',
    hinglishFocus: 'Halka Stretch & Walk',
    defaultImageKey: 'core',
  },
};

export const EXERCISE_IMAGES: Record<ImageKey, { src: string; label: string }> = {
  chest: {
    src: '/src/assets/images/exercise_chest_bench_1798779934604.jpg',
    label: 'Chest',
  },
  back: {
    src: '/src/assets/images/exercise_back_lat_1798779934960.jpg',
    label: 'Back',
  },
  legs: {
    src: '/src/assets/images/exercise_legs_squat_1798779935689.jpg',
    label: 'Legs',
  },
  shoulders: {
    src: '/src/assets/images/exercise_shoulders_press_1798779935648.jpg',
    label: 'Shoulders',
  },
  arms: {
    src: '/src/assets/images/exercise_arms_curl_1798779937307.jpg',
    label: 'Arms',
  },
  core: {
    src: '/src/assets/images/exercise_core_cardio_1798779937161.jpg',
    label: 'Core & Cardio',
  },
};
