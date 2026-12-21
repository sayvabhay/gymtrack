import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ExType, type Routine, type RoutineExercise } from '../db';
import { defaultRoutines, newId, SCHEDULES } from '../seed';
import { LIBRARY } from '../content/library';
import { Cell, Group, Nav, NumInput, Segmented, Sheet } from '../components/ui';
import { HowTo, Thumb } from '../components/exercise';
import { WEEKDAYS } from '../lib/date';
import { saveSettings, useSettings, useToday } from '../lib/hooks';
import { infoFor, libInfo } from '../lib/exinfo';
import { startSession } from '../lib/workout';
import { parseYmd } from '../lib/date';

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const thumbInfo = (e: RoutineExercise) => (e.moves ? libInfo(e.moves[0].lib) : infoFor(e));
const subOf = (e: RoutineExercise) => e.moves ? `${e.moves.length} moves${e.sets > 1 ? ` × ${e.sets} rounds` : ''}` : `${e.sets} × ${e.reps}${e.weight ? ` · ${e.weight} kg` : ''}`;

export default function Workouts({ onStart }: { onStart: () => void }) {
  const s = useSettings();
  const today = useToday();
  const dow = parseYmd(today).getDay();
  const routines = useLiveQuery(() => db.routines.orderBy('order').toArray(), []) ?? [];
  const [openId, setOpenId] = useState<string | null>(null);
  const sched = SCHEDULES[s.daysPerWeek];
  const open = routines.find((r) => r.id === openId);
  if (open) return <RoutinePage routine={open} onBack={() => setOpenId(null)} onStart={onStart} />;

  const addRoutine = async () => {
    const id = newId();
    await db.routines.add({ id, name: 'New routine', order: routines.length, exercises: [] });
    setOpenId(id);
  };

  return (
    <>
      <Nav title="Workouts" />
      <section className="card">
        <div className="row between" style={{ marginBottom: 12 }}><b>Your week</b>
          <div style={{ width: 150 }}><Segmented value={s.daysPerWeek} onChange={(v) => saveSettings({ daysPerWeek: v })} options={[{ value: 4, label: '4 days' }, { value: 5, label: '5 days' }]} /></div>
        </div>
        <div className="weekstrip">
          {ORDER.map((d) => {
            const r = routines.find((x) => x.id === sched[d]);
            return (
              <button key={d} className={`${r ? 'train' : ''} ${d === dow ? 'today' : ''}`} onClick={() => r && setOpenId(r.id)}>
                <span className="wd">{WEEKDAYS[d][0]}</span>
                <span className="wn">{r ? r.name.split(' ')[0] : 'Rest'}</span>
              </button>
            );
          })}
        </div>
      </section>

      {routines.map((r) => {
        const days = ORDER.filter((d) => sched[d] === r.id).map((d) => WEEKDAYS[d]);
        const strength = r.exercises.filter((e) => !e.moves);
        return (
          <section key={r.id} className="card routine-card" onClick={() => setOpenId(r.id)}>
            <div className="row between">
              <div>
                <h3 className="rc-title">{r.name}</h3>
                <p className="foot">{r.exercises.length} exercises · ~60 min{days.length ? ` · ${days.join(', ')}` : ''}</p>
              </div>
              <span className="chev">›</span>
            </div>
            <div className="thumbrow">{strength.slice(0, 5).map((e) => <Thumb key={e.id} info={infoFor(e)} />)}{strength.length > 5 && <span className="more">+{strength.length - 5}</span>}</div>
          </section>
        );
      })}
      <button className="btn tinted" onClick={addRoutine}>New routine</button>
    </>
  );
}

function RoutinePage({ routine, onBack, onStart }: { routine: Routine; onBack: () => void; onStart: () => void }) {
  const [editing, setEditing] = useState(false);
  const [exId, setExId] = useState<string | null>(null);
  const [howto, setHowto] = useState<RoutineExercise | null>(null);
  const [library, setLibrary] = useState(false);
  const save = (patch: Partial<Routine>) => db.routines.update(routine.id, patch);
  const setEx = (exercises: RoutineExercise[]) => save({ exercises });
  const move = (i: number, d: number) => {
    const xs = [...routine.exercises], j = i + d;
    if (j < 0 || j >= xs.length) return;
    [xs[i], xs[j]] = [xs[j], xs[i]];
    setEx(xs);
  };
  const insert = (e: RoutineExercise) => {
    const xs = [...routine.exercises];
    const cd = xs.findIndex((x) => /cool/i.test(x.name));
    xs.splice(cd >= 0 ? cd : xs.length, 0, e);
    setEx(xs);
  };
  const def = defaultRoutines().find((r) => r.id === routine.id);
  const ex = routine.exercises.find((e) => e.id === exId);
  const muscles = [...new Set(routine.exercises.flatMap((e) => (infoFor(e)?.muscles.split(', ').slice(0, 1) ?? [])))].slice(0, 6);

  return (
    <>
      <button className="back" onClick={onBack}>‹ Workouts</button>
      <Nav title={routine.name} action={<button className="action" onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</button>} />
      {!editing && (
        <>
          <div className="chips">{muscles.map((m) => <span key={m} className="tag">{m}</span>)}</div>
          <button className="btn big" onClick={async () => { await startSession(routine); onStart(); }}>Start guided workout</button>
          <p className="foot center" style={{ marginTop: -12 }}>Tap any exercise to see how it's done.</p>
        </>
      )}
      {editing && (
        <Group header="Name"><div className="cell"><input className="field" style={{ background: 'none', padding: 0 }} value={routine.name} onChange={(e) => save({ name: e.target.value })} /></div></Group>
      )}

      <Group header={`${routine.exercises.length} exercises`}>
        {routine.exercises.map((e, i) => (
          <Cell key={e.id} left={<Thumb info={thumbInfo(e)} />} title={e.name || 'Untitled'} sub={subOf(e)}
            onClick={() => (editing ? setExId(e.id) : setHowto(e))}
            right={editing ? (
              <span className="row" onClick={(ev) => ev.stopPropagation()}>
                <span className="circle" role="button" aria-label="Move up" onClick={() => move(i, -1)}>↑</span>
                <span className="circle" role="button" aria-label="Move down" onClick={() => move(i, 1)}>↓</span>
              </span>
            ) : undefined} chevron={!editing} />
        ))}
        {editing && <Cell title="Add exercise from library" className="link" onClick={() => setLibrary(true)} />}
      </Group>

      {editing && (
        <Group>
          {def && <Cell title="Reset to default" className="link" onClick={() => confirm(`Reset ${routine.name} to the original exercises?`) && save({ name: def.name, exercises: def.exercises })} />}
          <Cell title="Delete routine" className="danger" onClick={async () => { if (confirm(`Delete ${routine.name}? Your history is kept.`)) { await db.routines.delete(routine.id); onBack(); } }} />
        </Group>
      )}

      {howto && (howto.moves ? <CircuitSheet ex={howto} onClose={() => setHowto(null)} /> : <HowTo name={howto.name} info={infoFor(howto)} link={howto.link} onClose={() => setHowto(null)} />)}
      {library && <LibraryPicker onClose={() => setLibrary(false)} onPick={(id) => {
        const info = LIBRARY[id];
        const e: RoutineExercise = { id: newId(), name: info.name, lib: id, type: 'strength', sets: 3, reps: '8-12', weight: null, link: '' };
        insert(e); setLibrary(false); setExId(e.id);
      }} />}
      {ex && <ExerciseSheet ex={ex} onClose={() => setExId(null)}
        onSave={(x) => { setEx(routine.exercises.map((e) => (e.id === x.id ? x : e))); setExId(null); }}
        onDelete={() => { setEx(routine.exercises.filter((e) => e.id !== ex.id)); setExId(null); }} />}
    </>
  );
}

