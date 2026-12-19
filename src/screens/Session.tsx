import { useEffect, useRef, useState } from 'react';
import { db, type ExerciseLog, type Session, type SetLog } from '../db';
import { Cell, Group } from '../components/ui';
import { clock, fmtDuration } from '../lib/date';
import { useSettings } from '../lib/hooks';
import { bestWeight, getLast, lastLogs, progression, setCounts, volumeOf } from '../lib/workout';
import { formLink } from '../seed';

type LastMap = Awaited<ReturnType<typeof lastLogs>>;

export default function SessionScreen({ session, onMinimize }: { session: Session; onMinimize: () => void }) {
  const settings = useSettings();
  const [exs, setExs] = useState<ExerciseLog[]>(session.exercises);
  const [last, setLast] = useState<LastMap>(new Map());
  const [now, setNow] = useState(Date.now());
  const [rest, setRest] = useState<{ end: number; len: number } | null>(null);
  const [endAt, setEndAt] = useState<number | null>(null);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => { lastLogs().then(setLast); }, []);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  useWakeLock();
  useEffect(() => {
    if (rest && now >= rest.end) {
      navigator.vibrate?.([400, 150, 400, 150, 400]);
      beep(audio.current);
      setRest(null);
    }
  }, [now, rest]);

  const persist = (next: ExerciseLog[]) => {
    setExs(next);
    db.sessions.update(session.id!, { exercises: next, volume: volumeOf(next) });
  };
  const mapEx = (ei: number, f: (e: ExerciseLog) => ExerciseLog) => persist(exs.map((e, i) => (i === ei ? f(e) : e)));
  const patchSet = (ei: number, si: number, p: Partial<SetLog>) => mapEx(ei, (e) => ({ ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, ...p } : s)) }));
  const toggle = (ei: number, si: number) => {
    const was = exs[ei].sets[si].done;
    patchSet(ei, si, { done: !was });
    if (!was) {
      if (!audio.current) { try { audio.current = new AudioContext(); } catch { /* none */ } }
      audio.current?.resume();
      navigator.vibrate?.(30);
      setRest({ end: Date.now() + settings.rest * 1000, len: settings.rest });
    }
  };
  const addSet = (ei: number) => mapEx(ei, (e) => ({ ...e, sets: [...e.sets, { ...(e.sets[e.sets.length - 1] ?? { weight: null, reps: null }), done: false }] }));
  const removeSet = (ei: number) => mapEx(ei, (e) => (e.sets.length > 1 ? { ...e, sets: e.sets.slice(0, -1) } : e));
  const applyWeight = (ei: number, w: number) => mapEx(ei, (e) => ({ ...e, sets: e.sets.map((s) => (s.done ? s : { ...s, weight: w })) }));

  const { done, total } = setCounts(exs);

  if (endAt) {
    const prs = exs.filter((e) => { const b = bestWeight(e), p = getLast(last, e.name)?.log; return b != null && p && b > (bestWeight(p) ?? 0); });
    return (
      <div className="app session">
        <main className="complete">
          <div className="ok">✓</div>
          <h1>Workout Complete</h1>
          <Group>
            <Cell title="Workout" value={session.routineName} />
            <Cell title="Duration" value={fmtDuration(endAt - session.startedAt)} />
            <Cell title="Volume" value={`${volumeOf(exs).toLocaleString('en-IN')} kg`} />
            <Cell title="Sets" value={`${done} of ${total}`} />
          </Group>
          {prs.length > 0 && <Group header="Heavier than last time">{prs.map((e) => <Cell key={e.exId} title={e.name} value={`${bestWeight(e)} kg`} />)}</Group>}
          <button className="btn" onClick={() => db.sessions.update(session.id!, { exercises: exs, volume: volumeOf(exs), endedAt: endAt })}>Save Workout</button>
          <button className="textbtn" onClick={() => setEndAt(null)}>Back to Workout</button>
        </main>
      </div>
    );
  }

  const finish = () => {
    if (done === 0 && !confirm('No sets completed yet. Finish anyway?')) return;
    setRest(null);
    setEndAt(Date.now());
  };

  return (
    <div className="app session">
      <header className="wbar">
        <button className="textbtn" style={{ justifySelf: 'start' }} onClick={onMinimize}>Hide</button>
        <div className="clock"><b>{clock(now - session.startedAt)}</b><span>{session.routineName}</span></div>
        <button className="btn sm green r" onClick={finish}>Finish</button>
      </header>
      <div className="wprog"><div style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>

      <main>
        {exs.map((e, ei) => {
          const prev = getLast(last, e.name)?.log;
          const prevDone = prev?.sets.filter((s) => s.done) ?? [];
          const hint = progression(prev, e.targetReps, e.name);
          const hintPending = hint && e.sets.some((s) => !s.done && (s.weight ?? 0) < hint.to);
          return (
            <section key={e.exId + ei} className="ex">
              <div className="ex-head">
                <div className="grow">
                  <h3>{e.name}</h3>
                  <div className="meta">{e.targetSets} × {e.targetReps}</div>
                </div>
                <a className="info" href={e.link || formLink(e.name)} target="_blank" rel="noreferrer" aria-label="Form guide">i</a>
              </div>
              {hintPending && (
                <button className="suggest" onClick={() => applyWeight(ei, hint.to)}>
                  You hit {hint.top} reps on every set last time. Tap to use {hint.to} kg.
                </button>
              )}
              <div className={`tbl ${e.type}`}>
                <div className="tr th">
                  <span className="c">Set</span>
                  <span className="c">{e.type === 'timed' ? 'Target' : 'Previous'}</span>
                  {e.type === 'strength' && <span className="c">kg</span>}
                  {e.type !== 'timed' && <span className="c">Reps</span>}
                  <span className="c">✓</span>
                </div>
                {e.sets.map((s, si) => {
                  const p = prevDone[si];
                  const prevTxt = e.type === 'timed' ? e.targetReps : p ? (p.weight ? `${p.weight} × ${p.reps ?? '–'}` : `${p.reps ?? '–'}`) : '–';
                  return (
                    <div key={si} className={`tr ${s.done ? 'done' : ''}`}>
                      <span className="setn">{si + 1}</span>
                      <span className="prev">{prevTxt}</span>
                      {e.type === 'strength' && <NumCell value={s.weight} onChange={(v) => patchSet(ei, si, { weight: v })} />}
                      {e.type !== 'timed' && <NumCell value={s.reps} int onChange={(v) => patchSet(ei, si, { reps: v })} />}
                      <button className={`chk ${s.done ? 'on' : ''}`} onClick={() => toggle(ei, si)} aria-label={`Set ${si + 1} done`}>✓</button>
                    </div>
                  );
                })}
              </div>
              <div className="ex-actions">
                <button className="addset" onClick={() => addSet(ei)}>+ Add Set</button>
                {e.sets.length > 1 && <button className="addset" onClick={() => removeSet(ei)}>Remove</button>}
              </div>
            </section>
          );
        })}
        <button className="btn green" onClick={finish} style={{ marginTop: 8 }}>Finish Workout</button>
        <button className="textbtn red" onClick={async () => { if (confirm('Discard this workout? Nothing will be saved.')) await db.sessions.delete(session.id!); }}>Discard Workout</button>
      </main>

      {rest && (
        <div className="restpill">
          <div className="fill" style={{ transform: `scaleX(${Math.max(0, (rest.end - now) / (rest.len * 1000))})` }} />
          <span className="time">{clock(rest.end - now + 999)}</span>
          <button onClick={() => setRest({ end: rest.end + 15000, len: rest.len + 15 })}>+15</button>
          <button className="primary" onClick={() => setRest(null)}>Skip</button>
        </div>
      )}
    </div>
  );
}

function NumCell({ value, onChange, int }: { value: number | null; onChange: (v: number | null) => void; int?: boolean }) {
  return (
    <input type="number" inputMode={int ? 'numeric' : 'decimal'} step="any" value={value ?? ''} placeholder="–"
      onFocus={(e) => e.target.select()} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />
  );
}

function beep(ctx: AudioContext | null) {
  if (!ctx) return;
  [0, 0.25, 0.5].forEach((t) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.25, ctx.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + t);
    o.stop(ctx.currentTime + t + 0.2);
  });
}

function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const req = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* unsupported */ } };
    const onVis = () => { if (document.visibilityState === 'visible') req(); };
    req();
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); lock?.release(); };
  }, []);
}
