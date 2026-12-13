import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const COLORS = {
  obsidian: 0x080b10,
  graphite: 0x111923,
  surface: 0x222f3d,
  teal: 0x65e0d0,
  blue: 0x7eb0c8,
  amber: 0xd5a76c,
  text: 0xf4f6f9,
  muted: 0xa5afbd,
  line: 0x2a3848,
  metal: 0x3a4a5c,
  chassis: 0x1a2430,
};

export type SceneCtx = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  width: number;
  height: number;
  raycaster: THREE.Raycaster;
  pointer: THREE.Vector2;
  reducedMotion: boolean;
  onFrame: (cb: (elapsed: number, delta: number) => void) => void;
};

export type SceneHandle = {
  setStep?: (step: number) => void;
  applyConfig?: (config: Record<string, number | string | boolean>) => void;
  reset?: () => void;
};

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

/** Canvas-texture sprite used for in-scene technical labels. */
export function makeLabel(
  text: string,
  color = '#f4f6f9',
  size = 0.48,
  opts: { mono?: boolean; align?: 'right' } = {},
): THREE.Sprite {
  const dpr = 2;
  const pad = 14;
  const fontPx = 48;
  const font = `${opts.mono ? 500 : 600} ${fontPx}px ${opts.mono ? 'ui-monospace, monospace' : "'Estedad', sans-serif"}`;
  const measure = document.createElement('canvas').getContext('2d')!;
  measure.font = font;
  const w = Math.ceil(measure.measureText(text).width) + pad * 2;
  const h = fontPx + pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.direction = 'ltr';
  ctx.fillText(text, pad, h / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set((w / h) * size, size, 1);
  return sprite;
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => disposeMaterial(m));
    else if (mat) disposeMaterial(mat);
  });
}

function disposeMaterial(material: THREE.Material): void {
  const anyMat = material as THREE.Material & { map?: THREE.Texture | null };
  if (anyMat.map) anyMat.map.dispose();
  material.dispose();
}

export function makeGlowTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function boxEdges(w: number, h: number, d: number, color: number, opacity = 1): THREE.LineSegments {
  const geo = new THREE.BoxGeometry(w, h, d);
  const edges = new THREE.EdgesGeometry(geo);
  geo.dispose();
  const mat = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  return new THREE.LineSegments(edges, mat);
}

export function preferReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Matte industrial chassis material. */
export function matteMetal(color = COLORS.chassis, opts: { metalness?: number; roughness?: number; emissive?: number; emissiveIntensity?: number } = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metalness ?? 0.55,
    roughness: opts.roughness ?? 0.42,
    emissive: new THREE.Color(opts.emissive ?? 0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
}

/** Soft acrylic / glass panel. */
export function glassMat(color: number, opacity = 0.22) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.05,
    roughness: 0.18,
    transmission: 0.35,
    thickness: 0.4,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
  });
}

/** Router chassis with front ports — industrial look, not a sphere. */
export function makeRouterChassis(accent = COLORS.blue): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.72), matteMetal(COLORS.chassis, { metalness: 0.62, roughness: 0.38 }));
  g.add(body);

  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.28, 0.04),
    matteMetal(0x0e151e, { metalness: 0.3, roughness: 0.55 }),
  );
  face.position.set(0, 0, 0.38);
  g.add(face);

  for (let i = 0; i < 4; i++) {
    const port = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.08, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0x0a1018,
        emissive: new THREE.Color(accent),
        emissiveIntensity: 0.35,
        metalness: 0.4,
        roughness: 0.4,
      }),
    );
    port.position.set(-0.28 + i * 0.18, 0, 0.4);
    g.add(port);
  }

  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.76), matteMetal(COLORS.metal, { metalness: 0.7, roughness: 0.3 }));
  rail.position.y = 0.23;
  g.add(rail);

  const edge = boxEdges(0.96, 0.43, 0.73, accent, 0.35);
  g.add(edge);
  return g;
}

/** Host / endpoint as a compact server brick. */
export function makeHostUnit(accent = COLORS.teal): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), matteMetal(0x15202c, { metalness: 0.5, roughness: 0.45 }));
  g.add(body);
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.06, 0.62),
    new THREE.MeshStandardMaterial({
      color: 0x1c2a38,
      emissive: new THREE.Color(accent),
      emissiveIntensity: 0.25,
      metalness: 0.55,
      roughness: 0.35,
    }),
  );
  lid.position.y = 0.38;
  g.add(lid);
  g.add(boxEdges(0.72, 0.72, 0.72, accent, 0.4));
  return g;
}

/** Link conduit between two points. */
export function makeConduit(from: THREE.Vector3, to: THREE.Vector3, radius = 0.045, color = COLORS.line): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 10, 1, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.65,
    roughness: 0.32,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(from).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}

/** Ground grid plate for architectural composition. */
export function makeFloor(size = 22, color = 0x0c121a): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.9 }),
  );
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = -2.4;
  g.add(plate);

  const grid = new THREE.GridHelper(size, 24, 0x1c2836, 0x141c28);
  grid.position.y = -2.38;
  const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
  mats.forEach((m) => {
    const mm = m as THREE.Material & { transparent?: boolean; opacity?: number };
    mm.transparent = true;
    mm.opacity = 0.45;
  });
  g.add(grid);
  return g;
}

/** Soft professional three-point lighting. */
export function applyStudioLights(scene: THREE.Scene): void {
  scene.add(new THREE.AmbientLight(0xb8c4d4, 0.55));
  const key = new THREE.DirectionalLight(0xe8eef8, 1.15);
  key.position.set(7, 14, 9);
  key.castShadow = false;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x65e0d0, 0.28);
  fill.position.set(-8, 6, -4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xd5a76c, 0.22);
  rim.position.set(2, 4, -10);
  scene.add(rim);
}
