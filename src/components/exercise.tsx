import { useEffect, useState } from 'react';
import type { ExInfo } from '../content/library';
import { frames, videoUrl } from '../lib/exinfo';
import { Group, Sheet } from './ui';

/** Start ↔ end photos alternating, so the movement reads like a short clip. */
export function Demo({ info, className = '' }: { info?: ExInfo; className?: string }) {
  const fs = frames(info);
  const [k, setK] = useState(0);
  useEffect(() => {
    if (fs.length < 2) return;
    const t = setInterval(() => setK((x) => 1 - x), 1300);
    return () => clearInterval(t);
  }, [fs.length, info?.id]);
  if (!fs.length) return <div className={`demo empty-demo ${className}`}><Glyph /><span>{info?.muscles ?? 'Exercise'}</span></div>;
  return (
    <div className={`demo ${className}`}>
      {fs.map((src, i) => <img key={src} src={src} alt="" className={i === k ? 'on' : ''} draggable={false} />)}
      <div className="demo-tag">{k === 0 ? 'Start' : 'Finish'}</div>
    </div>
  );
}

export function Thumb({ info, done }: { info?: ExInfo; done?: boolean }) {
  const f = frames(info)[1];
  return (
    <div className={`thumb ${done ? 'done' : ''}`}>
      {f ? <img src={f} alt="" loading="lazy" /> : <Glyph />}
      {done && <span className="thumb-check">✓</span>}
    </div>
  );
}

function Glyph() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11" />
    </svg>
  );
}

export function HowTo({ name, info, link, onClose }: { name: string; info?: ExInfo; link?: string; onClose: () => void }) {
  return (
    <Sheet title="How to" onClose={onClose}>
      <Demo info={info} className="demo-sheet" />
      <div style={{ padding: '0 4px' }}>
        <h2 className="howto-title">{name}</h2>
        {info && <p className="sec">{info.muscles} · {info.equipment}</p>}
      </div>
      <a className="btn video-btn" href={videoUrl(name, link)} target="_blank" rel="noreferrer">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
        Watch form videos
      </a>
      {info && (
        <>
          <Group header="Key form cues">
            {info.cues.map((c, i) => <div key={i} className="cell cue"><span className="cue-n">{i + 1}</span><div className="t">{c}</div></div>)}
          </Group>
          <Group header="Step by step">
            {info.steps.map((c, i) => <div key={i} className="cell step"><div className="t">{c}</div></div>)}
          </Group>
        </>
      )}
      <p className="foot center">Videos open YouTube and need internet. Photos work offline.</p>
    </Sheet>
  );
}
