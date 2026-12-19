import type { ExType, Routine, RoutineExercise, Settings } from './db';

let n = 0;
const uid = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const newId = uid;

/** Default form reference: an image search for an exercise GIF. Editable per exercise. */
export const formLink = (name: string) =>
  `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${name} exercise form gif`)}`;

function ex(name: string, type: ExType, sets: number, reps: string, weight: number | null = null): RoutineExercise {
  return { id: uid(), name, type, sets, reps, weight, link: formLink(name) };
}
const S = (name: string, weight: number | null = null, sets = 3, reps = '8-12') => ex(name, 'strength', sets, reps, weight);
const B = (name: string, sets = 3, reps = '10-15') => ex(name, 'bodyweight', sets, reps);
const T = (name: string, sets: number, reps: string) => ex(name, 'timed', sets, reps);

const warmup = () => T('Warm-up: 5 min cardio + dynamic mobility', 1, '5-8 min');
const cooldown = () => T('Cool-down stretches', 1, '5 min');

export function defaultRoutines(): Routine[] {
  return [
    {
      id: 'upper', name: 'Upper body', order: 0, exercises: [
        warmup(),
        S('Dumbbell front + lateral raise', 5),
        S('Cable rope face pull'),
        S('Dumbbell shrugs', 15),
        S('Seated barbell overhead press'),
        S('Incline dumbbell press', 5),
        S('Incline dumbbell curl'),
        S('Barbell curl'),
        B('Bench dips'),
        S('Overhead dumbbell tricep extension', 10),
        T('Plank', 3, '30-45 s'),
        B('Dead bug', 3, '10 / side'),
        B('Reverse crunch', 3, '12-15'),
        B('Leg raises', 3, '12-15'),
        cooldown(),
      ],
    },
    {
      id: 'legs', name: 'Legs', order: 1, exercises: [
        warmup(),
        S('Squats', null, 2),
        S('Dumbbell walking lunges', 7.5, 4, '10-12 / leg'),
        S('Goblet squat', null, 4),
        S('Sumo squat'),
        S('Dumbbell squat', 10),
        S('Lying leg curl'),
        S('Seated leg extension'),
        S('Calf raises', null, 3, '12-15'),
        T('Core circuit (plank, dead bug, reverse crunch)', 3, '1 round'),
        cooldown(),
      ],
    },
    {
      id: 'full', name: 'Full body', order: 2, exercises: [
        warmup(),
        S('Flat dumbbell bench press', 10),
        S('Incline dumbbell fly', 7.5),
        S('Dumbbell bicep curl', 5),
        S('Pec deck'),
        S('Reverse pec deck'),
        S('Seated cable row'),
        S('Wide grip lat pulldown'),
        S('Reverse grip lat pulldown'),
        S('Barbell bent-over row'),
        T('Core: plank + dead bug + leg raises', 3, '1 round'),
        cooldown(),
      ],
    },
    {
      id: 'legsb', name: 'Legs B', order: 3, exercises: [
        warmup(),
        S('Romanian deadlift'),
        S('Hip thrust'),
        S('Bulgarian split squat', null, 3, '8-12 / leg'),
        S('Leg press'),
        S('Dumbbell step-ups', null, 3, '10 / leg'),
        S('Seated calf raise', null, 3, '12-15'),
        T('Side plank', 3, '30 s / side'),
        B('Bird dog', 3, '10 / side'),
        B('Russian twist', 3, '20'),
        cooldown(),
      ],
    },
    {
      id: 'cardio', name: 'Cardio + core', order: 4, exercises: [
        warmup(),
        T('Intervals: 1 min fast / 1 min easy', 10, '2 min'),
        S('Kettlebell swings', null, 3, '15-20'),
        B('Mountain climbers', 3, '30 s'),
        T('Plank + side plank', 3, '30 s each'),
        B('Dead bug', 3, '10 / side'),
        T('Incline walk', 1, '15-20 min'),
        cooldown(),
      ],
    },
  ];
}

/** Weekday (0 = Sun) → routine id. */
export const SCHEDULES: Record<4 | 5, Record<number, string>> = {
  4: { 1: 'upper', 2: 'legs', 4: 'full', 6: 'legsb' },
  5: { 1: 'upper', 2: 'legs', 3: 'cardio', 4: 'full', 5: 'legsb' },
};

export function defaultSettings(): Settings {
  return {
    id: 'main',
    daysPerWeek: 4,
    kcalTarget: 1750,
    proteinTarget: 120,
    stepTarget: 10000,
    startWeight: 68,
    goalWeight: 62,
    startDate: '2026-12-19',
    goalDate: '2027-03-15',
    rest: 90,
  };
}

export interface QuickFood { name: string; emoji: string; kcal: number; protein: number; veg: boolean }

/** Approximate values for home-style portions. A katori ≈ 150 ml / 150 g cooked. */
export const QUICK_FOODS: QuickFood[] = [
  { name: 'Roti (no ghee)', emoji: '🫓', kcal: 100, protein: 3, veg: true },
  { name: 'Dal, 1 katori', emoji: '🥣', kcal: 150, protein: 9, veg: true },
  { name: 'Rice, 1 katori', emoji: '🍚', kcal: 190, protein: 4, veg: true },
  { name: 'Whole egg', emoji: '🥚', kcal: 75, protein: 6, veg: false },
  { name: 'Egg white', emoji: '⚪', kcal: 17, protein: 3.6, veg: false },
  { name: 'Chicken breast 100 g', emoji: '🍗', kcal: 165, protein: 31, veg: false },
  { name: 'Paneer 100 g', emoji: '🧀', kcal: 265, protein: 18, veg: true },
  { name: 'Whey, 1 scoop', emoji: '🥤', kcal: 120, protein: 24, veg: true },
  { name: 'Curd, 1 katori', emoji: '🥛', kcal: 90, protein: 5, veg: true },
  { name: 'Fruit, 1 medium', emoji: '🍎', kcal: 80, protein: 1, veg: true },
  { name: 'Oil / ghee, 1 tsp', emoji: '🫗', kcal: 45, protein: 0, veg: true },
  { name: 'Sabzi, 1 katori', emoji: '🥦', kcal: 80, protein: 3, veg: true },
];

export const SAMPLE_DAY = [
  { meal: 'Breakfast', items: '2 whole eggs + 3 egg whites bhurji, 1 roti, black coffee', kcal: 300, protein: 26 },
  { meal: 'Mid-morning', items: '1 fruit (apple / guava / orange)', kcal: 80, protein: 1 },
  { meal: 'Lunch', items: '2 roti, 1 katori dal, 150 g chicken curry (1 tsp oil), salad, 1 katori curd', kcal: 735, protein: 66 },
  { meal: 'Post-workout', items: '1 scoop whey in water, black coffee or chai without sugar', kcal: 120, protein: 24 },
  { meal: 'Dinner', items: '1 katori rice, 75 g paneer bhurji (1 tsp oil), 1 katori sabzi, salad', kcal: 485, protein: 21 },
];
export const SAMPLE_TUESDAY = 'Tuesday (veg): swap chicken for 100 g paneer or 50 g dry soya chunks + an extra katori of curd, and add a second whey scoop if protein is short.';
