import { TopologyExplorer } from '../three/TopologyScene';
import { CoverEmblem } from '../three/CoverScene';
import { CdfChart, CdfLegend } from '../components/charts';
import { DelayChain, SdnDiagram } from '../components/diagrams';
import { Bullets, Eq, Figure, Metric, Panel, Slide, Tag } from '../components/ui';
import { PAPER, fig3Series } from './data';
import type { SlideDef } from './types';

const S1 = () => (
  <section className="slide slide--full">
    <div className="title-slide">
      <div className="title-slide__text" style={{ order: 1 }}>
        <div>
          <div className="title-slide__kicker">COMPUTER NETWORKS 217 (2022) 109329</div>
          <h1 className="title-slide__h">
            ساخت دوقلوی دیجیتال
            <br />
            برای بهینه‌سازی شبکه
            <br />
            با <span>شبکه‌های عصبی گرافی</span>
          </h1>
          <span className="title-slide__en">{PAPER.enTitle}</span>
          <div className="title-slide__meta">
            <div>
              <dt>ارائه‌دهندگان</dt>
              <dd className="authors">
                <b>{PAPER.presenters[0]}</b>
                <b>{PAPER.presenters[1]}</b>
              </dd>
            </div>
            <div>
              <dt>تاریخ ارائه</dt>
              <dd className="mono" style={{ fontSize: 17 }}>
                {PAPER.date}
              </dd>
            </div>
          </div>
        </div>
        <div>
          <div className="anno" style={{ marginBottom: 8 }}>نویسندگان مقاله اصلی</div>
          <div style={{ fontSize: 'var(--fs-caption)', color: 'var(--text-dim)', lineHeight: 1.75, maxWidth: 520 }}>
            {PAPER.authors}
          </div>
          <div className="title-foot" style={{ marginTop: 18 }}>
            <span>Computer Networks · Volume 217 · Article 109329</span>
            <span>DOI: {PAPER.doi}</span>
          </div>
        </div>
      </div>
      <div className="title-slide__visual title-slide__visual--emblem" style={{ order: 2 }}>
        <CoverEmblem />
        <div className="title-slide__badge">TWINNET · PATH / QUEUE / LINK</div>
      </div>
    </div>
  </section>
);

const S2 = () => (
  <Slide
    section="۰۰ · نقشه ارائه"
    title="مسیر ارائه"
    deck="ساختار ارائه از ترتیب بخش‌های مقاله پیروی می‌کند. شماره بخش مقاله در هر ردیف آمده است."
    citations={[
      { tag: '§1–10', text: 'ساختار مقاله اصلی' },
      { tag: 'pp. 1–12', text: 'Computer Networks 217 (2022) 109329' },
    ]}
  >
    <div className="grid grid--2" style={{ gap: '8px 40px', alignContent: 'start' }}>
      {[
        ['01', 'آغاز و معرفی', 'Title · Abstract'],
        ['02', 'مسئله پژوهش', '§1'],
        ['03', 'مدل‌های موجود شبکه', '§1, §3'],
        ['04', 'سناریوی شبکه SDN', '§2 · Fig. 1'],
        ['05', 'مبانی شبکه عصبی گرافی', '§4 · Eqs. 1–3'],
        ['06', 'معماری TwinNet', '§5 · Fig. 2, 4'],
        ['07', 'پیام‌رسانی TwinNet', '§5.4 · Algorithm 1'],
        ['08', 'پروتوتایپ و آموزش', '§6'],
        ['09', 'روش‌شناسی ارزیابی', '§7.1–7.2 · Table 1'],
        ['10', 'دقت، تعمیم و ترافیک واقعی', '§7.3–7.5 · Fig. 5–9'],
        ['11', 'بهینه‌سازی مبتنی بر SLA', '§8.1–8.4 · Fig. 10'],
        ['12', 'کاربردهای پیشرفته و تست‌بد', '§8.5–8.7 · Fig. 11, 12'],
      ].map(([n, title, ref]) => (
        <div
          key={n}
          style={{
            display: 'grid',
            gridTemplateColumns: '46px 1fr auto',
            alignItems: 'baseline',
            gap: 14,
            padding: '11px 0',
            borderBottom: '1px solid var(--line)',
            maxWidth: 1120,
            marginInlineStart: 'auto',
          }}
        >
          <span className="mono" style={{ fontSize: 24, color: 'var(--teal)' }}>{n}</span>
          <span style={{ fontSize: 17 }}>{title}</span>
          <span className="mono" style={{ fontSize: 17, color: 'var(--muted)' }}>{ref}</span>
        </div>
      ))}
    </div>
    <div className="row" style={{ marginTop: 6, gap: 32, alignItems: 'flex-start' }}>
      <p className="anno" style={{ fontSize: 20, maxWidth: 640, lineHeight: 1.9 }}>
        هر اسلاید در پانوشت، بخش و شکل مربوط در مقاله را ذکر می‌کند. شماره‌های داخل قلاب، شماره منابع همان مقاله‌اند.
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <Tag tone="teal">۶ کاوشگر سه‌بعدی</Tag>
        <Tag tone="blue">داده‌های جدول‌ها</Tag>
        <Tag>۷۲ منبع</Tag>
      </div>
    </div>
  </Slide>
);

