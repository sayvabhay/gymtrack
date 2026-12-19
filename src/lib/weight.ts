import type { Settings, WeightEntry } from '../db';
import { addDays, daysBetween } from './date';

/** Mean of entries in the 7 days ending on `date`, or null if fewer than `min` entries. */
export function avg7(entries: WeightEntry[], date: string, min = 1): number | null {
  const from = addDays(date, -6);
  const xs = entries.filter((e) => e.date >= from && e.date <= date).map((e) => e.kg);
  if (xs.length < min) return null;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

export function goalOn(s: Settings, date: string): number {
  const total = daysBetween(s.startDate, s.goalDate);
  const t = Math.min(Math.max(daysBetween(s.startDate, date) / total, 0), 1);
  return s.startWeight + (s.goalWeight - s.startWeight) * t;
}

export type CheckIn = { tone: 'good' | 'warn' | 'info'; title: string; body: string; lossPerWeek?: number };

/**
 * Weekly check-in from 7-day averages:
 *  - losing > 1 kg/week → add 150 kcal
 *  - losing < 0.3 kg/week for two weeks running → cut 150 kcal
 */
export function weeklyCheckIn(entries: WeightEntry[], today: string, kcal: number): CheckIn {
  const MIN = 3; // need a few weigh-ins per week for a fair average
  const a0 = avg7(entries, today, MIN);
  const a1 = avg7(entries, addDays(today, -7), MIN);
  const a2 = avg7(entries, addDays(today, -14), MIN);
  if (a0 == null || a1 == null)
    return { tone: 'info', title: 'Keep weighing in', body: 'Weigh yourself most mornings (after the toilet, before food). The check-in needs at least 3 weigh-ins in each of the last 2 weeks.' };
  const loss = a1 - a0;
  const loss2 = a2 != null ? a2 - a1 : null;
  if (loss > 1)
    return { tone: 'warn', lossPerWeek: loss, title: `Losing fast: ${loss.toFixed(2)} kg/week`, body: `That risks muscle loss. Add 150 kcal/day → ${kcal + 150} kcal (e.g. 1 roti + 1 fruit).` };
  if (loss < 0.3 && loss2 != null && loss2 < 0.3)
    return { tone: 'warn', lossPerWeek: loss, title: `Stalled: ${loss.toFixed(2)} kg/week for 2 weeks`, body: `Cut 150 kcal/day → ${kcal - 150} kcal (e.g. half a katori of rice and 1 tsp less oil). Keep protein at target.` };
  if (loss < 0.3)
    return { tone: 'info', lossPerWeek: loss, title: `Slow week: ${loss.toFixed(2)} kg`, body: 'One slow week is normal (water, salt, sleep). If next week is also under 0.3 kg, cut 150 kcal.' };
  return { tone: 'good', lossPerWeek: loss, title: `On track: −${loss.toFixed(2)} kg/week`, body: 'Right in the 0.3–1 kg range. Change nothing.' };
}