function CircuitSheet({ ex, onClose }: { ex: RoutineExercise; onClose: () => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const info = sel ? libInfo(sel) : undefined;
  if (info) return <HowTo name={info.name} info={info} onClose={() => setSel(null)} />;
  return (
    <Sheet title={ex.name} onClose={onClose}>
      <p className="foot center">{ex.sets > 1 ? `Do all moves, rest, repeat ${ex.sets} rounds.` : 'Do the moves in order. The app times each one.'}</p>
      <Group>
        {ex.moves!.map((m, i) => { const mi = libInfo(m.lib); return <Cell key={i} left={<Thumb info={mi} />} title={mi?.name ?? m.lib} sub={m.dose} onClick={() => setSel(m.lib)} chevron />; })}
      </Group>
    </Sheet>
  );
}

function LibraryPicker({ onClose, onPick }: { onClose: () => void; onPick: (id: string) => void }) {
  const [q, setQ] = useState('');
  const list = Object.values(LIBRARY).filter((x) => `${x.name} ${x.muscles}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Sheet title="Exercise library" onClose={onClose}>
      <input className="field" placeholder="Search by name or muscle" value={q} onChange={(e) => setQ(e.target.value)} />
      <Group>{list.map((x) => <Cell key={x.id} left={<Thumb info={x} />} title={x.name} sub={x.muscles} onClick={() => onPick(x.id)} right={<span className="circle">+</span>} />)}</Group>
    </Sheet>
  );
}

const TYPES: { value: ExType; label: string }[] = [{ value: 'strength', label: 'Weights' }, { value: 'bodyweight', label: 'Bodyweight' }, { value: 'timed', label: 'Timed' }];

function ExerciseSheet({ ex, onClose, onSave, onDelete }: { ex: RoutineExercise; onClose: () => void; onSave: (e: RoutineExercise) => void; onDelete: () => void }) {
  const [e, setE] = useState(ex);
  const set = (p: Partial<RoutineExercise>) => setE({ ...e, ...p });
  return (
    <Sheet title="Exercise" onClose={onClose} onSave={() => onSave({ ...e, name: e.name.trim() || 'Exercise' })}>
      <Group><div className="cell"><input className="field" style={{ background: 'none', padding: 0 }} placeholder="Name" value={e.name} onChange={(v) => set({ name: v.target.value })} /></div></Group>
      {!e.moves && <Segmented value={e.type} onChange={(v) => set({ type: v })} options={TYPES} />}
      <Group>
        <Cell title={e.moves ? 'Rounds' : 'Sets'} right={<NumInput className="inline" decimal={false} value={e.sets} onChange={(v) => set({ sets: Math.max(1, Math.round(v ?? 1)) })} />} />
        {!e.moves && <Cell title={e.type === 'timed' ? 'Time (e.g. 30 s)' : 'Reps'} right={<input className="inline" value={e.reps} onChange={(v) => set({ reps: v.target.value })} />} />}
        {e.type === 'strength' && !e.moves && <Cell title="Start weight (kg)" right={<NumInput className="inline" value={e.weight} placeholder="—" onChange={(v) => set({ weight: v })} />} />}
      </Group>
      {!e.moves && (
        <Group header="Your own video (optional)" footer="Paste a YouTube or Instagram link you trust. Empty uses a YouTube search.">
          <div className="cell"><input className="field" style={{ background: 'none', padding: 0, fontSize: 15 }} type="url" placeholder="https://…" value={e.link} onChange={(v) => set({ link: v.target.value })} /></div>
        </Group>
      )}
      <Group><Cell title="Remove exercise" className="danger" onClick={() => confirm('Remove this exercise?') && onDelete()} /></Group>
    </Sheet>
  );
}
