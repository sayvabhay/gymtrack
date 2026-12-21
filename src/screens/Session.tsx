import { useEffect, useRef, useState } from 'react';
import { db, type ExerciseLog, type Session, type SetLog } from '../db';
import { Cell, Group, Ring, Sheet } from '../components/ui';
import { Demo, HowTo, Thumb } from '../components/exercise';
import { clock, fmtDuration } from '../lib/date';
import { useSettings } from '../lib/hooks';
import { infoFor, libInfo, parseSeconds, videoUrl } from '../lib/exinfo';
import { bestWeight, getLast, increment, lastLogs, progression, setCounts, volumeOf } from '../lib/workout';

type LastMap = Awaited<ReturnType<typeof lastLogs>>;
type Pos = { ei: number; si: number };
type Timer = { end: number; len: number; paused?: number };

function firstOpen(exs: ExerciseLog[], from = 0): Pos | null {
  for (let k = 0; k < exs.length; k++) {
    const ei = (from + k) % exs.length;
    const si = exs[ei].sets.findIndex((s) => !s.done);
    if (si >= 0) return { ei, si };
  }
  return null;
}
const isFlow = (e: ExerciseLog) => !!e.moves && e.targetSets === 1; // warm-up / cool-down: no rest after

export default function SessionScreen({ session, onMinimize }: { session: Session; onMinimize: () => void }) {
  const settings = useSettings();
  const [exs, setExs] = useState<ExerciseLog[]>(session.exercises);
  const [last, setLast] = useState<LastMap>(new Map());
  const [pos, setPos] = useState<Pos>(() => firstOpen(session.exercises) ?? { ei: 0, si: 0 });
  const [move, setMove] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [timer, setTimer] = useState<Timer | null>(null);
  const [rest, setRest] = useState<Timer | null>(null);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [sheet, setSheet] = useState<'list' | 'howto' | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const half = useRef(false);

  useEffect(() => { lastLogs().then(setLast); }, []);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(t); }, []);
  useWakeLock();

  const ex = exs[pos.ei];
  const set = ex.sets[pos.si] ?? ex.sets[0];
  const moveInfo = ex.moves ? libInfo(ex.moves[move]?.lib ?? '') : undefined;
  const info = ex.moves ? moveInfo : infoFor(ex);
  const prev = getLast(last, ex.name)?.log;
  const prevSet = prev?.sets.filter((s) => s.done)[pos.si];
  const hint = progression(prev, ex.targetReps, ex.name);
  const dose = ex.moves ? ex.moves[move]?.dose ?? '' : ex.targetReps;
  const secs = ex.type === 'timed' || ex.moves ? parseSeconds(dose) : null;
  const isIntervals = info?.id === 'Running_Treadmill';
  const { done, total } = setCounts(exs);

  const unlockAudio = () => {
    if (!audio.current) { try { audio.current = new AudioContext(); } catch { /* none */ } }
    audio.current?.resume();
  };

  const persist = (next: ExerciseLog[]) => { setExs(next); db.sessions.update(session.id!, { exercises: next, volume: volumeOf(next) }); };
  const patch = (p: Partial<SetLog>) => persist(exs.map((e, i) => (i !== pos.ei ? e : { ...e, sets: e.sets.map((s, j) => (j === pos.si ? { ...s, ...p } : s)) })));

  const go = (p: Pos) => { setPos(p); setMove(0); setTimer(null); half.current = false; window.scrollTo(0, 0); };

  const completeSet = () => {
    unlockAudio();
    navigator.vibrate?.(30);
    const next = exs.map((e, i) => (i !== pos.ei ? e : { ...e, sets: e.sets.map((s, j) => (j === pos.si ? { ...s, done: true } : s)) }));
    persist(next);
    setTimer(null);
    const nxt = firstOpen(next, pos.ei);
    if (!nxt) { setEndAt(Date.now()); return; }
    const continuous = isIntervals && nxt.ei === pos.ei; // intervals run back to back
    const needRest = !continuous && !isFlow(ex) && !isFlow(next[nxt.ei]);
    go(nxt);
    if (continuous && secs) startTimer(secs);
    if (needRest) setRest({ end: Date.now() + settings.rest * 1000, len: settings.rest });
  };

  const nextMove = () => {
    if (!ex.moves) return;
    setTimer(null); half.current = false;
    if (move < ex.moves.length - 1) setMove(move + 1);
    else completeSet();
  };

  // Timers: work countdown and rest countdown.
  useEffect(() => {
    if (timer && !timer.paused) {
      if (isIntervals && !half.current && timer.end - now <= (timer.len * 1000) / 2) { half.current = true; beep(audio.current, 1); navigator.vibrate?.(200); }
      if (now >= timer.end) { beep(audio.current); navigator.vibrate?.([300, 100, 300]); ex.moves ? nextMove() : completeSet(); }
    }
    if (rest && now >= rest.end) { beep(audio.current); navigator.vibrate?.([400, 150, 400]); setRest(null); }
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  const startTimer = (s: number) => { unlockAudio(); half.current = false; setTimer({ end: Date.now() + s * 1000, len: s }); };
  const togglePause = () => {
    if (!timer) return;
    if (timer.paused) setTimer({ ...timer, end: Date.now() + timer.paused, paused: undefined });
    else setTimer({ ...timer, paused: timer.end - Date.now() });
  };

  const finish = () => {
    if (done === 0 && !confirm('No sets completed yet. Finish anyway?')) return;
    setRest(null); setTimer(null); setEndAt(Date.now());
  };

  // ---------- Summary ----------
  if (endAt) {
    const prs = exs.filter((e) => { const b = bestWeight(e), p = getLast(last, e.name)?.log; return b != null && p && b > (bestWeight(p) ?? 0); });
    return (
      <div className="app session">
        <main className="complete">
          <div className="ok">✓</div>
          <h1>Workout complete</h1>
          <p className="sec center">{session.routineName} · {new Date(session.startedAt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
          <div className="stat3">
            <div><b>{fmtDuration(endAt - session.startedAt)}</b><span>Time</span></div>
            <div><b>{volumeOf(exs).toLocaleString('en-IN')}</b><span>kg lifted</span></div>
            <div><b>{done}</b><span>Sets</span></div>
          </div>
          {prs.length > 0 && <Group header="🏆 Personal bests">{prs.map((e) => <Cell key={e.exId} title={e.name} value={`${bestWeight(e)} kg`} />)}</Group>}
          <button className="btn" onClick={() => db.sessions.update(session.id!, { exercises: exs, volume: volumeOf(exs), endedAt: endAt })}>Save workout</button>
          <button className="textbtn" onClick={() => { setEndAt(null); const p = firstOpen(exs); if (p) go(p); }}>Back to workout</button>
        </main>
      </div>
    );
  }

  // ---------- Rest ----------
  if (rest) {
    const left = Math.max(0, rest.end - now);
    const nInfo = ex.moves ? libInfo(ex.moves[0].lib) : infoFor(ex);
    return (
      <div className="app session rest-screen">
        <main>
          <div className="rest-top"><span className="sec">Rest</span><span className="sec tnum">{clock(now - session.startedAt)}</span></div>
          <div className="center-col">
            <Ring value={left} max={rest.len * 1000} size={240}>
              <div className="ring-time">{clock(left + 999)}</div>
              <div className="sec">Breathe. Sip water.</div>
            </Ring>
            <div className="row" style={{ gap: 12 }}>
              <button className="btn tinted pill" onClick={() => setRest({ ...rest, end: rest.end + 15000, len: rest.len + 15 })}>+15 s</button>
              <button className="btn pill" onClick={() => setRest(null)}>Skip rest</button>
            </div>
          </div>
          <div className="upnext card">
            <div className="foot">UP NEXT</div>
            <div className="row" style={{ marginTop: 8 }}>
              <Thumb info={nInfo} />
              <div className="grow">
                <div className="b">{ex.name}</div>
                <div className="sec small">
                  {ex.moves ? `Round ${pos.si + 1} of ${ex.targetSets}` : `Set ${pos.si + 1} of ${ex.sets.length}`}
                  {ex.type === 'strength' && set.weight ? ` · ${set.weight} kg × ${set.reps ?? ex.targetReps}` : ` · ${ex.targetReps}`}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ---------- Work ----------
  const timeLeft = timer ? (timer.paused ?? Math.max(0, timer.end - now)) : (secs ?? 0) * 1000;
  return (
    <div className="app session">
      <header className="ptop">
        <button className="iconbtn" onClick={onMinimize} aria-label="Hide workout">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        <div className="segs">{exs.map((e, i) => <i key={i} className={e.sets.every((s) => s.done) ? 'full' : i === pos.ei ? 'cur' : ''} />)}</div>
        <button className="iconbtn" onClick={() => setSheet('list')} aria-label="All exercises">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg>
        </button>
      </header>
      <div className="pmeta">
        <button className="textbtn" disabled={pos.ei === 0} onClick={() => go({ ei: pos.ei - 1, si: Math.max(0, exs[pos.ei - 1].sets.findIndex((s) => !s.done)) })}>‹ Prev</button>
        <span>Exercise {pos.ei + 1} of {exs.length} · <span className="tnum">{clock(now - session.startedAt)}</span></span>
        <button className="textbtn" disabled={pos.ei === exs.length - 1} onClick={() => go({ ei: pos.ei + 1, si: Math.max(0, exs[pos.ei + 1].sets.findIndex((s) => !s.done)) })}>Skip ›</button>
      </div>

      <main className="player">
        <div className="demo-wrap">
          <Demo info={info} />
          <div className="demo-actions">
            <button className="chip" onClick={() => setSheet('howto')}>How to</button>
            <a className="chip" href={videoUrl(ex.moves ? moveInfo?.name ?? ex.name : ex.name, ex.link)} target="_blank" rel="noreferrer">▶ Video</a>
          </div>
        </div>

        <div className="ptitle">
          {ex.moves ? (
            <>
              <div className="kicker">{ex.name} · {ex.targetSets > 1 ? `Round ${pos.si + 1} of ${ex.targetSets} · ` : ''}Move {move + 1} of {ex.moves.length}</div>
              <h1>{moveInfo?.name ?? 'Move'}</h1>
              <div className="target">{dose}</div>
            </>
          ) : (
            <>
              <div className="kicker">{info?.muscles ?? ex.type}</div>
              <h1>{ex.name}</h1>
              <div className="row between">
                <div className="target">Set {pos.si + 1} of {ex.sets.length} · {/^\d+(\s*-\s*\d+)?$/.test(ex.targetReps.trim()) ? `${ex.targetReps} reps` : ex.targetReps}</div>
                <div className="dots">
                  {ex.sets.map((s, i) => <button key={i} className={`${s.done ? 'done' : ''} ${i === pos.si ? 'cur' : ''}`} onClick={() => go({ ei: pos.ei, si: i })} aria-label={`Set ${i + 1}`}>{s.done ? '✓' : i + 1}</button>)}
                </div>
              </div>
            </>
          )}
        </div>
        {ex.moves && (
          <div className="movestrip">
            {ex.moves.map((m, i) => <button key={i} className={i === move ? 'cur' : i < move ? 'past' : ''} onClick={() => { setTimer(null); setMove(i); }}><Thumb info={libInfo(m.lib)} done={i < move} /></button>)}
          </div>
        )}

        {hint && ex.type === 'strength' && (set.weight ?? 0) < hint.to && !set.done && (
          <button className="hintbar" onClick={() => persist(exs.map((e, i) => (i !== pos.ei ? e : { ...e, sets: e.sets.map((s) => (s.done ? s : { ...s, weight: hint.to })) })))}>
            <b>↑ Level up:</b> try {hint.to} kg — you hit {hint.top} on every set. <u>Apply</u>
          </button>
        )}

        {info && <ul className="cues">{info.cues.map((c) => <li key={c}>{c}</li>)}</ul>}

      </main>

      <div className="pbottom">
        {secs != null ? (
          <div className="timer-block">
            <Ring value={timeLeft} max={(timer?.len ?? secs) * 1000} size={92} color={isIntervals && timer && timeLeft <= (timer.len * 500) ? 'var(--green)' : 'var(--blue)'}>
              <div className="ring-time sm">{clock(timeLeft + (timer ? 999 : 0))}</div>
              {isIntervals && timer && <div className="phase">{timeLeft > timer.len * 500 ? 'FAST' : 'EASY'}</div>}
            </Ring>
            <div className="timer-btns">
              {!timer ? <button className="btn" onClick={() => startTimer(secs)}>Start timer</button>
                : <><button className="btn tinted" onClick={togglePause}>{timer.paused ? 'Resume' : 'Pause'}</button><button className="btn" onClick={() => (ex.moves ? nextMove() : completeSet())}>Done</button></>}
              <span className="foot center">{ex.moves ? 'Moves on automatically when time is up' : 'Set completes when time is up'}</span>
            </div>
          </div>
        ) : ex.moves ? (
          <button className="btn big" onClick={nextMove}>{move < ex.moves.length - 1 ? 'Done · next move' : ex.targetSets > 1 && pos.si < ex.targetSets - 1 ? 'Finish round' : `Finish ${ex.name.toLowerCase()}`}</button>
        ) : (
          <>
            <div className="steppers">
              {ex.type === 'strength' && (
                <Stepper label={prevSet?.weight != null ? `kg · last ${prevSet.weight}` : 'kg'} value={set.weight} step={increment(ex.name)} onChange={(v) => patch({ weight: v })} />
              )}
              <Stepper label={prevSet?.reps != null ? `reps · last ${prevSet.reps}` : 'reps'} value={set.reps} step={1} int onChange={(v) => patch({ reps: v })} />
            </div>
            {!prevSet && <p className="foot center">First time? Pick a weight you can lift 8 times with good form.</p>}
            <button className="btn big" onClick={completeSet}>{set.done ? 'Update set' : `Complete set ${pos.si + 1}`}</button>
          </>
        )}

      </div>

      {sheet === 'howto' && <HowTo name={ex.moves ? moveInfo?.name ?? ex.name : ex.name} info={info} link={ex.link} onClose={() => setSheet(null)} />}
      {sheet === 'list' && (
        <Sheet title={session.routineName} onClose={() => setSheet(null)}>
          <p className="foot center">{done} of {total} sets done · tap to jump</p>
          <Group>
            {exs.map((e, i) => {
              const d = e.sets.filter((s) => s.done).length;
              return (
                <Cell key={i} left={<Thumb info={e.moves ? libInfo(e.moves[0].lib) : infoFor(e)} done={d === e.sets.length} />}
                  title={e.name} sub={`${d}/${e.sets.length} ${e.moves && e.targetSets > 1 ? 'rounds' : 'sets'} · ${e.targetReps}`}
                  className={i === pos.ei ? 'curcell' : ''}
                  onClick={() => { go({ ei: i, si: Math.max(0, e.sets.findIndex((s) => !s.done)) }); setSheet(null); }} chevron />
              );
            })}
          </Group>
          <button className="btn green" onClick={() => { setSheet(null); finish(); }}>Finish workout</button>
          <button className="textbtn red" onClick={async () => { if (confirm('Discard this workout? Nothing will be saved.')) await db.sessions.delete(session.id!); }}>Discard workout</button>
        </Sheet>
      )}
    </div>
  );
}

function Stepper({ label, value, step, onChange, int }: { label: string; value: number | null; step: number; onChange: (v: number | null) => void; int?: boolean }) {
  const v = value ?? 0;
  const bump = (d: number) => { navigator.vibrate?.(8); onChange(Math.max(0, Math.round((v + d) * 10) / 10)); };
  return (
    <div className="stepper-card">
      <button onClick={() => bump(-step)} aria-label={`Less ${label}`}>−</button>
      <div className="sv">
        <input type="number" inputMode={int ? 'numeric' : 'decimal'} value={value ?? ''} placeholder="0" onFocus={(e) => e.target.select()}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />
        <span>{label}</span>
      </div>
      <button onClick={() => bump(step)} aria-label={`More ${label}`}>+</button>
    </div>
  );
}

function beep(ctx: AudioContext | null, times = 3) {
  if (!ctx) return;
  Array.from({ length: times }, (_, i) => i * 0.25).forEach((t) => {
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
