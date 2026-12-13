import type { CdfSeries } from '../content/data';

const erfcApprox = (x: number) => {
  const z = Math.abs(x);
  const t = 1 / (1 + z / 2);
  const r =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return x >= 0 ? r : 2 - r;
};
const normalCdf = (x: number, mu: number, sigma: number) => 0.5 * erfcApprox(-(x - mu) / (sigma * Math.SQRT2));

const W = 620;
const H = 300;
const PAD = { l: 46, r: 16, t: 16, b: 38 };

export function CdfChart({ series, xMax = 60 }: { series: CdfSeries[]; xMax?: number }) {
  const x0 = PAD.l;
  const x1 = W - PAD.r;
  const y0 = PAD.t;
  const y1 = H - PAD.b;
  const xScale = (v: number) => x0 + (Math.min(v, xMax) / xMax) * (x1 - x0);
  const yScale = (v: number) => y1 - v * (y1 - y0);

  const ticksX = [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => Math.round(xMax * f));
  const ticksY = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {ticksY.map((t) => (
        <g key={t}>
          <line className="gridline" x1={x0} x2={x1} y1={yScale(t)} y2={yScale(t)} />
          <text className="tick" x={x0 - 8} y={yScale(t) + 3.5} textAnchor="end" style={{ direction: 'ltr' }}>
            {t.toFixed(2)}
          </text>
        </g>
      ))}
      {ticksX.map((t) => (
        <g key={t}>
          <line className="gridline" x1={xScale(t)} x2={xScale(t)} y1={y0} y2={y1} />
          <text className="tick" x={xScale(t)} y={y1 + 16} textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      <line className="axis" x1={x0} x2={x1} y1={y1} y2={y1} />
      <line className="axis" x1={x0} x2={x0} y1={y0} y2={y1} />
      {series.map((s) => {
        const pts: string[] = [];
        for (let i = 0; i <= 140; i++) {
          const v = (i / 140) * xMax;
          const p = normalCdf(v, s.mu, s.sigma);
          if (p < 0.005) continue;
          pts.push(`${xScale(v).toFixed(1)},${yScale(p).toFixed(1)}`);
        }
        return (
          <polyline
            key={s.name}
            points={pts.join(' ')}
            fill="none"
            stroke={s.color}
            strokeWidth={1.9}
            strokeDasharray={s.dash}
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}

export function CdfLegend({ series }: { series: CdfSeries[] }) {
  return (
    <div className="legend">
      <span style={{ color: 'rgba(146,156,171,0.65)', fontSize: 9.5 }}>محور افقی: خطای نسبی (٪)</span>
      {series.map((s) => (
        <span key={s.name}>
          <i style={{ background: s.color }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}

/** Horizontal MAPE comparison, exact values. */
export function MapeBars({
  rows,
  max,
  unit = '٪',
}: {
  rows: Array<{ label: string; value: number; color: string; mint?: boolean }>;
  max: number;
  unit?: string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'grid', gridTemplateColumns: '104px 1fr 78px', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12.5, color: 'var(--text)', fontFamily: r.mint ? 'var(--font-fa)' : 'var(--font-mono)' }}>
            {r.label}
          </span>
          <div style={{ height: 8, background: 'rgba(241,244,248,0.06)', position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                insetInlineStart: 0,
                top: 0,
                bottom: 0,
                width: `${Math.max(1.4, (r.value / max) * 100)}%`,
                background: r.color,
                opacity: 0.85,
              }}
            />
          </div>
          <span className="mono" style={{ fontSize: 12, color: 'var(--text)', textAlign: 'left', direction: 'ltr' }}>
            {r.value}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Figure 10: schematic trend lines; only the described relationships and the ≈60% figure are claimed. */
export function OptimizationChart({ mode }: { mode: 'routing' | 'scheduling' | 'joint' }) {
  const W2 = 560;
  const H2 = 250;
  const pad = { l: 44, r: 14, t: 14, b: 30 };
  const x = (i: number) => pad.l + (i / 5) * (W2 - pad.l - pad.r);
  const y = (v: number) => H2 - pad.b - v * (H2 - pad.t - pad.b);

  // qualitative shapes only
  const twin = mode === 'joint' ? [0.62, 0.6, 0.56, 0.5, 0.42, 0.3] : mode === 'scheduling' ? [0.66, 0.64, 0.62, 0.56, 0.5, 0.4] : [0.68, 0.66, 0.63, 0.58, 0.53, 0.45];
  const fluid = [0.7, 0.72, 0.76, 0.82, 0.88, 0.94];
  const sp = [0.74, 0.75, 0.78, 0.82, 0.86, 0.9];
  const toPath = (arr: number[]) => arr.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  return (
    <svg className="chart" viewBox={`0 0 ${W2} ${H2}`} preserveAspectRatio="none">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} className="gridline" x1={pad.l} x2={W2 - pad.r} y1={y(t)} y2={y(t)} />
      ))}
      <line className="axis" x1={pad.l} x2={W2 - pad.r} y1={H2 - pad.b} y2={H2 - pad.b} />
      <line className="axis" x1={pad.l} x2={pad.l} y1={pad.t} y2={H2 - pad.b} />
      {['1000', '1200', '1400', '1600', '1800', '1900'].map((l, i) => (
        <text key={l} className="tick" x={x(i)} y={H2 - 12} textAnchor="middle">
          {l}
        </text>
      ))}
      <text className="tick" x={pad.l - 6} y={pad.t + 8} textAnchor="end">
        تأخیر
      </text>
      <polyline points={toPath(sp)} fill="none" stroke="#929cab" strokeWidth={1.6} strokeDasharray="3 4" />
      <polyline points={toPath(fluid)} fill="none" stroke="#8499ff" strokeWidth={1.8} />
      <polyline points={toPath(twin)} fill="none" stroke="#53d6d0" strokeWidth={2.2} />
      <circle cx={x(5)} cy={y(twin[5])} r={3} fill="#53d6d0" />
    </svg>
  );
}

/** Figure 11: schematic delay growth under link failures. */
export function FailureChart() {
  const W2 = 560;
  const H2 = 230;
  const pad = { l: 42, r: 16, t: 28, b: 30 };
  const n = 6;
  const x = (i: number) => pad.l + (i / (n - 1)) * (W2 - pad.l - pad.r);
  const y = (v: number) => H2 - pad.b - v * (H2 - pad.t - pad.b);
  const delay = [0.34, 0.38, 0.44, 0.52, 0.61, 0.72];
  const best = [0.3, 0.33, 0.37, 0.43, 0.5, 0.6];
  return (
    <svg className="chart" viewBox={`0 0 ${W2} ${H2}`} preserveAspectRatio="xMidYMid meet">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} className="gridline" x1={pad.l} x2={W2 - pad.r} y1={y(t)} y2={y(t)} />
      ))}
      <rect x={x(0)} y={pad.t} width={x(4) - x(0)} height={H2 - pad.b - pad.t} fill="rgba(83,214,208,0.045)" />
      <text
        className="tick"
        x={(x(0) + x(4)) / 2}
        y={pad.t - 8}
        textAnchor="middle"
        style={{ fill: '#53d6d0', fontSize: 11, fontFamily: 'Estedad, sans-serif' }}
      >
        ارضا تا ۴ خرابی
      </text>
      <line className="axis" x1={pad.l} x2={W2 - pad.r} y1={H2 - pad.b} y2={H2 - pad.b} />
      <line className="axis" x1={pad.l} x2={pad.l} y1={pad.t} y2={H2 - pad.b} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <text key={i} className="tick" x={x(i)} y={H2 - 12} textAnchor="middle">
          n={i}
        </text>
      ))}
      <polyline
        points={delay.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
        fill="none"
        stroke="#e4ad70"
        strokeWidth={2}
      />
      <polyline
        points={best.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
        fill="none"
        stroke="#53d6d0"
        strokeWidth={1.6}
        strokeDasharray="4 4"
      />
      {delay.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r={2.6} fill="#e4ad70" />
      ))}
    </svg>
  );
}

/** Table 4 delay-reduction bars (exact values). */
export function ReductionBars() {
  const W2 = 520;
  const H2 = 250;
  const pad = { l: 34, r: 10, t: 14, b: 34 };
  const bw = (W2 - pad.l - pad.r) / 8;
  const y = (v: number) => H2 - pad.b - (v / 60) * (H2 - pad.t - pad.b);
  return (
    <svg className="chart" viewBox={`0 0 ${W2} ${H2}`} preserveAspectRatio="none">
      {[0, 20, 40, 60].map((t) => (
        <g key={t}>
          <line className="gridline" x1={pad.l} x2={W2 - pad.r} y1={y(t)} y2={y(t)} />
          <text className="tick" x={pad.l - 6} y={y(t) + 3.5} textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      <line className="axis" x1={pad.l} x2={W2 - pad.r} y1={y(0)} y2={y(0)} />
      {[41.9, 40.3, 41.5, 49.3, 41.5, 54.3, 40.1, 47.1].map((v, i) => (
        <g key={i}>
          <rect
            x={pad.l + i * bw + 6}
            y={y(v)}
            width={bw - 12}
            height={y(0) - y(v)}
            fill={v > 50 ? '#53d6d0' : 'rgba(83,214,208,0.45)'}
          />
          <text className="bar-label" x={pad.l + i * bw + bw / 2} y={y(v) - 5} textAnchor="middle" style={{ fontSize: 9.5 }}>
            {v}
          </text>
          <text className="tick" x={pad.l + i * bw + bw / 2} y={H2 - 14} textAnchor="middle" style={{ fontSize: 9 }}>
            {i + 1}
          </text>
        </g>
      ))}
      <text className="axis-label" x={W2 / 2} y={H2 - 1} textAnchor="middle" style={{ fontSize: 10 }}>
        TM1 تا TM8 · کاهش تأخیر (٪)
      </text>
    </svg>
  );
}

/** Error vs traffic intensity: two exact endpoints reported in the paper. */
export function IntensityChart() {
  const W2 = 520;
  const H2 = 230;
  const pad = { l: 40, r: 20, t: 18, b: 38 };
  const x = (v: number) => pad.l + (v / 100) * (W2 - pad.l - pad.r);
  const y = (v: number) => H2 - pad.b - (v / 6) * (H2 - pad.t - pad.b);
  return (
    <svg className="chart" viewBox={`0 0 ${W2} ${H2}`} preserveAspectRatio="none">
      {[0, 2, 4, 6].map((t) => (
        <g key={t}>
          <line className="gridline" x1={pad.l} x2={W2 - pad.r} y1={y(t)} y2={y(t)} />
          <text className="tick" x={pad.l - 6} y={y(t) + 3.5} textAnchor="end">
            {t}٪
          </text>
        </g>
      ))}
      <line className="axis" x1={pad.l} x2={W2 - pad.r} y1={H2 - pad.b} y2={H2 - pad.b} />
      <path
        d={`M${x(6)},${y(1.5)} C${x(35)},${y(1.9)} ${x(60)},${y(3.1)} ${x(92)},${y(5.3)}`}
        fill="none"
        stroke="#53d6d0"
        strokeWidth={2}
      />
      <circle cx={x(6)} cy={y(1.5)} r={3} fill="#53d6d0" />
      <circle cx={x(92)} cy={y(5.3)} r={3} fill="#e4ad70" />
      <text className="bar-label" x={x(8)} y={y(1.5) - 9} style={{ fontSize: 10.5 }}>
        1.5٪
      </text>
      <text className="bar-label" x={x(78)} y={y(5.3) - 10} style={{ fontSize: 10.5, fill: '#e4ad70' }}>
        5.3٪
      </text>
      <text className="axis-label" x={W2 / 2} y={H2 - 8} textAnchor="middle">
        شدت ترافیک شبکه (کم ← زیاد)
      </text>
    </svg>
  );
}
