import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SceneCanvas } from './SceneCanvas';
import { COLORS, boxEdges, makeFloor, makeLabel, matteMetal, type SceneCtx, type SceneHandle } from './scene-kit';

export type Policy = 'FIFO' | 'SP' | 'WFQ' | 'DRR';

const POLICY_META: Record<
  Policy,
  { title: string; queues: number; labels: string[]; desc: string }
> = {
  FIFO: {
    title: 'ورود به ترتیب',
    queues: 1,
    labels: ['صف مشترک'],
    desc: 'یک صف مشترک؛ بسته‌ها به ترتیب ورود سرویس می‌گیرند. بدون تفکیک کلاس ToS.',
  },
  SP: {
    title: 'اولویت مطلق',
    queues: 3,
    labels: ['P3 بالا', 'P2', 'P1 پایین'],
    desc: 'سه صف اولویت‌دار؛ همیشه بالاترین اولویت غیرخالی سرویس می‌گیرد.',
  },
  WFQ: {
    title: 'سهم وزن‌دار',
    queues: 3,
    labels: ['w=5', 'w=3', 'w=2'],
    desc: 'هر صف وزن نسبی دارد و سهم پهنای باند متناسب با وزن می‌گیرد.',
  },
  DRR: {
    title: 'نوبت‌گردانی کسری',
    queues: 4,
    labels: ['w=5', 'w=3', 'w=2', 'w=1'],
    desc: 'نوبت‌گردانی با سهمیه وزن‌دار؛ مناسب پورت‌های عام با کلاس‌های متعدد.',
  },
};

const PACKET_COLORS = [COLORS.teal, COLORS.blue, COLORS.amber, 0x8fa0b4];

function buildQueueLab(ctx: SceneCtx, api: { handle: SceneHandle }) {
  const { scene, camera, controls } = ctx;
  const root = new THREE.Group();
  scene.add(root);
  camera.position.set(5.5, 6.2, 11);
  controls.target.set(0, 0.5, 0);
  controls.update();
  root.add(makeFloor(20));

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.35, 4.2),
    matteMetal(0x15202c, { metalness: 0.6, roughness: 0.38 }),
  );
  chassis.position.y = -0.4;
  root.add(chassis);
  root.add(boxEdges(10.55, 0.38, 4.25, COLORS.line, 0.4));

  const title = makeLabel('OUTPUT PORT SCHEDULER', '#a5afbd', 0.4, { mono: true });
  title.position.set(0, 3.6, 0);
  root.add(title);

  const queueGroup = new THREE.Group();
  root.add(queueGroup);
  const egress = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.55, 0.7),
    matteMetal(0x1a2836, { metalness: 0.55, roughness: 0.4, emissive: COLORS.teal, emissiveIntensity: 0.2 }),
  );
  egress.position.set(4.6, 0.5, 0);
  root.add(egress);
  root.add(boxEdges(0.92, 0.57, 0.72, COLORS.teal, 0.5));
  const egLabel = makeLabel('LINK', '#65e0d0', 0.36, { mono: true });
  egLabel.position.set(4.6, 1.15, 0);
  root.add(egLabel);

  let policy: Policy = 'FIFO';
  let serving: { mesh: THREE.Mesh; from: THREE.Vector3; t: number } | null = null;
  const packets: THREE.Mesh[] = [];

  const clearQueues = () => {
    while (queueGroup.children.length) {
      const c = queueGroup.children.pop()!;
      queueGroup.remove(c);
    }
    packets.length = 0;
    serving = null;
  };

  const rebuild = (p: Policy) => {
    clearQueues();
    policy = p;
    const meta = POLICY_META[p];
    const n = meta.queues;
    const spacing = n === 1 ? 0 : 2.2;
    const startZ = -((n - 1) * spacing) / 2;

    for (let qi = 0; qi < n; qi++) {
      const z = startZ + qi * spacing;
      const tray = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.18, 1.35),
        matteMetal(0x121a24, { metalness: 0.4, roughness: 0.55 }),
      );
      tray.position.set(-0.6, 0.05, z);
      queueGroup.add(tray);
      queueGroup.add(boxEdges(5.25, 0.2, 1.4, PACKET_COLORS[qi % PACKET_COLORS.length], 0.35));

      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.85, 1.35),
        matteMetal(0x1a2430, { metalness: 0.5, roughness: 0.4 }),
      );
      wall.position.set(-3.25, 0.45, z);
      queueGroup.add(wall);

      const qLabel = makeLabel(meta.labels[qi], `#${PACKET_COLORS[qi % PACKET_COLORS.length].toString(16).padStart(6, '0')}`, 0.34, {
        mono: true,
      });
      qLabel.position.set(-3.9, 0.55, z);
      queueGroup.add(qLabel);

      const count = p === 'FIFO' ? 8 : 5 + (qi % 2);
      for (let pi = 0; pi < count; pi++) {
        const color = p === 'FIFO' ? PACKET_COLORS[pi % PACKET_COLORS.length] : PACKET_COLORS[qi % PACKET_COLORS.length];
        const pkt = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.28, 0.55),
          new THREE.MeshStandardMaterial({
            color,
            emissive: new THREE.Color(color),
            emissiveIntensity: 0.22,
            metalness: 0.35,
            roughness: 0.4,
          }),
        );
        pkt.position.set(-2.4 + pi * 0.55, 0.42, z);
        pkt.userData = { qi, pi, color };
        queueGroup.add(pkt);
        packets.push(pkt);
      }
    }
  };

  rebuild('FIFO');

  api.handle.applyConfig = (raw) => {
    const next = (raw.policy as Policy) || policy;
    if (next !== policy) rebuild(next);
  };

  api.handle.reset = () => rebuild(policy);

  let serveTimer = 0;
  ctx.onFrame((_elapsed, delta) => {
    if (ctx.reducedMotion) return;
    serveTimer += delta;
    if (!serving && serveTimer > 0.85 && packets.length > 0) {
      serveTimer = 0;
      // Scheduling order by policy
      let idx = 0;
      if (policy === 'FIFO') {
        idx = 0;
      } else if (policy === 'SP') {
        // highest priority = lowest qi
        let best = 0;
        let bestQi = packets[0].userData.qi;
        packets.forEach((p, i) => {
          if (p.userData.qi < bestQi) {
            bestQi = p.userData.qi;
            best = i;
          }
        });
        idx = best;
      } else {
        // WFQ / DRR: weighted round — approximate by cycling through queues
        const tick = Math.floor(_elapsed * 1.2);
        const weights = policy === 'WFQ' ? [5, 3, 2] : [5, 3, 2, 1];
        const cycle: number[] = [];
        weights.forEach((w, qi) => {
          for (let k = 0; k < w; k++) cycle.push(qi);
        });
        const targetQi = cycle[tick % cycle.length];
        const found = packets.findIndex((p) => p.userData.qi === targetQi);
        idx = found >= 0 ? found : 0;
      }
      const pkt = packets.splice(idx, 1)[0];
      serving = { mesh: pkt, from: pkt.position.clone(), t: 0 };
    }

    if (serving) {
      serving.t += delta * 1.4;
      const target = new THREE.Vector3(4.4, 0.55, 0);
      serving.mesh.position.lerpVectors(serving.from, target, Math.min(1, serving.t));
      if (serving.t >= 1) {
        queueGroup.remove(serving.mesh);
        (serving.mesh.geometry as THREE.BufferGeometry).dispose();
        (serving.mesh.material as THREE.Material).dispose();
        serving = null;
        // refill if drained
        if (packets.length < 3) rebuild(policy);
      }
    }
  });
}

