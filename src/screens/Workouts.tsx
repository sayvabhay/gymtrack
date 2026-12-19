import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ExType, type Routine, type RoutineExercise } from '../db';
import { defaultRoutines, formLink, newId, SCHEDULES } from '../seed';
import { Card, Header, NumInput, Segmented } from '../components/ui';
import { WEEKDAYS } from '../lib/date';
import { saveSettings, useSettings } from '../lib/hooks';
import { startSession } from '../lib/workout';

export default function Workouts({ onStart }: { onStart: () => void }) {
  const s = useSettings();
  const routines = useLiveQuery(() => db.routines.orderBy('order').toArray(), []) ?? [];
  const [editing, setEditing] = useState<string | null>(null);
  const sched = SCHEDULES[s.daysPerWeek];
  const daysFor = (id: string) => Object.entries(sched).filter(([, r]) => r === id).map(([d]) => WEEKDAYS[Number(d)]);

  const edit = routines.find((r) => r.id === editing);
  if (edit) return <Editor routine={edit} onClose={() => setEditing(null)} />;

  const addRoutine = async () => {
    const id = newId();
    await db.routines.add({ id, name: 'New routine', order: routines.length, exercises: [] });
    setEditing(id);
  };

  return (
    <>
      <Header title="Workouts" sub="Tap a routine to start. Edit to change exercises." />
      <Card>
        <p className="eyebrow">Weekly schedule</p>
        <Segmented value={s.daysPerWeek} onChange={(v) => saveSettings({ daysPerWeek: v })} options={[{ value: 4, label: '4 days' }, { value: 5, label: '5 days' }]} />
        <div className="sched">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => {
            const r = routines.find((x) => x.id === sched[d]);
            return <div key={d} className={r ? 'on' : ''}><b>{WEEKDAYS[d]}</b><span>{r ? r.name : 'Rest'}</span></div>;
          })}
        </div>
      </Card>

      {routines.map((r) => {
        const days = daysFor(r.id);
        return (
          <Card key={r.id}>
            <div className="row between">
              <div>
                <h3>{r.name}</h3>
                <p className="muted small">{r.exercises.length} exercises{days.length ? ` · ${days.join(', ')}` : ''}</p>
              </div>
              <button className="btn ghost sm" onClick={() => setEditing(r.id)}>Edit</button>
            </div>
            <p className="ex-preview">{r.exercises.map((e) => e.name).join(' · ')}</p>
            <button className="btn" onClick={async () => { await startSession(r); onStart(); }}>Start {r.name}</button>
          </Card>
        );
      })}
      <button className="btn ghost" onClick={addRoutine}>+ New routine</button>
    </>
  );
}

const TYPES: { value: ExType; label: string }[] = [
  { value: 'strength', label: 'Weights' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'timed', label: 'Timed' },
];

function Editor({ routine, onClose }: { routine: Routine; onClose: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const save = (patch: Partial<Routine>) => db.routines.update(routine.id, patch);
  const setEx = (exercises: RoutineExercise[]) => save({ exercises });
  const update = (id: string, patch: Partial<RoutineExercise>) =>
    setEx(routine.exercises.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const move = (i: number, d: number) => {
    const xs = [...routine.exercises];
    const j = i + d;
    if (j < 0 || j >= xs.length) return;
    [xs[i], xs[j]] = [xs[j], xs[i]];
    setEx(xs);
  };
  const remove = (id: string) => { if (confirm('Remove this exercise?')) setEx(routine.exercises.filter((e) => e.id !== id)); };
  const add = () => {
    const e: RoutineExercise = { id: newId(), name: 'New exercise', type: 'strength', sets: 3, reps: '8-12', weight: null, link: '' };
    // insert before the cool-down if there is one
    const xs = [...routine.exercises];
    const cd = xs.findIndex((x) => /cool/i.test(x.name));
    xs.splice(cd >= 0 ? cd : xs.length, 0, e);
    setEx(xs);
    setOpen(e.id);
  };
  const isDefault = defaultRoutines().some((r) => r.id === routine.id);
  const reset = () => {
    const d = defaultRoutines().find((r) => r.id === routine.id);
    if (d && confirm(`Reset ${routine.name} to the original exercises?`)) save({ name: d.name, exercises: d.exercises });
  };
  const del = async () => { if (confirm(`Delete ${routine.name}? History is kept.`)) { await db.routines.delete(routine.id); onClose(); } };

  return (
    <>
      <Header title="Edit routine" right={<button className="btn sm" onClick={onClose}>Done</button>} />
      <input className="text title-input" value={routine.name} onChange={(e) => save({ name: e.target.value })} />
      {routine.exercises.map((e, i) => (
        <Card key={e.id} className="ex-edit">
          <div className="row between" onClick={() => setOpen(open === e.id ? null : e.id)}>
            <div className="grow">
              <b>{e.name}</b>
              <p className="muted small">{e.sets} × {e.reps}{e.weight ? ` · ${e.weight} kg` : ''}</p>
            </div>
            <div className="row" onClick={(ev) => ev.stopPropagation()}>
              <button className="icon" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button className="icon" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
            </div>
          </div>
          {open === e.id && (
            <div className="form">
              <label>Name<input className="text" value={e.name} onChange={(ev) => update(e.id, { name: ev.target.value })} /></label>
              <label>Type</label>
              <Segmented value={e.type} onChange={(v) => update(e.id, { type: v })} options={TYPES} />
              <div className="grid3">
                <label>Sets<NumInput value={e.sets} decimal={false} onChange={(v) => update(e.id, { sets: Math.max(1, Math.round(v ?? 1)) })} /></label>
                <label>Reps / time<input className="text" value={e.reps} onChange={(ev) => update(e.id, { reps: ev.target.value })} /></label>
                <label>Weight kg<NumInput value={e.weight} onChange={(v) => update(e.id, { weight: v })} /></label>
              </div>
              <label>Image / GIF / video link<input className="text" type="url" value={e.link} placeholder={formLink(e.name)} onChange={(ev) => update(e.id, { link: ev.target.value })} /></label>
              <div className="row">
                <a className="btn ghost sm" href={e.link || formLink(e.name)} target="_blank" rel="noreferrer">Open link</a>
                <button className="btn danger sm" onClick={() => remove(e.id)}>Remove</button>
              </div>
            </div>
          )}
        </Card>
      ))}
      <button className="btn" onClick={add}>+ Add exercise</button>
      <div className="row">
        {isDefault && <button className="btn ghost sm grow" onClick={reset}>Reset to default</button>}
        <button className="btn danger sm grow" onClick={del}>Delete routine</button>
      </div>
    </>
  );
}
