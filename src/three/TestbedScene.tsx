import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { SceneCanvas } from './SceneCanvas';
import { COLORS, boxEdges, makeFloor, makeLabel, matteMetal, type SceneCtx } from './scene-kit';

type Sel = { id: string } | null;

const EQUIPMENT: Record<
  string,
  { title: string; role: string; spec: string; note: string }
> = {
  trex1: {
    title: 'سرور تولید ترافیک ۱',
    role: 'TRex traffic generator',
    spec: 'تولید بسته واقعی',
    note: 'دو سرور TRex ترافیک آزمایش را به سوئیچ‌ها تزریق می‌کنند (§8.7 · [60]).',
  },
  trex2: {
    title: 'سرور تولید ترافیک ۲',
    role: 'TRex traffic generator',
    spec: 'تولید بسته واقعی',
    note: 'ترافیک روی توپولوژی‌های حداکثر ۸ گره اعمال می‌شود.',
  },
  sw1: {
    title: 'سوئیچ ۱',
    role: 'Huawei S5732-H48UM',
    spec: 'دسترسی لایه ۲/۳',
    note: 'دو سوئیچ Huawei مسیر ترافیک را بین تولیدکننده‌ها و مسیریاب‌ها برقرار می‌کنند.',
  },
  sw2: {
    title: 'سوئیچ ۲',
    role: 'Huawei S5732-H48UM',
    spec: 'دسترسی لایه ۲/۳',
    note: 'همان مدل سوئیچ؛ پیکربندی متقارن در تست‌بد مقاله.',
  },
  ...Object.fromEntries(
    Array.from({ length: 8 }, (_, i) => [
      `r${i + 1}`,
      {
        title: `مسیریاب R${i + 1}`,
        role: 'Huawei NetEngine 8000 M1A',
        spec: '4×10GE + 12×GE',
        note: 'هشت مسیریاب فیزیکی توپولوژی آزمایش را تشکیل می‌دهند (§8.7 · Fig. 12).',
      },
    ]),
  ),
  capture1: {
    title: 'سرور تحلیل ۱',
    role: 'PF_RING packet capture',
    spec: 'استخراج و برچسب‌گذاری بسته',
    note: 'دو سرور با PF_RING بسته‌ها را ضبط و برای ساخت نمونه استفاده می‌کنند ([61]).',
  },
  capture2: {
    title: 'سرور تحلیل ۲',
    role: 'PF_RING packet capture',
    spec: 'استخراج و برچسب‌گذاری بسته',
    note: '۶۰۰۰ نمونه واقعی: ۴۰۰۰ آموزش و ۲۰۰۰ آزمون · MAPE ۶٫۳٪ · R² ۰٫۹۱۵.',
  },
};

type Built = { setSelected: (s: Sel) => void };

function rackUnit(w: number, h: number, d: number, accent: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matteMetal(0x161f2a, { metalness: 0.58, roughness: 0.4 }));
  g.add(body);
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.92, h * 0.55, 0.05),
    new THREE.MeshStandardMaterial({
      color: 0x0d141c,
      emissive: new THREE.Color(accent),
      emissiveIntensity: 0.22,
      metalness: 0.35,
      roughness: 0.45,
    }),
  );
  face.position.z = d / 2 + 0.02;
  g.add(face);
  for (let i = 0; i < 3; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.04),
      new THREE.MeshStandardMaterial({
        color: accent,
        emissive: new THREE.Color(accent),
        emissiveIntensity: 0.6,
      }),
    );
    led.position.set(-w / 2 + 0.25 + i * 0.18, h / 2 - 0.18, d / 2 + 0.04);
    g.add(led);
  }
  g.add(boxEdges(w + 0.02, h + 0.02, d + 0.02, accent, 0.4));
  return g;
}

