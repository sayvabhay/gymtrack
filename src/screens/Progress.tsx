import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Session } from '../db';
import { Bar, Card, Header, NumInput, Segmented } from '../components/ui';
import { LineChart, Legend } from '../components/LineChart';
import { addDays, fmtDate, fmtDuration, parseYmd } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';
import { avg7, goalOn, weeklyCheckIn } from '../lib/weight';
import { bestWeight, setCounts } from '../lib/workout';

type View = 'history' | 'lifts' | 'body' | 'steps';

export default function Progress() {
  const [view, setView] = useState<View>('history');
  const sessions = useLiveQuery(() => db.sessions.orderBy('startedAt').reverse().filter((s) => s.endedAt > 0).toArray(), []) ?? [];
  return (
    <>
      <Header title="Progress" />
      <Segmented value={view} onChange={setView} options={[
        { value: 'history', label: 'History' }, { value: 'lifts', label: 'Lifts' }, { value: 'body', label: 'Weight' }, { value: 'steps', label: 'Steps' },
      ]} />
      {view === 'history' && <History sessions={sessions} />}
      {view === 'lifts' && <Lifts sessions={sessions} />}
      {view === 'body' && <Body />}
      {view === 'steps' && <Steps />}
    </>
  );
}

function History({ sessions }: { sessions: Session[] }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!sessions.length) return <Card><p className="muted">No workouts yet. Finish one and it shows up here.</p></Card>;
  const totalVol = sessions.reduce((a, s) => a + s.volume, 0);
  return (
    <>
      <div className="stats3">
        <div><b>{sessions.length}</b><span>Workouts</span></div>
        <div><b>{Math.round(totalVol / 1000)}k</b><span>kg lifted</span></div>
        <div><b>{fmtDuration(sessions.reduce((a, s) => a + s.endedAt - s.startedAt, 0) / sessions.length)}</b><span>Avg time</span></div>
      </div>
      {sessions.map((s) => {
        const { done } = setCounts(s.exercises);
        return (
          <Card key={s.id} className="tap" onClick={() => setOpen(open === s.id ? null : s.id!)}>
            <div className="row between">
              <div>
                <h3>{s.routineName}</h3>
                <p className="muted small">{fmtDate(s.startedAt, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
              <div className="right">
                <b>{s.volume.toLocaleString('en-IN')} kg</b>
                <p className="muted small">{fmtDuration(s.endedAt - s.startedAt)} · {done} sets</p>
              </div>
            </div>
            {open === s.id && (
              <div className="detail">
                {s.exercises.filter((e) => e.sets.some((x) => x.done)).map((e, i) => (
                  <p key={i}><b>{e.name}</b><br /><span className="muted">{e.sets.filter((x) => x.done).map((x) => (x.weight ? `${x.weight} kg × ${x.reps}` : x.reps ? `${x.reps} reps` : '✓')).join(' · ')}</span></p>
                ))}
                <button className="btn danger sm" onClick={(ev) => { ev.stopPropagation(); if (confirm('Delete this workout from history?')) db.sessions.delete(s.id!); }}>Delete</button>
              </div>
            )}
          </Card>
        );
      })}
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
        const list = m.get(e.name) ?? [];
        list.push({ x: s.startedAt, y: b, reps });
        m.set(e.name, list);
      }
    return m;
  }, [sessions]);
  const names = [...byName.keys()].sort();
  const [sel, setSel] = useState<string>('');
  const name = sel && byName.has(sel) ? sel : names[0];
  if (!name) return <Card><p className="muted">Log some weighted sets and charts of your best weight per exercise appear here.</p></Card>;
  const pts = byName.get(name)!;
  const pr = Math.max(...pts.map((p) => p.y));
  const first = pts[0].y;
  return (
    <>
      <select className="text" value={name} onChange={(e) => setSel(e.target.value)}>
        {names.map((n) => <option key={n}>{n}</option>)}
      </select>
      <Card>
        <div className="stat-row">
          <div><b>{pr} kg</b><span> best</span></div>
          <div><b>{pr - first >= 0 ? '+' : ''}{(pr - first).toFixed(1)} kg</b><span> since first</span></div>
        </div>
        <LineChart series={[{ points: pts, color: 'var(--accent)', dots: true }]} yFmt={(v) => v.toFixed(0)} yPad={1} />
        <div className="list small">
          {[...pts].reverse().slice(0, 8).map((p, i) => <div key={i} className="row between"><span className="muted">{fmtDate(p.x)}</span><span>{p.y} kg × {p.reps}</span></div>)}
        </div>
      </Card>
    </>
  );
}

