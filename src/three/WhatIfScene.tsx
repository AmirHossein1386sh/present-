import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SceneCanvas } from './SceneCanvas';
import {
  COLORS,
  makeConduit,
  makeFloor,
  makeHostUnit,
  makeLabel,
  makeRouterChassis,
  type SceneCtx,
  type SceneHandle,
} from './scene-kit';

type Policy = 'FIFO' | 'SP' | 'WFQ' | 'DRR';
type Routing = 'primary' | 'alternative';
type Config = { intensity: number; policy: Policy; failed: boolean; routing: Routing };

const NODES: Array<{ id: string; x: number; y: number; kind: 'host' | 'router' }> = [
  { id: 'S', x: -5.8, y: 0, kind: 'host' },
  { id: 'R1', x: -2.9, y: 1.75, kind: 'router' },
  { id: 'R2', x: -2.9, y: -1.75, kind: 'router' },
  { id: 'R3', x: 0.6, y: 1.75, kind: 'router' },
  { id: 'R4', x: 0.6, y: -1.75, kind: 'router' },
  { id: 'D', x: 4.5, y: 0, kind: 'host' },
];

const LINKS: Array<[string, string]> = [
  ['S', 'R1'],
  ['S', 'R2'],
  ['R1', 'R2'],
  ['R1', 'R3'],
  ['R2', 'R4'],
  ['R3', 'R4'],
  ['R3', 'D'],
  ['R4', 'D'],
];

const PRIMARY = ['S', 'R1', 'R3', 'D'];
const ALTERNATE = ['S', 'R2', 'R4', 'D'];
const key = (a: string, b: string) => [a, b].sort().join('|');
const nodeOf = (id: string) => NODES.find((n) => n.id === id)!;
const PLATES: Record<Policy, number> = { FIFO: 1, SP: 3, WFQ: 3, DRR: 4 };

