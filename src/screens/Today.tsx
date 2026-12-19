import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { SCHEDULES } from '../seed';
import { Bar, Card, Header, NumInput } from '../components/ui';
import type { Tab } from '../components/TabBar';
import { addDays, fmtDate, parseYmd, WEEKDAYS } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';
import { avg7, weeklyCheckIn } from '../lib/weight';
import { startSession } from '../lib/workout';

export default function Today({ go, onStart }: { go: (t: Tab) => void; onStart: () => void }) {
  const today = useToday();
  const s = useSettings();
  const dow = parseYmd(today).getDay();
  const schedule = SCHEDULES[s.daysPerWeek];
  const routines = useLiveQuery(() => db.routines.orderBy('order').toArray(), []) ?? [];
  const weights = useLiveQuery(() => db.weights.toArray(), []) ?? [];
  const steps = useLiveQuery(() => db.steps.get(today), [today]);
  const food = useLiveQuery(() => db.food.where('date').equals(today).toArray(), [today]) ?? [];
  const weekStart = addDays(today, -((dow + 6) % 7)); // Monday
  const weekSessions = useLiveQuery(
    () => db.sessions.where('startedAt').aboveOrEqual(parseYmd(weekStart).getTime()).filter((x) => x.endedAt > 0).toArray(),
    [weekStart],
  ) ?? [];

  const todays = routines.find((r) => r.id === schedule[dow]);
  const doneToday = weekSessions.some((x) => x.routineId === todays?.id && new Date(x.startedAt).getDay() === dow);
  let next: { day: number; name: string } | null = null;
  for (let i = 1; i <= 7 && !next; i++) {
    const d = (dow + i) % 7;
    const r = routines.find((x) => x.id === schedule[d]);
    if (r) next = { day: d, name: r.name };
  }

  const kcal = food.reduce((a, f) => a + f.kcal, 0);
  const protein = food.reduce((a, f) => a + f.protein, 0);
  const todayW = weights.find((w) => w.date === today);
  const a7 = avg7(weights, today);
  const check = weeklyCheckIn(weights, today, s.kcalTarget);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const start = async () => { if (todays) { await startSession(todays); onStart(); } };

  return (
    <>
      <Header title={greet} sub={fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' }) + (dow === 2 ? ' · Veg day 🥬' : '')} />

      <Card className="hero">
        <p className="eyebrow">Today's workout</p>
        {todays ? (
          <>
            <h2>{todays.name}</h2>
            <p className="muted">{todays.exercises.length} exercises · ~60 min</p>
            {doneToday ? <p className="pill good">✓ Done today — great work</p> : <button className="btn big" onClick={start}>Start workout</button>}
          </>
        ) : (
          <>
            <h2>Rest day</h2>
            <p className="muted">Recover, stretch and hit {s.stepTarget.toLocaleString('en-IN')} steps.{next && ` Next: ${WEEKDAYS[next.day]} · ${next.name}.`}</p>
            <button className="btn ghost" onClick={() => go('workouts')}>Train anyway</button>
          </>
        )}
        <div className="week">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => {
            const planned = !!schedule[d];
            const did = weekSessions.some((x) => new Date(x.startedAt).getDay() === d);
            return (
              <div key={d} className={`day ${d === dow ? 'now' : ''} ${did ? 'did' : planned ? 'plan' : ''}`}>
                <span>{WEEKDAYS[d][0]}</span><i />
              </div>
            );
          })}
        </div>
      </Card>

      <Card className={`check ${check.tone}`}>
        <p className="eyebrow">Weekly check-in</p>
        <h3>{check.title}</h3>
        <p>{check.body}</p>
      </Card>

      <div className="grid2">
        <QuickWeight today={today} current={todayW?.kg ?? null} avg={a7} />
        <QuickSteps today={today} current={steps?.steps ?? null} target={s.stepTarget} />
      </div>

      <Card onClick={() => go('food')} className="tap">
        <div className="row between"><p className="eyebrow">Food today</p><span className="muted">Log →</span></div>
        <div className="stat-row">
          <div><b>{Math.round(kcal)}</b><span> / {s.kcalTarget} kcal</span></div>
          <div><b>{Math.round(protein)}</b><span> / {s.proteinTarget} g protein</span></div>
        </div>
        <Bar value={kcal} max={s.kcalTarget} />
        <Bar value={protein} max={s.proteinTarget} color="var(--blue)" />
      </Card>
    </>
  );
}

function QuickWeight({ today, current, avg }: { today: string; current: number | null; avg: number | null }) {
  const [v, setV] = useState<number | null>(null);
  const save = async () => { if (v && v > 20 && v < 300) { await db.weights.put({ date: today, kg: v }); setV(null); } };
  return (
    <Card>
      <p className="eyebrow">Weight</p>
      <p className="big-num">{current ?? '—'}<small> kg</small></p>
      <p className="muted small">7-day avg {avg ? avg.toFixed(1) : '—'}</p>
      <div className="row">
        <NumInput value={v} onChange={setV} placeholder="kg" />
        <button className="btn sq" onClick={save} disabled={!v}>✓</button>
      </div>
    </Card>
  );
}

function QuickSteps({ today, current, target }: { today: string; current: number | null; target: number }) {
  const [v, setV] = useState<number | null>(null);
  const save = async () => { if (v != null && v >= 0) { await db.steps.put({ date: today, steps: Math.round(v) }); setV(null); } };
  return (
    <Card>
      <p className="eyebrow">Steps</p>
      <p className="big-num">{current != null ? current.toLocaleString('en-IN') : '—'}</p>
      <Bar value={current ?? 0} max={target} color="var(--blue)" />
      <div className="row">
        <NumInput value={v} onChange={setV} placeholder="steps" decimal={false} />
        <button className="btn sq" onClick={save} disabled={v == null}>✓</button>
      </div>
    </Card>
  );
}
