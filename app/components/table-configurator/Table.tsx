'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FEET_GAP, PLINTH, type TableConfig } from './config';
import { bodyBottom, buildFaces, drawerSpec, intersect, platformFeet, platformOutline, subtract, type Face, type Rect } from './geometry';
import { drawTile, drawWood, groutColour, loadTileImage } from './textures';
import { getTile, type Tile } from './tiles';

function asTexture(cv: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function useDisposable<G extends { dispose(): void }>(make: () => G, deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(make, deps);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}

function useTileLook(tile: Tile) {
  const invalidate = useThree((s) => s.invalidate);
  const drawn = useMemo(() => { const cv = drawTile(tile, 1024 / tile.size[0]); return { map: asTexture(cv), grout: groutColour(cv) }; }, [tile]);
  const [real, setReal] = useState<{ id: string; map: THREE.Texture; grout: string } | null>(null);
  useEffect(() => {
    if (!tile.image) return;
    let live = true;
    loadTileImage(tile.image, tile.size).then(
      (cv) => { if (live) { setReal({ id: tile.id, map: asTexture(cv), grout: groutColour(cv) }); invalidate(); } },
      () => { /* keep the drawn placeholder */ },
    );
    return () => { live = false; };
  }, [tile, invalidate]);
  useEffect(() => () => drawn.map.dispose(), [drawn]);
  useEffect(() => () => real?.map.dispose(), [real]);
  return real?.id === tile.id ? real : drawn;
}

class Quads {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; idx: number[] = [];
  add(f: Face, r: Rect, lift: number, uvAt?: (x: number, y: number) => [number, number]) {
    const start = this.pos.length / 3;
    for (const [cx, cy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const x = r.x + cx * r.w, y = r.y + cy * r.h;
      for (let i = 0; i < 3; i++) this.pos.push(f.origin[i] + f.uDir[i] * x + f.vDir[i] * y + f.normal[i] * lift);
      this.nor.push(...f.normal);
      this.uv.push(...(uvAt?.(x, y) ?? [0, 0]));
    }
    this.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    return g;
  }
}

/** Tiles, the grout-coloured shell behind them, and the drawer front cut from the very same tile so the vein runs on. */
function buildBody(c: TableConfig) {
  const faces = buildFaces(c), drawer = drawerSpec(c), [tw, th] = getTile(c.tileId).size;
  const tiles = new Quads(), front = new Quads(), shell = new Quads();
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const f of faces) {
    const cut = drawer?.side === f.id ? drawer : null;
    for (const p of f.pieces) {
      const [a, b] = f.turned ? [p.h, p.w] : [p.w, p.h];
      const ou = rand() * Math.max(0, tw - a), ov = rand() * Math.max(0, th - b);
      const uvAt = (x: number, y: number): [number, number] => {
        const [s, t] = f.turned ? [y - p.y, p.x + p.w - x] : [x - p.x, y - p.y];
        return [(ou + s) / tw, (ov + t) / th];
      };
      if (!cut) { tiles.add(f, p, 0.04, uvAt); continue; }
      // The front reaches the top edge, so the seam runs along its sides and bottom.
      const seam = 0.1, { x, y, w, h } = cut.front;
      const hole = { x: x - seam, y: y - seam, w: w + 2 * seam, h: h + seam };
      subtract(p, hole).forEach((r) => tiles.add(f, r, 0.04, uvAt));
      const own = intersect(p, cut.front);
      if (own) front.add(f, own, 0.04, uvAt);
    }
    if (!f.id.startsWith('plinth')) {
      const whole = { x: 0, y: 0, w: f.u, h: f.v };
      (cut ? subtract(whole, cut.opening) : [whole]).forEach((r) => shell.add(f, r, 0));
    }
  }
  return { faces, drawer, tiles: tiles.build(), front: front.build(), shell: shell.build() };
}

/** Extruded wood with UVs in cm, so the grain keeps its real size. */
function woodGeometry(outline: [number, number][], height: number) {
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
  const bev = 0.15;
  const g = new THREE.ExtrudeGeometry(shape, { depth: height - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelOffset: -bev, bevelThickness: bev, bevelSegments: 2 });
  g.rotateX(Math.PI / 2);
  g.translate(0, height - bev, 0);
  return g;
}
const rect = (l: number, w: number): [number, number][] => [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]];