function buildTestbed(ctx: SceneCtx, onBuilt: (b: Built) => void) {
  const { scene, camera, controls } = ctx;
  const root = new THREE.Group();
  scene.add(root);
  camera.position.set(0, 9.5, 14.5);
  controls.target.set(0, 0.5, 0);
  controls.update();
  root.add(makeFloor(28));

  const pickables = new Map<string, THREE.Group>();

  const place = (id: string, x: number, z: number, w: number, h: number, d: number, accent: number, label: string) => {
    const unit = rackUnit(w, h, d, accent);
    unit.position.set(x, h / 2, z);
    unit.userData = { pickable: true, id };
    unit.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.userData = { pickable: true, id };
    });
    root.add(unit);
    pickables.set(id, unit);
    const l = makeLabel(label, '#a5afbd', 0.32, { mono: true });
    l.position.set(x, h + 0.35, z);
    root.add(l);
  };

  // Traffic generators
  place('trex1', -7.2, 3.2, 1.6, 1.4, 1.1, COLORS.teal, 'TRex-1');
  place('trex2', -7.2, 1.2, 1.6, 1.4, 1.1, COLORS.teal, 'TRex-2');

  // Switches
  place('sw1', -3.6, 3.2, 2.2, 0.7, 1.2, COLORS.blue, 'S5732');
  place('sw2', -3.6, 1.2, 2.2, 0.7, 1.2, COLORS.blue, 'S5732');

  // 8 routers in a row
  for (let i = 0; i < 8; i++) {
    const x = -2.4 + i * 1.35;
    place(`r${i + 1}`, x, -1.6, 1.05, 1.1, 1.0, COLORS.teal, `R${i + 1}`);
  }

  // Capture servers
  place('capture1', 7.0, 3.0, 1.6, 1.4, 1.1, COLORS.amber, 'PF_RING-1');
  place('capture2', 7.0, 1.0, 1.6, 1.4, 1.1, COLORS.amber, 'PF_RING-2');

  // Cable conduits (illustrative)
  const cable = (a: THREE.Vector3, b: THREE.Vector3, color: number) => {
    const mid = a.clone().lerp(b, 0.5);
    mid.y += 0.6;
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    root.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.035, 6, false),
        new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.45, transparent: true, opacity: 0.55 }),
      ),
    );
  };
  cable(new THREE.Vector3(-7.2, 0.7, 3.2), new THREE.Vector3(-3.6, 0.4, 3.2), COLORS.teal);
  cable(new THREE.Vector3(-7.2, 0.7, 1.2), new THREE.Vector3(-3.6, 0.4, 1.2), COLORS.teal);
  cable(new THREE.Vector3(-3.6, 0.4, 2.2), new THREE.Vector3(0, 0.6, -1.6), COLORS.blue);
  cable(new THREE.Vector3(2.4, 0.6, -1.6), new THREE.Vector3(7.0, 0.7, 2.0), COLORS.amber);

  const banner = makeLabel('PHYSICAL TESTBED · FIG. 12', '#a5afbd', 0.42, { mono: true });
  banner.position.set(0, 4.2, 0);
  root.add(banner);

  const setSelected = (sel: Sel) => {
    pickables.forEach((g, id) => {
      g.scale.setScalar(sel?.id === id ? 1.12 : 1);
    });
  };
  onBuilt({ setSelected });

  ctx.onFrame((elapsed) => {
    if (!ctx.reducedMotion) root.rotation.y = Math.sin(elapsed * 0.05) * 0.08;
  });
}

export function TestbedExplorer() {
  const [sel, setSel] = useState<Sel>(null);
  const [api, setApi] = useState<Built | null>(null);
  const info = useMemo(() => (sel ? EQUIPMENT[sel.id] : null), [sel]);

  return (
    <div className="row" style={{ flex: 1, minHeight: 0, gap: 16 }}>
      <div style={{ flex: 1, minWidth: 0, border: '1px solid var(--line)' }}>
        <SceneCanvas
          build={(ctx) => buildTestbed(ctx, setApi)}
          onPick={(p) => {
            const next = p?.object.userData?.id ? { id: p.object.userData.id as string } : null;
            setSel(next);
            api?.setSelected(next);
          }}
          ariaLabel="نمای سه‌بعدی تست‌بد فیزیکی مقاله TwinNet"
          hint="کلیک روی تجهیزات · TRex · سوئیچ · ۸ مسیریاب · PF_RING"
        />
      </div>
      <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="scene-inspector" style={{ flex: 1 }}>
          {info ? (
            <>
              <h4>
                <span className="tag tag--amber">HW</span>
                {info.title}
              </h4>
              <dl>
                <dt>نقش</dt>
                <dd>{info.role}</dd>
                <dt>مشخصات</dt>
                <dd>{info.spec}</dd>
              </dl>
              <p style={{ marginTop: 12, color: 'var(--muted)' }}>{info.note}</p>
            </>
          ) : (
            <>
              <h4>
                <span className="tag tag--teal">TESTBED</span>
                آزمایشگاه فیزیکی
              </h4>
              <p>
                بازسازی مفهومی Fig. 12: تولید ترافیک با TRex، دو سوئیچ Huawei، هشت مسیریاب NetEngine 8000 M1A و ضبط بسته
                با PF_RING.
              </p>
            </>
          )}
        </div>
        <div className="panel panel--quiet" style={{ padding: '16px 18px' }}>
          <div className="panel__label" style={{ marginBottom: 8 }}>
            نتیجه Table 5
          </div>
          <div className="row" style={{ gap: 16 }}>
            <div>
              <div className="mono" style={{ fontSize: 28, color: 'var(--mint)' }}>
                6.3%
              </div>
              <div className="anno">MAPE</div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: 28, color: 'var(--blue)' }}>
                0.915
              </div>
              <div className="anno">R²</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
