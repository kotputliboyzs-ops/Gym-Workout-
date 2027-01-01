import { ExerciseGuide, ExerciseItem, ImageKey } from '../types/gym';

const DEFAULT_LEVELS = {
  beginner: {
    sets: '2–3 sets',
    reps: '12–15 reps',
    rest: '90s rest',
    tip: 'Halka weight lo aur sirf sahi form aur breathing par dhyan do.',
  },
  intermediate: {
    sets: '3–4 sets',
    reps: '8–12 reps',
    rest: '75s rest',
    tip: 'Har week thoda weight ya 1–2 reps badhane ki koshish karo.',
  },
  pro: {
    sets: '4–5 sets',
    reps: '6–10 reps',
    rest: '90–120s rest',
    tip: 'Slow 2–3 second negative tempo aur last set mein controlled intensity.',
  },
};

export const GUIDE_BY_IMAGE_KEY: Record<ImageKey, ExerciseGuide> = {
  chest: {
    summary: 'Flat chest compound movement jo overall chest strength aur thickness banata hai.',
    steps: [
      'Flat bench par lete, pair zameen par mazboot rakhein aur shoulder blades peeche pinch karein.',
      'Bar ko shoulder width se thoda bahar pakad kar dheere mid-chest tak neeche laayein.',
      'Saans bahar chhodte hue bar ko seedha upar press karein — elbow bilkul lock na karein.',
    ],
    mistakes: 'Kamar zyada arch mat karein aur bar ko chest se bounce mat karwayein.',
    levels: {
      beginner: { sets: '3 sets', reps: '12 reps', rest: '90s rest', tip: 'Khali bar ya light weight se form seekho.' },
      intermediate: { sets: '4 sets', reps: '8–10 reps', rest: '90s rest', tip: 'Moderate heavy weight, steady tempo rakho.' },
      pro: { sets: '5 sets', reps: '5–8 reps', rest: '120s rest', tip: 'Heavy working sets, spotter zaroor rakho.' },
    },
  },
  incline_chest: {
    summary: 'Upper chest ko full aur broad shape dene ke liye angled dumbbell press.',
    steps: [
      'Bench ko 30° angle par set karein aur dono dumbbells kandhe ke paas rakhein.',
      'Dumbbells ko halke 45° elbow angle ke saath upar press karein.',
      'Dheere 2 second mein neeche laakar upper chest ka stretch mehsoos karein.',
    ],
    mistakes: 'Bench ko 45° se zyada steep mat karein warna shoulders par load zyada aayega.',
    levels: {
      beginner: { sets: '3 sets', reps: '12–15 reps', rest: '75s rest', tip: 'Light dumbbells se control aur balance banao.' },
      intermediate: { sets: '3–4 sets', reps: '10–12 reps', rest: '75s rest', tip: 'Top par dumbbells halka paas laakar squeeze karo.' },
      pro: { sets: '4 sets', reps: '8–10 reps', rest: '90s rest', tip: 'Bottom par 1 second pause karke explosive press.' },
    },
  },
  tricep_rope: {
    summary: 'Arms ke peeche (triceps) ki crisp definition aur lockout strength ke liye.',
    steps: [
      'High pulley par rope lagayein, seedhe khade hokar elbows kamar ke side pin kar lein.',
      'Rope ko neeche kheenche aur bottom par dono haath bahar ki taraf flare karein.',
      'Dheere upar aane dein jab tak elbow lagbhag 90° tak flex ho jaye.',
    ],
    mistakes: 'Kandhe ya body aage jhukakar momentum se mat kheenchein.',
    levels: {
      beginner: { sets: '3 sets', reps: '12–15 reps', rest: '60s rest', tip: 'Chhote weight se full squeeze mehsoos karo.' },
      intermediate: { sets: '3–4 sets', reps: '10–12 reps', rest: '60s rest', tip: 'Bottom par 1 sec hold karke wapas laao.' },
      pro: { sets: '4 sets', reps: '10–12 reps', rest: '60s rest', tip: 'Last set par weight kam karke drop-set maaro.' },
    },
  },
  back: {
    summary: 'Back ko wide V-taper shape dene wali sabse best cable exercise.',
    steps: [
      'Wide bar ko shoulder width se chauda pakad kar thigh pads ke neeche baithein.',
      'Chest upar rakhte hue elbows ko neeche hips ki taraf kheenche, bar upper chest tak aaye.',
      '1 second squeeze karke dheere haath seedhe hone tak wapas upar chhodein.',
    ],
    mistakes: 'Peeche zyada jhukkar bar ko pet tak mat kheenchein.',
    levels: {
      beginner: { sets: '3 sets', reps: '12–15 reps', rest: '90s rest', tip: 'Back muscles ko feel karo, sirf arms nahi.' },
      intermediate: { sets: '4 sets', reps: '10–12 reps', rest: '75s rest', tip: 'Full stretch upar aur full squeeze neeche.' },
      pro: { sets: '4 sets', reps: '8–10 reps', rest: '90s rest', tip: 'Heavy strict reps + slow 3 sec release.' },
    },
  },
  seated_row: {
    summary: 'Mid-back thickness, posture aur upper-back strength ke liye best rowing move.',
    steps: [
      'Footplate par pair rakhein, ghutne halka soft aur reedh (spine) bilkul seedhi rakhein.',
      'V-handle ko pet (midsection) ki taraf kheenche aur shoulder blades ek saath dabao.',
      'Dheere forward jaye jab tak arms straight hon bina kamar gol kiye.',
    ],
    mistakes: 'Aage peeche jhoolkar weight mat uthayein.',
    levels: {
      beginner: { sets: '3 sets', reps: '12 reps', rest: '75s rest', tip: 'Chest tall rakho, shoulders down.' },
      intermediate: { sets: '4 sets', reps: '10–12 reps', rest: '75s rest', tip: 'Har rep par 1 second mid-back hold.' },
      pro: { sets: '4 sets', reps: '8–10 reps', rest: '90s rest', tip: 'Heavy controlled pull with crisp squeeze.' },
    },
  },
  legs: {
    summary: 'King of lower-body exercises — quads, glutes, core aur overall strength ke liye.',
    steps: [
      'Bar ko upper traps par set karein, pair shoulder-width aur toes halka bahar rakhein.',
      'Core tight karke hips peeche aur neeche le jayein jab tak thighs parallel hon.',
      'Heels aur mid-foot se zor lagakar seedha khade hon, ghutne andar mat girne dein.',
    ],
    mistakes: 'Heels upar uthana ya lower back gol karna injury la sakta hai.',
    levels: {
      beginner: { sets: '3 sets', reps: '10–12 reps', rest: '90–120s rest', tip: 'Bodyweight ya empty bar se depth seekho.' },
      intermediate: { sets: '4 sets', reps: '8–10 reps', rest: '120s rest', tip: 'Core brace karke har rep steady maaro.' },
      pro: { sets: '5 sets', reps: '5–8 reps', rest: '150s rest', tip: 'Progressive overload + clean parallel depth.' },
    },
  },
  leg_press: {
    summary: 'Heavy quad aur glute growth ke liye safe, back-supported leg machine.',
    steps: [
      'Seat par poori kamar aur hips chipka kar baithein, pair shoulder-width platform par rakhein.',
      'Safeties hata kar weight ko dheere neeche laayein jab tak ghutne ~90° angle par hon.',
      'Heels se platform ko upar push karein — top par ghutne poori tarah lock na karein.',
    ],
    mistakes: 'Bottom par lower back seat se upar mat uthne dein aur knees kabhi lock na karein.',
    levels: {
      beginner: { sets: '3 sets', reps: '12–15 reps', rest: '90s rest', tip: 'Safe range aur controlled pace rakho.' },
      intermediate: { sets: '4 sets', reps: '10–12 reps', rest: '90s rest', tip: 'Top par bina ruke constant tension rakho.' },
      pro: { sets: '4–5 sets', reps: '8–12 reps', rest: '120s rest', tip: 'Slow lowering phase, explosive drive.' },
    },
  },
  rdl: {
    summary: 'Hamstrings, glutes aur lower-back strength ke liye clean hip-hinge move.',
    steps: [
      'Bar ko thighs ke saamne pakad kar seedhe khade hon, ghutne halka soft rakhein.',
      'Kamar bilkul flat rakhte hue hips ko seedha peeche push karein, bar legs ke paas neeche jaye.',
      'Hamstrings mein gehra stretch aate hi hips aage squeeze karke upar khade hon.',
    ],
    mistakes: 'Lower back ko round/gol bilkul na karein — bar ko body se door na jane dein.',
    levels: {
      beginner: { sets: '3 sets', reps: '10–12 reps', rest: '90s rest', tip: 'Dumbbells ya light barbell se hip hinge seekho.' },
      intermediate: { sets: '3–4 sets', reps: '8–10 reps', rest: '90s rest', tip: 'Hamstring stretch par focus rakho, shins ke paas.' },
      pro: { sets: '4 sets', reps: '6–8 reps', rest: '120s rest', tip: 'Controlled 3 sec eccentric + strong lockout.' },
    },
  },
  shoulders: {
    summary: 'Strong, round aur broad shoulders ke liye seated dumbbell overhead press.',
    steps: [
      'Upright bench par seedhe baithein, core tight aur dumbbells kaan ke level par rakhein.',
      'Saans bahar chhodte hue dumbbells seedha upar press karein.',
      'Control ke saath kaan ke level tak wapas neeche laayein.',
    ],
    mistakes: 'Peeche zyada arch mat banayein — agar kamar mud rahi hai to weight kam karein.',
    levels: {
      beginner: { sets: '3 sets', reps: '12 reps', rest: '75s rest', tip: 'Halke dumbbells se seedha path seekho.' },
      intermediate: { sets: '4 sets', reps: '8–10 reps', rest: '90s rest', tip: 'Top par control, bottom par full range.' },
      pro: { sets: '4 sets', reps: '6–10 reps', rest: '90–120s rest', tip: 'Heavy seated press bina momentum ke.' },
    },
  },
  lateral_raise: {
    summary: 'Side shoulders ko chauda (broad V-frame) dikhane wali isolation exercise.',
    steps: [
      'Pair shoulder-width rakhein aur dumbbells side mein pakad kar halka aage jhukein.',
      'Halki mudi elbows ke saath haathon ko side mein kandhon ki unchai tak uthayein.',
      'Upar 1 second rukkar dheere neeche laayein.',
    ],
    mistakes: 'Weight swing karke ya kandhe upar uchhalkar (shrug) mat uthayein.',
    levels: {
      beginner: { sets: '3 sets', reps: '15 reps', rest: '60s rest', tip: '2.5–5 kg se bilkul clean form mein maaro.' },
      intermediate: { sets: '4 sets', reps: '12–15 reps', rest: '60s rest', tip: 'Elbows ko wrists se thoda upar rakho.' },
      pro: { sets: '4–5 sets', reps: '12–15 reps', rest: '45–60s rest', tip: 'Strict pauses + last set drop-set.' },
    },
  },
  arms: {
    summary: 'Biceps ki peak aur arm size badhane ke liye strict dumbbell curl.',
    steps: [
      'Seedhe khade hon, elbows hips ke paas pin karein aur palms saamne/side rakhein.',
      'Ek haath se dumbbell upar curl karein aur palm ko upar ki taraf rotate karein.',
      'Top par bicep squeeze karke 2 second mein dheere neeche laayein.',
    ],
    mistakes: 'Elbows aage laakar ya kamar jhulakar curl mat karein.',
    levels: {
      beginner: { sets: '3 sets', reps: '12 reps', rest: '60s rest', tip: 'Body steady rakho aur full range maaro.' },
      intermediate: { sets: '3–4 sets', reps: '10–12 reps', rest: '60s rest', tip: 'Slow lowering phase se maximum pump.' },
      pro: { sets: '4 sets', reps: '8–10 reps', rest: '60–75s rest', tip: 'Peak contraction 1s hold har rep mein.' },
    },
  },
  core: {
    summary: 'Strong abs, stable spine aur daily stamina ke liye core hold / bodyweight routine.',
    steps: [
      'Elbows seedhe kandhon ke neeche rakhein aur pair peeche seedhe tikaayein.',
      'Glutes squeeze karein, pet andar tight rakhein aur sir se heels tak seedhi line banayein.',
      'Naak se gehri saans lete hue bina hips giraye hold rakhein.',
    ],
    mistakes: 'Hips neeche jhukana ya bahut upar uthana core tension khatam kar deta hai.',
    levels: {
      beginner: { sets: '3 sets', reps: '30–40 sec hold', rest: '45s rest', tip: 'Form tutne se pehle ruk jao, clean hold rakho.' },
      intermediate: { sets: '3 sets', reps: '50–60 sec hold', rest: '45s rest', tip: 'Steady breathing + tight glutes.' },
      pro: { sets: '4 sets', reps: '75–90 sec hold', rest: '45s rest', tip: 'Weighted plate ya hollow-body variation.' },
    },
  },
};

export function getExerciseGuide(exercise: ExerciseItem): ExerciseGuide {
  return (
    GUIDE_BY_IMAGE_KEY[exercise.imageKey] || {
      summary: `${exercise.muscleGroup} training exercise for clean strength progress.`,
      steps: [
        'Setup posture seedha rakhein aur core ko halka tight kar lein.',
        'Control ke saath full range of motion mein har rep complete karein.',
        'Lowering phase dheere rakhein aur saans regular chhodte rahein.',
      ],
      mistakes: 'Jaldi ya swing karke weight mat uthayein — form sabse zaroori hai.',
      levels: DEFAULT_LEVELS,
    }
  );
}
