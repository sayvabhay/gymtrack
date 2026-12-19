import Dexie, { type Table } from 'dexie';
import { defaultRoutines, defaultSettings } from './seed';

export type ExType = 'strength' | 'bodyweight' | 'timed';

export interface RoutineExercise {
  id: string;
  name: string;
  type: ExType;
  sets: number;
  reps: string; // "8-12", "10", "30 s", "10 × 1 min"
  weight: number | null; // kg, strength only
  link: string; // image / GIF / video reference
}

export interface Routine {
  id: string;
  name: string;
  order: number;
  exercises: RoutineExercise[];
}

export interface SetLog {
  weight: number | null;
  reps: number | null;
  done: boolean;
}

export interface ExerciseLog {
  exId: string;
  name: string;
  type: ExType;
  targetSets: number;
  targetReps: string;
  link: string;
  sets: SetLog[];
}

export interface Session {
  id?: number;
  routineId: string;
  routineName: string;
  startedAt: number;
  endedAt: number; // 0 while in progress
  exercises: ExerciseLog[];
  volume: number;
}

export interface WeightEntry { date: string; kg: number }
export interface StepsEntry { date: string; steps: number }
export interface FoodEntry { id?: number; date: string; name: string; kcal: number; protein: number; at: number }

export interface Settings {
  id: 'main';
  daysPerWeek: 4 | 5;
  kcalTarget: number;
  proteinTarget: number;
  stepTarget: number;
  startWeight: number;
  goalWeight: number;
  startDate: string;
  goalDate: string;
  rest: number; // seconds
}

class GymDB extends Dexie {
  routines!: Table<Routine, string>;
  sessions!: Table<Session, number>;
  weights!: Table<WeightEntry, string>;
  steps!: Table<StepsEntry, string>;
  food!: Table<FoodEntry, number>;
  settings!: Table<Settings, string>;

  constructor() {
    super('gymtrack');
    this.version(1).stores({
      routines: 'id, order',
      sessions: '++id, startedAt, endedAt, routineId',
      weights: 'date',
      steps: 'date',
      food: '++id, date',
      settings: 'id',
    });
    this.on('populate', (tx) => {
      tx.table('routines').bulkAdd(defaultRoutines());
      tx.table('settings').add(defaultSettings());
    });
  }
}

export const db = new GymDB();
export const TABLES = ['routines', 'sessions', 'weights', 'steps', 'food', 'settings'] as const;
