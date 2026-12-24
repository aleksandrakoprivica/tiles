'use client';
import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { TableConfig } from './config';
import { bounds, buildFaces, drawerSpec } from './geometry';
import { CaptureBridge, Lights, Table, type Capture } from './Table';

export type ViewName = '3d' | 'front' | 'side' | 'top' | 'low' | 'edge' | 'base' | 'drawer';
export type View = { name: ViewName; key: number };
/** Pixels of the stage covered by the title or by buttons. The table is framed in what is left. */
export type Insets = { top: number; right: number; bottom: number; left: number };
export type StageApi = { zoom: (factor: number) => void };
const LENS = 30;

/** Everything that has to stay in the picture: the table, its platform and an open drawer. */
function outlinePoints(c: TableConfig, open: boolean) {
  const b = bounds(c), pts: THREE.Vector3[] = [];
  for (const x of [-c.length / 2, c.length / 2]) for (const z of [-c.width / 2, c.width / 2]) for (const y of [0, c.height]) pts.push(new THREE.Vector3(x, y, z));
  if (c.wood !== 'none') for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) for (const y of [0, c.platformHeight]) pts.push(new THREE.Vector3(x, y, z));
  const d = open ? drawerSpec(c) : null;
  if (d) {
    const f = buildFaces(c).find((q) => q.id === d.side)!, out = d.depth * 0.72;
    for (const x of [d.front.x, d.front.x + d.front.w]) for (const y of [d.front.y, d.front.y + d.front.h])
      pts.push(new THREE.Vector3(...([0, 1, 2].map((i) => f.origin[i] + f.uDir[i] * x + f.vDir[i] * y + f.normal[i] * out) as [number, number, number])));
  }
  return pts;
}

/** The exact distance and centre that show all points from this direction, whatever the screen shape. */
function frameAll(pts: THREE.Vector3[], dir: THREE.Vector3, w: number, h: number, inset: Insets) {
  const vt = Math.tan((LENS * Math.PI) / 360);
  const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(right);
  // Half of the free area, in units of the view plane one step away, with a little air for the shadow.
  const ax = (vt * Math.max(80, w - inset.left - inset.right) * 0.9) / h, ay = (vt * Math.max(80, h - inset.top - inset.bottom) * 0.88) / h;
  const target = new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3());
  let dist = 100;
  for (let i = 0; i < 6; i++) {
    const rel = pts.map((p) => { const q = p.clone().sub(target); return { x: q.dot(right), y: q.dot(up), z: q.dot(dir) }; });
    dist = Math.max(...rel.map((r) => r.z + Math.max(Math.abs(r.x) / ax, Math.abs(r.y) / ay)));
    const xs = rel.map((r) => r.x / (dist - r.z)), ys = rel.map((r) => r.y / (dist - r.z));
    target.addScaledVector(right, ((Math.min(...xs) + Math.max(...xs)) / 2) * dist).addScaledVector(up, ((Math.min(...ys) + Math.max(...ys)) / 2) * dist);
  }
  return { target, dist };
}

