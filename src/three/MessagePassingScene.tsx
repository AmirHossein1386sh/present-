import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SceneCanvas } from './SceneCanvas';
import { COLORS, boxEdges, makeFloor, makeLabel, matteMetal, type SceneCtx, type SceneHandle } from './scene-kit';

const STEPS = [
  {
    n: 0,
    title: 'مقدارسازی حالت‌های پنهان',
    code: 'h⁰ ← [x , 0…0]',
    line: 'خطوط ۱–۳',
    text: 'ویژگی‌های اولیه مسیر، صف و لینک با صفر تا اندازه بردار پنهان (۳۲ عضو) پد می‌شوند.',
  },
  {
    n: 1,
    title: 'مسیر، صف و لینک‌های مسیر را می‌خواند',
    code: 'hₚ ← RNNₚ(hₚ , [h_q , h_l])',
    line: 'خطوط ۵–۷',
    text: 'برای هر مسیر، RNN روی دنباله صف‌ها و لینک‌های همان مسیر اجرا می‌شود؛ ترتیب دنباله حفظ می‌شود.',
  },
  {
    n: 2,
    title: 'پیام مسیر به صف ارسال می‌شود',
    code: 'm̃ₚ ← hₚ',
    line: 'خط ۸',
    text: 'حالت مسیر به‌عنوان پیام در اختیار صف‌هایی قرار می‌گیرد که مسیر از آن‌ها می‌گذرد.',
  },
  {
    n: 3,
    title: 'صف پیام‌ها را تجمیع می‌کند',
    code: 'M_q ← Σₚ∈Qp(q) m̃ₚ,q',
    line: 'خط ۱۱',
    text: 'جمع عنصری همه پیام‌های مسیرهای عبوری؛ نتیجه برداری با اندازه ثابت است، مستقل از تعداد مسیرها.',
  },
  {
    n: 4,
    title: 'صف با GRU به‌روز می‌شود',
    code: 'h_q ← U_q(h_q , M_q)',
    line: 'خط ۱۲',
    text: 'تابع به‌روزرسانی صف تنها تابعی است که به‌جای انتساب مستقیم، با یک Gated Recurrent Unit پیاده شده است.',
  },
  {
    n: 5,
    title: 'لینک، صف‌های تغذیه‌کننده را می‌خواند',
    code: 'h_l ← RNN_l(h_l , m̃_q)',
    line: 'خطوط ۱۴–۱۷',
    text: 'RNN دوم روی ترتیب صف‌های یک لینک اجرا می‌شود تا رفتار سیاست صف (مثلاً اولویت) مدل شود.',
  },
  {
    n: 6,
    title: 'تکرار برای T گام',
    code: 'for t = 0 … T-1',
    line: 'خط ۴',
    text: 'در پیاده‌سازی مقاله T = ۸ است. با تکرار، اطلاعات در کل گراف منتشر می‌شود و چرخه وابستگی حل می‌شود.',
  },
  {
    n: 7,
    title: 'Readout و تولید تأخیر',
    code: 'ŷₚ ← Fₚ(hₚ)  ·  SELU',
    line: 'خط ۱۸',
    text: 'شبکه تمام‌متصل با فعال‌سازی SELU روی حالت نهایی هر مسیر اجرا می‌شود و تأخیر میانگین مسیر را می‌دهد.',
  },
];

const P = [
  { id: 'P1', x: -3.6 },
  { id: 'P2', x: 0 },
  { id: 'P3', x: 3.6 },
];
const Q = [
  { id: 'Q1', x: -2.4 },
  { id: 'Q2', x: 0 },
  { id: 'Q3', x: 2.4 },
];
const L = [
  { id: 'L1', x: -1.7 },
  { id: 'L2', x: 1.7 },
];
const Y = { path: 3.4, queue: 0, link: -3.4 };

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

const posOf = (id: string): THREE.Vector3 => {
  if (id.startsWith('P')) {
    const p = P.find((e) => e.id === id)!;
    return new THREE.Vector3(p.x, Y.path, 0);
  }
  if (id.startsWith('Q')) {
    const q = Q.find((e) => e.id === id)!;
    return new THREE.Vector3(q.x, Y.queue, 0);
  }
  const l = L.find((e) => e.id === id)!;
  return new THREE.Vector3(l.x, Y.link, 0);
};

