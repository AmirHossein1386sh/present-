import { ArchitectureExplorer } from '../three/ArchitectureScene';
import { MessagePassingSimulator } from '../three/MessagePassingScene';
import { QueueLabExplorer } from '../three/QueueLabScene';
import { CdfChart, CdfLegend, IntensityChart } from '../components/charts';
import { DependencyDiagram } from '../components/diagrams';
import { Bullets, Eq, Figure, Metric, Panel, Slide, Tag } from '../components/ui';
import { TABLE1A, TABLE1B, TABLE2, TABLE3, fig5Series, fig6Series, fig8Series, fig9Series } from './data';
import type { SlideDef } from './types';

const S11 = () => (
  <Slide
    section="۰۶ · معماری TwinNet"
    title="TwinNet به‌عنوان یک جعبه سیاه"
    deck="ورودی مدل، یک «عکس لحظه‌ای» از وضعیت شبکه است؛ خروجی، تخمین معیارهای عملکرد هر جریان."
    citations={[
      { tag: '§2 · Fig. 2', text: 'Blackbox representation of TwinNet' },
      { tag: '§5', text: 'Network state snapshot → per-flow estimates' },
    ]}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, flex: 1, justifyContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 1fr', alignItems: 'center', gap: 16, maxWidth: 1220, width: '100%', alignSelf: 'center' }}>
        <div className="stack" style={{ gap: 10 }}>
          <div className="eyebrow">INPUT SNAPSHOT</div>
          {[
            ['توپولوژی شبکه', 'لینک‌ها و اتصال دستگاه‌ها'],
            ['ماتریس ترافیک مبدأ–مقصد', 'حجم بیت و بسته هر جفت'],
            ['سیاست مسیریابی و صف', 'مسیرها + پیکربندی صف هر پورت'],
          ].map(([t, s], i) => (
            <div key={t} style={{ border: '1px solid var(--line-strong)', background: 'rgba(21,28,39,0.6)', padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'baseline' }}>
              <span className="mono" style={{ fontSize: 17, color: 'var(--teal)' }}>0{i + 1}</span>
              <div>
                <div style={{ fontSize: 24 }}>{t}</div>
                <div style={{ fontSize: 17, color: 'var(--muted)', marginTop: 2 }}>{s}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--teal)', fontSize: 19 }}>
            <span>◄</span>
            <span className="mono" style={{ fontSize: 16, color: 'var(--muted)' }}>state</span>
          </div>
          <div
            style={{
              border: '1px solid rgba(83,214,208,0.5)',
              background: 'rgba(83,214,208,0.07)',
              padding: '14px 8px',
              textAlign: 'center',
              width: '100%',
            }}
          >
            <div className="mono" style={{ fontSize: 19, color: 'var(--teal)', letterSpacing: '0.06em' }}>TWINNET</div>
            <div style={{ fontSize: 16, color: 'var(--muted)', marginTop: 4 }}>GNN</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--teal)', fontSize: 19 }}>
            <span>◄</span>
            <span className="mono" style={{ fontSize: 16, color: 'var(--muted)' }}>delay</span>
          </div>
        </div>
        <div className="stack" style={{ gap: 10 }}>
          <div className="eyebrow">OUTPUT</div>
          <div style={{ border: '1px solid rgba(228,173,112,0.4)', background: 'rgba(228,173,112,0.06)', padding: '14px 16px' }}>
            <div style={{ fontSize: 17 }}>معیارهای عملکرد هر جریان</div>
            <div style={{ fontSize: 17, color: 'var(--muted)', marginTop: 4, lineHeight: 1.8 }}>
              هدف آموزش در این مقاله: تأخیر میانگین هر مسیر
            </div>
          </div>
          <div className="anno" style={{ fontSize: 17, lineHeight: 1.9 }}>
            معیارهای دیگر SLA مثل jitter و loss هم در محدوده هدف مدل‌سازی‌اند (§۱)؛ اما ارزیابی تجربی مقاله روی تأخیر
            میانگین مسیر متمرکز است.
          </div>
        </div>
      </div>
      <div className="grid grid--3" style={{ gap: 12, maxWidth: 1220, width: '100%', alignSelf: 'center' }}>
        {[
          ['ورودی', 'سه جزء وضعیت شبکه: توپولوژی، ماتریس ترافیک، و پیکربندی مسیریابی/صف.'],
          ['داخل مدل', 'گراف سه‌جزئی مسیر–صف–لینک با پیام‌رسانی تکراری؛ هیچ ویژگی دستی‌ساز دیگری لازم نیست.'],
          ['خروجی', 'تخمین در سطح مسیر؛ برای هر مسیر یک مقدار تأخیر میانگین.'],
        ].map(([k, v]) => (
          <div key={k} style={{ borderTop: '1px solid var(--line-strong)', paddingTop: 8 }}>
            <div style={{ fontSize: 17, color: 'var(--teal)', marginBottom: 4 }}>{k}</div>
            <p style={{ fontSize: 20, lineHeight: 1.85, color: 'var(--text-dim)' }}>{v}</p>
          </div>
        ))}
      </div>
      <div className="row" style={{ gap: 12, borderTop: '1px solid var(--line)', paddingTop: 14, maxWidth: 1220, width: '100%', alignSelf: 'center' }}>
        <span className="mono" style={{ fontSize: 17, color: 'var(--muted)' }}>ASSUMPTION</span>
        <p style={{ fontSize: 22, color: 'var(--text-dim)' }}>
          موتور فورواردینگ دستگاه‌ها ثابت و ایدئال فرض می‌شود؛ یعنی اثر سخت‌افزاری دیگری بر تأخیر صف‌ها وارد مدل نمی‌شود (§۵.۱).
        </p>
      </div>
    </div>
  </Slide>
);

const S12 = () => (
  <Slide
    section="۰۶ · معماری TwinNet"
    title="سه مؤلفه و یک وابستگی چرخه‌ای"
    deck="TwinNet سه عنصر شبکه را صریحاً در گراف مدل می‌کند: لینک، صف و مسیر. هر سه حالت پنهان برداری دارند و از هم اثر می‌گیرند."
    citations={[
      { tag: '§5.1–5.3 · Fig. 4', text: 'Schematic representation of the network model' },
      { tag: 'Eqs. 4–6', text: 'f_q · f_l · f_p' },
    ]}
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, flex: 1, minHeight: 0 }}>
      <div className="stack" style={{ gap: 14, justifyContent: 'center' }}>
        <div className="formula-set">
          <Eq no="4">h<sub>qi</sub> = f<sub>q</sub>( h<sub>p1</sub> … h<sub>pm</sub> ) , q<sub>i</sub> ∈ p<sub>k</sub></Eq>
          <Eq no="5">h<sub>lj</sub> = f<sub>l</sub>( h<sub>q1</sub> … h<sub>qm</sub> ) , q<sub>m</sub> ∈ L<sub>q</sub>(l<sub>j</sub>)</Eq>
          <Eq no="6">h<sub>pk</sub> = f<sub>p</sub>( h<sub>qk(0)</sub>, h<sub>lk(0)</sub>, … , h<sub>qk(|p|)</sub>, h<sub>lk(|p|)</sub> )</Eq>
        </div>
        <Bullets
          items={[
            <>حالت مسیر از همه صف‌ها و لینک‌هایی که طی می‌کند اثر می‌گیرد.</>,
            <>حالت لینک از صف‌هایی که به آن ترافیک تزریق می‌کنند.</>,
            <>حالت صف از همه مسیرهایی که از آن می‌گذرند.</>,
          ]}
        />
      </div>
      <div className="stack" style={{ gap: 12 }}>
        <div className="panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '22px 20px' }}>
          <div className="panel__label" style={{ marginBottom: 18 }}>چرخه وابستگی بین سه مؤلفه</div>
          <DependencyDiagram />
        </div>
        <div className="anno" style={{ fontSize: 19, lineHeight: 1.9 }}>
          تقریب مستقیم <span className="mono">f_q, f_l, f_p</span> دشوار است: دستگاه معادلات غیرخطی با متغیرهای
          پنهان، وابستگی متقابل و ابعاد حالت بسیار بزرگ. GNN به‌عنوان تقریب‌زننده روی داده‌های گرافی این توابع را
          می‌آموزد [41,49].
        </div>
      </div>
    </div>
  </Slide>
);