function WoodPart({ outline, height, map }: { outline: [number, number][]; height: number; map: THREE.Texture }) {
  const g = useDisposable(() => woodGeometry(outline, height), [JSON.stringify(outline), height]);
  return <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial map={map} roughness={0.62} /></mesh>;
}

function Drawer({ body, open, children }: { body: ReturnType<typeof buildBody>; open: boolean; children: React.ReactNode }) {
  const d = body.drawer!, f = body.faces.find((x) => x.id === d.side)!;
  const slide = useRef<THREE.Group>(null), t = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { invalidate(); }, [open, invalidate]);
  useFrame((_, dt) => {
    const goal = open ? 1 : 0;
    if (t.current === goal || !slide.current) return;
    const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 6);
    t.current += (goal - t.current) * k;
    if (Math.abs(goal - t.current) < 0.004) t.current = goal;
    slide.current.position.z = t.current * d.depth * 0.72;
    invalidate();
  });
  // Local frame of the face: x to the right, y up, z towards the viewer.
  const m = useMemo(() => new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.uDir), new THREE.Vector3(...f.vDir), new THREE.Vector3(...f.normal)).setPosition(...f.origin), [f]);
  const inv = useMemo(() => m.clone().invert(), [m]);
  const o = d.opening, cx = o.x + o.w / 2, wall = 1.4, depth = d.depth - 2, h = o.h - 3;
  const board = <meshStandardMaterial color="#c7a77c" roughness={0.75} />;
  return (
    <group matrix={m} matrixAutoUpdate={false}>
      <mesh position={[cx, o.y + o.h / 2, -d.depth / 2]} receiveShadow>
        <boxGeometry args={[o.w, o.h, d.depth]} /><meshStandardMaterial color="#2b231d" roughness={1} side={THREE.BackSide} />
      </mesh>
      <group ref={slide}>
        <group matrix={inv} matrixAutoUpdate={false}>{children}</group>
        <mesh position={[d.front.x + d.front.w / 2, d.front.y + d.front.h / 2, -0.98]} castShadow><boxGeometry args={[d.front.w - 0.3, d.front.h - 0.3, 1.9]} />{board}</mesh>
        <mesh position={[cx, o.y + 1.2, -depth / 2]} receiveShadow><boxGeometry args={[o.w - 1, 1, depth]} />{board}</mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[cx + s * (o.w / 2 - 0.5 - wall / 2), o.y + 1 + h / 2, -depth / 2]} castShadow receiveShadow><boxGeometry args={[wall, h, depth]} />{board}</mesh>)}
        <mesh position={[cx, o.y + 1 + h / 2, -depth + wall / 2]} receiveShadow><boxGeometry args={[o.w - 1, h, wall]} />{board}</mesh>
      </group>
    </group>
  );
}

function Feet({ c }: { c: TableConfig }) {
  const wheel = c.base === 'wheels', r = wheel ? 1.9 : 2.4;
  const spots = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * (c.length / 2 - 5), z * (c.width / 2 - 5)]);
  return [...spots, ...platformFeet(c)].map(([x, z], i) => (
    <mesh key={i} position={[x, wheel ? r : 0.9, z]} rotation-z={wheel ? Math.PI / 2 : 0} castShadow>
      <cylinderGeometry args={[r, r, wheel ? 2.6 : 1.8, 28]} /><meshStandardMaterial color="#1b1a19" roughness={0.6} />
    </mesh>
  ));
}

