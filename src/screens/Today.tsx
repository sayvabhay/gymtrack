import { useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type MealSlot } from '../db';
import { SCHEDULES } from '../seed';
import { SLOTS, suggest } from '../content/meals';
import { BigEntry, IconTile, Nav, Rings, Sheet } from '../components/ui';
import { MealPicker, dayIndex, isVegDay, logOption } from '../components/meal';
import { Thumb } from '../components/exercise';
import { IApple, ICup, IDrop, IDumbbell, IMoon, IPlate, IScale, IShoe, ISun } from '../components/icons';
import type { Tab } from '../components/TabBar';
import { fmtDate, parseYmd, WEEKDAYS } from '../lib/date';
import { useSettings, useToday } from '../lib/hooks';
import { avg7, weeklyCheckIn } from '../lib/weight';
import { infoFor } from '../lib/exinfo';
import { startSession } from '../lib/workout';

const MEAL_ICON: Record<MealSlot, { color: string; icon: ReactNode }> = {
  breakfast: { color: '#ff9500', icon: <ISun /> },
  lunch: { color: '#ff6b2c', icon: <IPlate /> },
  snack: { color: '#ffb800', icon: <ICup /> },
  dinner: { color: '#5e5ce6', icon: <IMoon /> },
};

interface Item { key: string; tile: ReactNode; title: string; sub: string; done: boolean; from: number; action: string; onTap: () => void }