const S13 = () => (
  <Slide
    section="۰۶ · معماری TwinNet"
    title="ویژگی‌های اولیه و مقداردهی حالت‌ها"
    deck="حالت‌های پنهان با بردارهای ویژگی مقداردهی می‌شوند و با صفر تا اندازه هدف پد می‌شوند. اندازه بردار، پارامتر قابل تنظیم مدل است."
    citations={[
      { tag: '§5.2–5.3', text: 'Initial features x_l , x_q , x_p · zero-padding' },
      { tag: '§6.2', text: 'بردار ۳۲ عضوی برای همه حالت‌های پنهان' },
    ]}
  >
    <div className="grid grid--3" style={{ flex: 1, alignContent: 'stretch' }}>
      {[
        {
          tone: '#53d6d0',
          label: 'PATHS · x_p',
          title: 'مسیر',
          rows: ['حجم ترافیک به بیت', 'حجم ترافیک به بسته'],
          note: 'ترافیک هر جفت مبدأ–مقصد، تنها ویژگی اولیه مسیر است.',
        },
        {
          tone: '#8499ff',
          label: 'QUEUES · x_q',
          title: 'صف',
          rows: ['اندازه بافر', 'ترتیب اولویت (one-hot)', 'وزن — فقط WFQ و DRR'],
          note: 'وزن صف تنها وقتی معنا دارد که سیاست زمان‌بندی وزن‌دار باشد.',
        },
        {
          tone: '#e4ad70',
          label: 'LINKS · x_l',
          title: 'لینک',
          rows: ['ظرفیت لینک', 'سیاست زمان‌بندی (one-hot)'],
          note: 'سیاست از پورت خروجی‌ای گرفته می‌شود که ترافیک را به لینک تزریق می‌کند.',
        },
      ].map((c) => (
        <div key={c.label} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="mono" style={{ fontSize: 17, color: c.tone }}>{c.label}</div>
          <h3 style={{ fontSize: 22 }}>{c.title}</h3>
          <div style={{ height: 1, background: 'var(--line)' }} />
          <div className="stack" style={{ gap: 8 }}>
            {c.rows.map((r) => (
              <div key={r} style={{ display: 'flex', gap: 8, fontSize: 22, color: 'var(--text-dim)', lineHeight: 1.7 }}>
                <span style={{ color: c.tone, fontSize: 16, paddingTop: 5 }}>■</span>
                {r}
              </div>
            ))}
          </div>
          <p className="anno" style={{ fontSize: 17, marginTop: 'auto' }}>{c.note}</p>
        </div>
      ))}
    </div>
    <div className="row" style={{ gap: 20, alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 14 }}>
      <div className="formula-set" style={{ flex: 1 }}>
        <Eq>h<sup>0</sup> = [ x , 0 … 0 ]</Eq>
      </div>
      <p className="anno" style={{ fontSize: 19, flex: 1.4, lineHeight: 1.9 }}>
        پد صفر، بردارهای کوتاه را به بعد ثابت مدل می‌رساند. در آزمایش‌های مقاله، بعد همه حالت‌ها{' '}
        <span className="mono" style={{ color: 'var(--text)' }}>32</span> است.
      </p>
    </div>
  </Slide>
);

