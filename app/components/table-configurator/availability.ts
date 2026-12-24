import { FEET_GAP, type TableConfig } from './config';
import { getTile, getTiles, type Tile } from './tiles';

type Size = Pick<TableConfig, 'length' | 'width' | 'height'>;

/**
 * Every side of the table is covered by one tile, without joints.
 * The largest side is made of the two largest dimensions, so if a tile covers that one it covers all of them.
 */
export function fits(tile: Tile, s: Size) {
  const [a, b] = [s.length, s.width, s.height - FEET_GAP].sort((x, y) => y - x);
  return a <= Math.max(...tile.size) && b <= Math.min(...tile.size);
}

/** The table size closest to the current one that this tile can cover. */
export function shrinkToFit(tile: Tile, s: Size): Size {
  const long = Math.max(...tile.size), short = Math.min(...tile.size);
  const out = { length: s.length, width: s.width, height: s.height };
  const [first, ...rest] = (Object.keys(out) as (keyof Size)[]).sort((x, y) => out[y] - out[x]);
  out[first] = Math.min(out[first], long);
  rest.forEach((k) => { out[k] = Math.min(out[k], short); });
  return out;
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const distance = (a: Tile, b: Tile) => {
  const [p, q, v, w] = [a.base, b.base, a.vein, b.vein].map(channels);
  const d = (x: number[], y: number[]) => Math.hypot(...x.map((n, i) => n - y[i]));
  return (a.name === b.name ? -1000 : 0) + d(p, q) + d(v, w) * 0.4 + (a.pattern === b.pattern ? 0 : 40) + (a.finish === b.finish ? 0 : 15);
};

/** Keeps the customer's tile while it fits. Otherwise shows the most similar one, and returns to theirs if the size allows it again. */
export function withAvailableTile(c: TableConfig): TableConfig {
  const wish = getTile(c.tileId);
  if (fits(wish, c)) return c;
  const best = getTiles().filter((t) => fits(t, c)).sort((a, b) => distance(wish, a) - distance(wish, b))[0];
  return best ? { ...c, tileId: best.id } : c;
}
