import { useState } from 'react';
import { db, type FoodEntry, type MealSlot } from '../db';
import { MEALS, suggest, type MealOption, type SlotInfo } from '../content/meals';
import { QUICK_FOODS } from '../seed';
import { Cell, Group, NumInput, Segmented, Sheet } from './ui';
import { parseYmd } from '../lib/date';

export const dayIndex = (date: string) => Math.floor(parseYmd(date).getTime() / 86400000);
export const isVegDay = (date: string) => parseYmd(date).getDay() === 2;

export function logOption(date: string, slot: MealSlot, o: MealOption) {
  navigator.vibrate?.(15);
  return db.food.add({ date, name: o.title, kcal: o.kcal, protein: o.protein, at: Date.now(), meal: slot });
}

/** Meal card: the suggestion, or what was eaten. */
export function MealCard({ date, info, entries, compact }: { date: string; info: SlotInfo; entries: FoodEntry[]; compact?: boolean }) {
  const [sheet, setSheet] = useState(false);
  const veg = isVegDay(date);
  const [pick] = suggest(info.slot, dayIndex(date), veg);
  const kcal = Math.round(entries.reduce((a, f) => a + f.kcal, 0));
  const protein = Math.round(entries.reduce((a, f) => a + f.protein, 0));
  return (
    <section className={`card meal ${entries.length ? 'logged' : ''}`}>
      <div className="row between">
        <div>
          <div className="meal-label">{info.label}</div>
          <div className="foot">{entries.length ? `${kcal} kcal · ${protein} g protein` : info.time}</div>
        </div>
        {entries.length > 0 && <span className="okdot">✓</span>}
      </div>

      {entries.length ? (
        <>
          <div className="logged-list">
            {entries.map((f) => (
              <div key={f.id} className="row between">
                <span>{f.name}</span>
                <button className="xbtn" aria-label={`Remove ${f.name}`} onClick={() => db.food.delete(f.id!)}>✕</button>
              </div>
            ))}
          </div>
          {!compact && <button className="textbtn" onClick={() => setSheet(true)}>+ Add more</button>}
        </>
      ) : (
        <>
          <div className="suggest-box">
            <div className="row between"><span className="eyebrow-sm">Suggested</span><span className="foot">{pick.kcal} kcal · {pick.protein} g protein</span></div>
            <div className="sg-title">{pick.title}</div>
            <ul className="sg-items">{pick.items.map((i) => <li key={i}>{i}</li>)}</ul>
            {pick.tip && <div className="foot">💡 {pick.tip}</div>}
          </div>
          <div className="row">
            <button className="btn" onClick={() => logOption(date, info.slot, pick)}>I ate this</button>
            <button className="btn tinted" onClick={() => setSheet(true)}>Other options</button>
          </div>
        </>
      )}
      {sheet && <MealPicker date={date} info={info} onClose={() => setSheet(false)} />}
    </section>
  );
}

export function MealPicker({ date, info, onClose }: { date: string; info: SlotInfo; onClose: () => void }) {
  const veg = isVegDay(date);
  const [tab, setTab] = useState<'ideas' | 'items'>('ideas');
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState<number | null>(null);
  const [protein, setProtein] = useState<number | null>(null);
  const opts = MEALS[info.slot].filter((o) => !veg || o.veg);
  const add = async (n: string, k: number, p: number) => { navigator.vibrate?.(15); await db.food.add({ date, name: n, kcal: k, protein: p, at: Date.now(), meal: info.slot }); };
  return (
    <Sheet title={info.label} onClose={onClose}>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'ideas', label: 'Meal ideas' }, { value: 'items', label: 'Single items' }]} />
      {tab === 'ideas' ? (
        <>
          {veg && <p className="foot center">Tuesday — showing veg meals only</p>}
          {opts.map((o) => (
            <section key={o.id} className="card option">
              <div className="row between"><b>{o.title}</b><span className="foot">{o.kcal} kcal · {o.protein} g</span></div>
              <ul className="sg-items">{o.items.map((i) => <li key={i}>{i}</li>)}</ul>
              {o.tip && <div className="foot">💡 {o.tip}</div>}
              <button className="btn sm" onClick={async () => { await logOption(date, info.slot, o); onClose(); }}>Log this</button>
            </section>
          ))}
        </>
      ) : (
        <>
          <Group header="Tap to add one portion">
            {QUICK_FOODS.filter((f) => !veg || f.veg).map((f) => (
              <Cell key={f.name} title={f.name} sub={`${f.kcal} kcal · ${f.protein} g protein`} onClick={() => add(f.name, f.kcal, f.protein)} right={<span className="circle">+</span>} />
            ))}
          </Group>
          <Group header="Something else">
            <div className="cell"><input className="field" style={{ background: 'none', padding: 0 }} placeholder="Name, e.g. 2 idli + sambar" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <Cell title="Calories" right={<NumInput className="inline" decimal={false} value={kcal} placeholder="0" onChange={setKcal} />} />
            <Cell title="Protein (g)" right={<NumInput className="inline" value={protein} placeholder="0" onChange={setProtein} />} />
            <Cell title="Add" className="link" onClick={async () => { if (!kcal && !protein) return; await add(name.trim() || 'Custom', kcal ?? 0, protein ?? 0); setName(''); setKcal(null); setProtein(null); }} />
          </Group>
        </>
      )}
    </Sheet>
  );
}

export function Water({ date, glasses, target }: { date: string; glasses: number; target: number }) {
  const set = (n: number) => { navigator.vibrate?.(10); db.water.put({ date, glasses: Math.max(0, n) }); };
  return (
    <section className="card">
      <div className="row between">
        <div><div className="meal-label">Water</div><div className="foot">{(glasses * 0.25).toFixed(2).replace(/\.?0+$/, '')} L of {(target * 0.25).toFixed(1)} L · tap a glass</div></div>
        <div className="row">
          <button className="circle" onClick={() => set(glasses - 1)} aria-label="Remove glass">−</button>
          <button className="circle solid" onClick={() => set(glasses + 1)} aria-label="Add glass">+</button>
        </div>
      </div>
      <div className="glasses">
        {Array.from({ length: Math.max(target, glasses) }, (_, i) => (
          <button key={i} className={i < glasses ? 'full' : ''} onClick={() => set(i + 1 === glasses ? i : i + 1)} aria-label={`${i + 1} glasses`}>
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 3h12l-1.5 17a1.5 1.5 0 0 1-1.5 1.4H9a1.5 1.5 0 0 1-1.5-1.4z" fill="currentColor" /></svg>
          </button>
        ))}
      </div>
    </section>
  );
}
