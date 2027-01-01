export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type ImageKey =
  | 'chest'
  | 'incline_chest'
  | 'tricep_rope'
  | 'back'
  | 'seated_row'
  | 'legs'
  | 'leg_press'
  | 'rdl'
  | 'shoulders'
  | 'lateral_raise'
  | 'arms'
  | 'core';

export type AppTab = 'home' | 'exercises' | 'workout' | 'progress' | 'profile';

export type FitnessLevel = 'beginner' | 'intermediate' | 'pro';

export type DayIntensity = 'hardest' | 'hard' | 'moderate' | 'easy';

export interface LevelPrescription {
  sets: string;
  reps: string;
  rest: string;
  tip: string;
}

export interface ExerciseGuide {
  summary: string;
  steps: string[];
  mistakes: string;
  levels: Record<FitnessLevel, LevelPrescription>;
}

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
  intensity: DayIntensity;
  intensityLabel: string;
  shortIntensity: string;
  duration: string;
  warmup: string;
  trainerTip: string;
  recoveryNote: string;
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
    focusTitle: 'Push — Chest & Triceps',
    hinglishFocus: 'Heavy Compound Push Day',
    defaultImageKey: 'chest',
    intensity: 'hard',
    intensityLabel: 'Hard Day · Heavy',
    shortIntensity: 'Hard',
    duration: '~55 min',
    warmup: '5 min incline walk + arm circles + 2 light bench warm-up sets',
    trainerTip: 'Pehle heavy bench press fresh energy se maaro, phir incline aur last mein rope pushdown.',
    recoveryNote: 'Post-workout protein meal aur 7–8 ghante neend zaroor lo.',
  },
  tue: {
    key: 'tue',
    shortLabel: 'Tue',
    fullLabel: 'Tuesday',
    vaarLabel: 'Tuesday',
    focusTitle: 'Pull — Back & Biceps',
    hinglishFocus: 'Upper Back Width & Biceps',
    defaultImageKey: 'back',
    intensity: 'hard',
    intensityLabel: 'Hard Day · Heavy',
    shortIntensity: 'Hard',
    duration: '~55 min',
    warmup: '5 min rowing/walk + band pull-aparts + 1 light pulldown set',
    trainerTip: 'Aaj lower back ko rest diya hai taaki kal Wednesday Heavy Leg Day fresh rahe.',
    recoveryNote: '3L paani aur light back stretching workout ke baad.',
  },
  wed: {
    key: 'wed',
    shortLabel: 'Wed',
    fullLabel: 'Wednesday',
    vaarLabel: 'Wednesday',
    focusTitle: 'Legs & Posterior Chain',
    hinglishFocus: 'Peak Heavy Leg Day',
    defaultImageKey: 'legs',
    intensity: 'hardest',
    intensityLabel: 'Hardest Day · Peak',
    shortIntensity: 'Hardest',
    duration: '~60 min',
    warmup: '8 min cycling + hip openers + bodyweight squats + empty bar set',
    trainerTip: 'Hafte ka sabse hard din! Squat aur RDL par full focus aur proper 2 min rest rakho.',
    recoveryNote: 'Extra carbs + protein aur 8 ghante deep sleep — legs growth yahin se hoti hai.',
  },
  thu: {
    key: 'thu',
    shortLabel: 'Thu',
    fullLabel: 'Thursday',
    vaarLabel: 'Thursday',
    focusTitle: 'Shoulders & Mobility',
    hinglishFocus: 'Lighter Reset & Posture Day',
    defaultImageKey: 'shoulders',
    intensity: 'moderate',
    intensityLabel: 'Moderate · Reset',
    shortIntensity: 'Moderate',
    duration: '~40 min',
    warmup: '5 min shoulder mobility + light lateral swings + neck & thoracic rolls',
    trainerTip: 'Leg day ke baad spine par heavy load nahi — clean seated press aur strict posture work.',
    recoveryNote: 'Halki walk (15 min) soreness kam karegi.',
  },
  fri: {
    key: 'fri',
    shortLabel: 'Fri',
    fullLabel: 'Friday',
    vaarLabel: 'Friday',
    focusTitle: 'Upper Power & Arms',
    hinglishFocus: 'Compound First, Arms Finish',
    defaultImageKey: 'arms',
    intensity: 'hard',
    intensityLabel: 'Hard Day · Power',
    shortIntensity: 'Hard',
    duration: '~50 min',
    warmup: '5 min brisk walk + wrist/elbow mobility + push-up warm-up set',
    trainerTip: 'Trainer rule: pehle compound presses, uske baad tricep & bicep isolation pump.',
    recoveryNote: 'Clean carbs + hydration taaki Saturday conditioning strong jaye.',
  },
  sat: {
    key: 'sat',
    shortLabel: 'Sat',
    fullLabel: 'Saturday',
    vaarLabel: 'Saturday',
    focusTitle: 'Lower & Conditioning',
    hinglishFocus: 'Tempo Strength & Burn',
    defaultImageKey: 'rdl',
    intensity: 'moderate',
    intensityLabel: 'Moderate · Tempo',
    shortIntensity: 'Moderate',
    duration: '~45 min',
    warmup: '5 min dynamic warm-up + leg swings + glute bridges',
    trainerTip: 'Heavy max nahi — controlled tempo aur short rest ke saath stamina & lean burn.',
    recoveryNote: 'Workout ke baad 5 min hamstring aur hip stretching.',
  },
  sun: {
    key: 'sun',
    shortLabel: 'Sun',
    fullLabel: 'Sunday',
    vaarLabel: 'Sunday',
    focusTitle: 'Active Recovery & Stretch',
    hinglishFocus: 'Rest, Mobility & Blood Flow',
    defaultImageKey: 'core',
    intensity: 'easy',
    intensityLabel: 'Easy · Recovery Day',
    shortIntensity: 'Recovery',
    duration: '~20 min',
    warmup: 'Deep nasal breathing + gentle spine & hip mobility flow',
    trainerTip: 'Muscle gym mein nahi, rest day par banti hai! Sirf halka blood flow aur stretch.',
    recoveryNote: 'Proper rest lo — kal Monday se fresh heavy cycle start hogi.',
  },
};

