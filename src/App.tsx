import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { TabBar, type Tab } from './components/TabBar';
import Today from './screens/Today';
import Workouts from './screens/Workouts';
import SessionScreen from './screens/Session';
import Progress from './screens/Progress';
import Food from './screens/Food';
import Plan from './screens/Plan';
import Onboarding from './screens/Onboarding';
import { clock } from './lib/date';

export default function App() {
  const [tab, setTab] = useState<Tab>('today');
  const [minimized, setMinimized] = useState(false);
  const active = useLiveQuery(() => db.sessions.where('endedAt').equals(0).first(), []);
  const settings = useLiveQuery(() => db.settings.get('main'), []);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  if (settings && !settings.onboarded) return <Onboarding />;
  if (active && !minimized) return <SessionScreen session={active} onMinimize={() => setMinimized(true)} />;

  const go = (t: Tab) => { setTab(t); window.scrollTo(0, 0); };
  const open = () => setMinimized(false);
  return (
    <div className={`app ${active ? 'has-mini' : ''}`}>
      <main>
        {tab === 'today' && <Today go={go} onStart={open} />}
        {tab === 'workouts' && <Workouts onStart={open} />}
        {tab === 'progress' && <Progress />}
        {tab === 'food' && <Food />}
        {tab === 'plan' && <Plan />}
      </main>
      {active && (
        <div className="mini">
          <span className="dot" style={{ background: 'var(--green)' }} />
          <div className="grow">
            <div style={{ fontWeight: 600 }}>{active.routineName}</div>
            <div className="foot tnum">{clock(now - active.startedAt)}</div>
          </div>
          <button className="btn sm" onClick={open}>Resume</button>
        </div>
      )}
      <TabBar tab={tab} onChange={go} />
    </div>
  );
}
