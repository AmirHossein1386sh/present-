import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { SceneCanvas } from './SceneCanvas';
import { COLORS, boxEdges, makeFloor, makeLabel, matteMetal, type SceneCtx } from './scene-kit';

type Kind = 'path' | 'queue' | 'link';
type Sel = { kind: Kind; id: string } | null;

type Element = {
  kind: Kind;
  id: string;
  x: number;
  features: string[];
  role: string;
  detail: string;
};

const PATHS: Element[] = [
  {
    kind: 'path',
    id: 'P1',
    x: -3.7,
    features: ['حجم ترافیک (بیت)', 'حجم ترافیک (بسته)'],
    role: 'مسیر مبدأ–مقصد',
    detail: 'حالت مسیر از زنجیره صف‌ها و لینک‌هایی که طی می‌کند تأثیر می‌گیرد (رابطه ۶).',
  },
  {
    kind: 'path',
    id: 'P2',
    x: 0,
    features: ['حجم ترافیک (بیت)', 'حجم ترافیک (بسته)'],
    role: 'مسیر مبدأ–مقصد',
    detail: 'خروجی نهایی مدل، تأخیر میانگین همین مسیر است که با تابع readout تولید می‌شود.',
  },
  {
    kind: 'path',
    id: 'P3',
    x: 3.7,
    features: ['حجم ترافیک (بیت)', 'حجم ترافیک (بسته)'],
    role: 'مسیر مبدأ–مقصد',
    detail: 'مسیرها هم‌زمان بر اساس پیکربندی مسیریابی ساخته می‌شوند؛ مسیر جدید یعنی عملیات جدید در گراف.',
  },
];

const QUEUES: Element[] = [
  {
    kind: 'queue',
    id: 'Q1',
    x: -2.5,
    features: ['اندازه بافر', 'ترتیب اولویت (one-hot)', 'وزن: WFQ / DRR'],
    role: 'صف پورت خروجی',
    detail: 'حالت صف از همه مسیرهایی تغذیه می‌شود که از آن عبور می‌کنند (رابطه ۴) و با GRU به‌روز می‌شود.',
  },
  {
    kind: 'queue',
    id: 'Q2',
    x: 0,
    features: ['اندازه بافر', 'ترتیب اولویت (one-hot)', 'وزن: WFQ / DRR'],
    role: 'صف پورت خروجی',
    detail: 'سیاست زمان‌بندی صف روی لینک خروجی اعمال می‌شود: FIFO، SP، WFQ یا DRR.',
  },
  {
    kind: 'queue',
    id: 'Q3',
    x: 2.5,
    features: ['اندازه بافر', 'ترتیب اولویت (one-hot)', 'وزن: WFQ / DRR'],
    role: 'صف پورت خروجی',
    detail: 'ترتیب صف‌ها مهم است؛ RNN ترتیب صف‌های مسیر را برای مدل‌سازی افت بسته حفظ می‌کند.',
  },
];

const LINKS: Element[] = [
  {
    kind: 'link',
    id: 'L1',
    x: -1.6,
    features: ['ظرفیت لینک', 'سیاست زمان‌بندی (one-hot)'],
    role: 'لینک توپولوژی',
    detail: 'حالت لینک از همه صف‌هایی می‌آید که به آن ترافیک تزریق می‌کنند (رابطه ۵).',
  },
  {
    kind: 'link',
    id: 'L2',
    x: 1.6,
    features: ['ظرفیت لینک', 'سیاست زمان‌بندی (one-hot)'],
    role: 'لینک توپولوژی',
    detail: 'ویژگی سیاست زمان‌بندی به‌صورت one-hot به ویژگی‌های اولیه لینک اضافه می‌شود.',
  },
];

const ELEMENTS = [...PATHS, ...QUEUES, ...LINKS];
const PQ: Array<[string, string]> = [
  ['P1', 'Q1'],
  ['P1', 'Q2'],
  ['P2', 'Q2'],
  ['P2', 'Q3'],
  ['P3', 'Q1'],
  ['P3', 'Q3'],
];
const QL: Array<[string, string]> = [
  ['Q1', 'L1'],
  ['Q2', 'L1'],
  ['Q3', 'L2'],
];

const kindColor = (k: Kind) => (k === 'path' ? COLORS.teal : k === 'queue' ? COLORS.blue : COLORS.amber);
const elById = (id: string) => ELEMENTS.find((e) => e.id === id)!;
const layerY = { path: 3.6, queue: 0, link: -3.6 };

type Built = {
  setSelected: (s: Sel) => void;
  setExpanded: (v: boolean) => void;
  setLayerFocus: (k: Kind | null) => void;
};

