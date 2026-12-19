import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { SCHEDULES } from '../seed';
import { BigEntry, Card, Cell, Group, Nav, Sheet } from '../components/ui';
import type { Tab } from '../components/TabBar';
import { fmtDate, parseYmd, WEEKDAYS } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';
import { avg7, weeklyCheckIn } from '../lib/weight';
import { startSession } from '../lib/workout';

const TONE = { good: 'var(--green)', warn: 'var(--orange)', info: 'var(--label3)' };

export default function Today({ go, onStart }: { go: (t: Tab) => void; onStart: () => void }) {
  const today = useToday();
  const s = useSettings();
  const dow = parseYmd(today).getDay();
  const schedule = SCHEDULES[s.daysPerWeek];
  const routines = useLiveQuery(() => db.routines.orderBy('order').toArray(), []) ?? [];
  const weights = useLiveQuery(() => db.weights.toArray(), []) ?? [];
  const steps = useLiveQuery(() => db.steps.get(today), [today]);
  const food = useLiveQuery(() => db.food.where('date').equals(today).toArray(), [today]) ?? [];
  const doneToday = useLiveQuery(
    () => db.sessions.where('startedAt').aboveOrEqual(parseYmd(today).getTime()).filter((x) => x.endedAt > 0).count(),
    [today],
  ) ?? 0;
  const [sheet, setSheet] = useState<'weight' | 'steps' | null>(null);
  const [val, setVal] = useState<number | null>(null);

  const todays = routines.find((r) => r.id === schedule[dow]);
  let next: string | null = null;
  for (let i = 1; i <= 7 && !next; i++) {
    const r = routines.find((x) => x.id === schedule[(dow + i) % 7]);
    if (r) next = `${i === 1 ? 'Tomorrow' : WEEKDAYS[(dow + i) % 7]} · ${r.name}`;
  }
  const kcal = Math.round(food.reduce((a, f) => a + f.kcal, 0));
  const protein = Math.round(food.reduce((a, f) => a + f.protein, 0));
  const todayW = weights.find((w) => w.date === today);
  const a7 = avg7(weights, today);
  const check = weeklyCheckIn(weights, today, s.kcalTarget);

  const openSheet = (k: 'weight' | 'steps') => { setVal(k === 'weight' ? todayW?.kg ?? null : steps?.steps ?? null); setSheet(k); };
  const save = async () => {
    if (val == null) return;
    if (sheet === 'weight' && val > 20 && val < 300) await db.weights.put({ date: today, kg: val });
    if (sheet === 'steps' && val >= 0) await db.steps.put({ date: today, steps: Math.round(val) });
    setSheet(null);
  };

  return (
    <>
      <Nav eyebrow={fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })} title="Today" />

      <Card className="hero">
        {todays ? (
          <>
            <div className="kicker">Today's workout</div>
            <h2>{todays.name}</h2>
            <div className="sec">{todays.exercises.length} exercises · about 60 min</div>
            {doneToday ? <div className="done-badge">✓ Completed</div>
              : <button className="btn" onClick={async () => { await startSession(todays); onStart(); }}>Start Workout</button>}
          </>
        ) : (
          <>
            <div className="kicker">Rest day</div>
            <h2>Recover</h2>
            <div className="sec">{next ? `Next: ${next}` : 'Walk, stretch, sleep well.'}</div>
            <button className="btn tinted" onClick={() => go('workouts')}>Choose a Workout</button>
          </>
        )}
      </Card>

      <Group>
        <Cell title="Weight" value={todayW ? `${todayW.kg} kg` : 'Add'} onClick={() => openSheet('weight')} chevron
          sub={a7 ? `7-day average ${a7.toFixed(1)} kg` : undefined} />
        <Cell title="Steps" value={steps ? steps.steps.toLocaleString('en-IN') : 'Add'} onClick={() => openSheet('steps')} chevron
          sub={`Goal ${s.stepTarget.toLocaleString('en-IN')}`} />
        <Cell title="Food" value={`${kcal.toLocaleString("en-IN")} kcal`} onClick={() => go('food')} chevron sub={`${protein} of ${s.proteinTarget} g protein`} />
      </Group>

      <Group header="Weekly check-in" footer={check.body}>
        <Cell title={check.title} left={<span className="dot" style={{ background: TONE[check.tone] }} />} />
      </Group>

      {sheet && (
        <Sheet title={sheet === 'weight' ? 'Weight' : 'Steps'} onClose={() => setSheet(null)} onSave={save} canSave={val != null}>
          <BigEntry value={val} onChange={setVal} unit={sheet === 'weight' ? 'kg' : 'steps today'} decimal={sheet === 'weight'} />
          <p className="foot center">{sheet === 'weight' ? 'Weigh in the morning, after the toilet, before food.' : "Copy the number from your phone's Health or Fit app."}</p>
        </Sheet>
      )}
    </>
  );
}
