import { DRAWER_MARGIN, FEET_GAP, PLINTH, type TableConfig } from './config';
import { getTile } from './tiles';

export type V3 = [number, number, number];
export type Rect = { x: number; y: number; w: number; h: number };
export type Side = 'front' | 'back' | 'right' | 'left';
export type Face = {
  id: 'top' | Side | `plinth-${Side}`; u: number; v: number;
  /** World position of the lower-left corner, and the face's axes. */
  origin: V3; uDir: V3; vDir: V3; normal: V3;
  /** True when the tile's long side runs along v. */
  turned: boolean; pieces: Rect[];
};

/** One tile per side, turned if that is the way it fits. */
function layout(u: number, v: number, [a, b]: [number, number]) {
  const straight = u <= a + 1e-6 && v <= b + 1e-6;
  return { turned: !straight && u <= b + 1e-6 && v <= a + 1e-6, pieces: [{ x: 0, y: 0, w: u, h: v }] };
}

export const bodyBottom = (c: TableConfig) => (c.base === 'plinth' ? PLINTH.height : FEET_GAP);

function sides(l: number, w: number, y: number, h: number) {
  return {
    front: { u: l, v: h, origin: [-l / 2, y, w / 2], uDir: [1, 0, 0], vDir: [0, 1, 0], normal: [0, 0, 1] },
    back: { u: l, v: h, origin: [l / 2, y, -w / 2], uDir: [-1, 0, 0], vDir: [0, 1, 0], normal: [0, 0, -1] },
    right: { u: w, v: h, origin: [l / 2, y, w / 2], uDir: [0, 0, -1], vDir: [0, 1, 0], normal: [1, 0, 0] },
    left: { u: w, v: h, origin: [-l / 2, y, -w / 2], uDir: [0, 0, 1], vDir: [0, 1, 0], normal: [-1, 0, 0] },
  } satisfies Record<Side, Omit<Face, 'id' | 'turned' | 'pieces'>>;
}

export function buildFaces(c: TableConfig): Face[] {
  const size = getTile(c.tileId).size, y = bodyBottom(c);
  const list: Omit<Face, 'turned' | 'pieces'>[] = [
    { id: 'top', u: c.length, v: c.width, origin: [-c.length / 2, c.height, c.width / 2], uDir: [1, 0, 0], vDir: [0, 0, -1], normal: [0, 1, 0] },
  ];
  for (const [id, f] of Object.entries(sides(c.length, c.width, y, c.height - y))) list.push({ id: id as Side, ...f } as Omit<Face, 'turned' | 'pieces'>);
  if (c.base === 'plinth' && c.plinthFinish === 'tile')
    for (const [id, f] of Object.entries(sides(c.length - 2 * PLINTH.inset, c.width - 2 * PLINTH.inset, 0, PLINTH.height)))
      list.push({ id: `plinth-${id as Side}`, ...f } as Omit<Face, 'turned' | 'pieces'>);
  return list.map((f) => ({ ...f, ...layout(f.u, f.v, size) }));
}

/** The drawer opens on a side that no wooden platform blocks. */
export function drawerSpec(c: TableConfig): { side: Side; front: Rect; opening: Rect; depth: number } | null {
  if (c.drawer === 'none') return null;
  const lengthIsLong = c.length >= c.width;
  const alongLength = (c.drawer === 'long') === lengthIsLong;
  const platformSide: Side = c.mirror ? 'left' : 'right';
  const blocked: Side[] = c.wood === 'corner' ? ['front', platformSide] : c.wood === 'front' ? ['front'] : c.wood === 'side' ? [platformSide] : [];
  const options: Side[] = alongLength ? ['front', 'back'] : ['right', 'left'];
  const side = options.find((s) => !blocked.includes(s))!;
  const u = alongLength ? c.length : c.width, across = alongLength ? c.width : c.length;
  const v = c.height - bodyBottom(c);
  // Two places: the right half of the longer side, from the middle towards the corner, or the shorter side. Both keep a margin to the corners.
  // The front is only as high as the drawer box plus a small overlap; the tile below it stays on the table.
  const long = c.drawer === 'long', w = long ? u / 2 - DRAWER_MARGIN : u - 2 * DRAWER_MARGIN, x = long ? u / 2 : DRAWER_MARGIN;
  const h = Math.min(v - 8, 28);
  const y = v - h - 2.5, bottom = y - 2;
  return { side, front: { x, y: bottom, w, h: v - bottom }, opening: { x: x + 2, y, w: w - 4, h }, depth: Math.min(across - 5, 55) };
}