function buildArchitecture(ctx: SceneCtx, onBuilt: (api: Built) => void) {
  const { scene, camera, controls } = ctx;
  const root = new THREE.Group();
  scene.add(root);
  camera.position.set(6.5, 5.8, 12.5);
  controls.target.set(0, 0, 0);
  controls.update();
  root.add(makeFloor(24));

  const layers = {
    path: new THREE.Group(),
    queue: new THREE.Group(),
    link: new THREE.Group(),
  };
  root.add(layers.path, layers.queue, layers.link);

  const meshes = new Map<string, THREE.Group>();
  const connectors: Array<{ line: THREE.Mesh; a: string; b: string }> = [];

  ([['PATHS', layerY.path, COLORS.teal], ['QUEUES', layerY.queue, COLORS.blue], ['LINKS', layerY.link, COLORS.amber]] as const).forEach(
    ([text, y, color]) => {
      const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(11.5, 2.4),
        new THREE.MeshStandardMaterial({
          color: 0x0e151e,
          metalness: 0.25,
          roughness: 0.75,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        }),
      );
      plate.rotation.x = -Math.PI / 2;
      plate.position.set(0, y - 0.55, 0);
      const layer = text === 'PATHS' ? layers.path : text === 'QUEUES' ? layers.queue : layers.link;
      layer.add(plate);
      const label = makeLabel(text, `#${color.toString(16).padStart(6, '0')}`, 0.42, { mono: true });
      label.position.set(-5.8, y, 0);
      layer.add(label);
    },
  );

  const makeModule = (el: Element, y: number) => {
    const group = new THREE.Group();
    group.position.set(el.x, y, 0);
    const color = kindColor(el.kind);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.72, 1.1),
      matteMetal(0x16202d, { metalness: 0.5, roughness: 0.4, emissive: color, emissiveIntensity: 0.12 }),
    );
    body.userData = { pickable: true, id: el.id, kind: el.kind };
    group.add(body);
    const top = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.08, 0.95),
      new THREE.MeshStandardMaterial({
        color: 0x1c2a38,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.2,
        metalness: 0.55,
        roughness: 0.35,
      }),
    );
    top.position.y = 0.42;
    top.userData = { pickable: true, id: el.id, kind: el.kind };
    group.add(top);
    group.add(boxEdges(1.87, 0.74, 1.12, color, 0.5));
    const label = makeLabel(el.id, '#f4f6f9', 0.44, { mono: true });
    label.position.set(0, 0.05, 0.6);
    group.add(label);
    return group;
  };

  PATHS.forEach((el) => {
    const g = makeModule(el, layerY.path);
    layers.path.add(g);
    meshes.set(el.id, g);
  });
  QUEUES.forEach((el) => {
    const g = makeModule(el, layerY.queue);
    layers.queue.add(g);
    meshes.set(el.id, g);
  });
  LINKS.forEach((el) => {
    const g = makeModule(el, layerY.link);
    layers.link.add(g);
    meshes.set(el.id, g);
  });

  const addConnector = (aId: string, bId: string) => {
    const a = elById(aId);
    const b = elById(bId);
    const ay = layerY[a.kind];
    const by = layerY[b.kind];
    const from = new THREE.Vector3(a.x, ay - 0.4, 0);
    const to = new THREE.Vector3(b.x, by + 0.4, 0);
    const mid = from.clone().lerp(to, 0.5);
    mid.z = 0.35;
    const curve = new THREE.CatmullRomCurve3([from, mid, to]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.028, 8, false),
      new THREE.MeshStandardMaterial({
        color: kindColor(a.kind),
        metalness: 0.4,
        roughness: 0.4,
        transparent: true,
        opacity: 0.45,
      }),
    );
    root.add(tube);
    connectors.push({ line: tube, a: aId, b: bId });
  };
  PQ.forEach(([p, q]) => addConnector(p, q));
  QL.forEach(([q, l]) => addConnector(q, l));

  let expanded = true;
  let layerFocus: Kind | null = null;
  let selected: Sel = null;

  const applyLayout = () => {
    const spread = expanded ? 1 : 0.42;
    layers.path.position.y = (layerY.path - 0) * (spread - 1) * 0; // keep absolute via children
    // Collapse toward center by scaling Y offsets via group positions
    const setLayer = (g: THREE.Group, base: number) => {
      g.position.y = expanded ? 0 : -base * (1 - spread);
      g.visible = !layerFocus || (layerFocus === 'path' && g === layers.path) || (layerFocus === 'queue' && g === layers.queue) || (layerFocus === 'link' && g === layers.link);
    };
    // Better approach: move layer groups
    layers.path.position.y = expanded ? 0 : -2.2;
    layers.queue.position.y = 0;
    layers.link.position.y = expanded ? 0 : 2.2;
    if (layerFocus) {
      layers.path.visible = layerFocus === 'path';
      layers.queue.visible = layerFocus === 'queue';
      layers.link.visible = layerFocus === 'link';
    } else {
      layers.path.visible = layers.queue.visible = layers.link.visible = true;
    }
    void setLayer;
  };

  const setSelected = (sel: Sel) => {
    selected = sel;
    meshes.forEach((group, id) => {
      const box = group.children[0] as THREE.Mesh;
      const mat = box.material as THREE.MeshStandardMaterial;
      const dim = sel !== null && sel.id !== id;
      mat.emissiveIntensity = dim ? 0.04 : sel?.id === id ? 0.35 : 0.12;
      group.scale.setScalar(sel && sel.id === id ? 1.12 : 1);
    });
    connectors.forEach(({ line, a, b }) => {
      const active = !sel || sel.id === a || sel.id === b;
      (line.material as THREE.MeshStandardMaterial).opacity = active ? (sel ? 0.85 : 0.45) : 0.08;
    });
    void selected;
  };

  onBuilt({
    setSelected,
    setExpanded: (v) => {
      expanded = v;
      applyLayout();
    },
    setLayerFocus: (k) => {
      layerFocus = k;
      applyLayout();
    },
  });
  applyLayout();

  ctx.onFrame((elapsed) => {
    if (!ctx.reducedMotion) {
      root.rotation.y = Math.sin(elapsed * 0.1) * 0.12;
    }
  });
}