function buildWhatIf(ctx: SceneCtx, api: { handle: SceneHandle }, onState: (s: string) => void) {
  const { scene, camera, controls } = ctx;
  const root = new THREE.Group();
  scene.add(root);
  camera.position.set(3.5, 5.5, 12);
  controls.target.set(-0.4, 0.2, 0);
  controls.update();
  root.add(makeFloor(22));

  const linkMeshes = new Map<string, THREE.Mesh>();
  const linkMats = new Map<string, THREE.MeshStandardMaterial>();
  const nodeGroups = new Map<string, THREE.Group>();
  const queuePlates = new Map<string, THREE.Group>();
  const teal = new THREE.Color(COLORS.teal);
  const amber = new THREE.Color(COLORS.amber);
  const dead = new THREE.Color(0x8a3b3b);

  NODES.forEach((n) => {
    const group = n.kind === 'host' ? makeHostUnit(COLORS.teal) : makeRouterChassis(COLORS.blue);
    group.position.set(n.x, n.y, 0);
    root.add(group);
    nodeGroups.set(n.id, group);
    const label = makeLabel(n.id, '#a5afbd', 0.42, { mono: true });
    label.position.set(n.x, n.y + 0.95, 0);
    root.add(label);

    if (n.kind === 'router') {
      const stack = new THREE.Group();
      stack.position.set(n.x, n.y - 0.7, 0.55);
      root.add(stack);
      queuePlates.set(n.id, stack);
    }
  });

  LINKS.forEach(([a, b]) => {
    const pa = nodeOf(a);
    const pb = nodeOf(b);
    const av = new THREE.Vector3(pa.x, pa.y, 0);
    const bv = new THREE.Vector3(pb.x, pb.y, 0);
    const mesh = makeConduit(av, bv, 0.05, COLORS.line);
    root.add(mesh);
    linkMeshes.set(key(a, b), mesh);
    linkMats.set(key(a, b), mesh.material as THREE.MeshStandardMaterial);
  });

  const makePath = (seq: string[], color: number, offsetY: number) => {
    const pts = seq.map((id) => {
      const n = nodeOf(id);
      return new THREE.Vector3(n.x, n.y + offsetY, 0.55);
    });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.03, 8, false),
      new THREE.MeshStandardMaterial({ color, metalness: 0.35, roughness: 0.4, transparent: true, opacity: 0.55 }),
    );
    root.add(tube);
    const packets: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const pkt = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.12, 0.18),
        new THREE.MeshStandardMaterial({
          color,
          emissive: new THREE.Color(color),
          emissiveIntensity: 0.4,
          metalness: 0.3,
          roughness: 0.4,
        }),
      );
      root.add(pkt);
      packets.push(pkt);
    }
    return { tube, curve, packets };
  };

  const primaryPath = makePath(PRIMARY, COLORS.teal, 0.2);
  const altPath = makePath(ALTERNATE, COLORS.blue, 0.2);

  let cfg: Config = { intensity: 55, policy: 'FIFO', failed: false, routing: 'primary' };

  const render = () => {
    const activeSeq = cfg.failed || cfg.routing === 'alternative' ? ALTERNATE : PRIMARY;
    const activeKeys = new Set<string>();
    for (let i = 0; i < activeSeq.length - 1; i++) activeKeys.add(key(activeSeq[i], activeSeq[i + 1]));

    linkMats.forEach((mat, k) => {
      const failed = cfg.failed && k === key('R1', 'R3');
      const active = activeKeys.has(k);
      const load = Math.min(1, (cfg.intensity / 100) * (active ? 1 : 0.42));
      mat.color.copy(teal).lerp(amber, load);
      if (failed) mat.color.copy(dead);
      mat.emissive = failed ? dead.clone() : active ? teal.clone() : new THREE.Color(0x000000);
      mat.emissiveIntensity = failed ? 0.15 : active ? 0.12 : 0;
      mat.opacity = failed ? 0.3 : 1;
      mat.transparent = failed;
    });

    primaryPath.tube.visible = true;
    altPath.tube.visible = true;
    (primaryPath.tube.material as THREE.MeshStandardMaterial).opacity = activeSeq === PRIMARY ? 0.75 : 0.12;
    (altPath.tube.material as THREE.MeshStandardMaterial).opacity = activeSeq === ALTERNATE ? 0.75 : 0.12;

    queuePlates.forEach((stack, id) => {
      while (stack.children.length) {
        const c = stack.children.pop()!;
        stack.remove(c);
        const m = c as THREE.Mesh;
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
      const count = id === 'R1' && cfg.failed ? Math.max(1, PLATES[cfg.policy] - 1) : PLATES[cfg.policy];
      for (let i = 0; i < count; i++) {
        const plate = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.06, 0.32),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(COLORS.blue).lerp(amber, (cfg.intensity / 100) * 0.8),
            metalness: 0.4,
            roughness: 0.4,
            emissive: new THREE.Color(COLORS.blue),
            emissiveIntensity: 0.15,
          }),
        );
        plate.position.set(0, i * 0.09, 0);
        stack.add(plate);
      }
    });
    onState(activeSeq === PRIMARY ? 'مسیر اصلی' : 'مسیر جایگزین');
  };

  render();
  api.handle.applyConfig = (raw) => {
    cfg = {
      intensity: typeof raw.intensity === 'number' ? raw.intensity : cfg.intensity,
      policy: (raw.policy as Policy) ?? cfg.policy,
      failed: typeof raw.failed === 'boolean' ? raw.failed : cfg.failed,
      routing: (raw.routing as Routing) ?? cfg.routing,
    };
    render();
  };

  const clockOffset = { p: 0 };
  ctx.onFrame((elapsed, delta) => {
    const speed = 0.045 + (cfg.intensity / 100) * 0.1;
    clockOffset.p = (clockOffset.p + delta * speed) % 1;
    const path = cfg.failed || cfg.routing === 'alternative' ? altPath : primaryPath;
    primaryPath.packets.forEach((s) => (s.visible = false));
    altPath.packets.forEach((s) => (s.visible = false));
    path.packets.forEach((s, i) => {
      if (ctx.reducedMotion) {
        s.visible = false;
        return;
      }
      s.visible = true;
      const t = (clockOffset.p + i * 0.28) % 1;
      s.position.copy(path.curve.getPoint(t));
    });
    if (!ctx.reducedMotion) root.rotation.y = Math.sin(elapsed * 0.08) * 0.05;
  });
}

