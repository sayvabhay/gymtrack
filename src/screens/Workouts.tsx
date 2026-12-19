import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ExType, type Routine, type RoutineExercise } from '../db';
import { defaultRoutines, formLink, newId, SCHEDULES } from '../seed';
import { Cell, Group, Nav, NumInput, Segmented, Sheet } from '../components/ui';
import { WEEKDAYS } from '../lib/date';
import { saveSettings, useSettings } from '../lib/hooks';
import { startSession } from '../lib/workout';

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const FULL_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Workouts({ onStart }: { onStart: () => void }) {
  const s = useSettings();
  const routines = useLiveQuery(() => db.routines.orderBy('order').toArray(), []) ?? [];
  const [openId, setOpenId] = useState<string | null>(null);
  const sched = SCHEDULES[s.daysPerWeek];

  const open = routines.find((r) => r.id === openId);
  if (open) return <RoutinePage routine={open} onBack={() => setOpenId(null)} onStart={onStart} />;

  const addRoutine = async () => {
    const id = newId();
    await db.routines.add({ id, name: 'New Routine', order: routines.length, exercises: [] });
    setOpenId(id);
  };

  return (
    <>
      <Nav title="Workouts" />
      <Segmented value={s.daysPerWeek} onChange={(v) => saveSettings({ daysPerWeek: v })} options={[{ value: 4, label: '4 days a week' }, { value: 5, label: '5 days a week' }]} />
      <Group header="This week">
        {ORDER.filter((d) => sched[d]).map((d) => {
          const r = routines.find((x) => x.id === sched[d]);
          return <Cell key={d} title={FULL_DAY[d]} value={r?.name} onClick={r ? () => setOpenId(r.id) : undefined} chevron={!!r} />;
        })}
      </Group>
      <Group header="Routines">
        {routines.map((r) => {
          const days = ORDER.filter((d) => sched[d] === r.id).map((d) => WEEKDAYS[d]);
          return <Cell key={r.id} title={r.name} sub={`${r.exercises.length} exercises${days.length ? ' · ' + days.join(', ') : ''}`} onClick={() => setOpenId(r.id)} chevron />;
        })}
        <Cell title="New Routine" className="link" onClick={addRoutine} />
      </Group>
    </>
  );
}

