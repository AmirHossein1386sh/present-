import type { ReactNode } from 'react';

const boxStyle: React.CSSProperties = {
  border: '1px solid var(--line-strong)',
  background: 'rgba(21,28,39,0.7)',
  padding: '10px 14px',
  fontSize: 22,
  lineHeight: 1.7,
  textAlign: 'center',
  minWidth: 92,
};

function Arrow({ label }: { label?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 44, gap: 3 }}>
      {label && <span style={{ fontSize: 16, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{label}</span>}
      <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
        <div style={{ flex: 1, height: 1, background: 'rgba(241,244,248,0.2)' }} />
        <span style={{ color: 'var(--teal)', fontSize: 17, lineHeight: 1 }}>◄</span>
      </div>
    </div>
  );
}

/** End-to-end delay: fixed transmission/propagation + variable queueing. */
export function DelayChain() {
  const hop = (policy: string, tone: string) => (
    <div style={{ ...boxStyle, borderColor: `${tone}55`, padding: '8px 10px', minWidth: 78 }}>
      <div style={{ fontSize: 16, color: 'var(--muted)' }}>صف خروجی</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, color: tone }}>{policy}</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <div style={{ ...boxStyle, minWidth: 62, borderColor: 'rgba(83,214,208,0.4)' }}>مبدأ</div>
        {hop('FIFO', '#53d6d0')}
        <Arrow label="link" />
        {hop('SP', '#8499ff')}
        <Arrow label="link" />
        {hop('DRR', '#e4ad70')}
        <Arrow label="link" />
        <div style={{ ...boxStyle, minWidth: 62, borderColor: 'rgba(83,214,208,0.4)' }}>مقصد</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ borderInlineStart: '2px solid rgba(146,156,171,0.5)', paddingInlineStart: 10, fontSize: 20, lineHeight: 1.8, color: 'var(--muted)' }}>
          <b style={{ color: 'var(--text)', fontWeight: 500 }}>ثابت</b> — تأخیر انتقال و انتشار: تابع ظرفیت و طول لینک.
        </div>
        <div style={{ borderInlineStart: '2px solid rgba(228,173,112,0.6)', paddingInlineStart: 10, fontSize: 20, lineHeight: 1.8, color: 'var(--muted)' }}>
          <b style={{ color: 'var(--amber)', fontWeight: 500 }}>متغیر</b> — تأخیر صف: تابع بار، اندازه بافر و سیاست زمان‌بندی.
        </div>
      </div>
    </div>
  );
}

/** Figure 1 concept: SDN controller with SLA/QoS optimizer + TwinNet. */
export function SdnDiagram() {
  const small = (t: string) => (
    <div style={{ border: '1px solid var(--line)', padding: '6px 10px', fontSize: 19, color: 'var(--muted)', textAlign: 'center' }}>
      {t}
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, height: '100%', justifyContent: 'center' }}>
      <div style={{ border: '1px solid rgba(132,153,255,0.35)', background: 'rgba(132,153,255,0.05)', padding: 16 }}>
        <div className="mono" style={{ fontSize: 17, color: 'var(--blue)', textAlign: 'left', marginBottom: 10 }}>
          SDN CONTROLLER
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 10 }}>
          <div style={{ border: '1px solid rgba(83,214,208,0.4)', background: 'rgba(83,214,208,0.06)', padding: '10px 12px', textAlign: 'center', fontSize: 22 }}>
            <b style={{ display: 'block', fontSize: 24 }}>SLA / QoS Optimizer</b>
            <span style={{ fontSize: 17, color: 'var(--muted)' }}>Direct Search روی پیکربندی‌ها</span>
          </div>
          <div style={{ border: '1px solid rgba(83,214,208,0.4)', background: 'rgba(83,214,208,0.06)', padding: '10px 12px', textAlign: 'center', fontSize: 22 }}>
            <b style={{ display: 'block', fontSize: 24 }}>TwinNet</b>
            <span style={{ fontSize: 17, color: 'var(--muted)' }}>تخمین تأخیر مسیر</span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 10 }}>
          {small('پیکربندی شبکه')}
          {small('وضعیت شبکه')}
          {small('تله‌متری')}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2px 0' }}>
        <div style={{ height: 26, width: 1, background: 'rgba(241,244,248,0.25)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: 'var(--teal)', fontSize: 17 }}>▼</span>
          <span className="mono" style={{ fontSize: 17, color: 'var(--text-dim)', letterSpacing: '0.04em' }}>
            Southbound · OpenFlow / NETCONF
          </span>
        </div>
        <div style={{ height: 18, width: 1, background: 'rgba(241,244,248,0.25)' }} />
      </div>
      <div style={{ border: '1px solid var(--line-strong)', background: 'rgba(21,28,39,0.5)', padding: 14 }}>
        <div className="mono" style={{ fontSize: 17, color: 'var(--muted)', textAlign: 'left', marginBottom: 10 }}>
          TARGET NETWORK
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          {['R1', 'R2', 'R3', 'R4', 'R5'].map((r, i) => (
            <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  display: 'grid',
                  placeItems: 'center',
                  border: '1px solid rgba(83,214,208,0.4)',
                  borderRadius: i === 2 ? '50%' : 2,
                  fontSize: 17,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--teal)',
                  flex: 'none',
                }}
              >
                {r}
              </div>
              {i < 4 && <div style={{ height: 1, background: 'rgba(83,214,208,0.25)', flex: 1 }} />}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: 17, color: 'var(--muted)' }}>
          صف‌های پورت خروجی · FIFO / SP / WFQ / DRR
        </div>
      </div>
    </div>
  );
}