const S14 = () => (
  <Slide
    layout="immersive"
    section="۰۶ · معماری TwinNet"
    title="کاوشگر معماری سه‌بعدی"
    deck="سه لایه گراف TwinNet: مسیرها، صف‌ها و لینک‌ها. هر عنصر را انتخاب کنید تا نقش، ویژگی‌های اولیه و رابطه‌اش را ببینید."
    citations={[
      { tag: '§5.2–5.4 · Fig. 4', text: 'سه مؤلفه و روابطشان' },
      { tag: 'Algorithm 1', text: 'ترتیب تبادل پیام بین سه نوع عنصر' },
    ]}
  >
    <ArchitectureExplorer />
  </Slide>
);

const S15 = () => (
  <Slide
    section="۰۷ · پیام‌رسانی"
    title="الگوریتم ۱: معماری داخلی TwinNet"
    deck="الگوریتم، چرخه وابستگی سه مؤلفه را با یک پیام‌رسانی سه‌مرحله‌ای تکراری حل می‌کند."
    citations={[
      { tag: '§5.4 · Algorithm 1', text: 'Internal architecture of TwinNet' },
      { tag: '§5.4', text: 'RNN برای دنباله‌ها · GRU برای صف · readout تمام‌متصل' },
    ]}
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 24, flex: 1, minHeight: 0 }}>
      <div className="code" style={{ fontSize: 22, lineHeight: 1.85, padding: '14px 16px' }}>
        <div className="c">Input: L, Q, P, x_q, x_l, x_p</div>
        <div className="c">Output: h^T_q, h^T_l, h^T_p, ŷ_p</div>
        <div>&nbsp;</div>
        <div><span className="k">1:</span> for each l ∈ L do h⁰_l ← [x_l , 0…0]</div>
        <div><span className="k">2:</span> for each q ∈ Q do h⁰_q ← [x_q , 0…0]</div>
        <div><span className="k">3:</span> for each p ∈ P do h⁰_p ← [x_p , 0…0]</div>
        <div><span className="k">4:</span> for t = 0 to T-1 do</div>
        <div><span className="k">5:</span> &nbsp; for each p ∈ P do</div>
        <div><span className="k">6:</span> &nbsp; &nbsp; for each q, l ∈ p do</div>
        <div><span className="k">7:</span> &nbsp; &nbsp; &nbsp; h^t_p ← <span className="b">RNN_p</span>(h^t_p , [h^t_q , h^t_l])</div>
        <div><span className="k">8:</span> &nbsp; &nbsp; m̃^t+1_p ← h^t_p</div>
        <div><span className="k">9:</span> &nbsp; &nbsp; h^t+1_p ← m̃^t_p</div>
        <div><span className="k">10:</span> &nbsp; for each q ∈ Q do</div>
        <div><span className="k">11:</span> &nbsp; &nbsp; M^t+1_q ← Σ_{'{p∈Qp(q)}'} m̃^t+1_p,q</div>
        <div><span className="k">12:</span> &nbsp; &nbsp; h^t+1_q ← <span className="v">U_q</span>(h^t_q , M̃^t+1_q)</div>
        <div><span className="k">13:</span> &nbsp; &nbsp; m̃^t+1_q ← h^t+1_q</div>
        <div><span className="k">14:</span> &nbsp; for each l ∈ L do</div>
        <div><span className="k">15:</span> &nbsp; &nbsp; for each q ∈ Lq(l) do</div>
        <div><span className="k">16:</span> &nbsp; &nbsp; &nbsp; h^t_l ← <span className="b">RNN_l</span>(h^t_l , m̃^t+1_q)</div>
        <div><span className="k">17:</span> &nbsp; &nbsp; h^t+1_l ← h^t_l</div>
        <div><span className="k">18:</span> ŷ_p ← <span className="v">F_p</span>(h_p)</div>
      </div>
      <div className="stack" style={{ gap: 12, justifyContent: 'center' }}>
        {[
          ['مرحله ۱ — مسیر', 'خواندن صف‌ها و لینک‌های مسیر با RNN_p (خط ۷).', '#53d6d0'],
          ['مرحله ۲ — صف', 'تجمیع جمع عنصری مسیرها (خط ۱۱) و به‌روزرسانی با GRU (خط ۱۲).', '#8499ff'],
          ['مرحله ۳ — لینک', 'خواندن صف‌های تغذیه‌کننده با RNN_l (خط ۱۶).', '#e4ad70'],
        ].map(([t, b, c]) => (
          <div key={t} className="panel panel--quiet" style={{ padding: '11px 14px' }}>
            <div style={{ fontSize: 22, color: c, marginBottom: 3 }}>{t}</div>
            <p style={{ fontSize: 20, lineHeight: 1.85 }}>{b}</p>
          </div>
        ))}
        <div className="anno" style={{ fontSize: 17, lineHeight: 1.9 }}>
          اجرای این حلقه برای <span className="mono" style={{ color: 'var(--text)' }}>T</span> تکرار، حالت‌ها را به
          مقدار پایدار نزدیک می‌کند [27].
        </div>
      </div>
    </div>
  </Slide>
);

const S16 = () => (
  <Slide
    layout="immersive"
    section="۰۷ · پیام‌رسانی"
    title="شبیه‌ساز پیام‌رسانی TwinNet"
    deck="گام‌به‌گام جلو بروید و ببینید اطلاعات در کدام جهت حرکت می‌کند. هر گام متناظر خطی از الگوریتم ۱ است."
    citations={[
      { tag: 'Algorithm 1', text: 'خطوط ۱ تا ۱۸' },
      { tag: '§5.4', text: 'سه مرحله تبادل پیام بین عناصر ناهمگون' },
    ]}
  >
    <MessagePassingSimulator />
  </Slide>
);

