export type Tab = 'today' | 'workouts' | 'progress' | 'food' | 'plan';

const ICONS: Record<Tab, string> = {
  today: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4.5V12l3 2',
  workouts: 'M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11',
  progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  food: 'M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M9 3v6M17 21V3c-2.2 1.2-3 4-3 8h3',
  plan: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
};
const LABELS: Record<Tab, string> = { today: 'Today', workouts: 'Workouts', progress: 'Progress', food: 'Food', plan: 'Plan' };

export function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="tabbar">
      {(Object.keys(LABELS) as Tab[]).map((t) => (
        <button key={t} className={t === tab ? 'on' : ''} onClick={() => onChange(t)} aria-label={LABELS[t]}>
          <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth={t === tab ? 2.1 : 1.7} strokeLinecap="round" strokeLinejoin="round">
            <path d={ICONS[t]} />
          </svg>
          <span>{LABELS[t]}</span>
        </button>
      ))}
    </nav>
  );
}