/** Eqs. 4–6 as a circular dependency diagram. */
export function DependencyDiagram() {
  const node = (title: string, color: string, sub: string) => (
    <div
      style={{
        border: `1px solid ${color}55`,
        background: `${color}0d`,
        padding: '16px 24px',
        textAlign: 'center',
        minWidth: 168,
      }}
    >
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 17, color }}>{title}</div>
      <div style={{ fontSize: 20, color: 'var(--muted)', marginTop: 4 }}>{sub}</div>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, justifyContent: 'center', height: '100%' }}>
      <div style={{ display: 'flex', gap: 34 }}>
        {node('PATHS  h_p', '#53d6d0', 'رابطه ۶')}
        {node('QUEUES  h_q', '#8499ff', 'رابطه ۴')}
      </div>
      <div style={{ color: 'rgba(146,156,171,0.7)', fontSize: 20, lineHeight: 1 }}>↑ ↓</div>
      {node('LINKS  h_l', '#e4ad70', 'رابطه ۵')}
      <div style={{ marginTop: 10, fontSize: 20, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.9 }}>
        چرخه: مسیر ← صف ← مسیر · لینک ← صف ← مسیر
      </div>
    </div>
  );
}

/** Queue scheduling policies: service order illustration. */
export function QueueDiagram({ policy }: { policy: 'FIFO' | 'SP' | 'WFQ' | 'DRR' }) {
  const colors = ['#53d6d0', '#8499ff', '#e4ad70', '#929cab'];
  const labels: Record<typeof policy, string> = {
    FIFO: 'یک صف مشترک · ترتیب ورود',
    SP: 'سه صف اولویت‌دار · بالاترین اولویت اول',
    WFQ: 'وزن‌دار · سهم پهنای باند نسبی',
    DRR: 'نوبت‌گردانی · سهمیه وزن‌دار',
  };
  const queues = policy === 'FIFO' ? 1 : policy === 'SP' ? 3 : policy === 'WFQ' ? 3 : 4;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%', justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {Array.from({ length: queues }).map((_, qi) => (
          <div key={qi} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16, color: 'var(--muted)', fontFamily: 'var(--font-mono)', width: 24 }}>
              Q{qi + 1}
            </span>
            <div style={{ flex: 1, display: 'flex', gap: 3, border: '1px solid var(--line)', padding: 4, minHeight: 24 }}>
              {Array.from({ length: 6 }).map((__, pi) => (
                <div
                  key={pi}
                  style={{
                    flex: 1,
                    background: policy === 'FIFO' ? colors[(pi + qi) % 4] : colors[qi],
                    opacity: 0.75,
                    height: 14,
                  }}
                />
              ))}
            </div>
            <span style={{ fontSize: 16, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
              {policy === 'FIFO' ? 'FIFO' : policy === 'SP' ? `P${queues - qi}` : `w${[5, 3, 2, 1][qi]}`}
            </span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 17, color: 'var(--muted)', borderTop: '1px solid var(--line)', paddingTop: 8 }}>
        {labels[policy]} · رنگ = کلاس ToS
      </div>
    </div>
  );
}

/** Figure 12 concept: hardware testbed. */
export function TestbedDiagram() {
  const chip = (title: string, sub: string, tone: string) => (
    <div style={{ border: `1px solid ${tone}44`, background: `${tone}0a`, padding: '10px 12px', textAlign: 'center', flex: 1 }}>
      <div style={{ fontSize: 20, color: 'var(--text)' }}>{title}</div>
      <div style={{ fontSize: 16, color: 'var(--muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center', height: '100%' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {chip('۲ سرور تولید ترافیک', 'TRex', '#53d6d0')}
        <span style={{ color: 'var(--muted)', fontSize: 17 }}>→</span>
        {chip('۲ سوئیچ', 'Huawei S5732-H48UM', '#8499ff')}
      </div>
      <div style={{ border: '1px solid rgba(83,214,208,0.28)', padding: '12px 10px' }}>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'space-between' }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 40,
                border: '1px solid rgba(83,214,208,0.35)',
                display: 'grid',
                placeItems: 'center',
                fontSize: 16,
                color: 'var(--teal)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              R{i + 1}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 16, color: 'var(--muted)', marginTop: 8, textAlign: 'center' }}>
          ۸ مسیریاب Huawei NetEngine 8000 M1A · 4×10GE + 12×GE
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {chip('۲ سرور تحلیل', 'PF_RING · استخراج بسته', '#e4ad70')}
        {chip('۶۰۰۰ نمونه', '۴۰۰۰ آموزش · ۲۰۰۰ آزمون', '#929cab')}
      </div>
    </div>
  );
}

export function Caption({ children }: { children: ReactNode }) {
  return <div style={{ fontSize: 17, color: 'var(--muted)', lineHeight: 1.8 }}>{children}</div>;
}