export function Table({ c, open = false }: { c: TableConfig; open?: boolean }) {
  const tile = getTile(c.tileId), look = useTileLook(tile);
  const wood = useDisposable(() => { const t = asTexture(drawWood(c.woodTone)); t.repeat.set(1 / 120, 1 / 120); return t; }, [c.woodTone]);
  const body = useMemo(() => buildBody(c), [c]);
  useEffect(() => () => { body.tiles.dispose(); body.front.dispose(); body.shell.dispose(); }, [body]);
  const y0 = bodyBottom(c), h = c.height - y0, outline = platformOutline(c);
  const shiny = tile.finish === 'sjaj';
  const glaze = <meshPhysicalMaterial map={look.map} roughness={shiny ? 0.22 : 0.68} specularIntensity={shiny ? 0.3 : 0.8} />;
  const pl = c.length - 2 * PLINTH.inset, pw = c.width - 2 * PLINTH.inset;
  return (
    <group>
      {/* Invisible solid that casts the shadow; the visible shell has an opening for the drawer. */}
      <mesh position={[0, y0 + h / 2, 0]} castShadow><boxGeometry args={[c.length - 0.2, h - 0.2, c.width - 0.2]} /><meshBasicMaterial colorWrite={false} depthWrite={false} /></mesh>
      <mesh position={[0, y0 + 0.02, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[c.length, c.width]} /><meshStandardMaterial color="#2a2623" /></mesh>
      <mesh geometry={body.shell} receiveShadow><meshStandardMaterial color={look.grout} roughness={0.95} /></mesh>
      <mesh geometry={body.tiles} receiveShadow>{glaze}</mesh>
      {body.drawer && <Drawer key={body.drawer.side} body={body} open={open}><mesh geometry={body.front} receiveShadow>{glaze}</mesh></Drawer>}
      {c.base === 'plinth' ? (c.plinthFinish === 'wood'
        ? <WoodPart outline={rect(pl, pw)} height={PLINTH.height} map={wood} />
        : <mesh position={[0, PLINTH.height / 2, 0]} castShadow receiveShadow><boxGeometry args={[pl, PLINTH.height, pw]} /><meshStandardMaterial color={look.grout} roughness={0.95} /></mesh>)
        : <Feet c={c} />}
      {outline && <group position-y={FEET_GAP}><WoodPart outline={outline} height={c.platformHeight - FEET_GAP} map={wood} /></group>}
      <ContactShadow c={c} outline={outline} />
    </group>
  );
}

function ContactShadow({ c, outline }: { c: TableConfig; outline: [number, number][] | null }) {
  const map = useDisposable(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const x = cv.getContext('2d')!;
    x.shadowColor = '#000'; x.shadowBlur = 34; x.shadowOffsetX = 1000; x.fillRect(48 - 1000, 48, 160, 160);
    return new THREE.CanvasTexture(cv);
  }, []);
  const patch = (l: number, w: number, x: number, z: number, y: number) => (
    <mesh rotation-x={-Math.PI / 2} position={[x, y, z]} scale={[(l * 256) / 160, (w * 256) / 160, 1]}>
      <planeGeometry /><meshBasicMaterial map={map} transparent opacity={0.45} depthWrite={false} />
    </mesh>
  );
  const xs = outline?.map((p) => p[0]) ?? [], zs = outline?.map((p) => p[1]) ?? [];
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  return <>{patch(c.length, c.width, 0, 0, 0.05)}{outline && patch(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2, 0.08)}</>;
}

export function Lights({ power = 1, shadow = 0.28 }: { power?: number; shadow?: number }) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    // three.js objects are changed in place; that is how react-three-fiber works.
    // eslint-disable-next-line react-hooks/immutability
    scene.environment = env; invalidate();
    return () => { scene.environment = null; env.dispose(); pm.dispose(); };
  }, [gl, scene, invalidate]);
  // eslint-disable-next-line react-hooks/immutability
  useEffect(() => { scene.environmentIntensity = 0.5 * power; invalidate(); }, [scene, power, invalidate]);
  // The target sits next to the light, so moving the group never changes the light's direction.
  const target = useMemo(() => new THREE.Object3D(), []);
  return <>
    <primitive object={target} />
    <directionalLight target={target} position={[-140, 260, 120]} intensity={1.85 * power} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-bias={-0.0006} shadow-normalBias={0.4}>
      <orthographicCamera attach="shadow-camera" args={[-190, 190, 190, -190, 10, 700]} />
    </directionalLight>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[4000, 4000]} /><shadowMaterial opacity={shadow} /></mesh>
  </>;
}

/** Copies the current 3D frame at the wanted width, on a transparent ground. */
export type Capture = (width: number) => HTMLCanvasElement;
export function CaptureBridge({ onReady }: { onReady: (c: Capture | null) => void }) {
  const { gl, scene, camera, size } = useThree();
  useEffect(() => {
    onReady((width) => {
      const old = gl.getPixelRatio();
      gl.setPixelRatio(Math.min(width, 4096) / size.width);
      gl.render(scene, camera);
      const cv = document.createElement('canvas');
      cv.width = gl.domElement.width; cv.height = gl.domElement.height;
      cv.getContext('2d')!.drawImage(gl.domElement, 0, 0);
      gl.setPixelRatio(old);
      gl.render(scene, camera);
      return cv;
    });
    return () => onReady(null);
  }, [gl, scene, camera, size, onReady]);
  return null;
}