export default function Today({ go, onStart }: { go: (t: Tab) => void; onStart: () => void }) {
  const today = useToday();
  const s = useSettings();
  const dow = parseYmd(today).getDay();
  const schedule = SCHEDULES[s.daysPerWeek];
  const routines = useLiveQuery(() => db.routines.orderBy('order').toArray(), []) ?? [];
  const weights = useLiveQuery(() => db.weights.toArray(), []) ?? [];
  const steps = useLiveQuery(() => db.steps.get(today), [today]);
  const water = useLiveQuery(() => db.water.get(today), [today]);
  const food = useLiveQuery(() => db.food.where('date').equals(today).toArray(), [today]) ?? [];
  const trainedToday = useLiveQuery(
    () => db.sessions.where('startedAt').aboveOrEqual(parseYmd(today).getTime()).filter((x) => x.endedAt > 0).count(), [today]) ?? 0;
  const [sheet, setSheet] = useState<'weight' | 'steps' | MealSlot | null>(null);
  const [val, setVal] = useState<number | null>(null);

  const todays = routines.find((r) => r.id === schedule[dow]);
  const veg = isVegDay(today);
  const kcal = Math.round(food.reduce((a, f) => a + f.kcal, 0));
  const protein = Math.round(food.reduce((a, f) => a + f.protein, 0));
  const todayW = weights.find((w) => w.date === today);
  const a7 = avg7(weights, today);
  const glasses = water?.glasses ?? 0;
  const waterTarget = s.waterTarget ?? 10;
  const check = weeklyCheckIn(weights, today, s.kcalTarget);
  const hour = new Date().getHours();
  let next: string | null = null;
  for (let i = 1; i <= 7 && !next; i++) { const r = routines.find((x) => x.id === schedule[(dow + i) % 7]); if (r) next = `${i === 1 ? 'tomorrow' : WEEKDAYS[(dow + i) % 7]} (${r.name})`; }

  const items: Item[] = [
    { key: 'weight', tile: <IconTile color="#af52de"><IScale /></IconTile>, title: 'Morning weigh-in', from: 5,
      sub: todayW ? `${todayW.kg} kg${a7 ? ` · 7-day avg ${a7.toFixed(1)}` : ''}` : 'After the toilet, before food', done: !!todayW, action: 'Log',
      onTap: () => { setVal(todayW?.kg ?? null); setSheet('weight'); } },
  ];
  for (const info of SLOTS) {
    const logged = food.filter((f) => f.meal === info.slot);
    const pick = suggest(info.slot, dayIndex(today), veg)[0];
    items.push({
      key: info.slot, tile: <IconTile color={MEAL_ICON[info.slot].color}>{MEAL_ICON[info.slot].icon}</IconTile>, title: info.label, from: info.from,
      sub: logged.length ? logged.map((f) => f.name).join(', ') : `Try: ${pick.title}`, done: logged.length > 0, action: 'Log',
      onTap: () => setSheet(info.slot),
    });
    if (info.slot === 'breakfast' && todays) {
      items.push({
        key: 'workout', tile: <IconTile color="#34c759"><IDumbbell /></IconTile>, title: `Workout · ${todays.name}`, from: 6,
        sub: trainedToday ? 'Completed — nice work' : `${todays.exercises.length} exercises · about 60 min`, done: trainedToday > 0, action: 'Start',
        onTap: async () => { if (!trainedToday) { await startSession(todays); onStart(); } else go('progress'); },
      });
    }
  }
  items.push(
    { key: 'steps', tile: <IconTile color="#007aff"><IShoe /></IconTile>, title: `${s.stepTarget.toLocaleString('en-IN')} steps`, from: 18,
      sub: steps ? `${steps.steps.toLocaleString('en-IN')} so far` : 'Add your count from Health / Fit', done: (steps?.steps ?? 0) >= s.stepTarget, action: 'Add',
      onTap: () => { setVal(steps?.steps ?? null); setSheet('steps'); } },
    { key: 'water', tile: <IconTile color="#32ade6"><IDrop /></IconTile>, title: 'Water', from: 0,
      sub: `${glasses} of ${waterTarget} glasses · tap to add one`, done: glasses >= waterTarget, action: '+1',
      onTap: () => { navigator.vibrate?.(10); db.water.put({ date: today, glasses: glasses + 1 }); } },
  );
  // Up next follows the clock: the meal for this time of day, then the workout, then whatever comes later.
  const meals = items.filter((i) => SLOTS.some((x) => x.slot === i.key));
  const currentMeal = [...meals].reverse().find((i) => hour >= i.from);
  const weigh = items[0], workout = items.find((i) => i.key === 'workout');
  const upNext = (hour < 11 && !weigh.done ? weigh : undefined)
    ?? (currentMeal && !currentMeal.done ? currentMeal : undefined)
    ?? (workout && !workout.done ? workout : undefined)
    ?? meals.find((i) => !i.done && i.from > hour)
    ?? (!items.find((i) => i.key === 'steps')!.done ? items.find((i) => i.key === 'steps') : undefined);
  const doneCount = items.filter((i) => i.done).length;

  const save = async () => {
    if (val == null) return;
    if (sheet === 'weight' && val > 20 && val < 300) await db.weights.put({ date: today, kg: val });
    if (sheet === 'steps' && val >= 0) await db.steps.put({ date: today, steps: Math.round(val) });
    setSheet(null);
  };
  const slotInfo = SLOTS.find((x) => x.slot === sheet);
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <Nav eyebrow={fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })} title={greet} />

      <section className="card ringcard">
        <Rings size={112} rings={[
          { value: protein, max: s.proteinTarget, color: 'var(--green)' },
          { value: steps?.steps ?? 0, max: s.stepTarget, color: 'var(--blue)' },
          { value: glasses, max: waterTarget, color: '#32ade6' },
        ]} />
        <div className="ringlegend">
          <div><span className="dot" style={{ background: 'var(--green)' }} /> Protein <b>{protein}</b>/{s.proteinTarget} g</div>
          <div><span className="dot" style={{ background: 'var(--blue)' }} /> Steps <b>{(steps?.steps ?? 0).toLocaleString('en-IN')}</b></div>
          <div><span className="dot" style={{ background: '#32ade6' }} /> Water <b>{glasses}</b>/{waterTarget}</div>
          <div className="foot">{kcal.toLocaleString('en-IN')} of {s.kcalTarget.toLocaleString('en-IN')} kcal eaten</div>
        </div>
      </section>

      {upNext && (
        <section className="card upnext-card">
          <div className="eyebrow-sm blue">UP NEXT</div>
          {upNext.key === 'workout' && todays ? (
            <>
              <h2 className="un-title">{todays.name}</h2>
              <p className="sec">{todays.exercises.length} exercises · about 60 min · guided</p>
              <div className="thumbrow">{todays.exercises.filter((e) => !e.moves).slice(0, 5).map((e) => <Thumb key={e.id} info={infoFor(e)} />)}</div>
              <button className="btn big" onClick={upNext.onTap}>Start workout</button>
            </>
          ) : (
            <>
              <div className="row" style={{ marginTop: 6 }}>{upNext.tile}<h2 className="un-title grow">{upNext.title}</h2></div>
              <p className="sec">{upNext.sub}</p>
              {SLOTS.some((x) => x.slot === upNext.key) ? (
                <div className="row">
                  <button className="btn" onClick={() => logOption(today, upNext.key as MealSlot, suggest(upNext.key as MealSlot, dayIndex(today), veg)[0])}>I ate this</button>
                  <button className="btn tinted" onClick={upNext.onTap}>Options</button>
                </div>
              ) : <button className="btn" onClick={upNext.onTap}>{upNext.action}</button>}
            </>
          )}
        </section>
      )}

      <div className="group">
        <div className="gh">Today's plan · {doneCount} of {items.length} done</div>
        <div className="list">
          {items.map((i) => (
            <button key={i.key} className={`cell plan ${i.done ? 'is-done' : ''}`} onClick={i.onTap}>
              {i.tile}
              <div className="t"><div>{i.title}</div><div className="s">{i.sub}</div></div>
              {i.done ? <span className="okdot">✓</span> : <span className="pillbtn">{i.action}</span>}
            </button>
          ))}
        </div>
        {!todays && <div className="gf">Rest day. Walk, stretch and sleep well. Next workout {next}.</div>}
      </div>

      <section className={`card checkin ${check.tone}`}>
        <div className="eyebrow-sm">WEEKLY CHECK-IN</div>
        <b>{check.title}</b>
        <p className="sec small">{check.body}</p>
      </section>

      {(sheet === 'weight' || sheet === 'steps') && (
        <Sheet title={sheet === 'weight' ? 'Weight' : 'Steps'} onClose={() => setSheet(null)} onSave={save} canSave={val != null}>
          <BigEntry value={val} onChange={setVal} unit={sheet === 'weight' ? 'kg' : 'steps today'} decimal={sheet === 'weight'} />
          <p className="foot center">{sheet === 'weight' ? 'Same time each morning, after the toilet, before food. Judge progress by the 7-day average, not one day.' : "Open your phone's Health or Fit app and copy today's number."}</p>
        </Sheet>
      )}
      {slotInfo && <MealPicker date={today} info={slotInfo} onClose={() => setSheet(null)} />}
    </>
  );
}