const INFO: Record<string, { title: string; rows: Array<[string, string]>; body: string }> = {
  P1: {
    title: 'مسیر ۱ — مسیر مبدأ تا مقصد',
    rows: [
      ['بردار ویژگی', 'ترافیک بیت + بسته'],
      ['رابطه', 'h_p ← RNN_p روی صف‌ها و لینک‌ها'],
      ['خروجی', 'تأخیر میانگین (پس از readout)'],
    ],
    body: 'مسیر به‌صورت دنباله‌ای از جفت‌های (صف، لینک) تعریف می‌شود. ترتیب دنباله مهم است، چون بسته‌های حذف‌شده در یک صف به لینک بعدی نمی‌رسند.',
  },
  P2: {
    title: 'مسیر ۲ — مسیر مبدأ تا مقصد',
    rows: [
      ['بردار ویژگی', 'ترافیک بیت + بسته'],
      ['رابطه', 'h_p ← RNN_p روی صف‌ها و لینک‌ها'],
      ['خروجی', 'تأخیر میانگین (پس از readout)'],
    ],
    body: 'همه مسیرها همان توابع مشترک RNN_p و readout را به کار می‌برند؛ همین اشتراک توابع، تعمیم به توپولوژی دیده‌نشده را ممکن می‌کند.',
  },
  P3: {
    title: 'مسیر ۳ — مسیر مبدأ تا مقصد',
    rows: [
      ['بردار ویژگی', 'ترافیک بیت + بسته'],
      ['رابطه', 'h_p ← RNN_p روی صف‌ها و لینک‌ها'],
      ['خروجی', 'تأخیر میانگین (پس از readout)'],
    ],
    body: 'مسیرها هم‌زمان به هم وابسته‌اند: صف از مسیرها، لینک از صف‌ها و مسیر از صف و لینک اثر می‌گیرد.',
  },
  Q1: {
    title: 'صف ۱ — صف پورت خروجی',
    rows: [
      ['اندازه بافر', 'ویژگی اولیه'],
      ['اولویت', 'one-hot'],
      ['وزن', 'فقط WFQ و DRR'],
    ],
    body: 'صف از مجموع ویژگی مسیرهای عبوری تغذیه می‌شود (تجمیع جمع عنصری، خط ۱۱ الگوریتم ۱) و با یک GRU به‌روز می‌شود.',
  },
  Q2: {
    title: 'صف ۲ — صف پورت خروجی',
    rows: [
      ['اندازه بافر', 'ویژگی اولیه'],
      ['اولویت', 'one-hot'],
      ['وزن', 'فقط WFQ و DRR'],
    ],
    body: 'پارامترهای صف مستقیماً به گراف مدل نگاشت می‌شوند؛ بنابراین TwinNet می‌تواند اثر سیاست زمان‌بندی را یاد بگیرد.',
  },
  Q3: {
    title: 'صف ۳ — صف پورت خروجی',
    rows: [
      ['اندازه بافر', 'ویژگی اولیه'],
      ['اولویت', 'one-hot'],
      ['وزن', 'فقط WFQ و DRR'],
    ],
    body: 'GRU در به‌روزرسانی صف، همگرایی پیام‌رسانی تکراری را آسان‌تر می‌کند (خط ۱۲).',
  },
  L1: {
    title: 'لینک ۱ — لینک توپولوژی',
    rows: [
      ['ظرفیت', 'ویژگی اولیه'],
      ['سیاست صف', 'one-hot (FIFO/SP/WFQ/DRR)'],
      ['رابطه', 'h_l ← RNN_l روی صف‌های تغذیه‌کننده'],
    ],
    body: 'حالت لینک دنباله صف‌های متصل را با یک RNN جمع می‌کند تا ترتیب اولویت صف‌ها حفظ شود (خط ۱۶).',
  },
  L2: {
    title: 'لینک ۲ — لینک توپولوژی',
    rows: [
      ['ظرفیت', 'ویژگی اولیه'],
      ['سیاست صف', 'one-hot (FIFO/SP/WFQ/DRR)'],
      ['رابطه', 'h_l ← RNN_l روی صف‌های تغذیه‌کننده'],
    ],
    body: 'ساختار گراف اجازه می‌دهد هر تعداد صف به یک لینک متصل شود.',
  },
};