function Body() {
  const s = useSettings();
  const today = useToday();
  const entries = useLiveQuery(() => db.weights.orderBy('date').toArray(), []) ?? [];
  const [date, setDate] = useState(today);
  const [kg, setKg] = useState<number | null>(null);
  const save = async () => { if (kg && kg > 20 && kg < 300) { await db.weights.put({ date, kg }); setKg(null); } };

  const t = (d: string) => parseYmd(d).getTime();
  const raw = entries.map((e) => ({ x: t(e.date), y: e.kg }));
  const avg = entries.map((e) => ({ x: t(e.date), y: avg7(entries, e.date)! }));
  const firstDate = entries[0]?.date && entries[0].date < s.startDate ? entries[0].date : s.startDate;
  const goal = [{ x: t(firstDate), y: s.startWeight }, { x: t(s.startDate), y: s.startWeight }, { x: t(s.goalDate), y: s.goalWeight }];
  const cur = avg7(entries, today);
  const check = weeklyCheckIn(entries, today, s.kcalTarget);
  const expected = goalOn(s, today);
  const weeksLeft = Math.max(0, (t(s.goalDate) - t(today)) / (7 * 86400000));
  const needed = cur ? (cur - s.goalWeight) / Math.max(weeksLeft, 0.1) : null;

  return (
    <>
      <Card>
        <p className="eyebrow">Log weight</p>
        <div className="row">
          <input className="text date" type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
          <NumInput value={kg} onChange={setKg} placeholder="kg" />
          <button className="btn sq" onClick={save} disabled={!kg}>✓</button>
        </div>
      </Card>
      <div className="stats3">
        <div><b>{cur ? cur.toFixed(1) : '—'}</b><span>7-day avg</span></div>
        <div><b>{expected.toFixed(1)}</b><span>Goal line today</span></div>
        <div><b>{needed ? needed.toFixed(2) : '—'}</b><span>kg/wk needed</span></div>
      </div>
      <Card>
        <LineChart series={[
          { points: goal, color: 'var(--muted)', dashed: true, width: 1.5 },
          { points: raw, color: 'var(--blue)', dots: true, width: 0 },
          { points: avg, color: 'var(--accent)' },
        ]} />
        <Legend items={[{ color: 'var(--accent)', label: '7-day avg' }, { color: 'var(--blue)', label: 'Daily' }, { color: 'var(--muted)', label: `Goal ${s.goalWeight} kg by ${fmtDate(s.goalDate)}`, dashed: true }]} />
      </Card>
      <Card className={`check ${check.tone}`}><p className="eyebrow">Weekly check-in</p><h3>{check.title}</h3><p>{check.body}</p></Card>
      <Card>
        <p className="eyebrow">Entries</p>
        <div className="list">
          {[...entries].reverse().slice(0, 30).map((e) => (
            <div key={e.date} className="row between">
              <span>{fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              <span><b>{e.kg}</b> kg <button className="icon sm" onClick={() => confirm('Delete entry?') && db.weights.delete(e.date)}>×</button></span>
            </div>
          ))}
          {!entries.length && <p className="muted">No weigh-ins yet.</p>}
        </div>
      </Card>
    </>
  );
}

function Steps() {
  const s = useSettings();
  const today = useToday();
  const from = addDays(today, -13);
  const entries = useLiveQuery(() => db.steps.where('date').between(from, today, true, true).toArray(), [from, today]) ?? [];
  const [date, setDate] = useState(today);
  const [n, setN] = useState<number | null>(null);
  const save = async () => { if (n != null && n >= 0) { await db.steps.put({ date, steps: Math.round(n) }); setN(null); } };
  const days = Array.from({ length: 14 }, (_, i) => addDays(from, i));
  const map = new Map(entries.map((e) => [e.date, e.steps]));
  const last7 = days.slice(7).filter((d) => map.has(d)).map((d) => map.get(d)!);
  const avg = last7.length ? last7.reduce((a, b) => a + b, 0) / last7.length : 0;
  const max = Math.max(s.stepTarget, ...entries.map((e) => e.steps)) * 1.05;
  return (
    <>
      <Card>
        <p className="eyebrow">Log steps</p>
        <div className="row">
          <input className="text date" type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
          <NumInput value={n} onChange={setN} placeholder="steps" decimal={false} />
          <button className="btn sq" onClick={save} disabled={n == null}>✓</button>
        </div>
      </Card>
      <div className="stats3">
        <div><b>{(map.get(today) ?? 0).toLocaleString('en-IN')}</b><span>Today</span></div>
        <div><b>{Math.round(avg).toLocaleString('en-IN')}</b><span>7-day avg</span></div>
        <div><b>{last7.filter((x) => x >= s.stepTarget).length}/7</b><span>Days ≥ {s.stepTarget / 1000}k (7d)</span></div>
      </div>
      <Card>
        <div className="bars">
          <div className="target" style={{ bottom: `calc(18px + (100% - 18px) * ${s.stepTarget / max})` }} />
          {days.map((d) => {
            const v = map.get(d) ?? 0;
            return (
              <div key={d} className="col">
                <div className={`fill ${v >= s.stepTarget ? 'hit' : ''}`} style={{ height: `${(v / max) * 100}%` }} />
                <span>{parseYmd(d).toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
              </div>
            );
          })}
        </div>
        <p className="muted small">Dashed line = {s.stepTarget.toLocaleString('en-IN')} target. Copy today's count from your phone's Health / Fit app.</p>
      </Card>
      <Card>
        {[...days].reverse().filter((d) => map.has(d)).map((d) => (
          <div key={d} className="steps-row">
            <span>{fmtDate(d, { weekday: 'short', day: 'numeric' })}</span>
            <Bar value={map.get(d)!} max={s.stepTarget} color="var(--blue)" />
            <b>{map.get(d)!.toLocaleString('en-IN')}</b>
          </div>
        ))}
        {!entries.length && <p className="muted">No steps logged in the last 2 weeks.</p>}
      </Card>
    </>
  );
}