const S17 = () => (
  <Slide
    section="۰۷ · پیام‌رسانی"
    title="چرا RNN، چرا GRU، چرا Readout؟"
    deck="انتخاب‌های معماری از ساختار مسئله می‌آیند: ترتیب صف‌ها مهم است، همگرایی لازم است و خروجی در سطح مسیر است."
    citations={[
      { tag: '§5.4', text: 'RNN_p · RNN_l · U_q (GRU) · F_p (FC + SELU)' },
      { tag: '[50] [51] [54]', text: 'GRU · SELU · قطر گراف ≈ log(N)' },
    ]}
  >
    <div className="grid grid--3" style={{ gap: 16, flex: 1, alignContent: 'center' }}>
      <Panel label="RNN برای دنباله‌ها">
        <p style={{ fontSize: 22, lineHeight: 1.95, marginBottom: 10 }}>
          ترتیب صف‌ها و لینک‌های یک مسیر مهم است: بسته‌ای که در یک صف افت می‌کند به لینک و صف بعدی نمی‌رسد. پس
          تجمیع ساده کافی نیست و RNN دنباله را می‌خواند (خط ۷).
        </p>
        <p style={{ fontSize: 22, lineHeight: 1.95 }}>
          برای لینک هم RNN جداگانه‌ای ترتیب صف‌های متصل را حفظ می‌کند تا رفتار سیاست صف (مثل اولویت) مدل شود (خط ۱۶).
        </p>
        <div className="mono" style={{ fontSize: 17, color: 'var(--teal)', marginTop: 10 }}>
          ORDER MATTERS
        </div>
      </Panel>
      <Panel label="GRU برای به‌روزرسانی صف">
        <p style={{ fontSize: 22, lineHeight: 1.95, marginBottom: 10 }}>
          تنها تابعی که انتساب مستقیم نیست، به‌روزرسانی صف است: یک Gated Recurrent Unit. هدف، آسان‌کردن همگرایی
          الگوریتم تکراری است [50].
        </p>
        <div className="formula-set" style={{ borderColor: 'rgba(132,153,255,0.35)' }}>
          <Eq>h_q ← GRU( h_q , M_q )</Eq>
        </div>
        <p className="anno" style={{ fontSize: 17, marginTop: 8 }}>
          بقیه توابع message و update به‌صورت انتساب مستقیم پیاده شده‌اند تا معماری ساده بماند.
        </p>
      </Panel>
      <Panel label="Readout در سطح مسیر">
        <p style={{ fontSize: 22, lineHeight: 1.95, marginBottom: 10 }}>
          تابع F_p روی حالت نهایی هر مسیر جداگانه اجرا می‌شود؛ یک شبکه تمام‌متصل با فعال‌سازی SELU [51]. خروجی،
          تأخیر میانگین همان مسیر است.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <Tag tone="teal">T = 8</Tag>
          <Tag tone="blue">hidden = 32</Tag>
          <Tag>SELU</Tag>
        </div>
        <p className="anno" style={{ fontSize: 17, marginTop: 10, lineHeight: 1.9 }}>
          T باید با قطر شبکه متناسب باشد؛ قطر شبکه‌های واقعی تقریباً با log(N) رشد می‌کند [54].
        </p>
      </Panel>
    </div>
    <div className="row" style={{ gap: 16, alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 12 }}>
      <span className="mono" style={{ fontSize: 17, color: 'var(--muted)' }}>FLEXIBILITY</span>
      <p style={{ fontSize: 22, color: 'var(--text-dim)' }}>
        نگاشت مستقیم مسیرهای حاصل از مسیریابی به عملیات پیام‌رسانی، مدل را برای هر مسیریابی و هر سیاست صف (حتی
        چند صف با QoS) منعطف می‌کند.
      </p>
    </div>
  </Slide>
);

const S18 = () => (
  <Slide
    section="۰۸ · پیاده‌سازی"
    title="پروتوتایپ و مجموعه داده آموزش"
    deck="داده برچسب‌دار از شبیه‌ساز بسته‌ای می‌آید. هر نمونه یک سناریوی کامل شبکه است: توپولوژی، ماتریس ترافیک، مسیریابی و پیکربندی صف."
    citations={[
      { tag: '§6.1–6.2', text: 'Simulation setup · dataset · hyperparameters' },
      { tag: '[37] [31] [53] [52]', text: 'OMNeT++ 5.5.1 · روش تولید TM · سقف افت ۳٪ · کد و داده عمومی' },
    ]}
  >
    <div className="split-60" style={{ gap: 22 }}>
      <div className="stack" style={{ gap: 12 }}>
        <div className="grid grid--2" style={{ gap: 12 }}>
          {[
            ['شبیه‌ساز', 'OMNeT++ v5.5.1'],
            ['فریم‌ورک ML', 'TensorFlow'],
            ['نمونه آموزش', '100k برای هر شبکه'],
            ['شبکه‌های آموزش', 'NSFNET · GEANT'],
          ].map(([k, v]) => (
            <div key={k} style={{ border: '1px solid var(--line)', padding: '10px 12px' }}>
              <div style={{ fontSize: 17, color: 'var(--muted)', marginBottom: 3 }}>{k}</div>
              <div style={{ fontSize: 24, fontFamily: 'var(--font-mono)', direction: 'ltr', textAlign: 'right' }}>{v}</div>
            </div>
          ))}
        </div>
        <Panel label="تولید داده" quiet style={{ padding: '12px 16px' }}>
          <Bullets
            items={[
              <>ماتریس ترافیک طبق روش [31]؛ پوشش بار کم تا بارگذاری شدید.</>,
              <>TMها طوری ساخته می‌شوند که افت بسته حداکثر ۳٪ باشد [53].</>,
              <>هر جریان مبدأ–مقصد تگ ToS تصادفی می‌گیرد: <span className="mono">ToS ∈ [0–9]</span>.</>,
              <>هر گره: سیاست صف تصادفی، تعداد صف تصادفی، اندازه صف تصادفی، و وزن‌های تصادفی برای WFQ/DRR.</>,
              <>نگاشت ToS به صف به ترتیب اولویت نزولی و با مؤلفه تصادفی؛ ToS کوچک‌تر = اولویت بالاتر.</>,
            ]}
          />
        </Panel>
      </div>
      <div className="stack" style={{ gap: 12 }}>
        <div className="code" style={{ fontSize: 22 }}>
          <div className="c"># Hyperparameters · §6.2</div>
          <div>hidden_dim  = <span className="v">32</span></div>
          <div>iterations  = <span className="v">8</span>   <span className="c"># T</span></div>
          <div>loss        = <span className="b">MSE</span></div>
          <div>optimizer   = <span className="b">Adam</span></div>
          <div>lr          = <span className="v">0.001</span></div>
          <div>lr_decay    = <span className="v">0.6</span> / <span className="v">80k</span> steps</div>
          <div>L2_lambda   = <span className="v">0.1</span></div>
          <div>readout     = <span className="b">FC + SELU</span></div>
        </div>
        <div className="anno" style={{ fontSize: 17, lineHeight: 1.9 }}>
          برچسب هر نمونه: تأخیر میانگین هر بسته، اندازه‌گیری‌شده روی هر مسیر مبدأ–مقصد در شبیه‌ساز.
          <br />
          انتخاب ابرپارامترها بر پایه آزمایش‌های مقدماتی انجام شده است.
        </div>
      </div>
    </div>
  </Slide>
);