function activeSets(step: number) {
  const nodes = new Set<string>();
  const edges = new Set<string>();
  const pk = (a: string, b: string) => `${a}-${b}`;
  if (step === 0) [...P, ...Q, ...L].forEach((e) => nodes.add(e.id));
  if (step === 1) {
    P.forEach((e) => nodes.add(e.id));
    PQ.forEach(([a, b]) => {
      edges.add(pk(a, b));
      nodes.add(b);
    });
  }
  if (step === 2) {
    PQ.forEach(([a, b]) => {
      edges.add(pk(a, b));
      nodes.add(a);
      nodes.add(b);
    });
  }
  if (step === 3) {
    Q.forEach((e) => nodes.add(e.id));
    PQ.forEach(([a, b]) => edges.add(pk(a, b)));
  }
  if (step === 4) Q.forEach((e) => nodes.add(e.id));
  if (step === 5) {
    L.forEach((e) => nodes.add(e.id));
    Q.forEach((e) => nodes.add(e.id));
    QL.forEach(([a, b]) => edges.add(pk(a, b)));
  }
  if (step === 6) {
    [...P, ...Q, ...L].forEach((e) => nodes.add(e.id));
    [...PQ, ...QL].forEach(([a, b]) => edges.add(pk(a, b)));
  }
  if (step === 7) P.forEach((e) => nodes.add(e.id));
  return { nodes, edges };
}

function buildMessagePassing(ctx: SceneCtx, api: { handle: SceneHandle }) {
  const { scene, camera, controls } = ctx;
  const root = new THREE.Group();
  scene.add(root);
  camera.position.set(4.5, 4.2, 13.5);
  controls.target.set(0, 0, 0);
  controls.update();
  root.add(makeFloor(22));

  const nodeGroups = new Map<string, THREE.Group>();
  const edgeObjs = new Map<string, { tube: THREE.Mesh; a: string; b: string; from: THREE.Vector3; to: THREE.Vector3 }>();
  const messengers: Array<{ mesh: THREE.Mesh; key: string; offset: number }> = [];

  const caption = makeLabel('T = 8  ·  hidden = 32', '#a5afbd', 0.48, { mono: true });
  caption.position.set(0, 4.8, 0);
  root.add(caption);

  (
    [
      ['PATHS', Y.path, COLORS.teal],
      ['QUEUES', Y.queue, COLORS.blue],
      ['LINKS', Y.link, COLORS.amber],
    ] as const
  ).forEach(([text, y, color]) => {
    const l = makeLabel(text, `#${color.toString(16).padStart(6, '0')}`, 0.44, { mono: true });
    l.position.set(-5.7, y, 0);
    root.add(l);
  });

  const addEdge = (aId: string, bId: string, color: number) => {
    const a = posOf(aId);
    const b = posOf(bId);
    const from = a.clone().add(new THREE.Vector3(0, -0.4, 0));
    const to = b.clone().add(new THREE.Vector3(0, 0.4, 0));
    const mid = from.clone().lerp(to, 0.5);
    mid.z = 0.45;
    const curve = new THREE.CatmullRomCurve3([from, mid, to]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.025, 8, false),
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.45,
        roughness: 0.4,
        transparent: true,
        opacity: 0.18,
      }),
    );
    root.add(tube);
    const key = `${aId}-${bId}`;
    edgeObjs.set(key, { tube, a: aId, b: bId, from, to });
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.55,
        metalness: 0.3,
        roughness: 0.35,
      }),
    );
    mesh.visible = false;
    root.add(mesh);
    messengers.push({ mesh, key, offset: Math.random() });
  };

  PQ.forEach(([a, b], i) => addEdge(a, b, i % 2 === 0 ? COLORS.teal : COLORS.blue));
  QL.forEach(([a, b]) => addEdge(a, b, COLORS.blue));

  const allNodes = [
    ...P.map((e) => ({ ...e, y: Y.path, color: COLORS.teal, kind: 'path' as const })),
    ...Q.map((e) => ({ ...e, y: Y.queue, color: COLORS.blue, kind: 'queue' as const })),
    ...L.map((e) => ({ ...e, y: Y.link, color: COLORS.amber, kind: 'link' as const })),
  ];

  allNodes.forEach((n) => {
    const g = new THREE.Group();
    g.position.set(n.x, n.y, 0);
    const w = n.kind === 'path' ? 2.05 : 1.85;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.78, 0.95),
      matteMetal(0x141c28, { metalness: 0.5, roughness: 0.4, emissive: n.color, emissiveIntensity: 0.08 }),
    );
    g.add(box);
    const chip = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.7, 0.08, 0.55),
      new THREE.MeshStandardMaterial({
        color: 0x1c2a38,
        emissive: new THREE.Color(n.color),
        emissiveIntensity: 0.18,
        metalness: 0.55,
        roughness: 0.35,
      }),
    );
    chip.position.y = 0.45;
    g.add(chip);
    g.add(boxEdges(w + 0.02, 0.8, 0.97, n.color, 0.45));
    const label = makeLabel(n.id, '#f4f6f9', 0.44, { mono: true });
    label.position.set(0, 0.02, 0.55);
    g.add(label);
    root.add(g);
    nodeGroups.set(n.id, g);
  });

  const apply = (s: number) => {
    const { nodes, edges } = activeSets(s);
    nodeGroups.forEach((g, id) => {
      const on = nodes.has(id);
      const box = g.children[0] as THREE.Mesh;
      const mat = box.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = on ? 0.42 : 0.05;
      g.scale.setScalar(on ? 1.08 : 1);
      const frame = g.children[2] as THREE.LineSegments;
      (frame.material as THREE.LineBasicMaterial).opacity = on ? 0.9 : 0.18;
    });
    edgeObjs.forEach((e, key) => {
      const on = edges.has(key);
      (e.tube.material as THREE.MeshStandardMaterial).opacity = on ? 0.8 : 0.1;
    });
    messengers.forEach((p) => {
      p.mesh.visible = edges.has(p.key) && !ctx.reducedMotion;
    });
  };
  apply(0);
  api.handle.setStep = apply;

  ctx.onFrame((elapsed) => {
    if (!ctx.reducedMotion) root.rotation.y = Math.sin(elapsed * 0.08) * 0.07;
    messengers.forEach((p) => {
      if (!p.mesh.visible) return;
      const e = edgeObjs.get(p.key)!;
      const t = (p.offset + elapsed * 0.25) % 1;
      p.mesh.position.lerpVectors(e.from, e.to, t);
      p.mesh.position.z += Math.sin(t * Math.PI) * 0.35;
    });
  });
}