export const EXERCISE_IMAGES: Record<ImageKey, { src: string; label: string }> = {
  chest: {
    src: '/src/assets/images/exercise_chest_bench_1798779934604.jpg',
    label: 'Bench Press',
  },
  incline_chest: {
    src: '/src/assets/images/exercise_incline_db_1798784576816.jpg',
    label: 'Incline DB',
  },
  tricep_rope: {
    src: '/src/assets/images/exercise_tricep_rope_1798784577136.jpg',
    label: 'Tricep Rope',
  },
  back: {
    src: '/src/assets/images/exercise_back_lat_1798779934960.jpg',
    label: 'Lat Pulldown',
  },
  seated_row: {
    src: '/src/assets/images/exercise_seated_row_1798784576873.jpg',
    label: 'Seated Row',
  },
  legs: {
    src: '/src/assets/images/exercise_legs_squat_1798779935689.jpg',
    label: 'Back Squat',
  },
  leg_press: {
    src: '/src/assets/images/exercise_leg_press_1798784578624.jpg',
    label: 'Leg Press',
  },
  rdl: {
    src: '/src/assets/images/exercise_rdl_deadlift_1798784576786.jpg',
    label: 'Deadlift / RDL',
  },
  shoulders: {
    src: '/src/assets/images/exercise_shoulders_press_1798779935648.jpg',
    label: 'Shoulder Press',
  },
  lateral_raise: {
    src: '/src/assets/images/exercise_lateral_raise_1798784578221.jpg',
    label: 'Lateral Raise',
  },
  arms: {
    src: '/src/assets/images/exercise_arms_curl_1798779937307.jpg',
    label: 'Bicep Curl',
  },
  core: {
    src: '/src/assets/images/exercise_core_cardio_1798779937161.jpg',
    label: 'Core / Plank',
  },
};

export const LEVEL_LABELS: Record<FitnessLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  pro: 'Pro',
};
