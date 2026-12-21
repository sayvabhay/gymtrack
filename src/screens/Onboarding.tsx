import { useState } from 'react';
import { db } from '../db';
import { SCHEDULES } from '../seed';
import { IconTile, NumInput, Segmented } from '../components/ui';
import { IApple, IDumbbell, IScale, IShoe, ISun } from '../components/icons';
import { Demo } from '../components/exercise';
import { libInfo } from '../lib/exinfo';
import { fmtDate, WEEKDAYS, ymd } from '../lib/date';
import { saveSettings, useSettings } from '../lib/hooks';

const NAMES: Record<string, string> = { upper: 'Upper', legs: 'Legs', full: 'Full', legsb: 'Legs B', cardio: 'Cardio' };

export default function Onboarding() {
  const s = useSettings();
  const [step, setStep] = useState(0);
  const [kg, setKg] = useState<number | null>(s.startWeight);

  const finish = async () => {
    if (kg && kg > 20 && kg < 300) {
      await db.weights.put({ date: ymd(), kg });
      await saveSettings({ startWeight: kg, startDate: ymd() });
    }
    await saveSettings({ onboarded: true });
  };

  return (
    <div className="app onboard">
      <main>
        <div className="ob-dots">{[0, 1, 2].map((i) => <i key={i} className={i === step ? 'on' : ''} />)}</div>
        {step === 0 && (
          <>
            <div className="ob-hero"><Demo info={libInfo('Goblet_Squat')} /></div>
            <h1 className="ob-title">Get to {s.goalWeight} kg,<br />one simple day at a time.</h1>
            <div className="ob-list">
              <div className="row"><IconTile color="#34c759"><IDumbbell /></IconTile><div><b>Guided workouts</b><p className="sec small">Photos, form cues and videos for every exercise. The app tells you what's next.</p></div></div>
              <div className="row"><IconTile color="#ff9500"><IApple /></IconTile><div><b>Indian meal plan</b><p className="sec small">Breakfast, lunch, snack and dinner ideas that hit your protein. One tap to log.</p></div></div>
              <div className="row"><IconTile color="#af52de"><IScale /></IconTile><div><b>Real progress</b><p className="sec small">Weight trend, strength records and weekly check-ins that adjust your plan.</p></div></div>
            </div>
            <button className="btn big" onClick={() => setStep(1)}>Get started</button>
          </>
        )}
        {step === 1 && (
          <>
            <h1 className="ob-title">Your plan</h1>
            <section className="card">
              <div className="row between"><b>Current weight</b><span className="row" style={{ width: 130 }}><NumInput value={kg} onChange={setKg} /><span className="sec">kg</span></span></div>
              <p className="foot" style={{ marginTop: 10 }}>Goal: {s.goalWeight} kg by {fmtDate(s.goalDate, { day: 'numeric', month: 'long' })} · about 0.5 kg a week</p>
            </section>
            <section className="card">
              <b>How many days can you train?</b>
              <div style={{ margin: '12px 0' }}><Segmented value={s.daysPerWeek} onChange={(v) => saveSettings({ daysPerWeek: v })} options={[{ value: 4, label: '4 days' }, { value: 5, label: '5 days' }]} /></div>
              <div className="weekstrip">
                {[1, 2, 3, 4, 5, 6, 0].map((d) => { const r = SCHEDULES[s.daysPerWeek][d]; return <div key={d} className={r ? 'train' : ''}><span className="wd">{WEEKDAYS[d][0]}</span><span className="wn">{r ? NAMES[r] : 'Rest'}</span></div>; })}
              </div>
            </section>
            <section className="card">
              <div className="row between"><b>Daily targets</b></div>
              <div className="stat3 flat">
                <div><b>{s.kcalTarget.toLocaleString('en-IN')}</b><span>kcal</span></div>
                <div><b>{s.proteinTarget} g</b><span>protein</span></div>
                <div><b>{s.stepTarget / 1000}k</b><span>steps</span></div>
              </div>
              <p className="foot">You can change any of these later in Plan.</p>
            </section>
            <button className="btn big" onClick={() => setStep(2)}>Continue</button>
          </>
        )}
        {step === 2 && (
          <>
            <h1 className="ob-title">How each day works</h1>
            <div className="ob-steps">
              <div className="row"><IconTile color="#af52de"><IScale /></IconTile><div><b>1. Weigh in</b><p className="sec small">Every morning, before food.</p></div></div>
              <div className="row"><IconTile color="#ff9500"><ISun /></IconTile><div><b>2. Follow the meal ideas</b><p className="sec small">Tap “I ate this”. Tuesdays switch to veg automatically.</p></div></div>
              <div className="row"><IconTile color="#34c759"><IDumbbell /></IconTile><div><b>3. Press Start workout</b><p className="sec small">One exercise at a time, with rest timers. Log weight and reps with + and −.</p></div></div>
              <div className="row"><IconTile color="#007aff"><IShoe /></IconTile><div><b>4. Walk and drink water</b><p className="sec small">10,000 steps and 10 glasses.</p></div></div>
            </div>
            <p className="foot center">The Today tab always shows what to do next.</p>
            <button className="btn big" onClick={finish}>Let's go</button>
          </>
        )}
      </main>
    </div>
  );
}