function CameraRig({ c, view, open, insets, move, onApi, onTouch }: {
  c: TableConfig; view: View; open: boolean; insets: Insets; move: boolean; onApi: (a: StageApi | null) => void; onTouch: () => void;
}) {
  const { camera, size, invalidate } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update(): void } | null;
  const goal = useRef<{ at: THREE.Spherical; t: THREE.Vector3 } | null>(null);
  const first = useRef(true), lastView = useRef(-1), full = useRef(300), centre = useRef(new THREE.Vector3());
  const { top, right, bottom, left } = insets;

  // Centre the picture in the free part of the stage, not behind the title.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.setViewOffset(size.width, size.height, (right - left) / 2, (bottom - top) / 2, size.width, size.height);
    invalidate();
  }, [camera, size.width, size.height, top, right, bottom, left, invalidate]);

  // A new view changes the angle. A new size or extra keeps the customer's angle and only fits the table again.
  const { length, width, height, wood, platformHeight, platformDepth, mirror, drawer, base } = c;
  useEffect(() => {
    if (!controls) return;
    const m = mirror ? -1 : 1, fresh = lastView.current !== view.key;
    lastView.current = view.key;
    let dir = camera.position.clone().sub(controls.target).normalize();
    let near: { t: THREE.Vector3; dist: number } | null = null;
    if (fresh || first.current) {
      dir = new THREE.Vector3(0.5 * m, 0.52, 0.86);
      if (view.name === 'front') dir.set(0, 0.06, 1);
      if (view.name === 'side') dir.set(m, 0.06, 0);
      if (view.name === 'top') dir.set(0, 1, 0.001);
      if (view.name === 'low') dir.set(-0.5 * m, 0.16, 0.86);
      if (view.name === 'drawer') {
        const n = { front: [0.55, 1], back: [-0.55, -1], right: [1, 0.55], left: [-1, 0.55] }[drawerSpec(c)?.side ?? 'front'];
        dir.set(n[0], 0.85, n[1]);
      }
      // The only two views that show a part of the table on purpose.
      if (view.name === 'edge') { dir.set(-0.5 * m, 0.55, 0.85); near = { t: new THREE.Vector3((-m * length) / 2, height * 0.8, width / 2), dist: 95 }; }
      if (view.name === 'base') { dir.set(-0.5 * m, 0.1, 0.86); near = { t: new THREE.Vector3((-m * length) / 2 + m * 14, 9, width / 2), dist: 90 }; }
      dir.normalize();
    }
    const all = frameAll(outlinePoints(c, open), dir, size.width, size.height, insets);
    full.current = all.dist; centre.current.copy(all.target);
    const dist = near ? Math.min(near.dist, all.dist * 0.65) : all.dist;
    goal.current = { at: new THREE.Spherical().setFromVector3(dir.multiplyScalar(dist)), t: near?.t ?? all.target };
    invalidate();
  }, [view, open, controls, size.width, size.height, top, right, bottom, left, length, width, height, wood, platformHeight, platformDepth, mirror, drawer, base]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!controls) return;
    onApi({
      zoom: (f) => {
        const now = goal.current?.at ?? new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
        const at = now.clone(); at.radius = THREE.MathUtils.clamp(at.radius * f, 70, full.current * 1.6);
        goal.current = { at, t: goal.current?.t ?? controls.target.clone() };
        invalidate();
      },
    });
    return () => onApi(null);
  }, [camera, controls, onApi, invalidate]);

  useFrame((_, dt) => {
    const g = goal.current;
    if (!g || !controls) return;
    const calm = first.current || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const k = calm ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 8);
    // Travel around the table, never through it.
    const now = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const turn = Math.atan2(Math.sin(g.at.theta - now.theta), Math.cos(g.at.theta - now.theta));
    now.theta += turn * k; now.phi += (g.at.phi - now.phi) * k; now.radius += (g.at.radius - now.radius) * k;
    controls.target.lerp(g.t, k);
    camera.position.setFromSpherical(now).add(controls.target);
    controls.update();
    if (Math.abs(turn) + Math.abs(g.at.phi - now.phi) < 0.004 && Math.abs(g.at.radius - now.radius) < 0.4 && controls.target.distanceTo(g.t) < 0.3) goal.current = null;
    first.current = false;
    invalidate();
  });

  // One finger or the left button turns (or moves, in move mode). Two fingers move and zoom. The right button always moves.
  const buttons = useMemo(() => ({ LEFT: move ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }), [move]);
  const touches = useMemo(() => ({ ONE: move ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }), [move]);
  return <OrbitControls makeDefault enablePan enableZoom enableDamping dampingFactor={0.12} rotateSpeed={0.8} minDistance={70} maxDistance={1400}
    maxPolarAngle={Math.PI / 2 - 0.01} mouseButtons={buttons} touches={touches}
    onStart={() => { goal.current = null; onTouch(); }}
    onChange={() => {
      // The table can be moved, but never lost.
      if (!controls || goal.current) return;
      const off = controls.target.clone().sub(centre.current), limit = Math.max(length, width, height) * 0.7;
      if (off.length() > limit) {
        const fixed = centre.current.clone().add(off.setLength(limit)), d = fixed.clone().sub(controls.target);
        controls.target.add(d); camera.position.add(d);
      }
    }} />;
}

export default function StudioStage({ c, frame, view, open, insets, move, onCapture, onApi, onTouch }: {
  c: TableConfig;
  /** Latest config for framing, while `c` may lag behind during slider drags. */
  frame: TableConfig;
  view: View; open: boolean; insets: Insets; move: boolean;
  onCapture: (c: Capture | null) => void; onApi: (a: StageApi | null) => void; onTouch: () => void;
}) {
  return (
    <Canvas shadows flat frameloop="demand" dpr={[1, 2]} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: LENS, near: 5, far: 4000, position: [150, 160, 260] }}>
      <Lights />
      <Table c={c} open={open} />
      <CameraRig c={frame} view={view} open={open} insets={insets} move={move} onApi={onApi} onTouch={onTouch} />
      <CaptureBridge onReady={onCapture} />
    </Canvas>
  );
}
