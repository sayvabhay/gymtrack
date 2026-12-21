import { db, type ExerciseLog, type Routine, type Session, type SetLog } from '../db';

const key = (name: string) => name.trim().toLowerCase();

/** Top of the rep range: "8-12" → 12, "15" → 15, "30 s" → null for non-strength. */
export function repTop(reps: string): number | null {
  const range = reps.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (range) return Number(range[2]);
  const one = reps.match(/^\s*(\d+)/);
  return one ? Number(one[1]) : null;
}
export function repBottom(reps: string): number | null {
  const m = reps.match(/^\s*(\d+)/);
  return m ? Number(m[1]) : null;
}

export const isFinished = (s: Session) => s.endedAt > 0;

/** Most recent finished log of each exercise name, newest session first. */
export async function lastLogs(): Promise<Map<string, { log: ExerciseLog; date: number }>> {
  const sessions = await db.sessions.orderBy('startedAt').reverse().filter(isFinished).toArray();
  const map = new Map<string, { log: ExerciseLog; date: number }>();
  for (const s of sessions)
    for (const e of s.exercises) {
      const k = key(e.name);
      if (!map.has(k) && e.sets.some((x) => x.done)) map.set(k, { log: e, date: s.startedAt });
    }
  return map;
}

export function getLast(map: Map<string, { log: ExerciseLog; date: number }>, name: string) {
  return map.get(key(name));
}

export function increment(name: string): number {
  return /dumbbell|kettlebell|\bdb\b/i.test(name) ? 1 : 2.5;
}

/** Progression hint: all sets done at the top of the rep range → add weight. */
export function progression(log: ExerciseLog | undefined, reps: string, name: string) {
  if (!log || log.type !== 'strength') return null;
  const top = repTop(reps);
  if (!top) return null;
  const done = log.sets.filter((s) => s.done);
  if (done.length < log.targetSets || done.length === 0) return null;
  if (!done.every((s) => (s.reps ?? 0) >= top)) return null;
  const w = Math.max(...done.map((s) => s.weight ?? 0));
  const inc = increment(name);
  return { from: w, to: Math.round((w + inc) * 10) / 10, inc, top };
}

export async function startSession(routine: Routine): Promise<number> {
  const last = await lastLogs();
  const exercises: ExerciseLog[] = routine.exercises.map((ex) => {
    const prev = getLast(last, ex.name)?.log;
    const sets: SetLog[] = Array.from({ length: ex.sets }, (_, i) => {
      const p = prev?.sets.filter((s) => s.done)[i] ?? prev?.sets[prev.sets.length - 1];
      return {
        weight: ex.type === 'strength' && !ex.moves ? (p?.weight ?? ex.weight) : null,
        reps: ex.type === 'timed' || ex.moves ? null : (p?.reps ?? repBottom(ex.reps)),
        done: false,
      };
    });
    return { exId: ex.id, name: ex.name, type: ex.type, targetSets: ex.sets, targetReps: ex.reps, link: ex.link, lib: ex.lib, moves: ex.moves, sets };
  });
  return db.sessions.add({
    routineId: routine.id,
    routineName: routine.name,
    startedAt: Date.now(),
    endedAt: 0,
    exercises,
    volume: 0,
  });
}

export function volumeOf(exercises: ExerciseLog[]): number {
  let v = 0;
  for (const e of exercises) for (const s of e.sets) if (s.done && s.weight && s.reps) v += s.weight * s.reps;
  return Math.round(v);
}

export function setCounts(exercises: ExerciseLog[]) {
  let done = 0, total = 0;
  for (const e of exercises) for (const s of e.sets) { total++; if (s.done) done++; }
  return { done, total };
}

export function bestWeight(log: ExerciseLog): number | null {
  const ws = log.sets.filter((s) => s.done && s.weight).map((s) => s.weight as number);
  return ws.length ? Math.max(...ws) : null;
}
