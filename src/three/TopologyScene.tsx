import { useMemo, useState } from 'react';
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
} from './scene-kit';
import { TOPO_LINKS, TOPO_NODES, TOPO_PATHS, linkKeyFor, nodeById, type TopoLink, type TopoNode } from './topology-data';

type Selection = { type: 'node'; id: string } | { type: 'link'; id: string } | null;
type Built = { setSelected: (sel: Selection) => void };

function buildTopology(ctx: SceneCtx, onBuilt: (b: Built) => void, ambient: boolean) {
  const { scene, camera, controls } = ctx;
  const root = new THREE.Group();
  scene.add(root);

  if (ambient) {
    camera.position.set(8.5, 6.2, 11.5);
    controls.target.set(0, 0.1, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
  } else {
    camera.position.set(1.2, 7.2, 13.5);
    controls.target.set(0, 0.2, 0);
  }
  controls.update();

  root.add(makeFloor(ambient ? 20 : 26));

  const nodeGroups = new Map<string, THREE.Group>();
  const linkMeshes = new Map<string, THREE.Mesh>();
  const linkBase = new THREE.Color(COLORS.line);
  const linkHot = new THREE.Color(COLORS.teal);

  for (const link of TOPO_LINKS) {
    const a = new THREE.Vector3(...nodeById(link.from).pos);
    const b = new THREE.Vector3(...nodeById(link.to).pos);
    const mesh = makeConduit(a, b, 0.05, COLORS.line);
    mesh.userData = { pickable: true, kind: 'link', id: link.id };
    root.add(mesh);
    linkMeshes.set(link.id, mesh);

    // secondary thin accent rail
    const accent = makeConduit(
      a.clone().add(new THREE.Vector3(0, 0.08, 0)),
      b.clone().add(new THREE.Vector3(0, 0.08, 0)),
      0.018,
      0x2f4256,
    );
    (accent.material as THREE.MeshStandardMaterial).metalness = 0.8;
    root.add(accent);
  }

  for (const node of TOPO_NODES) {
    const group = node.kind === 'router' ? makeRouterChassis(COLORS.blue) : makeHostUnit(COLORS.teal);
    group.position.set(...node.pos);
    group.userData = { pickable: true, kind: 'node', id: node.id };
    // Make the whole group pickable via first mesh traversal
    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.userData = { pickable: true, kind: 'node', id: node.id };
      }
    });
    root.add(group);
    nodeGroups.set(node.id, group);

    const label = makeLabel(node.id, '#a5afbd', 0.4, { mono: true });
    label.position.copy(group.position).add(new THREE.Vector3(0, 0.78, 0));
    root.add(label);
  }

  const packetMeshes: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number; speed: number }> = [];

  TOPO_PATHS.forEach((path, pi) => {
    const pts = path.nodes.map((id) => {
      const p = nodeById(id).pos;
      return new THREE.Vector3(p[0], p[1] + 0.55 + pi * 0.12, p[2]);
    });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 64, 0.022, 8, false),
      new THREE.MeshStandardMaterial({
        color: path.color,
        metalness: 0.35,
        roughness: 0.4,
        transparent: true,
        opacity: 0.55,
      }),
    );
    root.add(tube);

    if (ambient) return;
    for (let k = 0; k < 2; k++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.1, 0.16),
        new THREE.MeshStandardMaterial({
          color: path.color,
          emissive: new THREE.Color(path.color),
          emissiveIntensity: 0.45,
          metalness: 0.3,
          roughness: 0.35,
        }),
      );
      root.add(mesh);
      packetMeshes.push({ mesh, curve, offset: k * 0.5 + pi * 0.12, speed: 0.04 });
    }
  });

  let selected: Selection = null;
  const setSelected = (sel: Selection) => {
    selected = sel;
    linkMeshes.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.color.copy(linkBase);
      mat.emissive = new THREE.Color(0x000000);
      mat.emissiveIntensity = 0;
    });
    nodeGroups.forEach((g) => g.scale.setScalar(1));

    if (!sel) return;
    if (sel.type === 'node') {
      const g = nodeGroups.get(sel.id);
      if (g) g.scale.setScalar(1.18);
      TOPO_PATHS.forEach((p) => {
        const idx = p.nodes.indexOf(sel.id);
        if (idx === -1) return;
        for (const n of [p.nodes[idx - 1], p.nodes[idx + 1]]) {
          if (!n) continue;
          const key = linkKeyFor(sel.id, n);
          const lmesh = key ? linkMeshes.get(key) : null;
          if (lmesh) {
            const mat = lmesh.material as THREE.MeshStandardMaterial;
            mat.color.copy(new THREE.Color(p.color));
            mat.emissive = new THREE.Color(p.color);
            mat.emissiveIntensity = 0.25;
          }
        }
      });
    } else {
      const mesh = linkMeshes.get(sel.id);
      if (mesh) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.color.copy(linkHot);
        mat.emissive = linkHot.clone();
        mat.emissiveIntensity = 0.3;
      }
      const link = TOPO_LINKS.find((l) => l.id === sel.id);
      if (link) {
        [link.from, link.to].forEach((id) => {
          const g = nodeGroups.get(id);
          if (g) g.scale.setScalar(1.12);
        });
      }
    }
  };

  onBuilt({ setSelected });

  ctx.onFrame((elapsed) => {
    if (!ctx.reducedMotion) {
      root.rotation.y = Math.sin(elapsed * 0.06) * (ambient ? 0.22 : 0.1);
    }
    for (const p of packetMeshes) {
      if (selected !== null) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.visible = true;
      const t = (p.offset + elapsed * p.speed) % 1;
      p.mesh.position.copy(p.curve.getPoint(t));
    }
  });
}

