import { LIBRARY, type ExInfo } from '../content/library';
import type { ExerciseLog, RoutineExercise } from '../db';
import { matchDefault } from '../seed';

const BASE = import.meta.env.BASE_URL;

export function infoFor(e: Pick<RoutineExercise | ExerciseLog, 'name'> & { lib?: string }): ExInfo | undefined {
  const lib = e.lib ?? matchDefault(e.name)?.lib;
  return lib ? LIBRARY[lib] : undefined;
}
export function libInfo(id: string): ExInfo | undefined { return LIBRARY[id]; }

export function frames(info: ExInfo | undefined): string[] {
  return info?.img ? [`${BASE}ex/${info.id}-0.webp`, `${BASE}ex/${info.id}-1.webp`] : [];
}

/** YouTube search for proper-form videos (opens the YouTube app on phones). */
export function videoUrl(name: string, custom?: string) {
  return custom || `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to do ${name} proper form`)}`;
}

/** "30 s" → 30, "30-45 s" → 30, "5 min" → 300, "15-20 min" → 900; null when not a time. */
export function parseSeconds(dose: string): number | null {
  const m = dose.match(/(\d+(?:\.\d+)?)\s*(?:[-–]\s*\d+\s*)?(s|sec|min)\b/i);
  if (!m) return null;
  return Math.round(Number(m[1]) * (m[2].toLowerCase().startsWith('m') ? 60 : 1));
}
