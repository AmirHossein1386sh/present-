import type { ReactNode } from 'react';

export type Citation = { tag?: string; text: ReactNode };

export type SlideLayout = 'editorial' | 'immersive' | 'data' | 'statement';

export function Slide({
  section,
  title,
  deck,
  children,
  citations,
  full,
  layout = 'editorial',
  className,
}: {
  section?: string;
  title?: ReactNode;
  deck?: ReactNode;
  children?: ReactNode;
  citations?: Citation[];
  full?: boolean;
  layout?: SlideLayout;
  className?: string;
}) {
  const layoutClass =
    layout === 'immersive'
      ? 'slide--immersive'
      : layout === 'data'
        ? 'slide--data'
        : layout === 'statement'
          ? 'slide--statement'
          : '';

  return (
    <section className={`slide ${full ? 'slide--full' : ''} ${layoutClass} ${className ?? ''}`}>
      {!full && layout !== 'statement' && (
        <header className="slide-head">
          <div className="slide-head__section">{section}</div>
          <div className="slide-head__index">TWINNET / 2022</div>
        </header>
      )}
      {title && layout !== 'statement' && <h2 className="slide-title">{title}</h2>}
      {deck && layout !== 'statement' && <p className="slide-deck">{deck}</p>}
      <div className="slide-body">{children}</div>
      {!full && citations && citations.length > 0 && (
        <footer className="slide-foot">
          {citations.map((c, i) => (
            <div className="slide-foot__cite" key={i}>
              {c.tag && <span className="slide-foot__tag">{c.tag}</span>}
              <span>{c.text}</span>
            </div>
          ))}
        </footer>
      )}
    </section>
  );
}

export function Panel({
  label,
  children,
  quiet,
  style,
}: {
  label?: ReactNode;
  children: ReactNode;
  quiet?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`panel ${quiet ? 'panel--quiet' : ''}`} style={style}>
      {label && <div className="panel__label">{label}</div>}
      {children}
    </div>
  );
}

export function Metric({
  value,
  unit,
  label,
  tone,
}: {
  value: ReactNode;
  unit?: string;
  label: ReactNode;
  tone?: 'teal' | 'blue' | 'amber';
}) {
  return (
    <div className={`metric ${tone && tone !== 'teal' ? `metric--${tone}` : ''}`}>
      <span
        className="metric__value"
        style={tone === 'blue' ? { color: 'var(--blue)' } : tone === 'amber' ? { color: 'var(--amber)' } : undefined}
      >
        {value}
        {unit && <small>{unit}</small>}
      </span>
      <span className="metric__label">{label}</span>
    </div>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="bullets">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function Figure({
  title,
  fig,
  source,
  caption,
  children,
  schematic,
  style,
}: {
  title: ReactNode;
  fig?: string;
  source?: string;
  caption?: ReactNode;
  children: ReactNode;
  schematic?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <figure className="figure" style={style}>
      <div className="figure__head">
        <b>{title}</b>
        <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {schematic && <span className="schematic-badge">SCHEMATIC</span>}
          {fig && (
            <span className="mono" style={{ fontSize: 14, color: 'var(--teal)' }}>
              {fig}
            </span>
          )}
        </span>
      </div>
      <div className="figure__body">{children}</div>
      {(caption || source) && (
        <figcaption className="figure__cap">
          {source && <span className="src">{source}</span>}
          <span>{caption}</span>
        </figcaption>
      )}
    </figure>
  );
}

export function Eq({ children, no }: { children: ReactNode; no?: string }) {
  return (
    <div className="eq">
      {children}
      {no && <span className="eq__no">({no})</span>}
    </div>
  );
}

export function Tag({ children, tone }: { children: ReactNode; tone?: 'teal' | 'blue' | 'amber' }) {
  return <span className={`tag ${tone ? `tag--${tone}` : ''}`}>{children}</span>;
}
