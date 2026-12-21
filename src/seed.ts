import type { ExType, Move, Routine, RoutineExercise, Settings } from './db';

let n = 0;
const uid = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const newId = uid;

function ex(name: string, lib: string | undefined, type: ExType, sets: number, reps: string, weight: number | null = null, moves?: Move[]): RoutineExercise {
  return { id: uid(), name, type, sets, reps, weight, link: '', lib, ...(moves ? { moves } : {}) };
}
const S = (name: string, lib: string, weight: number | null = null, sets = 3, reps = '8-12') => ex(name, lib, 'strength', sets, reps, weight);
const B = (name: string, lib: string, sets = 3, reps = '10-15') => ex(name, lib, 'bodyweight', sets, reps);
const T = (name: string, lib: string, sets: number, reps: string) => ex(name, lib, 'timed', sets, reps);
const C = (name: string, rounds: number, moves: Move[]) => ex(name, undefined, 'timed', rounds, rounds > 1 ? `${rounds} rounds` : `${moves.length} moves`, null, moves);

export const WARMUP: Move[] = [
  { lib: 'Bicycling_Stationary', dose: '5 min' },
  { lib: 'Arm_Circles', dose: '30 s' },
  { lib: 'Standing_Hip_Circles', dose: '30 s' },
  { lib: 'Bodyweight_Squat', dose: '10 reps' },
  { lib: 'Cat_Stretch', dose: '30 s' },
];
const COOLDOWN = (upper: boolean): Move[] => [
  { lib: 'Standing_Hamstring_and_Calf_Stretch', dose: '30 s / side' },
  { lib: 'Quad_Stretch', dose: '30 s / side' },
  upper ? { lib: 'Triceps_Stretch', dose: '30 s / side' } : { lib: 'Intermediate_Hip_Flexor_and_Quad_Stretch', dose: '30 s / side' },
  { lib: 'Chest_And_Front_Of_Shoulder_Stretch', dose: '30 s' },
  { lib: 'Childs_Pose', dose: '45 s' },
];
const warmup = () => C('Warm-up', 1, WARMUP);
const cooldown = (upper = false) => C('Cool-down', 1, COOLDOWN(upper));

export function defaultRoutines(): Routine[] {
  return [
    {
      id: 'upper', name: 'Upper body', order: 0, exercises: [
        warmup(),
        S('Dumbbell front + lateral raise', 'Side_Laterals_to_Front_Raise', 5),
        S('Cable rope face pull', 'Face_Pull'),
        S('Dumbbell shrugs', 'Dumbbell_Shrug', 15),
        S('Seated barbell overhead press', 'Seated_Barbell_Military_Press'),
        S('Incline dumbbell press', 'Incline_Dumbbell_Press', 5),
        S('Incline dumbbell curl', 'Incline_Dumbbell_Curl'),
        S('Barbell curl', 'Barbell_Curl'),
        B('Bench dips', 'Bench_Dips'),
        S('Overhead dumbbell tricep extension', 'Standing_Dumbbell_Triceps_Extension', 10),
        T('Plank', 'Plank', 3, '30-45 s'),
        B('Dead bug', 'Dead_Bug', 3, '10 / side'),
        B('Reverse crunch', 'Reverse_Crunch', 3, '12-15'),
        B('Leg raises', 'Flat_Bench_Lying_Leg_Raise', 3, '12-15'),
        cooldown(true),
      ],
    },
    {
      id: 'legs', name: 'Legs', order: 1, exercises: [
        warmup(),
        S('Squats', 'Barbell_Squat', null, 2),
        S('Dumbbell walking lunges', 'Dumbbell_Lunges', 7.5, 4, '10-12 / leg'),
        S('Goblet squat', 'Goblet_Squat', null, 4),
        S('Sumo squat', 'Plie_Dumbbell_Squat'),
        S('Dumbbell squat', 'Dumbbell_Squat', 10),
        S('Lying leg curl', 'Lying_Leg_Curls'),
        S('Seated leg extension', 'Leg_Extensions'),
        S('Calf raises', 'Standing_Calf_Raises', null, 3, '12-15'),
        C('Core circuit', 3, [{ lib: 'Plank', dose: '30 s' }, { lib: 'Dead_Bug', dose: '10 / side' }, { lib: 'Reverse_Crunch', dose: '12 reps' }]),
        cooldown(),
      ],
    },
    {
      id: 'full', name: 'Full body', order: 2, exercises: [
        warmup(),
        S('Flat dumbbell bench press', 'Dumbbell_Bench_Press', 10),
        S('Incline dumbbell fly', 'Incline_Dumbbell_Flyes', 7.5),
        S('Dumbbell bicep curl', 'Dumbbell_Bicep_Curl', 5),
        S('Pec deck', 'Butterfly'),
        S('Reverse pec deck', 'Reverse_Machine_Flyes'),
        S('Seated cable row', 'Seated_Cable_Rows'),
        S('Wide grip lat pulldown', 'Wide-Grip_Lat_Pulldown'),
        S('Reverse grip lat pulldown', 'Underhand_Cable_Pulldowns'),
        S('Barbell bent-over row', 'Bent_Over_Barbell_Row'),
        C('Core circuit', 3, [{ lib: 'Plank', dose: '30 s' }, { lib: 'Dead_Bug', dose: '10 / side' }, { lib: 'Flat_Bench_Lying_Leg_Raise', dose: '12 reps' }]),
        cooldown(true),
      ],
    },
    {
      id: 'legsb', name: 'Legs B', order: 3, exercises: [
        warmup(),
        S('Romanian deadlift', 'Romanian_Deadlift'),
        S('Hip thrust', 'Barbell_Hip_Thrust'),
        S('Bulgarian split squat', 'Split_Squat_with_Dumbbells', null, 3, '8-12 / leg'),
        S('Leg press', 'Leg_Press'),
        S('Dumbbell step-ups', 'Dumbbell_Step_Ups', null, 3, '10 / leg'),
        S('Seated calf raise', 'Seated_Calf_Raise', null, 3, '12-15'),
        T('Side plank', 'Side_Bridge', 3, '30 s / side'),
        B('Bird dog', 'Bird_Dog', 3, '10 / side'),
        B('Russian twist', 'Russian_Twist', 3, '20'),
        cooldown(),
      ],
    },
    {
      id: 'cardio', name: 'Cardio + core', order: 4, exercises: [
        warmup(),
        T('Intervals: 1 min fast / 1 min easy', 'Running_Treadmill', 10, '2 min'),
        S('Kettlebell swings', 'One-Arm_Kettlebell_Swings', null, 3, '15-20'),
        T('Mountain climbers', 'Mountain_Climbers', 3, '30 s'),
        C('Plank + side plank', 3, [{ lib: 'Plank', dose: '30 s' }, { lib: 'Side_Bridge', dose: '30 s / side' }]),
        B('Dead bug', 'Dead_Bug', 3, '10 / side'),
        T('Incline walk', 'Walking_Treadmill', 1, '15-20 min'),
        cooldown(),
      ],
    },
  ];
}

