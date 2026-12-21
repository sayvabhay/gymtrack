import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { SLOTS, suggest } from '../content/meals';
import { Nav, Rings } from '../components/ui';
import { MealCard, Water, dayIndex, isVegDay } from '../components/meal';
import { addDays, fmtDate } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';

export default function Food() {
  const s = useSettings();
  const today = useToday();
  const [date, setDate] = useState(today);
  const entries = useLiveQuery(() => db.food.where('date').equals(date).sortBy('at'), [date]) ?? [];
  const water = useLiveQuery(() => db.water.get(date), [date]);
  const totK = Math.round(entries.reduce((a, f) => a + f.kcal, 0));
  const totP = Math.round(entries.reduce((a, f) => a + f.protein, 0));
  const veg = isVegDay(date);
  const planned = SLOTS.map((x) => suggest(x.slot, dayIndex(date), veg)[0]);
  const planK = planned.reduce((a, o) => a + o.kcal, 0), planP = planned.reduce((a, o) => a + o.protein, 0);
  const unslotted = entries.filter((f) => !f.meal);

  return (
    <>
      <Nav title="Food" eyebrow={veg ? 'Tuesday · veg day' : 'Your meal plan'} />
      <div className="datenav">
        <button onClick={() => setDate(addDays(date, -1))} aria-label="Previous day">‹</button>
        <span>{date === today ? 'Today' : fmtDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        <button onClick={() => setDate(addDays(date, 1))} disabled={date >= today} aria-label="Next day">›</button>
      </div>

      <section className="card ringcard">
        <Rings size={104} rings={[{ value: totK, max: s.kcalTarget, color: 'var(--orange)' }, { value: totP, max: s.proteinTarget, color: 'var(--green)' }]} />
        <div className="ringlegend">
          <div><span className="dot" style={{ background: 'var(--orange)' }} /> <b>{totK.toLocaleString('en-IN')}</b> / {s.kcalTarget.toLocaleString('en-IN')} kcal</div>
          <div><span className="dot" style={{ background: 'var(--green)' }} /> <b>{totP}</b> / {s.proteinTarget} g protein</div>
          <div className="foot">{totK < s.kcalTarget ? `${(s.kcalTarget - totK).toLocaleString('en-IN')} kcal left` : 'Calorie target reached'}{totP < s.proteinTarget ? ` · ${s.proteinTarget - totP} g protein to go` : ' · protein done ✓'}</div>
        </div>
      </section>

      {SLOTS.map((info) => <MealCard key={info.slot} date={date} info={info} entries={entries.filter((f) => f.meal === info.slot)} />)}

      {unslotted.length > 0 && (
        <section className="card meal logged">
          <div className="meal-label">Other</div>
          <div className="logged-list">{unslotted.map((f) => <div key={f.id} className="row between"><span>{f.name}</span><button className="xbtn" onClick={() => db.food.delete(f.id!)}>✕</button></div>)}</div>
        </section>
      )}

      <Water date={date} glasses={water?.glasses ?? 0} target={s.waterTarget ?? 10} />

      <p className="foot center" style={{ padding: '0 12px' }}>
        Following the suggestions gives about {planK.toLocaleString('en-IN')} kcal and {planP} g protein, leaving room for chai or a fruit.
        Cook with 3 tsp of oil or ghee in total for the day.
      </p>
    </>
  );
}
