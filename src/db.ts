import Dexie, { type Table } from 'dexie';
import { defaultRoutines, defaultSettings, matchDefault } from './seed';

export type ExType = 'strength' | 'bodyweight' | 'timed';
export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';

/** One move inside a guided circuit (warm-up, core circuit, cool-down). */
export interface Move { lib: string; dose: string }

export interface RoutineExercise {
  id: string;
  name: string;
  type: ExType;
  sets: number; // rounds for a circuit
  reps: string; // "8-12", "30 s", "2 min"
  weight: number | null;
  link: string; // optional custom video / image link
  lib?: string; // exercise library id (photos, cues, steps)
  moves?: Move[]; // present → guided circuit
}

export interface Routine { id: string; name: string; order: number; exercises: RoutineExercise[] }

export interface SetLog { weight: number | null; reps: number | null; done: boolean }

export interface ExerciseLog {
  exId: string;
  name: string;
  type: ExType;
  targetSets: number;
  targetReps: string;
  link: string;
  lib?: string;
  moves?: Move[];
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
export interface WaterEntry { date: string; glasses: number }
export interface FoodEntry { id?: number; date: string; name: string; kcal: number; protein: number; at: number; meal?: MealSlot }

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
  rest: number;
  waterTarget?: number; // glasses of 250 ml
  onboarded?: boolean;
}

class GymDB extends Dexie {
  routines!: Table<Routine, string>;
  sessions!: Table<Session, number>;
  weights!: Table<WeightEntry, string>;
  steps!: Table<StepsEntry, string>;
  food!: Table<FoodEntry, number>;
  settings!: Table<Settings, string>;
  water!: Table<WaterEntry, string>;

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
    // v2: exercise library links, guided circuits, water, meal slots.
    this.version(2).stores({ water: 'date' }).upgrade(async (tx) => {
      await tx.table('routines').toCollection().modify((r: Routine) => {
        r.exercises = r.exercises.map((e) => {
          const d = matchDefault(e.name);
          return d ? { ...e, name: d.name, lib: d.lib, moves: d.moves, type: d.type, reps: e.moves ? e.reps : d.moves ? d.reps : e.reps } : e;
        });
      });
      // Anyone upgrading has already used the app.
      await tx.table('settings').toCollection().modify((s: Settings) => { s.onboarded = true; s.waterTarget ??= 10; });
    });
    this.on('populate', (tx) => {
      tx.table('routines').bulkAdd(defaultRoutines());
      tx.table('settings').add(defaultSettings());
    });
  }
}

export const db = new GymDB();
export const TABLES = ['routines', 'sessions', 'weights', 'steps', 'food', 'settings', 'water'] as const;
