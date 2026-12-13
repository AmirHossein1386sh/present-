import { useEffect, useRef, useState, type CSSProperties } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  COLORS,
  applyStudioLights,
  disposeObject,
  isWebGLAvailable,
  preferReducedMotion,
  type SceneCtx,
  type SceneHandle,
} from './scene-kit';

type PickInfo = { object: THREE.Object3D; point: THREE.Vector3 };

type Props = {
  build: (ctx: SceneCtx, api: { handle: SceneHandle }) => void;
  onPick?: (info: PickInfo | null) => void;
  onReady?: (handle: SceneHandle) => void;
  ariaLabel: string;
  hint?: string;
  style?: CSSProperties;
};

export function SceneCanvas({ build, onPick, onReady, ariaLabel, hint, style }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const buildRef = useRef(build);
  const pickRef = useRef(onPick);
  const readyRef = useRef(onReady);
  buildRef.current = build;
  pickRef.current = onPick;
  readyRef.current = onReady;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (!isWebGLAvailable()) {
      setFailed(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(COLORS.obsidian, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(COLORS.obsidian, 24, 52);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    camera.position.set(0, 7, 15);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.rotateSpeed = 0.5;
    controls.zoomSpeed = 0.7;
    controls.panSpeed = 0.55;
    controls.minDistance = 5;
    controls.maxDistance = 36;
    controls.maxPolarAngle = Math.PI * 0.86;
    controls.target.set(0, 0, 0);

    applyStudioLights(scene);

    const frameCallbacks: Array<(elapsed: number, delta: number) => void> = [];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const reducedMotion = preferReducedMotion();

    const ctx: SceneCtx = {
      scene,
      camera,
      renderer,
      controls,
      width: host.clientWidth || 800,
      height: host.clientHeight || 450,
      raycaster,
      pointer,
      reducedMotion,
      onFrame: (cb) => frameCallbacks.push(cb),
    };

    const handle: SceneHandle = {};
    buildRef.current(ctx, { handle });
    readyRef.current?.(handle);

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      ctx.width = w;
      ctx.height = h;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let disposed = false;
    let rafId = 0;
    const clock = new THREE.Clock();
    const loop = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      for (const cb of frameCallbacks) cb(elapsed, delta);
      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    let downX = 0;
    let downY = 0;
    const onDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      e.stopPropagation();
    };
    const onUp = (e: PointerEvent) => {
      if (!pickRef.current) return;
      if (Math.abs(e.clientX - downX) > 5 || Math.abs(e.clientY - downY) > 5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const pickables: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if (o.userData.pickable) pickables.push(o);
      });
      const hits = raycaster.intersectObjects(pickables, true);
      if (hits.length > 0) {
        let target: THREE.Object3D | null = hits[0].object;
        while (target && !target.userData.pickable && target.parent) target = target.parent;
        pickRef.current?.(target ? { object: target, point: hits[0].point } : null);
      } else {
        pickRef.current(null);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!pickRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const pickables: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if (o.userData.pickable) pickables.push(o);
      });
      renderer.domElement.style.cursor = raycaster.intersectObjects(pickables, true).length ? 'pointer' : 'grab';
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointermove', onMove);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointermove', onMove);
      controls.dispose();
      disposeObject(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
      scene.clear();
    };
  }, []);

  return (
    <div className="scene" ref={hostRef} style={style} role="img" aria-label={ariaLabel}>
      {failed && (
        <div className="scene__fallback">
          <div>
            <strong style={{ color: 'var(--text)' }}>WebGL در این مرورگر در دسترس نیست.</strong>
            <p style={{ marginTop: 10, maxWidth: 420 }}>
              نمایش سه‌بعدی غیرفعال شد. متن، جدول‌ها و نمودارهای همین اسلاید کامل و قابل استفاده هستند.
            </p>
          </div>
        </div>
      )}
      {hint && !failed && <div className="scene__hint">{hint}</div>}
    </div>
  );
}