function inspectorFor(sel: Selection): { title: string; rows: Array<[string, string]>; note: string } | null {
  if (!sel) return null;
  if (sel.type === 'node') {
    const node = TOPO_NODES.find((n) => n.id === sel.id) as TopoNode;
    const neighbors = TOPO_LINKS.filter((l) => l.from === node.id || l.to === node.id).map((l) =>
      l.from === node.id ? l.to : l.from,
    );
    const crossing = TOPO_PATHS.filter((p) => p.nodes.includes(node.id));
    return {
      title: node.kind === 'router' ? `مسیریاب ${node.id}` : `میزبان ${node.id}`,
      rows: [
        ['نقش', node.kind === 'router' ? 'هسته شبکه' : 'منبع/مقصد ترافیک'],
        ['همسایه‌ها', neighbors.join(' · ')],
        ['درجه', String(neighbors.length)],
        ['مسیرهای عبوری', crossing.map((p) => p.id).join(' · ') || '—'],
      ],
      note:
        node.kind === 'router'
          ? 'در TwinNet هر مسیریاب به‌صورت مجموعه‌ای از صف‌های پورت خروجی و لینک‌ها مدل می‌شود.'
          : 'ترافیک ورودی جفت‌های مبدأ–مقصد، ویژگی اولیه مسیرها را می‌سازد.',
    };
  }
  const link = TOPO_LINKS.find((l) => l.id === sel.id) as TopoLink;
  const crossing = TOPO_PATHS.filter((p) => {
    for (let i = 0; i < p.nodes.length - 1; i++) {
      if (linkKeyFor(p.nodes[i], p.nodes[i + 1]) === link.id) return true;
    }
    return false;
  });
  return {
    title: `لینک ${link.id}`,
    rows: [
      ['دو سر لینک', `${link.from} → ${link.to}`],
      ['مسیرهای عبوری', crossing.map((p) => p.id).join(' · ') || '—'],
      ['صف‌های تغذیه‌کننده', 'صف پورت خروجی دو سر'],
    ],
    note: 'ویژگی اولیه لینک: ظرفیت + سیاست زمان‌بندی صف (one-hot). حالت پنهان لینک از صف‌هایی می‌آید که به آن ترافیک تزریق می‌کنند (خط ۱۴ الگوریتم ۱).',
  };
}

export function TopologyExplorer() {
  const [sel, setSel] = useState<Selection>(null);
  const [api, setApi] = useState<Built | null>(null);
  const [pathFocus, setPathFocus] = useState<string | null>(null);

  const handlePick = (pick: { object: THREE.Object3D } | null) => {
    const next: Selection = pick?.object.userData?.kind
      ? { type: pick.object.userData.kind, id: pick.object.userData.id }
      : null;
    setSel(next);
    api?.setSelected(next);
  };

  const info = useMemo(() => inspectorFor(sel), [sel]);

  return (
    <div style={{ display: 'grid', gridTemplateRows: '1fr auto', gap: 14, height: '100%', minHeight: 0 }}>
      <div className="row" style={{ minHeight: 0, gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0, border: '1px solid var(--line)' }}>
          <SceneCanvas
            build={(ctx) => buildTopology(ctx, setApi, false)}
            onPick={handlePick}
            ariaLabel="کاوشگر سه‌بعدی زیرساخت شبکه با مسیریاب‌ها، لینک‌ها و مسیرهای ترافیک"
            hint="کشیدن: چرخش · اسکرول: بزرگ‌نمایی · کلیک: انتخاب گره یا لینک"
          />
        </div>
        <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="scene-inspector" style={{ flex: 1 }}>
            {info ? (
              <>
                <h4>
                  <span className={`tag ${sel?.type === 'node' ? 'tag--teal' : 'tag--amber'}`}>
                    {sel?.type === 'node' ? 'NODE' : 'LINK'}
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
                <p style={{ marginTop: 12, color: 'var(--muted)' }}>{info.note}</p>
              </>
            ) : (
              <>
                <h4>
                  <span className="tag tag--blue">SELECT</span>
                  کاوشگر زیرساخت
                </h4>
                <p>
                  یک گره یا لینک را انتخاب کنید. ساختار نمایش شماتیک است و فقط برای توضیح رابطه توپولوژی، مسیر و صف
                  ساخته شده؛ داده عددی مقاله نیست.
                </p>
              </>
            )}
          </div>
          <div className="panel panel--quiet" style={{ padding: '16px 18px' }}>
            <div className="panel__label" style={{ marginBottom: 10 }}>
              سه مسیر نمونه
            </div>
            {TOPO_PATHS.map((p) => (
              <button
                key={p.id}
                className={`ctrl ${pathFocus === p.id ? 'ctrl--on' : ''}`}
                style={{ width: '100%', justifyContent: 'flex-start', marginBottom: 8 }}
                onClick={() => setPathFocus((v) => (v === p.id ? null : p.id))}
              >
                <i
                  style={{
                    width: 18,
                    height: 3,
                    background: `#${p.color.toString(16).padStart(6, '0')}`,
                    display: 'inline-block',
                  }}
                />
                <b style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{p.id}</b>
                <span style={{ fontFamily: 'var(--font-mono)', direction: 'ltr', fontSize: 13 }}>
                  {p.nodes.join(' → ')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AmbientTopology() {
  return (
    <SceneCanvas
      build={(ctx) => buildTopology(ctx, () => {}, true)}
      ariaLabel="نمای سه‌بعدی شماتیک از توپولوژی شبکه و جریان مسیرها"
    />
  );
}