export const intersect = (a: Rect, b: Rect): Rect | null => {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  const w = Math.min(a.x + a.w, b.x + b.w) - x, h = Math.min(a.y + a.h, b.y + b.h) - y;
  return w > 1e-6 && h > 1e-6 ? { x, y, w, h } : null;
};

/** The parts of `a` that are not covered by `hole`. */
export function subtract(a: Rect, hole: Rect): Rect[] {
  const i = intersect(a, hole);
  if (!i) return [a];
  return [
    { x: a.x, y: a.y, w: i.x - a.x, h: a.h },
    { x: i.x + i.w, y: a.y, w: a.x + a.w - i.x - i.w, h: a.h },
    { x: i.x, y: a.y, w: i.w, h: i.y - a.y },
    { x: i.x, y: i.y + i.h, w: i.w, h: a.y + a.h - i.y - i.h },
  ].filter((r) => r.w > 1e-6 && r.h > 1e-6);
}

/** Footprint of the wooden platform in the table's x/z plane. */
export function platformOutline(c: TableConfig): [number, number][] | null {
  if (c.wood === 'none') return null;
  const gap = 0.3, m = c.mirror ? -1 : 1, L = c.length / 2, W = c.width / 2, d = c.platformDepth;
  let p: [number, number][];
  if (c.wood === 'front') p = [[-L, W + gap], [L, W + gap], [L, W + gap + d], [-L, W + gap + d]];
  else if (c.wood === 'side') p = [[L + gap, -W], [L + gap + d, -W], [L + gap + d, W], [L + gap, W]];
  else {
    // Wraps one corner: about two thirds of the front and most of the side.
    const x0 = L - c.length * 0.68, zi = W + gap, xi = L + gap, side = d * 0.62, back = W - c.width * 0.72;
    p = [[x0, zi], [xi, zi], [xi, back], [xi + side, back], [xi + side, zi + d], [x0, zi + d]];
  }
  return p.map(([x, z]) => [x * m, z]);
}

/** Feet under the platform, set back from its edges. */
export function platformFeet(c: TableConfig): [number, number][] {
  const o = platformOutline(c);
  if (!o) return [];
  // Skip the inner corner of the L shape; every other corner gets a foot.
  const corners = c.wood === 'corner' ? [0, 2, 3, 4, 5] : [0, 1, 2, 3];
  const xs = o.map((p) => p[0]), zs = o.map((p) => p[1]);
  const inset = Math.min(5, (c.wood === 'corner' ? c.platformDepth * 0.62 : c.platformDepth) / 3);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  return corners.map((i) => {
    const [x, z] = o[i];
    const left = Math.abs(x - x0) < 0.01, right = Math.abs(x - x1) < 0.01, back = Math.abs(z - z0) < 0.01, front = Math.abs(z - z1) < 0.01;
    // Corners that touch the table move away from it.
    return [x + (left ? inset : right ? -inset : c.mirror ? -inset : inset), z + (back ? inset : front ? -inset : inset)];
  });
}

export function bounds(c: TableConfig) {
  const o = platformOutline(c) ?? [];
  const xs = [-c.length / 2, c.length / 2, ...o.map((p) => p[0])], zs = [-c.width / 2, c.width / 2, ...o.map((p) => p[1])];
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}
