'use client';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { fits } from './availability';
import type { TableConfig } from './config';
import { bounds } from './geometry';
import { CaptureBridge, Lights, Table, type Capture } from './Table';
import { TileSwatch } from './TileSwatch';
import { getTiles } from './tiles';
import type { Text } from './i18n';

/**
 * Placing a table in a photo.
 * The camera never moves: it stands at eye height with a phone's field of view, like the person who took the photo.
 * The table is held by a point on the screen, so dragging feels direct and tilting the floor never throws it out of view.
 */
export type Placement = { x: number; y: number; turn: number; size: number; tilt: number };
export type RoomPhoto = { url: string; width: number; height: number; light: number };
export const START: Placement = { x: 0.5, y: 0.64, turn: -25, size: 90, tilt: 24 };

const EYE = 150, LONG_SIDE_FOV = 69; // 26 mm phone lens
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** vertical field of view in degrees for a photo's shape */
function photoFov(p: RoomPhoto) {
  if (p.height >= p.width) return LONG_SIDE_FOV;
  return (2 * Math.atan(Math.tan((LONG_SIDE_FOV * Math.PI) / 360) * (p.height / p.width)) * 180) / Math.PI;
}

/** Where a screen point (0..1) meets the floor. Points near or above the horizon stop at 9 m. */
function floorPoint(p: Placement, photo: RoomPhoto) {
  const vt = Math.tan((photoFov(photo) * Math.PI) / 360), a = (p.tilt * Math.PI) / 180;
  const sx = (p.x * 2 - 1) * vt * (photo.width / photo.height), sy = (1 - p.y * 2) * vt;
  const dy = sy * Math.cos(a) - Math.sin(a), dz = -(Math.cos(a) + sy * Math.sin(a));
  const t = dy < -0.02 ? Math.min(EYE / -dy, 900) : 900;
  return { x: sx * t, z: dz * t };
}

function PhotoCamera({ photo, tilt }: { photo: RoomPhoto; tilt: number }) {
  const { camera, invalidate } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    // three.js objects are changed in place; that is how react-three-fiber works.
    // eslint-disable-next-line react-hooks/immutability
    cam.fov = photoFov(photo); cam.position.set(0, EYE, 0); cam.rotation.set((-tilt * Math.PI) / 180, 0, 0);
    cam.updateProjectionMatrix(); invalidate();
  }, [camera, photo, tilt, invalidate]);
  return null;
}

/** Floor mat with a front marker. It shows the assumed floor while the table is being placed. */
function Guide({ radius }: { radius: number }) {
  return (
    <group position-y={0.3}>
      <gridHelper args={[radius * 3, 6, '#ffffff', '#ffffff']} />
      <mesh rotation-x={-Math.PI / 2}><ringGeometry args={[radius, radius + 2.5, 72]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>
  );
}

export async function readPhoto(file: File): Promise<RoomPhoto> {
  const url = URL.createObjectURL(file), img = new Image();
  await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error('unreadable')); img.src = url; }).catch((e) => { URL.revokeObjectURL(url); throw e; });
  const cv = document.createElement('canvas'); cv.width = cv.height = 24;
  const x = cv.getContext('2d')!; x.drawImage(img, 0, 0, 24, 24);
  const d = x.getImageData(0, 0, 24, 24).data;
  let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  // Match the table's light to the room, within reason.
  return { url, width: img.naturalWidth, height: img.naturalHeight, light: clamp(sum / 576 / 135, 0.6, 1.1) };
}

