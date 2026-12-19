import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { QUICK_FOODS, SAMPLE_DAY, SAMPLE_TUESDAY } from '../seed';
import { Bar, Card, Cell, Group, Nav, NumInput, Sheet } from '../components/ui';
import { addDays, fmtDate, parseYmd } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';

export default function Food() {
  const s = useSettings();
  const today = useToday();
  const [date, setDate] = useState(today);
  const entries = useLiveQuery(() => db.food.where('date').equals(date).sortBy('at'), [date]) ?? [];
  const [sheet, setSheet] = useState<'custom' | 'sample' | null>(null);
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState<number | null>(null);
  const [protein, setProtein] = useState<number | null>(null);

  const totK = Math.round(entries.reduce((a, f) => a + f.kcal, 0));
  const totP = Math.round(entries.reduce((a, f) => a + f.protein, 0));
  const isTue = parseYmd(date).getDay() === 2;
  const add = (n: string, k: number, p: number) => { navigator.vibrate?.(10); return db.food.add({ date, name: n, kcal: k, protein: p, at: Date.now() }); };
  const removeOne = (n: string) => { const last = [...entries].reverse().find((f) => f.name === n); if (last) db.food.delete(last.id!); };
  const count = (n: string) => entries.filter((f) => f.name === n).length;
  const quickNames = new Set(QUICK_FOODS.map((f) => f.name));
  const others = entries.filter((f) => !quickNames.has(f.name));
  const foods = isTue ? [...QUICK_FOODS].sort((a, b) => Number(b.veg) - Number(a.veg)) : QUICK_FOODS;

  return (
    <>
      <Nav title="Food" />
      <div className="datenav">
        <button onClick={() => setDate(addDays(date, -1))} aria-label="Previous day">‹</button>
        <span>{date === today ? 'Today' : fmtDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}{isTue ? ' · Veg day' : ''}</span>
        <button onClick={() => setDate(addDays(date, 1))} disabled={date >= today} aria-label="Next day">›</button>
      </div>

      <Card>
        <div className="split">
          <div className="metric">
            <span className="lbl">Calories</span>
            <span className="num-lg">{totK.toLocaleString("en-IN")}<small> / {s.kcalTarget.toLocaleString("en-IN")}</small></span>
            <Bar value={totK} max={s.kcalTarget} />
          </div>
          <div className="metric">
            <span className="lbl">Protein</span>
            <span className="num-lg">{totP}<small> / {s.proteinTarget} g</small></span>
            <Bar value={totP} max={s.proteinTarget} color="var(--green)" />
          </div>
        </div>
      </Card>

      <Group header="Tap to add a portion">
        {foods.map((f) => {
          const n = count(f.name);
          return (
            <Cell key={f.name} title={f.name} sub={`${f.kcal} kcal · ${f.protein} g protein`} onClick={() => add(f.name, f.kcal, f.protein)}
              className={isTue && !f.veg ? 'dim' : ''}
              right={n ? (
                <span className="stepper" onClick={(e) => e.stopPropagation()}>
                  <span className="circle" role="button" aria-label={`Remove ${f.name}`} onClick={() => removeOne(f.name)}>−</span>
                  <span className="n">{n}</span>
                  <span className="circle solid" role="button" aria-label={`Add ${f.name}`} onClick={() => add(f.name, f.kcal, f.protein)}>+</span>
                </span>
              ) : <span className="circle">+</span>} />
          );
        })}
      </Group>

      <Group header="Other">
        {others.map((f) => (
          <Cell key={f.id} title={f.name} sub={`${Math.round(f.kcal)} kcal · ${Math.round(f.protein)} g protein`}
            right={<span className="circle" role="button" aria-label="Remove" onClick={() => db.food.delete(f.id!)}>−</span>} />
        ))}
        <Cell title="Add Custom Food" className="link" onClick={() => setSheet('custom')} />
        <Cell title="Sample Day of Eating" onClick={() => setSheet('sample')} chevron />
      </Group>

      {sheet === 'custom' && (
        <Sheet title="Custom Food" onClose={() => setSheet(null)} canSave={!!(kcal || protein)}
          onSave={async () => { await add(name.trim() || 'Custom', kcal ?? 0, protein ?? 0); setName(''); setKcal(null); setProtein(null); setSheet(null); }}>
          <Group>
            <div className="cell"><input className="field" style={{ background: 'none', padding: 0 }} placeholder="Name, e.g. Rajma chawal" value={name} autoFocus onChange={(e) => setName(e.target.value)} /></div>
            <Cell title="Calories" right={<NumInput className="inline" decimal={false} value={kcal} placeholder="0" onChange={setKcal} />} />
            <Cell title="Protein (g)" right={<NumInput className="inline" value={protein} placeholder="0" onChange={setProtein} />} />
          </Group>
        </Sheet>
      )}
      {sheet === 'sample' && (
        <Sheet title="Sample Day" onClose={() => setSheet(null)}>
          <Group header="About 1,720 kcal · 138 g protein" footer={SAMPLE_TUESDAY}>
            {SAMPLE_DAY.map((m) => <Cell key={m.meal} title={m.meal} sub={m.items} value={`${m.kcal}`} />)}
          </Group>
          <p className="foot" style={{ padding: '0 16px' }}>Drink black coffee or chai without sugar (milk is about 40 kcal a cup), and 2.5–3 L of water.</p>
        </Sheet>
      )}
    </>
  );
}
