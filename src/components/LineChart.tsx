export interface Point { x: number; y: number }
export interface Series { points: Point[]; color: string; dashed?: boolean; dots?: boolean; width?: number; label?: string }

interface Props {
  series: Series[];
  height?: number;
  yFmt?: (v: number) => string;
  xFmt?: (v: number) => string;
  yPad?: number;
}

const W = 340;

export function LineChart({ series, height = 190, yFmt = (v) => v.toFixed(1), xFmt = (v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), yPad = 0.5 }: Props) {
  const all = series.flatMap((s) => s.points);
  if (all.length < 1) return <div className="empty">No data yet</div>;
  const L = 36, R = 8, T = 10, B = 22;
  let x0 = Math.min(...all.map((p) => p.x)), x1 = Math.max(...all.map((p) => p.x));
  let y0 = Math.min(...all.map((p) => p.y)) - yPad, y1 = Math.max(...all.map((p) => p.y)) + yPad;
  if (x0 === x1) { x0 -= 86400000; x1 += 86400000; }
  if (y0 === y1) { y0 -= 1; y1 += 1; }
  const sx = (x: number) => L + ((x - x0) / (x1 - x0)) * (W - L - R);
  const sy = (y: number) => T + (1 - (y - y0) / (y1 - y0)) * (height - T - B);
  const ticks = [0, 1, 2, 3].map((i) => y0 + ((y1 - y0) * i) / 3);
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${height}`} role="img">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={sy(t)} y2={sy(t)} className="grid" />
          <text x={L - 5} y={sy(t) + 3.5} textAnchor="end" className="axis">{yFmt(t)}</text>
        </g>
      ))}
      <text x={L} y={height - 5} className="axis">{xFmt(x0)}</text>
      <text x={W - R} y={height - 5} textAnchor="end" className="axis">{xFmt(x1)}</text>
      {series.map((s, i) => {
        const pts = [...s.points].sort((a, b) => a.x - b.x);
        const d = pts.map((p, j) => `${j ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join('');
        return (
          <g key={i}>
            {pts.length > 1 && <path d={d} fill="none" stroke={s.color} strokeWidth={s.width ?? 2} strokeDasharray={s.dashed ? '5 5' : undefined} strokeLinecap="round" strokeLinejoin="round" />}
            {(s.dots || pts.length === 1) && pts.map((p, j) => <circle key={j} cx={sx(p.x)} cy={sy(p.y)} r={2.5} fill={s.color} />)}
          </g>
        );
      })}
    </svg>
  );
}

export function Legend({ items }: { items: { color: string; label: string; dashed?: boolean }[] }) {
  return (
    <div className="legend">
      {items.map((i) => (
        <span key={i.label}><i style={{ background: i.dashed ? 'transparent' : i.color, borderColor: i.color }} className={i.dashed ? 'dash' : ''} />{i.label}</span>
      ))}
    </div>
  );
}
