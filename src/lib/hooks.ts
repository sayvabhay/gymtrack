import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Settings } from '../db';
import { defaultSettings } from '../seed';
import { useEffect, useState } from 'react';
import { ymd } from './date';

export function useSettings(): Settings {
  return useLiveQuery(() => db.settings.get('main'), []) ?? defaultSettings();
}
export const saveSettings = (patch: Partial<Settings>) => db.settings.update('main', patch);

/** Today's date, refreshed when the app comes back to the foreground after midnight. */
export function useToday(): string {
  const [d, setD] = useState(ymd());
  useEffect(() => {
    const f = () => setD(ymd());
    document.addEventListener('visibilitychange', f);
    const t = setInterval(f, 60000);
    return () => { document.removeEventListener('visibilitychange', f); clearInterval(t); };
  }, []);
  return d;
}
