export type Tab = 'today' | 'workouts' | 'progress' | 'food' | 'plan';

const ICONS: Record<Tab, string> = {
  today: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  workouts: 'M2 9h3v6H2zM19 9h3v6h-3zM5 6h3v12H5zM16 6h3v12h-3zM8 11h8v2H8z',
  progress: 'M3 20h18M5 16l4-5 4 3 6-8',
  food: 'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3',
  plan: 'M9 4h6M8 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-2M9 11h6M9 15h4',
};
const LABELS: Record<Tab, string> = { today: 'Today', workouts: 'Workouts', progress: 'Progress', food: 'Food', plan: 'Plan' };

export function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="tabbar">
      {(Object.keys(LABELS) as Tab[]).map((t) => (
        <button key={t} className={t === tab ? 'on' : ''} onClick={() => onChange(t)} aria-label={LABELS[t]}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={ICONS[t]} />
          </svg>
          <span>{LABELS[t]}</span>
        </button>
      ))}
    </nav>
  );
}
