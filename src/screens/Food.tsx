import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { QUICK_FOODS, SAMPLE_DAY, SAMPLE_TUESDAY } from '../seed';
import { Bar, Card, Header, NumInput } from '../components/ui';
import { addDays, fmtDate, parseYmd } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';

export default function Food() {
  const s = useSettings();
  const today = useToday();
  const [date, setDate] = useState(today);
  const entries = useLiveQuery(() => db.food.where('date').equals(date).sortBy('at'), [date]) ?? [];
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState<number | null>(null);
  const [protein, setProtein] = useState<number | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [showSample, setShowSample] = useState(false);

  const totK = entries.reduce((a, f) => a + f.kcal, 0);
  const totP = entries.reduce((a, f) => a + f.protein, 0);
  const isTue = parseYmd(date).getDay() === 2;

  const add = async (n: string, k: number, p: number) => {
    await db.food.add({ date, name: n, kcal: k, protein: p, at: Date.now() });
    navigator.vibrate?.(20);
    setFlash(n);
    setTimeout(() => setFlash(null), 900);
  };
  const addCustom = async () => {
    if (!kcal && !protein) return;
    await add(name.trim() || 'Custom', kcal ?? 0, protein ?? 0);
    setName(''); setKcal(null); setProtein(null);
  };

  // Group repeated items: "Roti ×3"
  const grouped = new Map<string, { n: number; kcal: number; protein: number; ids: number[] }>();
  for (const f of entries) {
    const g = grouped.get(f.name) ?? { n: 0, kcal: 0, protein: 0, ids: [] };
    g.n++; g.kcal += f.kcal; g.protein += f.protein; g.ids.push(f.id!);
    grouped.set(f.name, g);
  }

  return (
    <>
      <Header title="Food" sub={isTue ? 'Tuesday — veg day 🥬' : undefined} />
      <div className="datenav">
        <button className="icon" onClick={() => setDate(addDays(date, -1))}>‹</button>
        <b>{date === today ? 'Today' : fmtDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}</b>
        <button className="icon" onClick={() => setDate(addDays(date, 1))} disabled={date >= today}>›</button>
      </div>

      <Card>
        <div className="stat-row">
          <div><b>{Math.round(totK)}</b><span> / {s.kcalTarget} kcal</span></div>
          <div><b>{Math.round(totP)}</b><span> / {s.proteinTarget} g protein</span></div>
        </div>
        <Bar value={totK} max={s.kcalTarget} />
        <Bar value={totP} max={s.proteinTarget} color="var(--blue)" />
        <p className="muted small">{totK <= s.kcalTarget ? `${Math.round(s.kcalTarget - totK)} kcal left` : `${Math.round(totK - s.kcalTarget)} kcal over`} · {totP >= s.proteinTarget ? 'protein hit ✓' : `${Math.round(s.proteinTarget - totP)} g protein to go`}</p>
      </Card>

      <p className="eyebrow pad">Quick add — tap once per portion</p>
      <div className="quick">
        {QUICK_FOODS.map((f) => (
          <button key={f.name} className={`q ${flash === f.name ? 'flash' : ''} ${isTue && !f.veg ? 'dim' : ''}`} onClick={() => add(f.name, f.kcal, f.protein)}>
            <span className="emoji">{f.emoji}</span>
            <span className="qn">{f.name}</span>
            <span className="qv">{f.kcal} kcal · {f.protein} g</span>
          </button>
        ))}
      </div>

      <Card>
        <p className="eyebrow">Custom</p>
        <input className="text" placeholder="e.g. Rajma chawal" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="row">
          <NumInput value={kcal} onChange={setKcal} placeholder="kcal" decimal={false} />
          <NumInput value={protein} onChange={setProtein} placeholder="protein g" />
          <button className="btn sq" onClick={addCustom}>+</button>
        </div>
      </Card>

      <Card>
        <p className="eyebrow">Logged</p>
        {[...grouped.entries()].map(([n, g]) => (
          <div key={n} className="row between food-row">
            <span>{n}{g.n > 1 && <b> ×{g.n}</b>}</span>
            <span className="row"><span className="muted small">{Math.round(g.kcal)} kcal · {Math.round(g.protein)} g</span>
              <button className="icon sm" onClick={() => db.food.delete(g.ids[g.ids.length - 1])} aria-label="Remove one">−</button></span>
          </div>
        ))}
        {!entries.length && <p className="muted">Nothing logged yet.</p>}
      </Card>

      <Card>
        <button className="row between plain" onClick={() => setShowSample(!showSample)}>
          <p className="eyebrow">Sample day · ~1,720 kcal · ~138 g protein</p><span>{showSample ? '−' : '+'}</span>
        </button>
        {showSample && (
          <div className="list">
            {SAMPLE_DAY.map((m) => (
              <div key={m.meal} className="meal">
                <div className="row between"><b>{m.meal}</b><span className="muted small">{m.kcal} kcal · {m.protein} g</span></div>
                <p className="small">{m.items}</p>
              </div>
            ))}
            <p className="small hint-text">{SAMPLE_TUESDAY}</p>
            <p className="muted small">Drinks: black coffee, chai with no sugar (count milk: ~40 kcal a cup), 2.5–3 L water.</p>
          </div>
        )}
      </Card>
    </>
  );
}