const S19 = () => (
  <Slide
    layout="immersive"
    section="۰۸ · پیاده‌سازی"
    title="آزمایشگاه زمان‌بندی صف"
    deck="چهار سیاست پشتیبانی‌شده در مقاله را مقایسه کنید: FIFO، Strict Priority، WFQ و DRR. بسته‌ها مطابق رفتار واقعی سیاست سرویس می‌شوند."
    citations={[
      { tag: '§2, §6.1.2', text: 'FIFO · Strict Priority · WFQ · DRR · ToS → queue mapping' },
      { tag: '§8.3', text: 'اثر پیکربندی صف بر عملکرد شبکه' },
    ]}
  >
    <QueueLabExplorer />
  </Slide>
);

const S20 = () => (
  <Slide
    section="۰۹ · ارزیابی"
    title="معیارهای ارزیابی"
    deck="چهار معیار، دو مطلق و دو نسبی. مقاله روی MAPE تمرکز می‌کند چون به واحد تأخیر وابسته نیست."
    citations={[
      { tag: '§7.2', text: 'MSE · MAE · MAPE · R² — پیروی از [55]' },
      { tag: '§7.1', text: 'Baselines: MLP [30] و RouteNet [31]' },
    ]}
  >
    <div className="split-60" style={{ gap: 24 }}>
      <div className="grid grid--2" style={{ gap: 12, alignContent: 'center' }}>
        {[
          ['MSE', 'Mean Squared Error', 'میانگین مربع خطا؛ جریمه خطاهای بزرگ بیشتر.', '#8499ff'],
          ['MAE', 'Mean Absolute Error', 'میانگین قدر مطلق خطا؛ همان واحد تأخیر.', '#8499ff'],
          ['MAPE', 'Mean Abs. Percentage Error', 'خطای نسبی، مستقل از واحد. معیار اصلی مقایسه در مقاله.', '#53d6d0'],
          ['R²', 'Coefficient of Determination', 'سهم واریانس توضیح‌داده‌شده؛ ۱ یعنی برازش کامل.', '#e4ad70'],
        ].map(([abbr, full, desc, color]) => (
          <div key={abbr} className="panel" style={{ padding: '14px 16px' }}>
            <div className="mono" style={{ fontSize: 17, color }}>{abbr}</div>
            <div style={{ fontSize: 17, color: 'var(--muted)', direction: 'ltr', textAlign: 'right', marginBottom: 8 }}>{full}</div>
            <p style={{ fontSize: 20, lineHeight: 1.85 }}>{desc}</p>
          </div>
        ))}
      </div>
      <div className="stack" style={{ gap: 14, justifyContent: 'center' }}>
        <Panel label="دو مدل مرجع" style={{ padding: '14px 16px' }}>
          <div className="stack" style={{ gap: 12 }}>
            <div>
              <div style={{ fontSize: 24, marginBottom: 3 }}>MLP</div>
              <p style={{ fontSize: 20, lineHeight: 1.85 }}>
                بر پایه [30]؛ ورودی: ماتریس ترافیک و پیکربندی صف و لینک. چهار لایه: ورودی، خروجی و دو لایه پنهان
                تمام‌متصل.
              </p>
            </div>
            <div style={{ height: 1, background: 'var(--line)' }} />
            <div>
              <div style={{ fontSize: 24, marginBottom: 3 }}>RouteNet</div>
              <p style={{ fontSize: 20, lineHeight: 1.85 }}>
                مدل گرافی [31] با پیام‌رسانی دومرحله‌ای بین لینک‌ها و مسیرها. نقطه مقایسه طبیعی برای TwinNet.
              </p>
            </div>
          </div>
        </Panel>
        <div className="anno" style={{ fontSize: 17, lineHeight: 1.9 }}>
          استفاده از هر چهار معیار، تصویر کامل‌تری از عملکرد می‌دهد؛ اما MAPE به‌خاطر نسبی‌بودن، مقایسه بین سناریوها
          و مدل‌ها را ممکن می‌کند.
        </div>
      </div>
    </div>
  </Slide>
);

