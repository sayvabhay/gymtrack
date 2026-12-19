import type { ReactNode } from 'react';

export function Bar({ value, max, color = 'var(--accent)' }: { value: number; max: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return <div className="bar"><div style={{ width: `${pct}%`, background: value > max ? 'var(--warn)' : color }} /></div>;
}

export function Card({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return <section className={`card ${className}`} onClick={onClick}>{children}</section>;
}

export function Segmented<T extends string | number>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={String(o.value)} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function Header({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <header className="head">
      <div>
        <h1>{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {right}
    </header>
  );
}

/** Numeric input that keeps a local string so "7." can be typed. */
export function NumInput({ value, onChange, step = 'any', placeholder, className = '', decimal = true }: { value: number | null; onChange: (v: number | null) => void; step?: string; placeholder?: string; className?: string; decimal?: boolean }) {
  return (
    <input
      className={`num ${className}`}
      type="number"
      inputMode={decimal ? 'decimal' : 'numeric'}
      step={step}
      placeholder={placeholder}
      value={value ?? ''}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
    />
  );
}
