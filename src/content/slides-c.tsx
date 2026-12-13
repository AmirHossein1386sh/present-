import { WhatIfExplorer } from '../three/WhatIfScene';
import { TestbedExplorer } from '../three/TestbedScene';
import { FailureChart, OptimizationChart, ReductionBars } from '../components/charts';
import { Bullets, Figure, Metric, Panel, Slide } from '../components/ui';
import { PAPER, REFS, TABLE4 } from './data';
import type { SlideDef } from './types';

const S26 = () => (
  <Slide
    section="۱۰ · بهینه‌سازی SLA"
    title="روش: TwinNet در کنار Direct Search"
    deck="TwinNet تنها یک مدل است؛ ارزش عملی آن وقتی آشکار می‌شود که یک الگوریتم بهینه‌سازی، پیکربندی‌ها را با کمک آن بسنجد."
    citations={[
      { tag: '§8.1', text: 'Methodology · Direct Search · SLA levels' },
      { tag: '§8', text: 'آزمون روی GBN، آموزش‌دیده فقط با NSFNET و GEANT' },
    ]}
  >
    <div className="split-60" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 14, justifyContent: 'center' }}>
        <Panel label="الگوریتم جست‌وجو">
          <p style={{ fontSize: 22, lineHeight: 1.95, marginBottom: 10 }}>
            جست‌وجوی مستقیم (Direct Search) با یک heuristic اختصاصی بر پایه معیارهای رایج شبکه — بهره‌برداری لینک،
            ترافیک، طول مسیر — فضای حل با ابعاد بالا را هدایت می‌کند.
          </p>
          <p style={{ fontSize: 22, lineHeight: 1.95 }}>
            هر پیکربندی نامزد (مسیریابی و/یا صف) به TwinNet داده می‌شود و TwinNet تأخیر هر مسیر را تخمین می‌زند. فقط
            پیکربندی‌ای اعمال می‌شود که SLAها را برآورده کند.
          </p>
          <p className="anno" style={{ fontSize: 17, marginTop: 10 }}>
            مقاله تأکید می‌کند الگوریتم‌های پیشرفته‌تر هم می‌توانند با TwinNet جفت شوند؛ هدف این بخش نمایش قابلیت است.
          </p>
        </Panel>
        <div className="grid grid--2" style={{ gap: 10 }}>
          <div style={{ border: '1px solid rgba(83,214,208,0.35)', padding: '10px 12px' }}>
            <div className="mono" style={{ fontSize: 17, color: 'var(--teal)' }}>ToS0</div>
            <div style={{ fontSize: 20, color: 'var(--text-dim)' }}>بالاترین اولویت — SLA سخت</div>
          </div>
          <div style={{ border: '1px solid rgba(132,153,255,0.35)', padding: '10px 12px' }}>
            <div className="mono" style={{ fontSize: 17, color: 'var(--blue)' }}>ToS1</div>
            <div style={{ fontSize: 20, color: 'var(--text-dim)' }}>اولویت بالا — SLA سخت</div>
          </div>
          <div style={{ border: '1px solid rgba(228,173,112,0.35)', padding: '10px 12px', gridColumn: 'span 2' }}>
            <div className="mono" style={{ fontSize: 17, color: 'var(--amber)' }}>Best effort</div>
            <div style={{ fontSize: 20, color: 'var(--text-dim)' }}>
              بدون SLA — هدف: کمینه‌کردن تأخیر میانگین
            </div>
          </div>
        </div>
      </div>
      <div className="stack" style={{ gap: 12, justifyContent: 'center' }}>
        <Panel label="شرایط آزمایش" quiet style={{ padding: '14px 16px' }}>
          <div className="stack" style={{ gap: 10 }}>
            {[
              ['شبکه', 'GBN — دیده‌نشده در آموزش'],
              ['شدت ترافیک', '۱۰۰۰ (بار متوسط) تا ۱۹۰۰ (ازدحام بالا)'],
              ['مدل', 'TwinNet آموزش‌دیده روی NSFNET و GEANT'],
              ['مقایسه ۱', 'Shortest Path + FIFO'],
              ['مقایسه ۲', 'بهینه‌ساز با مدل سیال (نه دقیقاً DEFO)'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 10, alignItems: 'baseline', fontSize: 20 }}>
                <span style={{ color: 'var(--muted)' }}>{k}</span>
                <span style={{ color: 'var(--text)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Panel>
        <div className="anno" style={{ fontSize: 17, lineHeight: 1.9 }}>
          مقایسه با مدل سیال در شرایط یکسان انجام شده است: همان الگوریتم بهینه‌سازی، فقط مدل تخمین تأخیر متفاوت است.
        </div>
      </div>
    </div>
  </Slide>
);

const S27 = () => (
  <Slide
    section="۱۰ · بهینه‌سازی SLA"
    title="سه سناریوی بهینه‌سازی"
    deck="همه سه سناریو یک هدف دارند: برآورده‌کردن SLA برای ToS0 و ToS1 و کمینه‌کردن تأخیر ترافیک best effort."
    citations={[
      { tag: '§8.2–8.4 · Fig. 10', text: 'Routing · Scheduling · Routing & Scheduling' },
      { tag: '§8.4', text: 'کاهش ≈۶۰٪ تأخیر best-effort در بالاترین بار' },
    ]}
  >
    <div className="grid grid--3" style={{ gap: 14, flex: 1 }}>
      {[
        {
          n: 'a',
          title: 'فقط مسیریابی',
          sub: 'Routing',
          text: 'SLA هر دو ToS برآورده می‌شود، اما در بار بالا این کار به قیمت افزایش تأخیر best effort تمام می‌شود.',
          note: 'مدل سیال در بار متوسط تا بالا نتوانست پیکربندی معتبر پیدا کند.',
          mode: 'routing' as const,
        },
        {
          n: 'b',
          title: 'فقط زمان‌بندی صف',
          sub: 'Scheduling · routing = shortest path',
          text: 'همه SLAها برآورده می‌شوند و نتیجه بهتر از تغییر مسیریابی است.',
          note: 'مقایسه با مدل سیال ممکن نیست؛ آن مدل سیاستی جز FIFO را پشتیبانی نمی‌کند.',
          mode: 'scheduling' as const,
        },
        {
          n: 'c',
          title: 'مسیریابی + زمان‌بندی',
          sub: 'Joint optimization',
          text: 'بهترین نتیجه: SLAها برآورده و تأخیر best effort بسیار کمتر می‌شود.',
          note: 'در بالاترین بار، کاهش ≈۶۰٪ نسبت به Shortest Path + FIFO.',
          mode: 'joint' as const,
        },
      ].map((c) => (
        <div key={c.n} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="mono" style={{ fontSize: 17, color: 'var(--muted)' }}>FIG. 10({c.n})</span>
            <span className="mono" style={{ fontSize: 17, color: 'var(--teal)' }}>TWINNET</span>
          </div>
          <div>
            <h3 style={{ fontSize: 16, lineHeight: 1.5 }}>{c.title}</h3>
            <div className="anno" style={{ fontSize: 16 }}>{c.sub}</div>
          </div>
          <div style={{ flex: 1, minHeight: 90 }}>
            <OptimizationChart mode={c.mode} />
          </div>
          <p style={{ fontSize: 19, lineHeight: 1.85 }}>{c.text}</p>
          <p style={{ fontSize: 17, lineHeight: 1.8, color: 'var(--amber)' }}>{c.note}</p>
        </div>
      ))}
    </div>
    <div className="row" style={{ gap: 22, alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 10 }}>
      <span className="schematic-badge">SCHEMATIC TRENDS</span>
      <div className="legend">
        <span><i style={{ background: '#53d6d0' }} />TwinNet + optimizer</span>
        <span><i style={{ background: '#8499ff' }} />Fluid + optimizer</span>
        <span><i style={{ background: '#929cab' }} />Shortest path + FIFO</span>
      </div>
      <span className="anno" style={{ fontSize: 16, marginInlineStart: 'auto' }}>
        شکل منحنی‌ها کیفی است؛ اعداد فقط از متن بخش ۸ نقل شده‌اند.
      </span>
    </div>
  </Slide>
);

const S28 = () => (
  <Slide
    layout="immersive"
    section="۱۰ · بهینه‌سازی SLA"
    title="اتاق کنترل بهینه‌سازی SLA"
    deck="پارامترها را تغییر دهید و اثر کیفی آن‌ها را ببینید: شدت ترافیک، سیاست صف، مسیر و خرابی لینک."
    citations={[
      { tag: '§8.1–8.5', text: 'پارامترهایی که بهینه‌ساز در مقاله بررسی می‌کند' },
      { tag: '§8.6', text: 'What-if analysis برای ارتقای شبکه' },
    ]}
  >
    <WhatIfExplorer />
  </Slide>
);

const S29 = () => (
  <Slide
    section="۱۱ · کاربردها"
    title="تاب‌آوری در برابر خرابی لینک"
    deck="با حذف لینک، مسیرها کمتر و شبکه اشباع‌تر می‌شود — آیا TwinNet پیکربندی جایگزین پیدا می‌کند؟"
    layout="data"
    citations={[
      { tag: '§8.5 · Fig. 11', text: 'SLA-driven optimization with link failures' },
      { tag: '§8.4', text: 'سناریوی پایه: مسیریابی + زمان‌بندی، TI = 1900' },
    ]}
  >
    <div className="split-60" style={{ gap: 22, minHeight: 0, overflow: 'hidden' }}>
      <Figure
        title="تأخیر بهینه در برابر تعداد خرابی"
        fig="FIG. 11 · p. 11"
        source="§8.5"
        schematic
        caption="روند شماتیک؛ هر نقطه میانگین بهینه روی ۱۰ آزمایش با n خرابی تصادفی است."
        style={{ minHeight: 0, overflow: 'hidden' }}
      >
        <div style={{ padding: '8px 12px', height: '100%', minHeight: 0, overflow: 'hidden' }}>
          <FailureChart />
        </div>
      </Figure>
      <div className="stack" style={{ gap: 12, justifyContent: 'center', minHeight: 0, overflow: 'hidden' }}>
        <Metric value="4" label="حداکثر خرابی لینک با ارضای همهٔ SLAها" />
        <Bullets
          items={[
            <>هر نقطه = بهترین تأخیر در ۱۰ آزمایش با n خرابی تصادفی.</>,
            <>تأخیر best effort با خرابی بیشتر بالا می‌رود؛ شبکه اشباع‌تر می‌شود.</>,
            <>تا چهار خرابی SLAها برقرارند؛ بعد از آن شبکه به محدودیت می‌رسد.</>,
            <>مدل روی پیکربندی‌های ناشی از خرابی نیز تعمیم می‌دهد.</>,
          ]}
        />
        <div className="anno" style={{ fontSize: 15, lineHeight: 1.55 }}>
          دادهٔ نقطه‌به‌نقطه در PDF نیست؛ فقط روند و «۴ خرابی» از متن گزارش شده است.
        </div>
      </div>
    </div>
  </Slide>
);

const S30 = () => (
  <Slide
    section="۱۱ · کاربردها"
    title="ارتقای شبکه با بودجه محدود"
    deck="یک لینک تازه، کجا گذاشته شود تا تأخیر میانگین کمترین شود؟ این پرسش what-if با TwinNet و بهینه‌ساز پاسخ می‌گیرد."
    citations={[
      { tag: '§8.6 · Table 4', text: 'Optimal link placement with various TMs' },
      { tag: '§8.6', text: 'TI = 1500 · ۸ ماتریس ترافیک تصادفی · فقط یک لینک جدید' },
    ]}
  >
    <div className="split-60" style={{ gap: 20 }}>
      <div className="stack" style={{ gap: 10, minHeight: 0 }}>
        <Figure title="کاهش تأخیر با جای‌گذاری بهینه لینک" fig="TABLE 4" source="§8.6" caption="همه اعداد جدول ۴ مقاله؛ میله‌ها کاهش درصدی تأخیر را نشان می‌دهند.">
          <div style={{ padding: '8px 10px', height: '100%' }}>
            <ReductionBars />
          </div>
        </Figure>
        <div className="row" style={{ gap: 12 }}>
          <Metric value="40.1%" label="کمینه کاهش — TM7" />
          <Metric value="54.3%" label="بیشینه کاهش — TM6" tone="blue" />
        </div>
      </div>
      <div className="stack" style={{ gap: 10, minHeight: 0 }}>
        <div className="panel" style={{ padding: '10px 12px' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ fontFamily: 'var(--font-fa)' }}>TM</th>
                <th>لینک بهینه</th>
                <th>تأخیر قبل</th>
                <th>تأخیر بعد</th>
                <th>کاهش</th>
              </tr>
            </thead>
            <tbody>
              {TABLE4.map((r) => (
                <tr key={r.tm}>
                  <td className="rowhead">{r.tm}</td>
                  <td>{r.link}</td>
                  <td>{r.prev.toFixed(3)}</td>
                  <td>{r.next.toFixed(3)}</td>
                  <td style={{ color: 'var(--teal)' }}>{r.red.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="anno" style={{ fontSize: 17, lineHeight: 1.9 }}>
          واحد تأخیر در مقاله ذکر نشده و اعداد همان‌طور که چاپ شده‌اند نقل می‌شوند. لینک‌ها با شماره گره مشخص شده‌اند.
        </div>
      </div>
    </div>
  </Slide>
);

const S31 = () => (
  <Slide
    layout="immersive"
    section="۱۱ · کاربردها"
    title="تست‌بد واقعی: سخت‌افزار و بسته واقعی"
    deck="آخرین اعتبارسنجی، در آزمایشگاه و با تجهیزات فیزیکی: TRex، سوئیچ Huawei، هشت مسیریاب NetEngine و ضبط با PF_RING."
    citations={[
      { tag: '§8.7 · Fig. 12 · Table 5', text: 'Evaluating TwinNet in a testbed' },
      { tag: '[60] [61]', text: 'TRex · PF_RING' },
    ]}
  >
    <TestbedExplorer />
  </Slide>
);

const S32 = () => (
  <Slide
    layout="statement"
    section="۱۲ · جمع‌بندی"
    citations={[
      { tag: '§10 · Conclusions', text: 'Contributions and findings' },
      { tag: 'Abstract', text: 'MAPE 3.8% · 106 topologies · 6.3% testbed' },
    ]}
  >
    <div className="statement-block">
      <div className="slide-head__section" style={{ marginBottom: 18 }}>
        ۱۲ · جمع‌بندی
      </div>
      <h2 className="statement-block__title">
        دوقلوی دیجیتال مبتنی بر GNN می‌تواند رابطه پیچیده توپولوژی، مسیریابی، صف و ترافیک را بیاموزد.
      </h2>
      <p className="statement-block__body">
        MAPE ۳٫۸٪ روی ۱۰۶ توپولوژی · تعمیم بدون آموزش دوباره · بهینه‌سازی SLA حتی در ازدحام · MAPE ۶٫۳٪ روی تست‌بد
        فیزیکی.
      </p>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 32, marginTop: 36, flex: 1, minHeight: 0 }}>
      <div className="stack" style={{ gap: 14, justifyContent: 'start' }}>
        {[
          ['معماری', 'گراف سه‌جزئی مسیر/صف/لینک با پیام‌رسانی سه‌مرحله‌ای و GRU.'],
          ['تخمین تأخیر', 'MAPE ۳٫۳٪ روی GBN دیده‌نشده (Table 1b)؛ R² = ۰٫۹۷۶.'],
          ['تعمیم', 'آموزش با دو شبکه، آزمون روی ۱۰۶ توپولوژی؛ MAPE ۳٫۸٪ (Table 2).'],
          ['بهینه‌سازی SLA', 'برآورده‌کردن SLAها؛ کاهش ≈۶۰٪ تأخیر best effort در سناریوی joint.'],
          ['کاربرد عملی', 'تحمل ۴ خرابی لینک · کاهش ۴۰٫۱٪–۵۴٫۳٪ با لینک جدید · MAPE ۶٫۳٪ تست‌بد.'],
        ].map(([k, v], i) => (
          <div
            key={k}
            style={{
              display: 'grid',
              gridTemplateColumns: '36px 110px 1fr',
              gap: 12,
              alignItems: 'baseline',
              paddingBottom: 12,
              borderBottom: '1px solid var(--line)',
            }}
          >
            <span className="mono" style={{ fontSize: 17, color: 'var(--muted)' }}>
              0{i + 1}
            </span>
            <span style={{ fontSize: 'var(--fs-support)', color: 'var(--teal)', fontWeight: 600 }}>{k}</span>
            <span style={{ fontSize: 'var(--fs-caption)', color: 'var(--text-dim)', lineHeight: 1.7 }}>{v}</span>
          </div>
        ))}
      </div>
      <Panel label="محدودیت‌های بیان‌شده در مقاله">
        <Bullets
          items={[
            <>
              مدل برای <strong>تأخیر میانگین مسیر</strong> آموزش دیده؛ jitter و loss به‌عنوان هدف آموزش ارزیابی نشده‌اند.
            </>,
            <>موتور فورواردینگ ثابت و ایدئال فرض شده است (§۵.۱).</>,
            <>داده آموزش از شبیه‌ساز و تست‌بد می‌آید، نه از شبکه تولیدی در مقیاس بزرگ.</>,
            <>مقایسه با مدل سیال، DEFO دقیق نیست: بدون middle-point routing و ECMP (§۸.۲).</>,
          ]}
        />
      </Panel>
    </div>
  </Slide>
);

const RefList = ({ from, to }: { from: number; to: number }) => {
  const items = REFS.slice(from - 1, to);
  const half = Math.ceil(items.length / 2);
  const cols = [items.slice(0, half), items.slice(half)];
  return (
    <div className="ref-list">
      {cols.map((col, ci) => (
        <ol className="ref-list__col" key={ci}>
          {col.map((r, i) => {
            const n = from + ci * half + i;
            return (
              <li className="ref-list__item" key={n}>
                <span className="ref-list__num mono">[{n}]</span>
                <span className="ref-list__text">{r}</span>
              </li>
            );
          })}
        </ol>
      ))}
    </div>
  );
};

const Refs1 = () => (
  <Slide
    section="۱۲ · جمع‌بندی"
    title="منابع — بخش ۱ از ۳"
    deck="شماره‌گذاری مطابق فهرست مقاله اصلی."
    layout="data"
    citations={[{ tag: '[1]–[24]', text: 'References as printed in Computer Networks 217 (2022) 109329' }]}
  >
    <RefList from={1} to={24} />
  </Slide>
);

const Refs2 = () => (
  <Slide
    section="۱۲ · جمع‌بندی"
    title="منابع — بخش ۲ از ۳"
    layout="data"
    citations={[{ tag: '[25]–[48]', text: 'References as printed in Computer Networks 217 (2022) 109329' }]}
  >
    <RefList from={25} to={48} />
  </Slide>
);

const Refs3 = () => (
  <Slide
    section="۱۲ · جمع‌بندی"
    title="منابع — بخش ۳ از ۳"
    layout="data"
    citations={[
      { tag: '[49]–[72]', text: 'References as printed in Computer Networks 217 (2022) 109329' },
      {
        tag: 'PAPER',
        text: `Ferriol-Galmés et al. · doi:${PAPER.doi}`,
      },
    ]}
  >
    <RefList from={49} to={72} />
  </Slide>
);

const S36 = () => (
  <section className="slide slide--full">
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', padding: '70px 92px 56px' }}>
      <div className="eyebrow">TWINNET · COMPUTER NETWORKS 217 (2022) 109329</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 980 }}>
        <div className="rule--accent" style={{ width: 90 }} />
        <h1 style={{ fontSize: 74, fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.02em' }}>پرسش و پاسخ</h1>
        <p className="lead" style={{ maxWidth: 720 }}>
          بحث درباره دوقلوی دیجیتال شبکه، پیام‌رسانی گرافی و بهینه‌سازی مبتنی بر SLA.
        </p>
        <div style={{ display: 'flex', gap: 46, marginTop: 18 }}>
          <div>
            <div className="anno" style={{ fontSize: 17 }}>ارائه‌دهندگان</div>
            <div className="authors" style={{ marginTop: 6, fontSize: 17 }}>
              <b>{PAPER.presenters[0]}</b>
              <b>{PAPER.presenters[1]}</b>
            </div>
          </div>
          <div>
            <div className="anno" style={{ fontSize: 17 }}>تاریخ</div>
            <div className="mono" style={{ marginTop: 6, fontSize: 17 }}>{PAPER.date}</div>
          </div>
        </div>
      </div>
      <div className="title-foot">
        <span>{PAPER.enTitle}</span>
        <span>DOI: {PAPER.doi}</span>
      </div>
    </div>
  </section>
);

export const SLIDES_C: SlideDef[] = [
  { id: 'opt-method', section: 'sla', nav: 'روش بهینه‌سازی', render: S26 },
  { id: 'opt-results', section: 'sla', nav: 'سه سناریوی بهینه‌سازی', render: S27 },
  { id: 'whatif-3d', section: 'sla', nav: 'کاوشگر چه‌می‌شود', render: S28 },
  { id: 'failures', section: 'use', nav: 'خرابی لینک', render: S29 },
  { id: 'budget', section: 'use', nav: 'ارتقای شبکه', render: S30 },
  { id: 'testbed', section: 'use', nav: 'تست‌بد واقعی', render: S31 },
  { id: 'conclusion', section: 'close', nav: 'جمع‌بندی', render: S32 },
  { id: 'refs-1', section: 'close', nav: 'منابع ۱ از ۳', render: Refs1 },
  { id: 'refs-2', section: 'close', nav: 'منابع ۲ از ۳', render: Refs2 },
  { id: 'refs-3', section: 'close', nav: 'منابع ۳ از ۳', render: Refs3 },
  { id: 'qa', section: 'close', nav: 'پرسش و پاسخ', render: S36 },
];