const S21 = () => (
  <Slide
    layout="data"
    section="۰۹ · ارزیابی"
    title="دقت در شبکه‌های دیده‌شده و یک شبکه دیده‌نشده"
    deck="مقایسه TwinNet با دو مدل مرجع روی ۱۰۰ هزار نمونه از هر توپولوژی. GBN هرگز در آموزش هیچ‌یک از مدل‌ها نبوده است."
    citations={[
      { tag: '§7.3 · Table 1', text: 'Performance metrics comparison' },
      { tag: 'Fig. 5', text: 'CDF خطای نسبی سه توپولوژی' },
    ]}
  >
    <div className="split-60" style={{ gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
        <div className="panel" style={{ padding: '10px 12px' }}>
          <div className="panel__label" style={{ marginBottom: 4 }}>{TABLE1A.caption}</div>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ fontFamily: 'var(--font-fa)', width: 92 }}>مدل</th>
                <th style={{ fontFamily: 'var(--font-fa)', width: 92 }}>شبکه</th>
                {['MAPE', 'MSE', 'MAE', 'R²'].map((h) => (
                  <th key={h} style={{ fontSize: 16 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE1A.rows.flatMap((r) => [
                <tr key={`${r.model}-n`} className={r.best ? 'is-best' : ''}>
                  <td className="rowhead">{r.model}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 16 }}>NSFNET</td>
                  {r.nsfnet.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>,
                <tr key={`${r.model}-g`} className={r.best ? 'is-best' : ''}>
                  <td className="rowhead" style={{ color: 'var(--muted)' }}>↳</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 16 }}>GEANT</td>
                  {r.geant.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>,
              ])}
            </tbody>
          </table>
        </div>
        <div className="panel" style={{ padding: '10px 12px' }}>
          <div className="panel__label" style={{ marginBottom: 4 }}>{TABLE1B.caption}</div>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ fontFamily: 'var(--font-fa)' }}>مدل</th>
                {['MAPE', 'MSE', 'MAE', 'R²'].map((h) => (
                  <th key={h} style={{ fontSize: 16 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE1B.rows.map((r) => (
                <tr key={r.model} className={r.best ? 'is-best' : ''}>
                  <td className="rowhead">{r.model}</td>
                  {r.values.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="anno" style={{ fontSize: 16, lineHeight: 1.85 }}>
          MAPE در جدول‌های مقاله به‌صورت کسر چاپ شده است: 0.033 یعنی ۳٫۳٪. اعداد همان‌طور که در PDF آمده نقل شده‌اند.
        </div>
      </div>
      <div className="stack" style={{ gap: 10, minHeight: 0 }}>
        <Figure title="CDF خطای نسبی" fig="FIG. 5 · p. 7" source="§6.2" schematic caption="شکل منحنی شماتیک؛ MAPE از متن بخش ۶.۲." style={{ flex: 1, minHeight: 0 }}>
          <div style={{ padding: '8px 12px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, minHeight: 0 }}>
              <CdfChart series={fig5Series} xMax={20} />
            </div>
            <div style={{ paddingBottom: 6 }}>
              <CdfLegend series={fig5Series} />
            </div>
          </div>
        </Figure>
        <div className="grid grid--2" style={{ gap: 10 }}>
          <Metric value="3.3%" label="MAPE روی GBN — شبکه دیده‌نشده (Table 1b)" />
          <Metric value="0.976" label="R² روی GBN" tone="blue" />
        </div>
        <div className="anno" style={{ fontSize: 16, lineHeight: 1.8 }}>
          بخش ۶.۲ از CDF شکل ۵ اعداد ۲٫۵۹٪ (NSFNET)، ۳٫۰۱٪ (GEANT) و ۳٫۸۸٪ (GBN) را گزارش می‌کند، در حالی که
          جدول ۱ اعداد ۳٫۳٪، ۳٫۹٪ و ۳٫۴٪ را دارد. این اختلاف در خود مقاله وجود دارد و ما آن را تغییر نداده‌ایم.
        </div>
      </div>
    </div>
  </Slide>
);

const S22 = () => (
  <Slide
    layout="data"
    section="۰۹ · ارزیابی"
    title="تعمیم به ۱۰۶ توپولوژی واقعی دیده‌نشده"
    deck="مدل فقط با NSFNET و GEANT آموزش دیده و روی ۱۰۶ شبکه واقعی از Internet Topology Zoo آزمون شده است. هیچ‌کدام در آموزش نبوده‌اند."
    citations={[
      { tag: '§7.4 · Fig. 6 · Table 2', text: 'Generalization over 106 real-world topologies' },
      { tag: '[29] [41,49]', text: 'Internet Topology Zoo · توان تعمیم GNN' },
    ]}
  >
    <div className="split-60" style={{ gap: 20 }}>
      <Figure title="CDF خطای نسبی روی ۱۰۶ توپولوژی" fig="FIG. 6 · p. 8" source="§7.4" schematic caption="منحنی شماتیک؛ MAPEها از متن و جدول ۲.">
        <div style={{ padding: '8px 12px', height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, minHeight: 0 }}>
            <CdfChart series={fig6Series} xMax={100} />
          </div>
          <div style={{ paddingBottom: 6 }}>
            <CdfLegend series={fig6Series} />
          </div>
        </div>
      </Figure>
      <div className="stack" style={{ gap: 12, minHeight: 0 }}>
        <div className="panel" style={{ padding: '10px 14px' }}>
          <div className="panel__label" style={{ marginBottom: 6 }}>Table 2 — TOPOLOGY ZOO</div>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ fontFamily: 'var(--font-fa)' }}>مدل</th>
                {['MAPE', 'MSE', 'MAE', 'R²'].map((h) => (
                  <th key={h} style={{ fontSize: 16 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE2.map((r) => (
                <tr key={r.model} className={r.best ? 'is-best' : ''}>
                  <td className="rowhead">{r.model}</td>
                  <td>{r.mape}</td>
                  <td>{r.mse}</td>
                  <td>{r.mae}</td>
                  <td>{r.r2}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="row" style={{ gap: 12 }}>
          <Metric value="3.8%" label="MAPE — ۱۰۶ توپولوژی دیده‌نشده" />
          <Metric value="0.966" label="R²" tone="blue" />
        </div>
        <p className="body-text" style={{ fontSize: 22, lineHeight: 1.95 }}>
          دو مدل مرجع در همین سناریو MAPE بالای ۷۰٪ دارند: MLP برابر ۸۵٪ و RouteNet برابر ۶۴٪. تغییر خطا بین
          توپولوژی‌ها کم است (حدود ۰٫۸٪ MAPE بین بهترین و بدترین توپولوژی).
        </p>
        <div className="anno" style={{ fontSize: 16, lineHeight: 1.85, borderTop: '1px solid var(--line)', paddingTop: 8 }}>
          توجه: بخش ۷.۴ و چکیده ۳٫۸٪ را گزارش می‌کنند، اما فهرست مشارکت‌ها در بخش ۱ عدد ۴٫۵٪ را ذکر می‌کند. هر دو
          همان‌طور که در مقاله آمده‌اند.
        </div>
      </div>
    </div>
  </Slide>
);

const S23 = () => (
  <Slide
    section="۰۹ · ارزیابی"
    title="خطا و شدت ترافیک"
    deck="خطا در شبکه‌های شلوغ بیشتر است. مقاله این را با تحلیل همبستگی بررسی می‌کند و دو عدد میانگین می‌دهد."
    citations={[
      { tag: '§7.4 · Fig. 7', text: 'Correlation matrix: topology size, traffic intensity, path length, MAPE' },
      { tag: '§7.4', text: 'بار کم ۱٫۵٪ · ازدحام بالا ۵٫۳٪' },
    ]}
  >
    <div className="split-60" style={{ gap: 24 }}>
      <Figure title="خطای میانگین در دو انتهای بار" fig="FIG. 7 (متن)" source="§7.4" caption="خط بین دو نقطه شماتیک است؛ دو مقدار از متن مقاله‌اند.">
        <div style={{ padding: '14px 16px', height: '100%' }}>
          <div style={{ height: '100%', minHeight: 0 }}>
            <IntensityChart />
          </div>
        </div>
      </Figure>
      <div className="stack" style={{ gap: 16, justifyContent: 'center' }}>
        <Metric value="1.5%" label="میانگین خطا در شبکه‌های با ترافیک بسیار کم" />
        <Metric value="5.3%" label="میانگین خطا در ازدحام بالا" tone="amber" />
        <p className="body-text" style={{ fontSize: 22, lineHeight: 1.95 }}>
          این نتیجه با آزمایش‌های قبلی هم‌خوان است: دقت مدل در نمونه‌های شبکه‌های به‌شدت شلوغ کمی کمتر می‌شود.
        </p>
        <div className="anno" style={{ fontSize: 17, lineHeight: 1.9, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
          ماتریس همبستگی شکل ۷ شامل اندازه توپولوژی، شدت ترافیک، طول مسیر و MAPE است. مقادیر عددی ماتریس در متن PDF
          قابل استخراج نیست، پس فقط جهت رابطه و دو میانگین گزارش‌شده آورده شده است.
        </div>
      </div>
    </div>
  </Slide>
);

const S24 = () => (
  <Slide
    section="۰۹ · ارزیابی"
    title="ترافیک واقعی، بدون آموزش دوباره"
    deck="مدل آموزش‌دیده روی ترافیک مصنوعی، روی ترافیک واقعی SNDlib و الگوهای ورود بسته MAWI آزمون می‌شود."
    citations={[
      { tag: '§7.5 · Fig. 8 · Table 3', text: 'Real traffic evaluation' },
      { tag: '[56] [57] [58]', text: 'SNDlib · MAWI SamplePoint-F (Oct. 2020) · توزیع ToS یک ISP واقعی' },
    ]}
  >
    <div className="split-60" style={{ gap: 18 }}>
      <div className="stack" style={{ gap: 10, minHeight: 0, height: '100%' }}>
        <div className="row" style={{ gap: 10, flex: 1, minHeight: 0 }}>
          <Figure title="CDF با ترافیک واقعی" fig="FIG. 8" source="§7.5" schematic caption="شماتیک؛ MAPE از متن." style={{ flex: 1, minHeight: 0 }}>
            <div style={{ padding: '6px 10px', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, minHeight: 0 }}>
                <CdfChart series={fig8Series} xMax={30} />
              </div>
              <div className="legend" style={{ fontSize: 16, gap: '2px 10px', paddingBottom: 4 }}>
                {fig8Series.map((s) => (
                  <span key={s.name}>
                    <i style={{ background: s.color, width: 10 }} />
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </Figure>
          <Figure title="۱۰۶ توپولوژی + ترافیک واقعی" fig="FIG. 9" source="§7.5" schematic caption="شماتیک؛ داده جدول ۳." style={{ flex: 1, minHeight: 0 }}>
            <div style={{ padding: '6px 10px', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, minHeight: 0 }}>
                <CdfChart series={fig9Series} xMax={100} />
              </div>
              <div className="legend" style={{ fontSize: 16, gap: '2px 10px', paddingBottom: 4 }}>
                {fig9Series.map((s) => (
                  <span key={s.name}>
                    <i style={{ background: s.color, width: 10 }} />
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </Figure>
        </div>
        <div className="anno" style={{ fontSize: 16, lineHeight: 1.8 }}>
          سه توپولوژی GBN (NOBEL)، GEANT و ABILENE از SNDlib؛ دو توپولوژی تازه و ماتریس‌های ترافیکی کاملاً متفاوت با
          آموزش.
        </div>
      </div>
      <div className="stack" style={{ gap: 10, minHeight: 0 }}>
        <div className="panel" style={{ padding: '10px 14px' }}>
          <div className="panel__label" style={{ marginBottom: 6 }}>Table 3 — REALISTIC TRAFFIC</div>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ fontFamily: 'var(--font-fa)' }}>مدل</th>
                {['MAPE', 'MSE', 'MAE', 'R²'].map((h) => (
                  <th key={h} style={{ fontSize: 16 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE3.map((r) => (
                <tr key={r.model} className={r.best ? 'is-best' : ''}>
                  <td className="rowhead">{r.model}</td>
                  <td>{r.mape}</td>
                  <td>{r.mse}</td>
                  <td>{r.mae}</td>
                  <td>{r.r2}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid grid--3" style={{ gap: 8 }}>
          {[
            ['5.6%', 'ABILENE'],
            ['7.1%', 'GEANT'],
            ['8.9%', 'GBN'],
          ].map(([v, k]) => (
            <div key={k} style={{ border: '1px solid var(--line)', padding: '8px 10px' }}>
              <div className="mono" style={{ fontSize: 19, color: 'var(--teal)' }}>{v}</div>
              <div style={{ fontSize: 16, color: 'var(--muted)' }}>{k}</div>
            </div>
          ))}
        </div>
        <p className="body-text" style={{ fontSize: 20, lineHeight: 1.9 }}>
          MAPE از ۳٫۹٪ با ترافیک مصنوعی به بازه ۵٫۶٪ تا ۸٫۹٪ با ترافیک واقعی می‌رسد. روی ۱۰۶ توپولوژی با ترافیک
          واقعی، TwinNet به MAPE ۷٫۱٪ و R² ۰٫۹۹۲ می‌رسد.
        </p>
        <div className="anno" style={{ fontSize: 16 }}>
          فهرست مشارکت‌ها در بخش ۱ عدد ۷٫۲٪ را برای traceهای واقعی ذکر می‌کند؛ جدول ۳ عدد ۷٫۱٪ (0.071) را دارد.
        </div>
      </div>
    </div>
  </Slide>
);

const S25 = () => (
  <Slide
    section="۰۹ · ارزیابی"
    title="سرعت: میلی‌ثانیه در برابر ساعت"
    deck="هزینه استنتاج TwinNet با تعداد گره، صف و لینک رشد می‌کند، نه با تعداد بسته‌ها. همین ویژگی آن را برای بهینه‌سازی عملی می‌کند."
    citations={[
      { tag: '§7.6', text: 'Speed and scalability · single-thread 4 GHz CPU' },
      { tag: 'Fig. 5 · §7.4', text: 'زمان اجرا در شبکه‌های کوچک و بزرگ Topology Zoo' },
    ]}
  >
    <div className="split-60" style={{ gap: 26 }}>
      <div className="stack" style={{ gap: 18, justifyContent: 'center' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>AVERAGE EXECUTION TIME / SAMPLE</div>
          <div style={{ display: 'flex', gap: 30 }}>
            <Metric value="42" unit="ms" label="TwinNet — شبکه ۱۰ تا ۱۵ گره" />
            <Metric value="145" unit="ms" label="TwinNet — شبکه ۸۵ تا ۹۵ گره" tone="blue" />
          </div>
        </div>
        <div style={{ height: 1, background: 'var(--line)' }} />
        <div style={{ display: 'flex', gap: 30 }}>
          <Metric value="71" unit="s" label="OMNeT++ — شبکه ۱۰ تا ۱۵ گره" tone="amber" />
          <Metric value="1h 10m" label="OMNeT++ — شبکه ۸۵ تا ۹۵ گره" tone="amber" />
        </div>
      </div>
      <div className="stack" style={{ gap: 12, justifyContent: 'center' }}>
        <Panel label="چرا این تفاوت؟" style={{ padding: '14px 16px' }}>
          <p style={{ fontSize: 22, lineHeight: 1.95 }}>
            شبیه‌ساز بسته‌ای باید هر بسته را شبیه‌سازی کند؛ مثلاً چند میلیون بسته در ثانیه روی یک لینک ۱۰ گیگابیتی.
            هزینه TwinNet مستقل از تعداد بسته‌ها است.
          </p>
        </Panel>
        <Panel label="هزینه واقعی بهینه‌سازی" quiet style={{ padding: '12px 16px' }}>
          <p style={{ fontSize: 22, lineHeight: 1.95 }}>
            اعداد بالا هزینه هر نمونه است. یک بهینه‌ساز صدها یا هزاران ترکیب مسیریابی و صف را بررسی می‌کند؛ بنابراین
            اختلاف چند مرتبه‌ای بر زمان کل تصمیم اثر مستقیم دارد.
          </p>
        </Panel>
        <div className="anno" style={{ fontSize: 17, lineHeight: 1.85 }}>
          آزمایش روی یک فرایند تک‌رشته‌ای با CPU 4GHz. مقاله می‌گوید شتاب‌دهی GPU/TPU می‌تواند این زمان‌ها را به‌شدت
          کم کند [59] — این یک امکان است، نه نتیجه اندازه‌گیری‌شده در مقاله.
        </div>
      </div>
    </div>
  </Slide>
);

export const SLIDES_B: SlideDef[] = [
  { id: 'blackbox', section: 'twin', nav: 'TwinNet به‌عنوان جعبه سیاه', render: S11 },
  { id: 'components', section: 'twin', nav: 'سه مؤلفه و وابستگی', render: S12 },
  { id: 'features', section: 'twin', nav: 'ویژگی‌های اولیه', render: S13 },
  { id: 'arch-3d', section: 'twin', nav: 'کاوشگر معماری ۳بعدی', render: S14 },
  { id: 'algorithm', section: 'mp', nav: 'الگوریتم ۱', render: S15 },
  { id: 'mp-3d', section: 'mp', nav: 'شبیه‌ساز پیام‌رسانی', render: S16 },
  { id: 'design', section: 'mp', nav: 'RNN، GRU و Readout', render: S17 },
  { id: 'prototype', section: 'proto', nav: 'پروتوتایپ و داده', render: S18 },
  { id: 'queues', section: 'proto', nav: 'سیاست‌های صف', render: S19 },
  { id: 'metrics', section: 'eval', nav: 'معیارهای ارزیابی', render: S20 },
  { id: 'accuracy', section: 'eval', nav: 'دقت و مدل‌های مرجع', render: S21 },
  { id: 'generalization', section: 'eval', nav: 'تعمیم به ۱۰۶ توپولوژی', render: S22 },
  { id: 'intensity', section: 'eval', nav: 'خطا و شدت ترافیک', render: S23 },
  { id: 'real-traffic', section: 'eval', nav: 'ترافیک واقعی', render: S24 },
  { id: 'speed', section: 'eval', nav: 'سرعت استنتاج', render: S25 },
];