export function MessagePassingSimulator() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const handleRef = useRef<SceneHandle | null>(null);

  useEffect(() => {
    handleRef.current?.setStep?.(step);
  }, [step]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= STEPS.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing]);

  const s = STEPS[step];
  const status = ['init', 'read', 'message', 'aggregate', 'GRU', 'link', 'iterate', 'readout'];

  return (
    <div className="row" style={{ flex: 1, minHeight: 0, gap: 14, overflow: 'hidden' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
        <div style={{ flex: 1, minHeight: 0, border: '1px solid var(--line)' }}>
          <SceneCanvas
            build={(ctx, api) => {
              handleRef.current = api.handle;
              buildMessagePassing(ctx, api);
            }}
            onReady={(h) => {
              handleRef.current = h;
              h.setStep?.(0);
            }}
            ariaLabel="شبیه‌ساز سه‌بعدی گام‌به‌گام پیام‌رسانی TwinNet"
            hint="گام‌های ۰ تا ۷ · ترتیب واقعی الگوریتم ۱"
          />
        </div>
        <div className="ctrl-group" style={{ alignItems: 'center', flex: 'none' }}>
          <button className="ctrl" onClick={() => setStep(0)} title="بازنشانی">
            ⟲ بازنشانی
          </button>
          <button className="ctrl" onClick={() => setStep((v) => Math.max(0, v - 1))} disabled={step === 0}>
            ← گام قبل
          </button>
          <button className={`ctrl ${playing ? 'ctrl--on' : ''}`} onClick={() => setPlaying((p) => !p)}>
            {playing ? '❚❚ توقف' : '▶ پخش'}
          </button>
          <button
            className="ctrl"
            onClick={() => setStep((v) => Math.min(STEPS.length - 1, v + 1))}
            disabled={step === STEPS.length - 1}
          >
            گام بعد →
          </button>
          <div style={{ display: 'flex', gap: 6, marginInlineStart: 'auto' }}>
            {STEPS.map((st) => (
              <button
                key={st.n}
                onClick={() => setStep(st.n)}
                aria-label={`گام ${st.n}`}
                className={`ctrl ${st.n === step ? 'ctrl--on' : ''}`}
                style={{ minWidth: 36, minHeight: 36, padding: '4px 8px', fontFamily: 'var(--font-mono)' }}
              >
                {st.n}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          width: 340,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <div className="scene-inspector" style={{ flex: '1 1 auto', minHeight: 0 }}>
          <div className="panel__label" style={{ marginBottom: 8 }}>
            گام {s.n} از ۷ · {s.line}
          </div>
          <h4 style={{ fontSize: 20, lineHeight: 1.35, marginBottom: 6 }}>{s.title}</h4>
          <div className="eq" style={{ textAlign: 'right', fontSize: 15, padding: '6px 0' }}>
            {s.code}
          </div>
          <p>{s.text}</p>
        </div>
        <div className="panel panel--quiet" style={{ padding: '12px 14px', flex: 'none' }}>
          <div className="panel__label" style={{ marginBottom: 8 }}>
            وضعیت جریان
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {status.map((st, i) => (
              <span
                key={st}
                className="tag"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 13,
                  padding: '3px 8px',
                  borderColor: i === step ? 'var(--teal)' : 'var(--line)',
                  color: i === step ? 'var(--teal)' : 'var(--muted)',
                }}
              >
                {st}
              </span>
            ))}
          </div>
          <p style={{ marginTop: 8, fontSize: 15, color: 'var(--muted)', lineHeight: 1.55 }}>
            ترتیب واقعی الگوریتم ۱ است، نه الگوی عمومی GNN.
          </p>
        </div>
      </div>
    </div>
  );
}
