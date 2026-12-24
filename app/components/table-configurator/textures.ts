import { WOODS, type WoodTone } from './config';
import type { Tile } from './tiles';

/* Placeholder textures are drawn in the browser. A tile with `image` set uses that picture instead. */

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hash = (s: string) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

function makeNoise(seed: number) {
  const g = new Float32Array(65536);
  let s = seed || 1;
  for (let i = 0; i < g.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; g[i] = (s >>> 0) / 4294967296; }
  const at = (x: number, y: number) => g[((y & 255) << 8) | (x & 255)];
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
  };
  return (x: number, y: number, oct = 4) => {
    let v = 0, amp = 0.5, sum = 0;
    for (let i = 0; i < oct; i++) { v += noise(x, y) * amp; sum += amp; amp *= 0.5; x = x * 2.03 + 17; y = y * 2.03 + 31; }
    return v / sum;
  };
}

function paint(w: number, h: number, fn: (x: number, y: number) => [number, number, number]) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const c = fn(x, y);
    img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

/** pxPerCm sets the resolution; the pattern itself is always drawn in real centimetres. */
export function drawTile(t: Tile, pxPerCm: number) {
  const [W, H] = t.size;
  const n = makeNoise(hash(t.id));
  const b = rgb(t.base), v = rgb(t.vein);
  const oct = pxPerCm > 4 ? 5 : 3;
  return paint(Math.round(W * pxPerCm), Math.round(H * pxPerCm), (px, py) => {
    const x = px / pxPerCm, y = py / pxPerCm;
    let mix = 0, light = 1;
    if (t.pattern === 'marble') {
      const wx = n(x * 0.035, y * 0.035, 3) * 34, wy = n(x * 0.035 + 40, y * 0.035, 3) * 34;
      const r1 = 1 - Math.abs(2 * n((x + wx) * 0.03 + 9, (y * 1.5 + wy) * 0.03, oct) - 1);
      const r2 = 1 - Math.abs(2 * n((x - wy) * 0.07, (y + wx) * 0.07 + 80, oct) - 1);
      mix = Math.pow(r1, 26) * 0.85 + Math.pow(r2, 30) * 0.35 + n(x * 0.05, y * 0.05, 3) * 0.16;
      light = 0.97 + n(x * 0.08, y * 0.08, 3) * 0.06;
    } else if (t.pattern === 'travertine') {
      const wave = n(x * 0.02, y * 0.05, 2) * 7;
      mix = Math.pow(n(x * 0.02, (y + wave) * 0.55, oct), 1.6) * 1.1;
      light = 0.96 + n(x * 0.1, y * 1.6, 3) * 0.08;
    } else if (t.pattern === 'stone') {
      mix = n(x * 0.09, y * 0.09, oct) * 0.5 + Math.pow(n(x * 1.1 + 5, y * 1.1, 2), 4) * 0.9;
      light = 0.95 + n(x * 2.2, y * 2.2, 2) * 0.1;
    } else {
      mix = n(x * 0.045, y * 0.045, oct) * 0.75;
      light = 0.97 + n(x * 1.4, y * 1.4, 2) * 0.06;
    }
    mix = Math.min(1, mix);
    return [0, 1, 2].map((i) => (b[i] + (v[i] - b[i]) * mix) * light) as [number, number, number];
  });
}

/** 120 cm of boards, each 20 cm wide, grain along x. */
export function drawWood(tone: WoodTone, size = 1024) {
  const n = makeNoise(hash(tone));
  const b = rgb(WOODS[tone].base), d = rgb(WOODS[tone].dark);
  const k = 120 / size;
  return paint(size, size, (px, py) => {
    const x = px * k, y = py * k;
    const board = Math.floor(y / 20), off = board * 37.7;
    const ring = n(x * 0.012 + off, y * 0.16 + off, 3) * 9;
    const cathedral = Math.abs((ring % 1) - 0.5) * 2;
    const pore = Math.pow(n(x * 0.12 + off, y * 5.5, 3), 3);
    let mix = Math.pow(cathedral, 3) * 0.42 + pore * 0.95 + n(off, 3, 1) * 0.22;
    const e = y - board * 20;
    if (e < 0.12) mix += 0.5;
    mix = Math.min(1, mix);
    return [0, 1, 2].map((i) => b[i] + (d[i] - b[i]) * mix) as [number, number, number];
  });
}

/** Load a picture and turn it, if needed, so its long side matches the tile's long side. */
export function loadTileImage(url: string, size: [number, number]): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!/^(blob|data):/.test(url)) img.crossOrigin = 'anonymous';
    img.onload = () => {
      const turn = size[0] > size[1] && img.naturalHeight > img.naturalWidth * 1.1;
      const px = Math.min(2048, Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = px; cv.height = Math.round((px * size[1]) / size[0]);
      const ctx = cv.getContext('2d')!;
      if (turn) { ctx.translate(cv.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(img, 0, 0, cv.height, cv.width); }
      else ctx.drawImage(img, 0, 0, cv.width, cv.height);
      resolve(cv);
    };
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });
}

/** Grout colour: the shade that covers most of the tile, moved slightly so the joint can still be read. */
export function groutColour(source: HTMLCanvasElement): string {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 48;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, 48, 48);
  const px = ctx.getImageData(0, 0, 48, 48).data;
  const bins = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < px.length; i += 4) {
    const key = ((px[i] / 20) | 0) * 400 + ((px[i + 1] / 20) | 0) * 20 + ((px[i + 2] / 20) | 0);
    const b = bins.get(key) ?? [0, 0, 0, 0];
    b[0] += px[i]; b[1] += px[i + 1]; b[2] += px[i + 2]; b[3]++;
    bins.set(key, b);
  }
  const top = [...bins.values()].reduce((a, b) => (b[3] > a[3] ? b : a));
  const c = [0, 1, 2].map((i) => top[i] / top[3]);
  const dark = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 90;
  return '#' + c.map((v) => Math.round(dark ? v + (255 - v) * 0.1 : v * 0.88).toString(16).padStart(2, '0')).join('');
}
