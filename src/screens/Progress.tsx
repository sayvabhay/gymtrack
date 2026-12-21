import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Session } from '../db';
import { BigEntry, Card, Cell, Group, Nav, Segmented, Sheet } from '../components/ui';
import { LineChart, Legend } from '../components/LineChart';
import { addDays, fmtDate, fmtDuration, parseYmd } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';
import { avg7, goalOn, weeklyCheckIn } from '../lib/weight';
import { bestWeight, setCounts } from '../lib/workout';
import { infoFor } from '../lib/exinfo';
import { Thumb } from '../components/exercise';
import { SCHEDULES } from '../seed';

function weekStart(t: number) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
const WEEK = 7 * 86400000;

function Summary({ sessions, onSteps }: { sessions: Session[]; onSteps: () => void }) {
  const s = useSettings();
  const today = useToday();
  const plan = Object.keys(SCHEDULES[s.daysPerWeek]).length;
  const ws = weekStart(Date.now());
  const thisWeek = sessions.filter((x) => x.startedAt >= ws);
  const mins = Math.round(thisWeek.reduce((a, x) => a + x.endedAt - x.startedAt, 0) / 60000);
  const vol = thisWeek.reduce((a, x) => a + x.volume, 0);
  const weeks = Array.from({ length: 8 }, (_, i) => { const st = ws - (7 - i) * WEEK; return { st, n: sessions.filter((x) => x.startedAt >= st && x.startedAt < st + WEEK).length }; });
  let streak = 0;
  for (let st = ws - WEEK; ; st -= WEEK) { const n = sessions.filter((x) => x.startedAt >= st && x.startedAt < st + WEEK).length; if (n >= plan) streak++; else break; }
  if (thisWeek.length >= plan) streak++;
  const prs = new Map<string, { name: string; w: number; at: number; lib?: string }>();
  for (const x of [...sessions].reverse()) for (const e of x.exercises) {
    if (e.type !== 'strength') continue;
    const b = bestWeight(e); if (b == null) continue;
    const cur = prs.get(e.name);
    if (!cur || b > cur.w) prs.set(e.name, { name: e.name, w: b, at: x.startedAt, lib: e.lib });
  }
  const recentPRs = [...prs.values()].sort((a, b) => b.at - a.at).slice(0, 6);
  const stepsWeek = useLiveQuery(() => db.steps.where('date').between(addDays(today, -6), today, true, true).toArray(), [today]) ?? [];
  const avgSteps = stepsWeek.length ? Math.round(stepsWeek.reduce((a, x) => a + x.steps, 0) / stepsWeek.length) : 0;
  const maxW = Math.max(plan, ...weeks.map((w) => w.n));
  const days = [1, 2, 3, 4, 5, 6, 0];
  return (
    <>
      <section className="card">
        <div className="row between"><b>This week</b><span className="foot">{thisWeek.length} of {plan} workouts</span></div>
        <div className="weekdots">
          {days.map((d, i) => {
            const did = thisWeek.some((x) => new Date(x.startedAt).getDay() === d);
            const planned = !!SCHEDULES[s.daysPerWeek][d];
            return <div key={d} className={`wdot ${did ? 'did' : planned ? 'plan' : ''}`}><i>{did ? '✓' : ''}</i><span>{'MTWTFSS'[i]}</span></div>;
          })}
        </div>
        <div className="stat3 flat">
          <div><b>{thisWeek.length}</b><span>Workouts</span></div>
          <div><b>{mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`}</b><span>Time</span></div>
          <div><b>{vol >= 1000 ? `${(vol / 1000).toFixed(1)}k` : vol}</b><span>kg lifted</span></div>
        </div>
      </section>

      <section className="card streak">
        <div className="flame">🔥</div>
        <div className="grow"><b>{streak} week{streak === 1 ? '' : 's'} streak</b><div className="foot">Weeks with all {plan} planned workouts done</div></div>
      </section>

      <section className="card">
        <b>Workouts per week</b>
        <div className="wbars">
          {weeks.map((w, i) => (
            <div key={w.st} className="wcol">
              <span className="wn">{w.n || ''}</span>
              <div className={`wfill ${w.n >= plan ? 'hit' : ''} ${i === 7 ? 'now' : ''}`} style={{ height: `${(w.n / maxW) * 100}%` }} />
              <span className="wl">{new Date(w.st).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }).replace(' ', '\u00a0')}</span>
            </div>
          ))}
        </div>
      </section>

      {recentPRs.length > 0 && (
        <Group header="🏆 Personal records">
          {recentPRs.map((p) => <Cell key={p.name} left={<Thumb info={infoFor({ name: p.name, lib: p.lib })} />} title={p.name} sub={fmtDate(p.at, { day: 'numeric', month: 'short' })} value={`${p.w} kg`} />)}
        </Group>
      )}

      <Group header="Steps">
        <Cell title="Daily average, last 7 days" value={avgSteps.toLocaleString('en-IN')} onClick={onSteps} chevron />
      </Group>
      {!sessions.length && <p className="empty">Finish your first workout and your stats start here.</p>}
    </>
  );
}

type View = 'summary' | 'workouts' | 'lifts' | 'weight' | 'steps';

export default function Progress() {
  const [view, setView] = useState<View>('summary');
  const [adding, setAdding] = useState(false);
  const sessions = useLiveQuery(() => db.sessions.orderBy('startedAt').reverse().filter((s) => s.endedAt > 0).toArray(), []) ?? [];
  const canAdd = view === 'weight' || view === 'steps';
  return (
    <>
      <Nav title="Progress" action={canAdd ? <button className="action" onClick={() => setAdding(true)}>Add</button> : undefined} />
      <Segmented value={view} onChange={setView} options={[
        { value: 'summary', label: 'Summary' }, { value: 'weight', label: 'Weight' }, { value: 'lifts', label: 'Strength' }, { value: 'workouts', label: 'History' },
      ]} />
      {view === 'summary' && <Summary sessions={sessions} onSteps={() => setView('steps')} />}
      {view === 'workouts' && <History sessions={sessions} />}
      {view === 'lifts' && <Lifts sessions={sessions} />}
      {view === 'weight' && <Weight adding={adding} done={() => setAdding(false)} />}
      {view === 'steps' && <Steps adding={adding} done={() => setAdding(false)} />}
    </>
  );
}

function History({ sessions }: { sessions: Session[] }) {
  const [open, setOpen] = useState<Session | null>(null);
  if (!sessions.length) return <p className="empty">Finished workouts will appear here.</p>;
  return (
    <>
      <Group>
        {sessions.map((s) => (
          <Cell key={s.id} title={s.routineName} sub={fmtDate(s.startedAt, { weekday: 'short', day: 'numeric', month: 'short' })}
            value={fmtDuration(s.endedAt - s.startedAt)} onClick={() => setOpen(s)} chevron />
        ))}
      </Group>
      {open && (
        <Sheet title={open.routineName} onClose={() => setOpen(null)}>
          <Group>
            <Cell title="Date" value={fmtDate(open.startedAt, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} />
            <Cell title="Duration" value={fmtDuration(open.endedAt - open.startedAt)} />
            <Cell title="Volume" value={`${open.volume.toLocaleString('en-IN')} kg`} />
            <Cell title="Sets" value={setCounts(open.exercises).done} />
          </Group>
          <Group header="Exercises">
            {open.exercises.filter((e) => e.sets.some((x) => x.done)).map((e, i) => (
              <Cell key={i} title={e.name} sub={e.sets.filter((x) => x.done).map((x) => (x.weight ? `${x.weight}×${x.reps}` : x.reps ?? '✓')).join('  ·  ')} />
            ))}
          </Group>
          <Group><Cell title="Delete Workout" className="danger" onClick={async () => { if (confirm('Delete this workout?')) { await db.sessions.delete(open.id!); setOpen(null); } }} /></Group>
        </Sheet>
      )}
    </>
  );
}

function Lifts({ sessions }: { sessions: Session[] }) {
  const byName = useMemo(() => {
    const m = new Map<string, { x: number; y: number; reps: number }[]>();
    for (const s of [...sessions].reverse())
      for (const e of s.exercises) {
        if (e.type !== 'strength') continue;
        const b = bestWeight(e);
        if (b == null) continue;
        const reps = Math.max(...e.sets.filter((x) => x.done && x.weight === b).map((x) => x.reps ?? 0));
        m.set(e.name, [...(m.get(e.name) ?? []), { x: s.startedAt, y: b, reps }]);
      }
    return m;
  }, [sessions]);
  const names = [...byName.keys()].sort();
  const [sel, setSel] = useState('');
  const name = sel && byName.has(sel) ? sel : names[0];
  if (!name) return <p className="empty">Log weighted sets to see your strength over time.</p>;
  const pts = byName.get(name)!;
  const best = Math.max(...pts.map((p) => p.y));
  const gain = best - pts[0].y;
  return (
    <>
      <select className="field" value={name} onChange={(e) => setSel(e.target.value)}>
        {names.map((n) => <option key={n}>{n}</option>)}
      </select>
      <Card>
        <div className="metric">
          <span className="lbl">Best weight</span>
          <span className="num-lg">{best}<small> kg</small></span>
          <span className="foot">{gain > 0 ? `+${gain.toFixed(1)} kg since ${fmtDate(pts[0].x)}` : `Since ${fmtDate(pts[0].x)}`}</span>
        </div>
        <LineChart series={[{ points: pts, color: 'var(--blue)', dots: true }]} yFmt={(v) => v.toFixed(0)} yPad={1} />
      </Card>
      <Group header="Recent">
        {[...pts].reverse().slice(0, 5).map((p, i) => <Cell key={i} title={fmtDate(p.x, { weekday: 'short', day: 'numeric', month: 'short' })} value={`${p.y} kg × ${p.reps}`} />)}
      </Group>
    </>
  );
}

function DateKgSheet({ title, unit, decimal, onClose, onSave }: { title: string; unit: string; decimal: boolean; onClose: () => void; onSave: (date: string, v: number) => void }) {
  const today = useToday();
  const [date, setDate] = useState(today);
  const [v, setV] = useState<number | null>(null);
  return (
    <Sheet title={title} onClose={onClose} onSave={() => v != null && onSave(date, v)} canSave={v != null}>
      <BigEntry value={v} onChange={setV} unit={unit} decimal={decimal} />
      <Group><Cell title="Date" right={<input className="inline" type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} />} /></Group>
    </Sheet>
  );
}

function Weight({ adding, done }: { adding: boolean; done: () => void }) {
  const s = useSettings();
  const today = useToday();
  const entries = useLiveQuery(() => db.weights.orderBy('date').toArray(), []) ?? [];
  const t = (d: string) => parseYmd(d).getTime();
  const raw = entries.map((e) => ({ x: t(e.date), y: e.kg }));
  const avg = entries.map((e) => ({ x: t(e.date), y: avg7(entries, e.date)! }));
  const first = entries[0]?.date && entries[0].date < s.startDate ? entries[0].date : s.startDate;
  const goal = [{ x: t(first), y: s.startWeight }, { x: t(s.startDate), y: s.startWeight }, { x: t(s.goalDate), y: s.goalWeight }];
  const cur = avg7(entries, today);
  const wkAgo = avg7(entries, addDays(today, -7));
  const check = weeklyCheckIn(entries, today, s.kcalTarget);
  const toGo = cur ? cur - s.goalWeight : null;
  return (
    <>
      <Card>
        <div className="metric">
          <span className="lbl">7-day average</span>
          <span className="num-lg">{cur ? cur.toFixed(1) : '–'}<small> kg</small></span>
          <span className="foot">
            {cur && wkAgo ? `${cur - wkAgo <= 0 ? '−' : '+'}${Math.abs(cur - wkAgo).toFixed(1)} kg this week · ` : ''}
            {toGo != null ? `${toGo.toFixed(1)} kg to go` : `Goal ${s.goalWeight} kg`}
          </span>
        </div>
        <LineChart series={[
          { points: goal, color: 'var(--label3)', dashed: true, width: 1.5 },
          { points: raw, color: 'var(--label3)', dots: true, width: 0 },
          { points: avg, color: 'var(--blue)' },
        ]} />
        <Legend items={[{ color: 'var(--blue)', label: 'Average' }, { color: 'var(--label3)', label: `Goal ${s.goalWeight} kg · ${fmtDate(s.goalDate)}`, dashed: true }]} />
      </Card>
      <Group header="Weekly check-in" footer={check.body}><Cell title={check.title} /></Group>
      {entries.length > 0 && (
        <Group header="Recent">
          {[...entries].reverse().slice(0, 7).map((e) => (
            <Cell key={e.date} title={fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'short' })} value={`${e.kg} kg`}
              onClick={() => confirm(`Delete ${e.kg} kg on ${fmtDate(e.date)}?`) && db.weights.delete(e.date)} />
          ))}
        </Group>
      )}
      {adding && <DateKgSheet title="Weight" unit="kg" decimal onClose={done} onSave={async (date, kg) => { if (kg > 20 && kg < 300) await db.weights.put({ date, kg }); done(); }} />}
    </>
  );
}

function Steps({ adding, done }: { adding: boolean; done: () => void }) {
  const s = useSettings();
  const today = useToday();
  const from = addDays(today, -13);
  const entries = useLiveQuery(() => db.steps.where('date').between(from, today, true, true).toArray(), [from, today]) ?? [];
  const map = new Map(entries.map((e) => [e.date, e.steps]));
  const days = Array.from({ length: 14 }, (_, i) => addDays(from, i));
  const week = days.slice(7).filter((d) => map.has(d)).map((d) => map.get(d)!);
  const avg = week.length ? week.reduce((a, b) => a + b, 0) / week.length : 0;
  const max = Math.max(s.stepTarget, ...entries.map((e) => e.steps)) * 1.08;
  return (
    <>
      <Card>
        <div className="split">
          <div className="metric"><span className="lbl">Today</span><span className="num-lg">{(map.get(today) ?? 0).toLocaleString('en-IN')}</span></div>
          <div className="metric"><span className="lbl">Daily average</span><span className="num-lg">{Math.round(avg).toLocaleString('en-IN')}</span></div>
        </div>
        <div className="bars">
          <div className="target" style={{ bottom: `calc(18px + (100% - 18px) * ${s.stepTarget / max})` }} />
          {days.map((d) => {
            const v = map.get(d) ?? 0;
            return (
              <div key={d} className="col">
                <div className={`fill ${v >= s.stepTarget ? 'hit' : v ? 'some' : ''}`} style={{ height: `${(v / max) * 100}%` }} />
                <span>{parseYmd(d).toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
              </div>
            );
          })}
        </div>
        <p className="foot" style={{ marginTop: 8 }}>Dashed line is your {s.stepTarget.toLocaleString('en-IN')} goal.</p>
      </Card>
      {adding && <DateKgSheet title="Steps" unit="steps" decimal={false} onClose={done} onSave={async (date, n) => { await db.steps.put({ date, steps: Math.round(n) }); done(); }} />}
    </>
  );
}