export function QueueLabExplorer() {
  const [policy, setPolicy] = useState<Policy>('FIFO');
  const handleRef = useRef<SceneHandle | null>(null);
  const meta = POLICY_META[policy];

  useEffect(() => {
    handleRef.current?.applyConfig?.({ policy });
  }, [policy]);

  return (
    <div className="row" style={{ flex: 1, minHeight: 0, gap: 14, overflow: 'hidden' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
        <div className="ctrl-group" style={{ flex: 'none' }}>
          {(['FIFO', 'SP', 'WFQ', 'DRR'] as Policy[]).map((p) => (
            <button key={p} className={`ctrl ${policy === p ? 'ctrl--on' : ''}`} onClick={() => setPolicy(p)}>
              {p}
            </button>
          ))}
          <button className="ctrl" onClick={() => handleRef.current?.reset?.()}>
            ⟲ بازنشانی بافر
          </button>
        </div>
        <div style={{ flex: 1, minHeight: 0, border: '1px solid var(--line)' }}>
          <SceneCanvas
            build={(ctx, api) => {
              handleRef.current = api.handle;
              buildQueueLab(ctx, api);
            }}
            onReady={(h) => {
              handleRef.current = h;
              h.applyConfig?.({ policy: 'FIFO' });
            }}
            ariaLabel="آزمایشگاه سه‌بعدی زمان‌بندی صف: FIFO، SP، WFQ و DRR"
            hint="مقایسه سیاست‌های صف مقاله · بسته‌ها به ترتیب سیاست سرویس می‌شوند"
          />
        </div>
      </div>
      <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0, overflow: 'hidden' }}>
        <div className="scene-inspector" style={{ flex: 1, minHeight: 0 }}>
          <h4>
            <span className="tag tag--teal">{policy}</span>
            {meta.title}
          </h4>
          <p style={{ marginTop: 8 }}>{meta.desc}</p>
          <dl style={{ marginTop: 12 }}>
            <dt>تعداد صف</dt>
            <dd>{meta.queues}</dd>
            <dt>برچسب‌ها</dt>
            <dd>{meta.labels.join(' · ')}</dd>
          </dl>
        </div>
        <div className="panel panel--quiet" style={{ padding: '12px 14px', color: 'var(--muted)', flex: 'none' }}>
          <div className="panel__label" style={{ marginBottom: 6 }}>
            منبع علمی
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>
            سیاست‌های صف به‌صورت one-hot در ویژگی لینک مدل می‌شوند (§6 · §5.3). نمایش آموزشی است.
          </p>
        </div>
      </div>
    </div>
  );
}
