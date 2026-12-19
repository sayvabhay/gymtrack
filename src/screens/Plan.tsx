import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Card, Header, NumInput, Segmented } from '../components/ui';
import { exportJson, importJson } from '../lib/backup';
import { saveSettings, useSettings } from '../lib/hooks';
import { fmtDate } from '../lib/date';

export default function Plan() {
  const s = useSettings();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const persisted = useLiveQuery(async () => (await navigator.storage?.persisted?.()) ?? false, []);

  const onImport = async (f: File | undefined) => {
    if (!f) return;
    if (!confirm('Importing REPLACES all data on this phone with the backup. Continue?')) return;
    try { setMsg(await importJson(f)); } catch (e) { setMsg(`Import failed: ${(e as Error).message}`); }
    if (file.current) file.current.value = '';
  };

  return (
    <>
      <Header title="Plan & tips" sub={`${s.startWeight} → ${s.goalWeight} kg by ${fmtDate(s.goalDate, { day: 'numeric', month: 'long', year: 'numeric' })} · ~0.5 kg/week`} />

      <Card>
        <h3>How to train</h3>
        <ul className="tips">
          <li><b>Warm up every time</b> — 5 min easy cardio + arm circles, hip openers, bodyweight squats.</li>
          <li><b>3 × 8–12</b> on strength moves. Pick a weight where the last 2 reps are hard but clean.</li>
          <li><b>Progressive overload</b> — when you hit 12 reps on every set, add 1 kg (dumbbells) or 2.5 kg (barbell/machine). The app suggests it.</li>
          <li><b>Rest 60–90 s</b> between sets. Use 90 s for squats, presses and rows.</li>
          <li><b>Form first</b> — tap ▶︎ on an exercise for a form reference. Control the lowering (2–3 s).</li>
          <li><b>Core + cool-down</b> close every session. Don't skip the stretches.</li>
          <li><b>Steps matter</b> — 10,000 a day burns ~300–400 kcal and helps recovery.</li>
          <li>Miss a day? Just do the next workout. Consistency over perfection.</li>
        </ul>
      </Card>

      <Card>
        <h3>Diet rules</h3>
        <ul className="tips">
          <li><b>~{s.kcalTarget} kcal, ~{s.proteinTarget} g protein</b> a day.</li>
          <li><b>Protein every meal</b> — eggs, chicken, paneer, dal, curd, whey.</li>
          <li><b>3 tsp oil/ghee a day total</b> — measure it with a teaspoon.</li>
          <li><b>No sugar in chai</b>. Black coffee is free.</li>
          <li><b>Measured rice and roti</b> — 1 katori rice or 2 roti per meal, not both heaped.</li>
          <li><b>2.5–3 L water</b> a day; more on gym days.</li>
          <li><b>7 h sleep</b> — poor sleep makes hunger and cravings worse.</li>
          <li><b>Tuesday (veg)</b> — paneer, soya chunks, dal, curd and whey cover protein.</li>
          <li>Weigh daily, judge by the <b>7-day average</b>. The weekly check-in tells you when to adjust by 150 kcal.</li>
        </ul>
      </Card>

      <Card>
        <h3>Targets</h3>
        <div className="grid2 form">
          <label>Calories<NumInput value={s.kcalTarget} decimal={false} onChange={(v) => v && saveSettings({ kcalTarget: v })} /></label>
          <label>Protein g<NumInput value={s.proteinTarget} decimal={false} onChange={(v) => v && saveSettings({ proteinTarget: v })} /></label>
          <label>Steps<NumInput value={s.stepTarget} decimal={false} onChange={(v) => v && saveSettings({ stepTarget: v })} /></label>
          <label>Goal kg<NumInput value={s.goalWeight} onChange={(v) => v && saveSettings({ goalWeight: v })} /></label>
          <label>Start kg<NumInput value={s.startWeight} onChange={(v) => v && saveSettings({ startWeight: v })} /></label>
          <label>Start date<input className="text" type="date" value={s.startDate} onChange={(e) => e.target.value && saveSettings({ startDate: e.target.value })} /></label>
          <label>Goal date<input className="text" type="date" value={s.goalDate} onChange={(e) => e.target.value && saveSettings({ goalDate: e.target.value })} /></label>
        </div>
        <label className="lbl">Training days</label>
        <Segmented value={s.daysPerWeek} onChange={(v) => saveSettings({ daysPerWeek: v })} options={[{ value: 4, label: '4 days' }, { value: 5, label: '5 days' }]} />
        <label className="lbl">Default rest</label>
        <Segmented value={s.rest} onChange={(v) => saveSettings({ rest: v })} options={[{ value: 60, label: '60 s' }, { value: 90, label: '90 s' }]} />
      </Card>

      <Card>
        <h3>Backup</h3>
        <p className="muted small">Everything lives only on this phone. Export a backup every week or two and keep it in Drive, iCloud or WhatsApp-to-self. {persisted ? 'Storage is marked persistent ✓' : ''}</p>
        <button className="btn" onClick={exportJson}>Export backup (JSON)</button>
        <button className="btn ghost" onClick={() => file.current?.click()}>Import backup</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
        {msg && <p className="pill">{msg}</p>}
      </Card>

      <Card>
        <h3>Install on your phone</h3>
        <p className="small"><b>iPhone:</b> open the link in Safari → Share → Add to Home Screen.</p>
        <p className="small"><b>Android:</b> open in Chrome → ⋮ menu → Install app (or Add to Home screen).</p>
        <p className="muted small">After the first open it works fully offline. iPhones don't support vibration from web apps, so the rest timer beeps instead.</p>
      </Card>
      <button className="btn danger sm" onClick={async () => { if (confirm('Erase ALL data on this phone? Export a backup first.') && confirm('Really erase everything?')) { await db.delete(); location.reload(); } }}>Erase all data</button>
    </>
  );
}