export function ArchitectureExplorer() {
  const [sel, setSel] = useState<Sel>(null);
  const [api, setApi] = useState<Built | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [layer, setLayer] = useState<Kind | null>(null);

  const pick = (obj: THREE.Object3D | null) => {
    const next: Sel = obj?.userData?.id ? { kind: obj.userData.kind, id: obj.userData.id } : null;
    setSel(next);
    api?.setSelected(next);
  };

  const info = useMemo(() => (sel ? INFO[sel.id] : null), [sel]);

  return (
    <div className="row" style={{ flex: 1, minHeight: 0, gap: 16 }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
        <div className="ctrl-group">
          <button
            className={`ctrl ${expanded ? 'ctrl--on' : ''}`}
            onClick={() => {
              setExpanded(true);
              api?.setExpanded(true);
            }}
          >
            نمای منفجرشده
          </button>
          <button
            className={`ctrl ${!expanded ? 'ctrl--on' : ''}`}
            onClick={() => {
              setExpanded(false);
              api?.setExpanded(false);
            }}
          >
            نمای فشرده
          </button>
          <button
            className={`ctrl ${layer === null ? 'ctrl--on' : ''}`}
            onClick={() => {
              setLayer(null);
              api?.setLayerFocus(null);
            }}
          >
            همه لایه‌ها
          </button>
          {(['path', 'queue', 'link'] as Kind[]).map((k) => (
            <button
              key={k}
              className={`ctrl ${layer === k ? 'ctrl--on' : ''}`}
              onClick={() => {
                setLayer(k);
                api?.setLayerFocus(k);
              }}
            >
              {k === 'path' ? 'مسیرها' : k === 'queue' ? 'صف‌ها' : 'لینک‌ها'}
            </button>
          ))}
        </div>
        <div style={{ flex: 1, minHeight: 0, border: '1px solid var(--line)' }}>
          <SceneCanvas
            build={(ctx) => buildArchitecture(ctx, setApi)}
            onPick={(info) => pick(info?.object ?? null)}
            ariaLabel="کاوشگر معماری TwinNet: لایه مسیرها، صف‌ها و لینک‌ها"
            hint="انتخاب لایه · گسترش/فشرده‌سازی · کلیک روی عنصر برای جزئیات"
          />
        </div>
      </div>
      <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="scene-inspector" style={{ flex: 1 }}>
          {info ? (
            <>
              <h4>
                <span className={`tag ${sel?.kind === 'path' ? 'tag--teal' : sel?.kind === 'queue' ? 'tag--blue' : 'tag--amber'}`}>
                  {sel?.kind?.toUpperCase()}
                </span>
                {info.title}
              </h4>
              <dl>
                {info.rows.map(([k, v]) => (
                  <div key={k} style={{ display: 'contents' }}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p style={{ marginTop: 12, color: 'var(--muted)' }}>{info.body}</p>
            </>
          ) : (
            <>
              <h4>
                <span className="tag tag--teal">EXPLORE</span>
                معماری منفجرشده TwinNet
              </h4>
              <p>
                سه لایه فضایی: مسیرها، صف‌ها و لینک‌ها. هر عنصر را انتخاب کنید. رنگ‌ها معنا دارند: فیروزه‌ای = مسیر، آبی
                = صف، کهربایی = لینک.
              </p>
            </>
          )}
        </div>
        <div className="panel panel--quiet" style={{ padding: '16px 18px', color: 'var(--muted)' }}>
          <div className="panel__label" style={{ marginBottom: 8 }}>
            وابستگی چرخه‌ای
          </div>
          مسیر ← صف ← مسیر · لینک ← صف ← مسیر. حل این چرخه کار پیام‌رسانی تکراری است.
        </div>
      </div>
    </div>
  );
}