function RoutinePage({ routine, onBack, onStart }: { routine: Routine; onBack: () => void; onStart: () => void }) {
  const [editing, setEditing] = useState(false);
  const [exId, setExId] = useState<string | null>(null);
  const save = (patch: Partial<Routine>) => db.routines.update(routine.id, patch);
  const setEx = (exercises: RoutineExercise[]) => save({ exercises });
  const move = (i: number, d: number) => {
    const xs = [...routine.exercises], j = i + d;
    if (j < 0 || j >= xs.length) return;
    [xs[i], xs[j]] = [xs[j], xs[i]];
    setEx(xs);
  };
  const add = () => {
    const e: RoutineExercise = { id: newId(), name: '', type: 'strength', sets: 3, reps: '8-12', weight: null, link: '' };
    const xs = [...routine.exercises];
    const cd = xs.findIndex((x) => /cool/i.test(x.name));
    xs.splice(cd >= 0 ? cd : xs.length, 0, e);
    setEx(xs);
    setExId(e.id);
  };
  const def = defaultRoutines().find((r) => r.id === routine.id);
  const ex = routine.exercises.find((e) => e.id === exId);

  return (
    <>
      <button className="back" onClick={onBack}>‹ Workouts</button>
      <Nav title={routine.name} action={<button className="action" onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</button>} />
      {editing ? (
        <Group header="Name"><div className="cell"><input className="field" style={{ background: 'none', padding: 0 }} value={routine.name} onChange={(e) => save({ name: e.target.value })} /></div></Group>
      ) : (
        <button className="btn" onClick={async () => { await startSession(routine); onStart(); }}>Start Workout</button>
      )}

      <Group header={`${routine.exercises.length} exercises`} footer={editing ? 'Tap an exercise to change sets, reps, weight or its form link. Use the arrows to reorder.' : undefined}>
        {routine.exercises.map((e, i) => (
          <Cell key={e.id} title={e.name || 'Untitled'} sub={`${e.sets} × ${e.reps}${e.weight ? ` · ${e.weight} kg` : ''}`}
            onClick={editing ? () => setExId(e.id) : undefined}
            right={editing ? (
              <span className="row" onClick={(ev) => ev.stopPropagation()}>
                <span className="circle" role="button" aria-label="Move up" onClick={() => move(i, -1)}>↑</span>
                <span className="circle" role="button" aria-label="Move down" onClick={() => move(i, 1)}>↓</span>
              </span>
            ) : undefined} />
        ))}
        {editing && <Cell title="Add Exercise" className="link" onClick={add} />}
      </Group>

      {editing && (
        <Group>
          {def && <Cell title="Reset to Default" className="link" onClick={() => confirm(`Reset ${routine.name} to the original exercises?`) && save({ name: def.name, exercises: def.exercises })} />}
          <Cell title="Delete Routine" className="danger" onClick={async () => { if (confirm(`Delete ${routine.name}? Your history is kept.`)) { await db.routines.delete(routine.id); onBack(); } }} />
        </Group>
      )}

      {ex && <ExerciseSheet ex={ex} onClose={() => setExId(null)}
        onSave={(x) => { setEx(routine.exercises.map((e) => (e.id === x.id ? x : e))); setExId(null); }}
        onDelete={() => { setEx(routine.exercises.filter((e) => e.id !== ex.id)); setExId(null); }} />}
    </>
  );
}

const TYPES: { value: ExType; label: string }[] = [
  { value: 'strength', label: 'Weights' }, { value: 'bodyweight', label: 'Bodyweight' }, { value: 'timed', label: 'Timed' },
];

function ExerciseSheet({ ex, onClose, onSave, onDelete }: { ex: RoutineExercise; onClose: () => void; onSave: (e: RoutineExercise) => void; onDelete: () => void }) {
  const [e, setE] = useState(ex);
  const set = (p: Partial<RoutineExercise>) => setE({ ...e, ...p });
  return (
    <Sheet title="Exercise" onClose={onClose} onSave={() => onSave({ ...e, name: e.name.trim() || 'Exercise' })}>
      <Group><div className="cell"><input className="field" style={{ background: 'none', padding: 0 }} placeholder="Name" value={e.name} autoFocus={!ex.name} onChange={(v) => set({ name: v.target.value })} /></div></Group>
      <Segmented value={e.type} onChange={(v) => set({ type: v })} options={TYPES} />
      <Group>
        <Cell title="Sets" right={<NumInput className="inline" decimal={false} value={e.sets} onChange={(v) => set({ sets: Math.max(1, Math.round(v ?? 1)) })} />} />
        <Cell title={e.type === 'timed' ? 'Time' : 'Reps'} right={<input className="inline" value={e.reps} onChange={(v) => set({ reps: v.target.value })} />} />
        {e.type === 'strength' && <Cell title="Start weight (kg)" right={<NumInput className="inline" value={e.weight} placeholder="—" onChange={(v) => set({ weight: v })} />} />}
      </Group>
      <Group header="Form reference" footer="Paste a link to an image, GIF or video. Empty uses an image search.">
        <div className="cell"><input className="field" style={{ background: 'none', padding: 0, fontSize: 15 }} type="url" placeholder="https://…" value={e.link} onChange={(v) => set({ link: v.target.value })} /></div>
        <a className="cell link" href={e.link || formLink(e.name)} target="_blank" rel="noreferrer">Open Link</a>
      </Group>
      <Group><Cell title="Remove Exercise" className="danger" onClick={() => confirm('Remove this exercise?') && onDelete()} /></Group>
    </Sheet>
  );
}
