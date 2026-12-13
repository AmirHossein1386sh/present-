import * as THREE from 'three';
import { SceneCanvas } from './SceneCanvas';
import { COLORS, boxEdges, makeLabel, matteMetal, type SceneCtx } from './scene-kit';

/**
 * Compact cover emblem — TwinNet path/queue/link triad.
 * Intentionally smaller than the full topology explorer so typography leads.
 */
function buildCover(ctx: SceneCtx) {
  const { scene, camera, controls } = ctx;
  const root = new THREE.Group();
  scene.add(root);

  camera.position.set(3.8, 2.6, 6.4);
  controls.target.set(0, 0.15, 0);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 9;
  controls.update();

  // Soft pedestal — small footprint
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.35, 0.12, 48),
    matteMetal(0x121a24, { metalness: 0.45, roughness: 0.55 }),
  );
  pedestal.position.y = -1.05;
  root.add(pedestal);
  root.add(boxEdges(4.2, 0.14, 4.2, COLORS.line, 0.25));

  const layers: Array<{ y: number; color: number; ids: string[]; label: string }> = [
    { y: 1.15, color: COLORS.teal, ids: ['P1', 'P2', 'P3'], label: 'PATHS' },
    { y: 0.05, color: COLORS.blue, ids: ['Q1', 'Q2'], label: 'QUEUES' },
    { y: -0.95, color: COLORS.amber, ids: ['L1'], label: 'LINKS' },
  ];

  layers.forEach((layer) => {
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 1.05),
      new THREE.MeshStandardMaterial({
        color: 0x0e151e,
        metalness: 0.25,
        roughness: 0.7,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      }),
    );
    plate.rotation.x = -Math.PI / 2;
    plate.position.set(0, layer.y - 0.28, 0);
    root.add(plate);

    const tag = makeLabel(layer.label, `#${layer.color.toString(16).padStart(6, '0')}`, 0.28, { mono: true });
    tag.position.set(-2.05, layer.y, 0);
    root.add(tag);

    const n = layer.ids.length;
    const span = n === 1 ? 0 : 1.35;
    layer.ids.forEach((id, i) => {
      const x = n === 1 ? 0 : -span / 2 + (span / (n - 1)) * i;
      const g = new THREE.Group();
      g.position.set(x, layer.y, 0);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.42, 0.7),
        matteMetal(0x16202d, { metalness: 0.55, roughness: 0.38, emissive: layer.color, emissiveIntensity: 0.14 }),
      );
      g.add(body);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.06, 0.55),
        new THREE.MeshStandardMaterial({
          color: 0x1c2a38,
          emissive: new THREE.Color(layer.color),
          emissiveIntensity: 0.22,
          metalness: 0.5,
          roughness: 0.35,
        }),
      );
      cap.position.y = 0.26;
      g.add(cap);
      g.add(boxEdges(0.97, 0.44, 0.72, layer.color, 0.45));
      const label = makeLabel(id, '#f4f6f9', 0.3, { mono: true });
      label.position.set(0, 0.02, 0.42);
      g.add(label);
      root.add(g);
    });
  });

  // Vertical connectors (path → queue → link)
  const links: Array<[THREE.Vector3, THREE.Vector3, number]> = [
    [new THREE.Vector3(-0.67, 0.9, 0), new THREE.Vector3(-0.67, 0.3, 0), COLORS.teal],
    [new THREE.Vector3(0.67, 0.9, 0), new THREE.Vector3(0.67, 0.3, 0), COLORS.teal],
    [new THREE.Vector3(-0.67, -0.2, 0), new THREE.Vector3(0, -0.7, 0), COLORS.blue],
    [new THREE.Vector3(0.67, -0.2, 0), new THREE.Vector3(0, -0.7, 0), COLORS.blue],
  ];
  links.forEach(([a, b, color]) => {
    const mid = a.clone().lerp(b, 0.5);
    mid.z = 0.2;
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    root.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, 0.022, 6, false),
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.4,
          roughness: 0.4,
          transparent: true,
          opacity: 0.55,
        }),
      ),
    );
  });

  root.scale.setScalar(0.92);

  ctx.onFrame((elapsed) => {
    if (!ctx.reducedMotion) {
      root.rotation.y = Math.sin(elapsed * 0.18) * 0.22;
    }
  });
}

export function CoverEmblem() {
  return (
    <SceneCanvas
      build={(ctx) => buildCover(ctx)}
      ariaLabel="نماد سه‌بعدی فشرده معماری TwinNet: مسیر، صف و لینک"
    />
  );
}
