import { db, TABLES } from '../db';
import { ymd } from './date';

export async function exportJson() {
  const data: Record<string, unknown[]> = {};
  for (const t of TABLES) data[t] = await db.table(t).toArray();
  const blob = new Blob([JSON.stringify({ app: 'gymtrack', version: 1, exportedAt: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
  const file = new File([blob], `gymtrack-backup-${ymd()}.json`, { type: 'application/json' });
  // On phones, the share sheet lets you save straight to Files / Drive / WhatsApp.
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'GymTrack backup' }); return; } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function importJson(file: File): Promise<string> {
  const json = JSON.parse(await file.text());
  if (json?.app !== 'gymtrack' || typeof json.data !== 'object') throw new Error('Not a GymTrack backup file.');
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      const rows = json.data[t];
      if (!Array.isArray(rows)) continue;
      await db.table(t).clear();
      await db.table(t).bulkPut(rows);
    }
  });
  const n = (t: string) => (Array.isArray(json.data[t]) ? json.data[t].length : 0);
  return `Restored ${n('sessions')} workouts, ${n('weights')} weigh-ins, ${n('food')} food entries.`;
}
