import { useEffect, useRef, useState } from 'react';
import { db, type ExerciseLog, type Session, type SetLog } from '../db';
import { NumInput, Segmented } from '../components/ui';
import { fmtDate, fmtDuration } from '../lib/date';
import { saveSettings, useSettings } from '../lib/hooks';
import { bestWeight, getLast, lastLogs, progression, setCounts, volumeOf } from '../lib/workout';
import { formLink } from '../seed';

type LastMap = Awaited<ReturnType<typeof lastLogs>>;

export default function SessionScreen({ session, onMinimize }: { session: Session; onMinimize: () => void }) {
  const settings = useSettings();
  const [exs, setExs] = useState<ExerciseLog[]>(session.exercises);
  const [last, setLast] = useState<LastMap>(new Map());
  const [now, setNow] = useState(Date.now());
  const [rest, setRest] = useState<{ end: number; len: number } | null>(null);
  const [summary, setSummary] = useState<{ end: number } | null>(null);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => { lastLogs().then(setLast); }, []);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  useWakeLock();

  // Rest finished → buzz + beep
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
  const patchSet = (ei: number, si: number, patch: Partial<SetLog>) =>
    persist(exs.map((e, i) => (i !== ei ? e : { ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, ...patch } : s)) })));
  const toggleDone = (ei: number, si: number) => {
    const wasDone = exs[ei].sets[si].done;
    patchSet(ei, si, { done: !wasDone });
    if (!wasDone) {
      if (!audio.current) { try { audio.current = new AudioContext(); } catch { /* no audio */ } }
      audio.current?.resume();
      navigator.vibrate?.(40);
      setRest({ end: Date.now() + settings.rest * 1000, len: settings.rest });
    }
  };
  const addSet = (ei: number) =>
    persist(exs.map((e, i) => (i !== ei ? e : { ...e, sets: [...e.sets, { ...(e.sets[e.sets.length - 1] ?? { weight: null, reps: null }), done: false }] })));
  const removeSet = (ei: number) =>
    persist(exs.map((e, i) => (i !== ei || e.sets.length <= 1 ? e : { ...e, sets: e.sets.slice(0, -1) })));
  const applyWeight = (ei: number, w: number) =>
    persist(exs.map((e, i) => (i !== ei ? e : { ...e, sets: e.sets.map((s) => (s.done ? s : { ...s, weight: w })) })));

  const { done, total } = setCounts(exs);
  const elapsed = (summary?.end ?? now) - session.startedAt;

  const finish = () => {
    if (done === 0 && !confirm('No sets ticked yet. Finish anyway?')) return;
    setRest(null);
    setSummary({ end: Date.now() });
  };
  const save = async () => {
    await db.sessions.update(session.id!, { exercises: exs, volume: volumeOf(exs), endedAt: summary!.end });
  };
  const discard = async () => { if (confirm('Discard this workout? Nothing will be saved.')) await db.sessions.delete(session.id!); };

  if (summary) {
    const prs = exs.filter((e) => {
      const b = bestWeight(e);
      const p = getLast(last, e.name)?.log;
      return b != null && p && b > (bestWeight(p) ?? 0);
    });
    return (
      <div className="app session">
        <main>
          <div className="summary">
            <p className="eyebrow">Workout complete</p>
            <h1>{session.routineName} 💪</h1>
            <div className="stats3">
              <div><b>{fmtDuration(elapsed)}</b><span>Duration</span></div>
              <div><b>{volumeOf(exs).toLocaleString('en-IN')}</b><span>kg volume</span></div>
              <div><b>{done}/{total}</b><span>Sets</span></div>
            </div>
            {prs.length > 0 && <div className="card check good"><h3>Heavier than last time</h3><p>{prs.map((e) => `${e.name} (${bestWeight(e)} kg)`).join(', ')}</p></div>}
            <button className="btn big" onClick={save}>Save workout</button>
            <button className="btn ghost" onClick={() => setSummary(null)}>Back to workout</button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app session">
      <header className="session-head">
        <button className="icon" onClick={onMinimize} aria-label="Minimise">⌄</button>
        <div className="grow">
          <h2>{session.routineName}</h2>
          <p className="muted small">{fmtDuration(elapsed)} · {done}/{total} sets · {volumeOf(exs).toLocaleString('en-IN')} kg</p>
        </div>
        <button className="btn sm" onClick={finish}>Finish</button>
      </header>
      <div className="progress"><div style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>

      <main>
        {exs.map((e, ei) => {
          const prev = getLast(last, e.name);
          const hint = progression(prev?.log, e.targetReps, e.name);
          const complete = e.sets.every((s) => s.done);
          return (
            <section key={e.exId + ei} className={`card ex ${complete ? 'complete' : ''}`}>
              <div className="row between top">
                <div className="grow">
                  <h3>{e.name}</h3>
                  <p className="muted small">Target {e.targetSets} × {e.targetReps}</p>
                </div>
                <a className="icon link" href={e.link || formLink(e.name)} target="_blank" rel="noreferrer" aria-label="Form guide">▶︎</a>
              </div>
              {prev && (
                <p className="last">Last ({fmtDate(prev.date)}): {prev.log.sets.filter((s) => s.done).map((s) => (s.weight ? `${s.weight}×${s.reps ?? '-'}` : s.reps ?? '✓')).join(' · ')}</p>
              )}
              {hint && (
                <div className="hint">
                  <span>↑ You hit {hint.top} on every set. Try <b>{hint.to} kg</b> (+{hint.inc})</span>
                  <button className="btn sm" onClick={() => applyWeight(ei, hint.to)}>Apply</button>
                </div>
              )}
              <div className={`sets ${e.type}`}>
                <div className="set-row labels">
                  <span>Set</span>
                  {e.type === 'strength' && <span>kg</span>}
                  {e.type !== 'timed' && <span>Reps</span>}
                  {e.type === 'timed' && <span className="grow">Target</span>}
                  <span />
                </div>
                {e.sets.map((s, si) => (
                  <div key={si} className={`set-row ${s.done ? 'done' : ''}`}>
                    <span className="set-n">{si + 1}</span>
                    {e.type === 'strength' && <NumInput value={s.weight} onChange={(v) => patchSet(ei, si, { weight: v })} placeholder="kg" />}
                    {e.type !== 'timed' && <NumInput value={s.reps} decimal={false} onChange={(v) => patchSet(ei, si, { reps: v })} placeholder="reps" />}
                    {e.type === 'timed' && <span className="grow muted">{e.targetReps}</span>}
                    <button className={`tick ${s.done ? 'on' : ''}`} onClick={() => toggleDone(ei, si)} aria-label={`Set ${si + 1} done`}>✓</button>
                  </div>
                ))}
              </div>
              <div className="row set-actions">
                <button className="btn ghost sm" onClick={() => addSet(ei)}>+ Set</button>
                {e.sets.length > 1 && <button className="btn ghost sm" onClick={() => removeSet(ei)}>− Set</button>}
              </div>
            </section>
          );
        })}
        <button className="btn big" onClick={finish}>Finish workout</button>
        <button className="btn danger" onClick={discard}>Discard workout</button>
      </main>

      <div className={`rest ${rest ? 'running' : ''}`}>
        {rest ? (
          <>
            <div className="rest-fill" style={{ width: `${Math.max(0, (rest.end - now) / (rest.len * 1000)) * 100}%` }} />
            <span className="rest-time">{Math.max(0, Math.ceil((rest.end - now) / 1000))}s</span>
            <button className="btn ghost sm" onClick={() => setRest({ end: rest.end + 15000, len: rest.len + 15 })}>+15</button>
            <button className="btn sm" onClick={() => setRest(null)}>Skip</button>
          </>
        ) : (
          <>
            <span className="muted small">Rest timer</span>
            <Segmented value={settings.rest} onChange={(v) => saveSettings({ rest: v })} options={[{ value: 60, label: '60 s' }, { value: 90, label: '90 s' }]} />
            <button className="btn ghost sm" onClick={() => setRest({ end: Date.now() + settings.rest * 1000, len: settings.rest })}>Start</button>
          </>
        )}
      </div>
    </div>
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

/** Keep the screen on during a workout where the browser supports it. */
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