export function WhatIfExplorer() {
  const handleRef = useRef<SceneHandle | null>(null);
  const [intensity, setIntensity] = useState(55);
  const [policy, setPolicy] = useState<Policy>('FIFO');
  const [failed, setFailed] = useState(false);
  const [routing, setRouting] = useState<Routing>('primary');
  const [pathName, setPathName] = useState('مسیر اصلی');

  const apply = (next: Partial<Config>) => {
    const cfg: Config = {
      intensity: next.intensity ?? intensity,
      policy: next.policy ?? policy,
      failed: next.failed ?? failed,
      routing: next.routing ?? routing,
    };
    handleRef.current?.applyConfig?.(cfg as unknown as Record<string, number | string | boolean>);
  };

  const load = intensity / 100;
  const level = load < 0.45 ? 'کم' : load < 0.75 ? 'متوسط' : 'بالا';
  const levelColor = load < 0.45 ? 'var(--teal)' : load < 0.75 ? 'var(--muted)' : 'var(--amber)';

  const note = useMemo(() => {
    if (failed) return 'یک لینک حذف شد؛ مسیر اصلی غیرقابل استفاده است و ترافیک به مسیر جایگزین منتقل می‌شود.';
    if (policy === 'FIFO') return 'FIFO: همه بسته‌ها در یک صف مشترک، بدون تفکیک اولویت.';
    if (policy === 'SP') return 'Strict Priority: همیشه صف با بالاترین اولویت سرویس می‌گیرد.';
    if (policy === 'WFQ') return 'WFQ: هر صف وزن می‌گیرد و پهنای باند نسبی می‌گیرد.';
    return 'DRR: نوبت‌گردانی با سهمیه وزن‌دار برای پورت‌های عام.';
  }, [failed, policy]);

  return (
    <div className="split-60" style={{ gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
        <div style={{ flex: 1, minHeight: 0, border: '1px solid var(--line)' }}>
          <SceneCanvas
            build={(ctx, api) => {
              handleRef.current = api.handle;
              buildWhatIf(ctx, api, setPathName);
            }}
            onReady={(h) => {
              handleRef.current = h;
              h.applyConfig?.({ intensity: 55, policy: 'FIFO', failed: false, routing: 'primary' });
            }}
            ariaLabel="اتاق کنترل بهینه‌سازی SLA: شدت ترافیک، سیاست صف، مسیر و خرابی لینک"
            hint="شبیه‌سازی تصویری برای درک اثر پارامترها — خروجی TwinNet نیست"
          />
        </div>
        <div className="ctrl-group">
          <span className="tag tag--amber">ILLUSTRATIVE ONLY</span>
          <span style={{ fontSize: 'var(--fs-caption)', color: 'var(--muted)' }}>
            این ابزار فقط رفتار کیفی پارامترها را نشان می‌دهد و متریک پژوهشی تولید نمی‌کند.
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
        <div className="panel" style={{ padding: '18px 20px' }}>
          <div className="panel__label" style={{ marginBottom: 12 }}>
            شدت ترافیک
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 10 }}>
            <span className="mono" style={{ fontSize: 32, color: 'var(--text)' }}>
              {intensity}
            </span>
            <span style={{ fontSize: 'var(--fs-caption)', color: 'var(--muted)' }}>بار نسبی</span>
            <span style={{ marginInlineStart: 'auto', color: levelColor }}>{level}</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={intensity}
            onChange={(e) => {
              const v = Number(e.target.value);
              setIntensity(v);
              apply({ intensity: v });
            }}
            aria-label="شدت ترافیک"
          />
        </div>

        <div className="panel panel--quiet" style={{ padding: '18px 20px' }}>
          <div className="panel__label" style={{ marginBottom: 10 }}>
            سیاست زمان‌بندی صف
          </div>
          <div className="ctrl-group">
            {(['FIFO', 'SP', 'WFQ', 'DRR'] as Policy[]).map((p) => (
              <button
                key={p}
                className={`ctrl ${policy === p ? 'ctrl--on' : ''}`}
                onClick={() => {
                  setPolicy(p);
                  apply({ policy: p });
                }}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {p}
              </button>
            ))}
          </div>
          <p style={{ marginTop: 12 }}>{note}</p>
        </div>

        <div className="panel panel--quiet" style={{ padding: '18px 20px' }}>
          <div className="panel__label" style={{ marginBottom: 10 }}>
            مسیریابی و خرابی
          </div>
          <div className="ctrl-group">
            <button
              className={`ctrl ${routing === 'primary' && !failed ? 'ctrl--on' : ''}`}
              disabled={failed}
              onClick={() => {
                setRouting('primary');
                apply({ routing: 'primary' });
              }}
            >
              مسیر اصلی
            </button>
            <button
              className={`ctrl ${routing === 'alternative' || failed ? 'ctrl--on' : ''}`}
              onClick={() => {
                setRouting('alternative');
                apply({ routing: 'alternative' });
              }}
            >
              مسیر جایگزین
            </button>
            <button
              className={`ctrl ${failed ? 'ctrl--on' : ''}`}
              onClick={() => {
                const v = !failed;
                setFailed(v);
                apply({ failed: v });
              }}
            >
              {failed ? 'بازگردانی لینک' : 'خرابی لینک R1–R3'}
            </button>
          </div>
          <p style={{ marginTop: 12 }}>
            مسیر فعال: <b style={{ color: 'var(--text)' }}>{failed ? 'مسیر جایگزین' : pathName}</b>
          </p>
        </div>

        <div className="anno">
          در مقاله، تغییر واقعی این پارامترها با TwinNet + الگوریتم Direct Search ارزیابی شده است (بخش ۸). این پنل فقط
          برای توضیح مفهومی است.
        </div>
      </div>
    </div>
  );
}