export default function RoomStage({ c, photo, place, locked, text, onPlace, onLock, onTile, onSave, onShare, onPhoto, onClose, status }: {
  c: TableConfig; photo: RoomPhoto; place: Placement; locked: boolean; text: Text; status: string;
  onPlace: (p: Placement) => void; onLock: (v: boolean) => void; onTile: (id: string) => void;
  onSave: (make: () => HTMLCanvasElement) => void; onShare: () => void; onPhoto: (f?: File) => void; 
  /** Called with the finished picture when the table was locked in place. */
  onClose: (picture?: HTMLCanvasElement) => void;
}) {
  const area = useRef<HTMLDivElement>(null), dialog = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const capture = useRef<Capture | null>(null);
  const setCapture = useCallback((f: Capture | null) => { capture.current = f; }, []);
  const now = useRef(place);
  useLayoutEffect(() => { now.current = place; }, [place]);
  const patch = useCallback((p: Partial<Placement>) => {
    const n = { ...now.current, ...p };
    n.x = clamp(n.x, 0.02, 0.98); n.y = clamp(n.y, 0.05, 0.98); n.size = clamp(n.size, 40, 220); n.tilt = clamp(n.tilt, 5, 75);
    n.turn = ((n.turn + 540) % 360) - 180;
    now.current = n; onPlace(n);
  }, [onPlace]);

  useEffect(() => {
    const el = area.current!;
    const ro = new ResizeObserver(() => {
      const k = Math.min(el.clientWidth / photo.width, el.clientHeight / photo.height);
      setBox({ w: Math.floor(photo.width * k), h: Math.floor(photo.height * k) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [photo]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, flow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.current?.focus();
    return () => { document.documentElement.style.overflow = flow; before?.focus?.(); };
  }, []);

  // One finger moves the table (or turns it once locked). Two fingers turn and resize it.
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const up = (e: React.PointerEvent) => { fingers.current.delete(e.pointerId); };
  const move = (e: React.PointerEvent) => {
    const f = fingers.current, old = f.get(e.pointerId);
    if (!old || !box.w) return;
    const cur = { x: e.clientX, y: e.clientY }, p = now.current;
    if (f.size === 1) {
      if (locked) patch({ turn: p.turn + (cur.x - old.x) * 0.5 });
      else patch({ x: p.x + (cur.x - old.x) / box.w, y: p.y + (cur.y - old.y) / box.h });
    } else if (f.size === 2 && !locked) {
      const o = [...f.entries()].find(([id]) => id !== e.pointerId)![1];
      const a = { x: old.x - o.x, y: old.y - o.y }, b = { x: cur.x - o.x, y: cur.y - o.y };
      let da = Math.atan2(b.y, b.x) - Math.atan2(a.y, a.x);
      da = Math.atan2(Math.sin(da), Math.cos(da));
      patch({
        size: (p.size * Math.hypot(b.x, b.y)) / Math.max(20, Math.hypot(a.x, a.y)), turn: p.turn - (da * 180) / Math.PI,
        x: p.x + (cur.x - old.x) / 2 / box.w, y: p.y + (cur.y - old.y) / 2 / box.h,
      });
    }
    f.set(e.pointerId, cur);
  };
  const keys = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    if (locked) patch({ turn: now.current.turn + d[0] * 5 });
    else patch({ x: now.current.x + d[0] * 0.01, y: now.current.y + d[1] * 0.01 });
  };

  const at = floorPoint(place, photo), b = bounds(c);
  const compose = () => {
    const w = Math.min(2400, Math.max(1200, photo.width)), h = Math.round((w * photo.height) / photo.width);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d')!, img = area.current!.querySelector('img')!;
    x.drawImage(img, 0, 0, w, h);
    if (capture.current) x.drawImage(capture.current(w), 0, 0, w, h);
    return cv;
  };
  const leave = () => onClose(locked ? compose() : undefined);
  const strip = useMemo(() => { const list = getTiles().filter((t) => fits(t, c)), i = list.findIndex((t) => t.id === c.tileId); return [...list.slice(i), ...list.slice(0, i)]; }, [c]);
  const slider = (id: 'turn' | 'size' | 'tilt', min: number, max: number) => (
    <label className="tb-mini" key={id}><span>{text.room[id]}</span>
      <input id={`room-${id}`} type="range" min={min} max={max} value={Math.round(place[id])} onChange={(e) => patch({ [id]: +e.target.value })} /></label>
  );

  return (
    <div className="tb-room" ref={dialog} role="dialog" aria-modal="true" aria-label={text.room.title} tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') leave();
        if (e.key === 'Tab') {
          const f = [...dialog.current!.querySelectorAll<HTMLElement>('button,input,[tabindex="0"]')], first = f[0], last = f[f.length - 1];
          if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }}>
      <header>
        <label className="tb-ghost">{text.room.change}<input id="room-photo" type="file" accept="image/*" onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} /></label>
        <button type="button" className="tb-ghost" onClick={leave}>{locked ? text.room.done : text.room.close}</button>
      </header>
      <div className="tb-photo" ref={area}>
        <div style={{ width: box.w, height: box.h }} className={locked ? 'is-locked' : ''} tabIndex={0} role="application" aria-label={locked ? text.room.lockedHint : text.room.hint}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
          onWheel={(e) => { if (!locked) patch({ size: now.current.size * (1 - e.deltaY * 0.0008) }); }}>
          <img src={photo.url} alt={text.room.photoAlt} draggable={false} />
          {box.w > 0 && (
            <Canvas shadows flat frameloop="demand" dpr={[1, 2]} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 60, near: 5, far: 3000 }}>
              <PhotoCamera photo={photo} tilt={place.tilt} />
              {/* The light and its shadow area travel with the table. */}
              <group position={[at.x, 0, at.z]}>
                <Lights power={photo.light} shadow={0.36} />
                <group rotation-y={(place.turn * Math.PI) / 180} scale={place.size / 100}>
                  {/* Turn around the middle of the whole piece, platform included. */}
                  <group position={[-(b.x0 + b.x1) / 2, 0, -(b.z0 + b.z1) / 2]}><Table c={c} /></group>
                  {!locked && <Guide radius={Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2 + 4} />}
                </group>
              </group>
              <CaptureBridge onReady={setCapture} />
            </Canvas>
          )}
        </div>
      </div>
      <footer>
        <p>{locked ? text.room.lockedHint : text.room.hint}</p>
        {!locked ? <>
          <div className="tb-minis">{slider('turn', -180, 180)}{slider('size', 40, 220)}{slider('tilt', 5, 75)}</div>
          <button type="button" className="tb-primary" onClick={() => onLock(true)}>{text.room.lock}</button>
        </> : <>
          <div className="tb-strip">{strip.map((t) => <button type="button" key={t.id} title={t.name} aria-label={t.name} aria-pressed={t.id === c.tileId} onClick={() => onTile(t.id)}><TileSwatch tile={t} /></button>)}</div>
          <div className="tb-actions">
            <button type="button" className="tb-ghost" onClick={() => onLock(false)}>{text.room.unlock}</button>
            <button type="button" className="tb-ghost" onClick={onShare}>{text.share.copy}</button>
            <button type="button" className="tb-primary" onClick={() => onSave(compose)}>{text.share.save}</button>
          </div>
        </>}
        <span role="status">{status}</span>
      </footer>
    </div>
  );
}
