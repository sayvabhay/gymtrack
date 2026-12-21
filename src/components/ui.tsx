import { useEffect, useRef, type ReactNode } from 'react';

export function Bar({ value, max, color = 'var(--blue)' }: { value: number; max: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return <div className="bar"><div style={{ width: `${pct}%`, background: value > max * 1.05 ? 'var(--orange)' : color }} /></div>;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function Nav({ title, eyebrow, action }: { title: string; eyebrow?: string; action?: ReactNode }) {
  return (
    <header className="nav">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
      </div>
      {action}
    </header>
  );
}

export function Group({ header, footer, children }: { header?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <div className="group">
      {header && <div className="gh">{header}</div>}
      <div className="list">{children}</div>
      {footer && <div className="gf">{footer}</div>}
    </div>
  );
}

export function Cell({ title, sub, value, onClick, chevron, right, className = '', left }: {
  title: ReactNode; sub?: ReactNode; value?: ReactNode; onClick?: () => void; chevron?: boolean; right?: ReactNode; className?: string; left?: ReactNode;
}) {
  const body = (
    <>
      {left}
      <div className="t"><div>{title}</div>{sub && <div className="s">{sub}</div>}</div>
      {value != null && <div className="v">{value}</div>}
      {right}
      {chevron && <span className="chev">›</span>}
    </>
  );
  return onClick ? <button className={`cell ${className}`} onClick={onClick}>{body}</button> : <div className={`cell ${className}`}>{body}</div>;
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

export function Sheet({ title, onClose, onSave, saveLabel = 'Save', canSave = true, children }: {
  title: string; onClose: () => void; onSave?: () => void; saveLabel?: string; canSave?: boolean; children: ReactNode;
}) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <button className="textbtn" onClick={onClose}>{onSave ? 'Cancel' : 'Close'}</button>
          <b>{title}</b>
          {onSave ? <button className="textbtn" disabled={!canSave} style={{ opacity: canSave ? 1 : 0.35 }} onClick={onSave}>{saveLabel}</button> : <span />}
        </div>
        {children}
      </div>
    </div>
  );
}

/** Numeric input; empty string → null. */
export function NumInput({ value, onChange, placeholder, className = 'field num', decimal = true, autoFocus }: {
  value: number | null; onChange: (v: number | null) => void; placeholder?: string; className?: string; decimal?: boolean; autoFocus?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) setTimeout(() => ref.current?.focus(), 250); }, [autoFocus]);
  return (
    <input
      ref={ref}
      className={className}
      type="number"
      inputMode={decimal ? 'decimal' : 'numeric'}
      step="any"
      placeholder={placeholder}
      value={value ?? ''}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
    />
  );
}

/** Big centred number entry, used inside sheets. */
export function BigEntry({ value, onChange, unit, decimal = true }: { value: number | null; onChange: (v: number | null) => void; unit: string; decimal?: boolean }) {
  return (
    <div className="card center">
      <NumInput className="bignum" value={value} onChange={onChange} placeholder="0" decimal={decimal} autoFocus />
      <div className="sec">{unit}</div>
    </div>
  );
}

/** Concentric activity-style rings. value/max per ring. */
export function Rings({ rings, size = 120 }: { rings: { value: number; max: number; color: string }[]; size?: number }) {
  const stroke = size * 0.105, gap = stroke * 0.25;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rings">
      {rings.map((r, i) => {
        const rad = size / 2 - stroke / 2 - i * (stroke + gap);
        const c = 2 * Math.PI * rad;
        const p = Math.min(1, r.value / (r.max || 1));
        return (
          <g key={i} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={r.color} strokeOpacity={0.18} strokeWidth={stroke} />
            {p > 0 && <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={r.color} strokeWidth={stroke} strokeLinecap="round"
              strokeDasharray={`${c * p} ${c}`} style={{ transition: 'stroke-dasharray .6s ease' }} />}
          </g>
        );
      })}
    </svg>
  );
}

/** Single progress ring with content in the middle (timers). */
export function Ring({ value, max, size = 220, color = 'var(--blue)', children }: { value: number; max: number; size?: number; color?: string; children?: ReactNode }) {
  const stroke = 12, rad = size / 2 - stroke / 2, c = 2 * Math.PI * rad, p = Math.max(0, Math.min(1, value / (max || 1)));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke="var(--fill)" strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} style={{ transition: 'stroke-dasharray .25s linear' }} />
        </g>
      </svg>
      <div className="ring-in">{children}</div>
    </div>
  );
}

/** iOS-Settings style coloured icon tile. */
export function IconTile({ color, children }: { color: string; children: ReactNode }) {
  return <span className="itile" style={{ background: color }}>{children}</span>;
}