const S3 = () => (
  <Slide
    section="۰۲ · مسئله پژوهش"
    title={<>«فقط چیزی را می‌توان بهینه کرد که بتوان <em>مدل</em> کرد»</>}
    deck="بهینه‌سازی شبکه از دو جزء ساخته می‌شود: یک مدل شبکه که عملکرد هر پیکربندی را پیش‌بینی می‌کند، و یک الگوریتم بهینه‌سازی که پیکربندی‌های ممکن را تولید می‌کند."
    citations={[
      { tag: '§1', text: 'Network optimization = network model + optimization algorithm [1]' },
      { tag: '[1]–[9]', text: 'انگیزه‌های SLA در SD-WAN، برش 5G، صنعت ۴٫۰ و واقعیت افزوده' },
    ]}
  >
    <div className="split-60">
      <div className="stack" style={{ gap: 18 }}>
        <p className="body-text">
          شبکه‌های امروز SLA را با تنظیم دقیق دو چیز اجرا می‌کنند: <strong>مسیریابی</strong> و{' '}
          <strong>سیاست زمان‌بندی صف</strong> (Strict Priority، WFQ، DRR). برای اجرای این SLAها، بهینه‌ساز باید
          بتواند اثر هم‌زمان توپولوژی، مسیریابی، پیکربندی صف و ماتریس ترافیک را بفهمد.
        </p>
        <Panel label="کاربردهای تازه که SLA سخت‌گیرانه می‌خواهند" quiet style={{ padding: '14px 16px' }}>
          <div className="grid grid--2" style={{ gap: 6, fontSize: 20, color: 'var(--text-dim)' }}>
            <span>SD-WAN [3]</span>
            <span>برش شبکه 5G [4]</span>
            <span>کنترل صنعتی · Industry 4.0 [5]</span>
            <span>Tactile Internet [6,7]</span>
            <span>AR/VR و هولوگرام [8,9]</span>
            <span>تأخیر قطعی بسیار کم [8]</span>
          </div>
        </Panel>
        <div className="anno" style={{ fontSize: 20, lineHeight: 1.9 }}>
          تأکید مقاله: مدل باید تأخیر <b style={{ color: 'var(--text)' }}>انتهای‌به‌انتهای مسیر</b> را در شبکه‌ای با
          ترکیب دلخواه سیاست‌های صف تخمین بزند — نه فقط تأخیر یک لینک.
        </div>
      </div>
      <div className="stack" style={{ gap: 22, justifyContent: 'center' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>THREE REQUIREMENTS / DIGITAL TWIN</div>
          <Metric value="01" label={<>دقت بالا در تخمین معیارهای SLA</>} />
        </div>
        <Metric value="02" label={<>سرعت کافی برای تطبیق با تغییر ترافیک</>} tone="blue" />
        <Metric value="03" label={<>تعمیم به سناریوهای دیده‌نشده در آموزش</>} tone="amber" />
        <div className="anno" style={{ fontSize: 19, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
          این سه نیاز، معیار طراحی کل مقاله‌اند.
        </div>
      </div>
    </div>
  </Slide>
);

const S4 = () => (
  <Slide
    section="۰۲ · مسئله پژوهش"
    title="چرا تخمین دقیق تأخیر انتها‌به‌انتها دشوار است؟"
    deck="تأخیر یک مسیر، جمع تأخیر چند هاپ است. بخش ثابت آن ساده است؛ بخش متغیر آن به بار، بافر و سیاست صف بستگی دارد."
    citations={[
      { tag: '§1, §2', text: 'تأخیر صف، بار شبکه و الزامات SLA' },
      { tag: '§3', text: 'مدل سیال تأخیر صف را نادیده می‌گیرد [11,14–17]' },
    ]}
  >
    <div className="split-60">
      <div className="stack" style={{ gap: 20 }}>
        <Figure title="اجزای تأخیر در یک مسیر چندهاپی" fig="CONCEPT" caption="نمودار مفهومی از بحث بخش ۳ و ۵ مقاله.">
          <div style={{ padding: '22px 20px' }}>
            <DelayChain />
          </div>
        </Figure>
        <Panel label="چرا سخت است؟" quiet style={{ padding: '14px 18px' }}>
          <Bullets
            items={[
              <>صف‌ها <strong>متوالی</strong> هستند: افت بسته در یک صف، ترافیک لینک‌های بعدی را تغییر می‌دهد.</>,
              <>سیاست صف روی هر پورت می‌تواند متفاوت باشد: FIFO، SP، WFQ، DRR.</>,
              <>تأخیر تابع غیرخطی و وابسته به کل شبکه است؛ نه جمع ساده تأخیر لینک‌ها.</>,
            ]}
          />
        </Panel>
      </div>
      <div className="stack" style={{ justifyContent: 'center', gap: 18 }}>
        <Panel label="آنچه مدل باید بفهمد" style={{ padding: '16px 18px' }}>
          <div className="grid" style={{ gap: 12 }}>
            {[
              ['توپولوژی', 'کدام لینک‌ها به هم وصل‌اند'],
              ['مسیریابی', 'هر جفت مبدأ–مقصد از کجا می‌گذرد'],
              ['صف', 'بافر، اولویت، وزن، سیاست'],
              ['ترافیک', 'چه حجمی، با چه الگویی'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'grid', gridTemplateColumns: '76px 1fr', gap: 10, alignItems: 'baseline' }}>
                <span style={{ fontSize: 22, color: 'var(--teal)' }}>{k}</span>
                <span style={{ fontSize: 22, color: 'var(--text-dim)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Panel>
        <div style={{ borderInlineStart: '2px solid var(--amber)', paddingInlineStart: 14, fontSize: 22, color: 'var(--text-dim)', lineHeight: 1.9 }}>
          در بار بالا، سهم تأخیر صف غالب می‌شود. همین نقطه‌ای است که مدل‌های ساده‌شده خطای بزرگی می‌دهند.
        </div>
      </div>
    </div>
  </Slide>
);

const S5 = () => (
  <Slide
    section="۰۳ · مدل‌های موجود"
    title="سه خانواده مدل شبکه"
    deck="مقاله سه گزینه رایج را مقایسه می‌کند. هر سه در نقطه‌ای خوب‌اند و در نقطه‌ای محدود."
    citations={[
      { tag: '§1, §3, §9', text: 'مرور مدل‌های تحلیلی، سیال و شبیه‌ساز بسته‌ای' },
      { tag: '[12] [13] [37] [62]', text: 'نظریه صف · فرض‌های ترافیک واقعی · OMNeT++ · Network Calculus' },
    ]}
  >
    <div className="grid grid--3" style={{ flex: 1, alignContent: 'stretch' }}>
      {[
        {
          tone: '#53d6d0',
          n: '01',
          title: 'مدل تحلیلی',
          sub: 'Analytical · نظریه صف',
          good: 'پایه نظری قوی؛ سریع.',
          bad: 'مدل‌سازی دقیق شبکه واقعی چندهاپی با مالتی‌پلکس و دمالتی‌پلکس ترافیک دشوار است. فرض‌های سخت روی ورود بسته‌ها معمولاً در شبکه واقعی برقرار نیست [13].',
          ref: '[12]',
        },
        {
          tone: '#8499ff',
          n: '02',
          title: 'مدل سیال',
          sub: 'Fluid model',
          good: 'ساده و کاربردی؛ برای تعادل بار و بهینه‌سازی مسیریابی رایج است [11].',
          bad: 'تأخیر هر لینک را ثابت می‌گیرد و تأخیر صف، سیاست زمان‌بندی و افت بسته را در نظر نمی‌گیرد. در بار بالا و سیاست صف پیچیده، دقت کم است.',
          ref: '[11,14–17]',
        },
        {
          tone: '#e4ad70',
          n: '03',
          title: 'شبیه‌ساز بسته‌ای',
          sub: 'Packet-level simulator',
          good: 'دقیق‌ترین گزینه؛ رویداد هر بسته را شبیه‌سازی می‌کند [37].',
          bad: 'هزینه محاسباتی بالا. برای حجم ترافیک واقعی و مقیاس زمانی کوتاه (مثل استنتاج QoS بی‌درنگ) عملی نیست [18].',
          ref: '[37]',
        },
      ].map((c) => (
        <div key={c.n} className="panel hoverable" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '18px 20px', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="mono" style={{ fontSize: 19, color: c.tone }}>{c.n}</span>
            <span className="mono" style={{ fontSize: 17, color: 'var(--muted)' }}>{c.ref}</span>
          </div>
          <div>
            <h3 style={{ fontSize: 20, lineHeight: 1.5 }}>{c.title}</h3>
            <div className="anno" style={{ fontSize: 17, marginTop: 2 }}>{c.sub}</div>
          </div>
          <div style={{ height: 1, background: 'var(--line)' }} />
          <div>
            <div style={{ fontSize: 17, color: 'var(--teal)', marginBottom: 4 }}>نقطه قوت</div>
            <p style={{ fontSize: 22, lineHeight: 1.95 }}>{c.good}</p>
          </div>
          <div>
            <div style={{ fontSize: 17, color: 'var(--amber)', marginBottom: 4 }}>محدودیت</div>
            <p style={{ fontSize: 22, lineHeight: 1.95 }}>{c.bad}</p>
          </div>
        </div>
      ))}
    </div>
    <div className="row" style={{ gap: 18, alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 12 }}>
      <span className="mono" style={{ fontSize: 17, color: 'var(--muted)' }}>GAP</span>
      <p style={{ fontSize: 22, color: 'var(--text-dim)' }}>
        هیچ‌کدام هم‌زمان «دقیق در سیاست صف پیچیده»، «سریع» و «قابل تعمیم به توپولوژی دیده‌نشده» نیستند. TwinNet این
        شکاف را هدف می‌گیرد.
      </p>
    </div>
  </Slide>
);

const S6 = () => (
  <Slide
    section="۰۳ · مدل‌های موجود"
    title="شاهد تجربی: خطای مدل سیال"
    deck="مقاله DEFO را به‌عنوان نماینده مدل سیال می‌گیرد و تأخیر واقعی را با شبیه‌ساز بسته‌ای OMNeT++ می‌سنجد؛ سه توپولوژی واقعی و سه سطح بار."
    citations={[
      { tag: '§3 · Fig. 3', text: 'CDF خطای نسبی مدل سیال در بارهای مختلف' },
      { tag: '[14] [37]', text: 'DEFO · OMNeT++ (NSFNET, GEANT, GBN)' },
    ]}
  >
    <div className="split-60">
      <Figure
        title="CDF خطای نسبی مدل سیال"
        fig="FIG. 3 · p. 4"
        source="§3"
        schematic
        caption="شکل منحنی‌ها شماتیک است. اعداد MAPE (۲۱٪ و ≈۵۰٪) مستقیماً از متن مقاله‌اند؛ داده نقطه‌به‌نقطه شکل در PDF عددی نیست."
      >
        <div style={{ padding: '10px 14px 4px', height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, minHeight: 0 }}>
            <CdfChart series={fig3Series} xMax={100} />
          </div>
          <div style={{ padding: '4px 0 10px' }}>
            <CdfLegend series={fig3Series} />
          </div>
        </div>
      </Figure>
      <div className="stack" style={{ gap: 16, justifyContent: 'center' }}>
        <Metric value="21%" label={<>MAPE مدل سیال در سناریوی بدون افت بسته (۰٪)</>} />
        <Metric value="≈50%" label={<>MAPE با بار بالا و ۱٫۳٪ افت بسته</>} tone="amber" />
        <p className="body-text" style={{ fontSize: 24, lineHeight: 1.95 }}>
          علت اصلی: مدل سیال تأخیر صف را حذف می‌کند. با افزایش ازدحام، سهم تأخیر صف بزرگ می‌شود و تخمین از واقعیت
          فاصله می‌گیرد.
        </p>
        <div className="anno" style={{ fontSize: 17, borderTop: '1px solid var(--line)', paddingTop: 10, lineHeight: 1.9 }}>
          توجه: DEFO فقط برای نشان‌دادن محدودیت مدل سیال استفاده شده است؛ خود بهینه‌ساز DEFO می‌تواند مدل پیچیده‌تری
          را بپذیرد.
        </div>
      </div>
    </div>
  </Slide>
);

const S7 = () => (
  <Slide
    section="۰۴ · سناریوی شبکه"
    title="سناریوی شبکه: بهینه‌سازی مبتنی بر SLA در SDN"
    deck="شبکه WAN با معماری SDN کلاسیک: کنترلر مرکزی، پروتکل southbound و برنامه بهینه‌ساز SLA/QoS."
    citations={[
      { tag: '§2 · Fig. 1', text: 'Network scenario for SLA-based optimization' },
      { tag: '[32,33]', text: 'تله‌متری درون‌شبکه‌ای و اندازه‌گیری برای دریافت وضعیت شبکه' },
    ]}
  >
    <div className="split-40" style={{ gap: 28 }}>
      <div className="stack" style={{ gap: 14 }}>
        <Bullets
          items={[
            <><strong>مدیر شبکه</strong> مجموعه SLA را تعریف می‌کند؛ مثلاً بیشینه تأخیر میانگین جریان‌ها.</>,
            <>SLA با تگ‌کردن بسته‌ها به داده‌صفحه نگاشت می‌شود: فیلد <strong>ToS</strong> در IPv4 و{' '}
              <strong>Differentiated Services</strong> در IPv6.</>,
            <>کنترلر پیکربندی هر عنصر و وضعیت به‌روز شبکه را می‌بیند: پهنای باند، تأخیر میانگین هر جفت مبدأ–مقصد و
              بهره‌برداری لینک.</>,
            <>بهینه‌ساز پیکربندی‌های جایگزین را می‌سنجد: ترکیب مسیریابی مبدأ–مقصد و پیکربندی صف هر اینترفیس.</>,
            <>پیکربندی نهایی پس از تأیید SLA روی عناصر داده‌صفحه اعمال می‌شود.</>,
          ]}
        />
        <div className="anno" style={{ fontSize: 17, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
          granularity جریان از جفت مبدأ–مقصد تا جریان ۵-تایی متغیر است (§۲).
        </div>
      </div>
      <Figure
        title="کنترلر SDN، TwinNet و شبکه هدف"
        fig="FIG. 1 · p. 3"
        source="§2"
        caption="بازسازی مفهومی شکل ۱. ترتیب اجزا مطابق متن مقاله است."
      >
        <div style={{ padding: '14px 16px', height: '100%' }}>
          <SdnDiagram />
        </div>
      </Figure>
    </div>
  </Slide>
);

const S8 = () => (
  <Slide
    layout="immersive"
    section="۰۴ · سناریوی شبکه"
    title="کاوشگر توپولوژی شبکه"
    deck="ساختار گراف را بچرخانید، یک گره یا لینک را انتخاب کنید و ببینید چه مسیرهایی از آن می‌گذرند. این نمای شماتیک، منطق «مسیر = دنباله صف و لینک» را نشان می‌دهد."
    citations={[
      { tag: '§5.1–5.2', text: 'مسیر به‌عنوان دنباله‌ای از جفت‌های (صف، لینک)' },
      { tag: '§5.3', text: 'وابستگی متقابل مسیر، صف و لینک' },
    ]}
  >
    <TopologyExplorer />
  </Slide>
);

const S9 = () => (
  <Slide
    section="۰۵ · مبانی GNN"
    title="GNN: پیام‌رسانی تکراری، سپس خواندن"
    deck="شبکه عصبی گرافی معماری ثابت ندارد؛ ساختار داخلی آن از گراف ورودی ساخته می‌شود. هر عنصر گراف یک حالت پنهان دارد و در هر تکرار از همسایه‌ها پیام می‌گیرد."
    citations={[
      { tag: '§4.1 · Eqs. 1–3', text: 'Message · Aggregation · Update' },
      { tag: '[27] [41] [47]', text: 'مدل GNN · relational inductive bias · توابع تجمیع' },
    ]}
  >
    <div className="split-40" style={{ gap: 26 }}>
      <div className="stack" style={{ gap: 12 }}>
        <div className="formula-set">
          <Eq no="1">M*<sub>ij</sub> = m( h<sub>i</sub><sup>t</sup>, h<sub>j</sub><sup>t</sup>, e<sub>ij</sub> )</Eq>
          <Eq no="2">M<sub>i</sub><sup>t+1</sup> = aggr( M*<sub>ij</sub> )</Eq>
          <Eq no="3">h<sub>i</sub><sup>t+1</sup> = u( h<sub>i</sub><sup>t</sup>, M<sub>i</sub><sup>t+1</sup> )</Eq>
        </div>
        <p className="anno" style={{ fontSize: 20, lineHeight: 1.9 }}>
          تکرار تا <span className="mono">T</span> گام یا تا معیار همگرایی. اگر <span className="mono">T</span> برابر
          قطر گراف باشد، اطلاعات به‌طور بالقوه در کل گراف منتشر می‌شود.
        </p>
      </div>
      <div className="grid grid--2" style={{ alignContent: 'start', gap: 10 }}>
        {[
          ['m · Message', 'رابطه دو عنصر متصل را کد می‌کند؛ ورودی: حالت دو گره و ویژگی یال e_ij. خروجی: بردار پیام.', '#53d6d0'],
          ['aggr · Aggregation', 'پیام‌های همسایه‌ها را در برداری با اندازه ثابت جمع می‌کند. معمولاً جمع عنصری؛ میانگین، کمینه، بیشینه و واریانس هم ممکن است [47].', '#8499ff'],
          ['u · Update', 'حالت قبلی را با پیام تجمیع‌شده ترکیب می‌کند و حالت تازه می‌سازد.', '#8499ff'],
          ['r · Readout', 'حالت‌های نهایی را به خروجی تبدیل می‌کند؛ در سطح گره (r_n) یا کل گراف (r_G).', '#e4ad70'],
        ].map(([title, body, color]) => (
          <div key={title} className="panel panel--quiet" style={{ padding: '10px 14px' }}>
            <div className="mono" style={{ fontSize: 19, color, marginBottom: 6 }}>{title}</div>
            <p style={{ fontSize: 20, lineHeight: 1.9 }}>{body}</p>
          </div>
        ))}
      </div>
    </div>
  </Slide>
);

const S10 = () => (
  <Slide
    section="۰۵ · مبانی GNN"
    title="چرا GNN برای مدل‌سازی شبکه مناسب است؟"
    deck="شبکه ذاتاً داده‌ای گرافی است. GNN توابعی می‌آموزد که به ساختار گراف وابسته نیستند و می‌توانند روی گراف‌های تازه اجرا شوند."
    citations={[
      { tag: '§4', text: 'ویژگی‌های GNN: اندازه متغیر، ناوردایی به جایگشت، تعمیم' },
      { tag: '[41] [49]', text: 'relational inductive bias · GNN به‌عنوان تقریب‌زننده گرافی' },
    ]}
  >
    <div className="split-60" style={{ gap: 26 }}>
      <div className="stack" style={{ gap: 16 }}>
        <Bullets
          items={[
            <><strong>ساختار پویا:</strong> معماری داخلی بر اساس عناصر و اتصال‌های گراف ورودی ساخته می‌شود؛ پس گراف با هر اندازه و ساختار پشتیبانی می‌شود.</>,
            <><strong>ناوردایی به جایگشت:</strong> ترتیب گره‌ها و یال‌ها در نتیجه اثر ندارد؛ همین «سوگیری استقرایی رابطه‌ای قوی» تعمیم را بهتر می‌کند [41].</>,
            <><strong>توابع مشترک:</strong> همان توابع Message، Update و Readout برای همه عناصر گراف به کار می‌روند.</>,
            <><strong>آموزش انتها‌به‌انتها:</strong> پارامترها با backpropagation [48] روی کل معماری و همه نمونه‌های توابع مشترک بهینه می‌شوند.</>,
          ]}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Tag tone="teal">گراف متغیر</Tag>
          <Tag tone="blue">permutation-invariant</Tag>
          <Tag>انتشار محلی</Tag>
        </div>
      </div>
      <div className="stack" style={{ gap: 14, justifyContent: 'center' }}>
        <div className="eyebrow">APPLIED ELSEWHERE / §4</div>
        <div className="grid grid--2" style={{ gap: 10 }}>
          {[
            ['شیمی', 'خواص مولکولی [42]'],
            ['فیزیک', 'سیستم‌های گرانشی [43]'],
            ['زیست‌شناسی', 'برهم‌کنش پروتئین [44]'],
            ['شبکه اجتماعی', 'سیستم پیشنهاد [45]'],
          ].map(([k, v]) => (
            <div key={k} style={{ border: '1px solid var(--line)', padding: '10px 12px' }}>
              <div style={{ fontSize: 22, color: 'var(--text)' }}>{k}</div>
              <div style={{ fontSize: 17, color: 'var(--muted)', marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
        <div className="anno" style={{ fontSize: 19, borderTop: '1px solid var(--line)', paddingTop: 10, lineHeight: 1.9 }}>
          نکته مقاله: CNN و MLP برای گراف مناسب نیستند و به شبکه‌ای که در آن آموزش دیده‌اند گره می‌خورند.
        </div>
      </div>
    </div>
  </Slide>
);

export const SLIDES_A: SlideDef[] = [
  { id: 'title', section: 'opening', nav: 'اسلاید عنوان', render: S1 },
  { id: 'roadmap', section: 'opening', nav: 'نقشه ارائه', render: S2 },
  { id: 'why-model', section: 'problem', nav: 'چرا مدل‌سازی شبکه', render: S3 },
  { id: 'delay', section: 'problem', nav: 'دشواری تخمین تأخیر', render: S4 },
  { id: 'models', section: 'models', nav: 'سه خانواده مدل', render: S5 },
  { id: 'fluid', section: 'models', nav: 'خطای مدل سیال', render: S6 },
  { id: 'scenario', section: 'scenario', nav: 'سناریوی SDN', render: S7 },
  { id: 'topology-3d', section: 'scenario', nav: 'کاوشگر توپولوژی ۳بعدی', render: S8 },
  { id: 'gnn-basics', section: 'gnn', nav: 'GNN و پیام‌رسانی', render: S9 },
  { id: 'gnn-why', section: 'gnn', nav: 'چرایی GNN', render: S10 },
];