const norm = (s: string) => s.trim().toLowerCase();
/** Old names from v1 → their current default. */
const ALIASES: Record<string, string> = {
  'warm-up: 5 min cardio + dynamic mobility': 'warm-up',
  'cool-down stretches': 'cool-down',
  'core circuit (plank, dead bug, reverse crunch)': 'core circuit',
  'core: plank + dead bug + leg raises': 'core circuit',
};
export function matchDefault(name: string): RoutineExercise | undefined {
  const k = ALIASES[norm(name)] ?? norm(name);
  for (const r of defaultRoutines()) for (const e of r.exercises) if (norm(e.name) === k) return e;
  return undefined;
}

/** Weekday (0 = Sun) → routine id. */
export const SCHEDULES: Record<4 | 5, Record<number, string>> = {
  4: { 1: 'upper', 2: 'legs', 4: 'full', 6: 'legsb' },
  5: { 1: 'upper', 2: 'legs', 3: 'cardio', 4: 'full', 5: 'legsb' },
};

export function defaultSettings(): Settings {
  return {
    id: 'main', daysPerWeek: 4, kcalTarget: 1750, proteinTarget: 120, stepTarget: 10000,
    startWeight: 68, goalWeight: 62, startDate: '2026-12-19', goalDate: '2027-03-15', rest: 90, waterTarget: 10, onboarded: false,
  };
}

export interface QuickFood { name: string; kcal: number; protein: number; veg: boolean }
/** Single portions for "something else". A katori ≈ 150 ml / 150 g cooked. */
export const QUICK_FOODS: QuickFood[] = [
  { name: 'Roti', kcal: 100, protein: 3, veg: true },
  { name: 'Dal · 1 katori', kcal: 150, protein: 9, veg: true },
  { name: 'Rice · 1 katori', kcal: 190, protein: 4, veg: true },
  { name: 'Sabzi · 1 katori', kcal: 80, protein: 3, veg: true },
  { name: 'Curd · 1 katori', kcal: 90, protein: 5, veg: true },
  { name: 'Paneer · 100 g', kcal: 265, protein: 18, veg: true },
  { name: 'Whey · 1 scoop', kcal: 120, protein: 24, veg: true },
  { name: 'Fruit', kcal: 80, protein: 1, veg: true },
  { name: 'Chai, no sugar', kcal: 40, protein: 2, veg: true },
  { name: 'Oil or ghee · 1 tsp', kcal: 45, protein: 0, veg: true },
  { name: 'Whole egg', kcal: 75, protein: 6, veg: false },
  { name: 'Egg white', kcal: 17, protein: 3.6, veg: false },
  { name: 'Chicken breast · 100 g', kcal: 165, protein: 31, veg: false },
];
