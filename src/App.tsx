import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { TabBar, type Tab } from './components/TabBar';
import Today from './screens/Today';
import Workouts from './screens/Workouts';
import SessionScreen from './screens/Session';
import Progress from './screens/Progress';
import Food from './screens/Food';
import Plan from './screens/Plan';

export default function App() {
  const [tab, setTab] = useState<Tab>('today');
  const [minimized, setMinimized] = useState(false);
  const active = useLiveQuery(() => db.sessions.where('endedAt').equals(0).first(), []);

  if (active && !minimized) return <SessionScreen session={active} onMinimize={() => setMinimized(true)} />;

  const go = (t: Tab) => { setTab(t); window.scrollTo(0, 0); };
  return (
    <div className="app">
      {active && (
        <button className="resume" onClick={() => setMinimized(false)}>
          ▶ Resume {active.routineName}
        </button>
      )}
      <main>
        {tab === 'today' && <Today go={go} onStart={() => setMinimized(false)} />}
        {tab === 'workouts' && <Workouts onStart={() => setMinimized(false)} />}
        {tab === 'progress' && <Progress />}
        {tab === 'food' && <Food />}
        {tab === 'plan' && <Plan />}
      </main>
      <TabBar tab={tab} onChange={go} />
    </div>
  );
}
