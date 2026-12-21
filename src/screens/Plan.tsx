import { useRef } from 'react';
import { db } from '../db';
import { Card, Cell, Group, Nav, NumInput, Segmented } from '../components/ui';
import { exportJson, importJson } from '../lib/backup';
import { saveSettings, useSettings } from '../lib/hooks';
import { fmtDate } from '../lib/date';

const TRAIN = [
  ['Warm up first', '5 minutes of easy cardio and mobility.'],
  ['3 sets of 8–12', 'The last two reps should be hard but clean.'],
  ['Add weight slowly', 'At 12 reps on every set, add 1 kg (dumbbells) or 2.5 kg (barbell, machine). The app suggests it.'],
  ['Rest 60–90 seconds', 'Longer for squats, presses and rows.'],
  ['Finish with core and a stretch', 'Every session.'],
  ['Missed a day?', 'Just do the next workout.'],
];
const DIET = [
  ['Protein at every meal', 'Eggs, chicken, paneer, dal, curd, whey.'],
  ['3 tsp of oil or ghee a day', 'Measure with a teaspoon.'],
  ['No sugar in chai', 'Black coffee is free.'],
  ['Measure rice and roti', '1 katori of rice or 2 roti per meal.'],
  ['2.5–3 L of water', 'More on gym days.'],
  ['7 hours of sleep', 'Less sleep means more hunger.'],
  ['Tuesdays are veg', 'Paneer, soya, dal, curd and whey.'],
];

export default function Plan() {
  const s = useSettings();
  const file = useRef<HTMLInputElement>(null);
  const onImport = async (f: File | undefined) => {
    if (!f) return;
    if (!confirm('Importing replaces all data on this phone with the backup. Continue?')) return;
    try { alert(await importJson(f)); } catch (e) { alert(`Import failed: ${(e as Error).message}`); }
    if (file.current) file.current.value = '';
  };
  const num = (v: number, key: 'kcalTarget' | 'proteinTarget' | 'stepTarget' | 'goalWeight' | 'startWeight', dec = false) =>
    <NumInput className="inline" decimal={dec} value={v} onChange={(x) => x && saveSettings({ [key]: x })} />;

  return (
    <>
      <Nav title="Plan" />
      <Card>
        <div className="metric">
          <span className="lbl">Goal</span>
          <span className="num-lg">{s.startWeight} → {s.goalWeight}<small> kg</small></span>
          <span className="foot">By {fmtDate(s.goalDate, { day: 'numeric', month: 'long', year: 'numeric' })} · about 0.5 kg a week · {s.kcalTarget.toLocaleString('en-IN')} kcal, {s.proteinTarget} g protein</span>
        </div>
      </Card>

      <Group header="Training">{TRAIN.map(([t, d]) => <Cell key={t} className="tip" title={<b>{t}</b>} sub={d} />)}</Group>
      <Group header="Food">{DIET.map(([t, d]) => <Cell key={t} className="tip" title={<b>{t}</b>} sub={d} />)}</Group>

      <Group header="Targets">
        <Cell title="Calories" right={num(s.kcalTarget, 'kcalTarget')} />
        <Cell title="Protein (g)" right={num(s.proteinTarget, 'proteinTarget')} />
        <Cell title="Steps" right={num(s.stepTarget, 'stepTarget')} />
        <Cell title="Water (glasses of 250 ml)" right={<NumInput className="inline" decimal={false} value={s.waterTarget ?? 10} onChange={(x) => x && saveSettings({ waterTarget: x })} />} />
        <Cell title="Start weight (kg)" right={num(s.startWeight, 'startWeight', true)} />
        <Cell title="Goal weight (kg)" right={num(s.goalWeight, 'goalWeight', true)} />
        <Cell title="Start date" right={<input className="inline" type="date" value={s.startDate} onChange={(e) => e.target.value && saveSettings({ startDate: e.target.value })} />} />
        <Cell title="Goal date" right={<input className="inline" type="date" value={s.goalDate} onChange={(e) => e.target.value && saveSettings({ goalDate: e.target.value })} />} />
      </Group>

      <Group header="Rest timer">
        <div className="cell"><div className="grow"><Segmented value={s.rest} onChange={(v) => saveSettings({ rest: v })} options={[{ value: 60, label: '60 seconds' }, { value: 90, label: '90 seconds' }]} /></div></div>
      </Group>

      <Group header="Backup" footer="Your data is stored only on this phone. Export a backup every week or two and keep it in Files, iCloud or Drive.">
        <Cell title="Export Backup" className="link" onClick={exportJson} />
        <Cell title="Import Backup" className="link" onClick={() => file.current?.click()} />
      </Group>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />

      <Group header="Install" footer="After the first open it works offline. iPhone web apps can't vibrate, so the rest timer beeps.">
        <Cell title="iPhone" sub="Safari → Share → Add to Home Screen" />
        <Cell title="Android" sub="Chrome → ⋮ → Install app" />
      </Group>

      <Group footer="Exercise photos and step-by-step text: free-exercise-db (public domain).">
        <Cell title="Show the intro again" className="link" onClick={() => saveSettings({ onboarded: false })} />
      </Group>
      <Group>
        <Cell title="Erase All Data" className="danger" onClick={async () => { if (confirm('Erase all data on this phone? Export a backup first.') && confirm('This cannot be undone. Erase?')) { await db.delete(); location.reload(); } }} />
      </Group>
    </>
  );
}
