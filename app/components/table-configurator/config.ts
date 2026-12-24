import { defaultTileId, getTiles } from './tiles';

export type Base = 'plinth' | 'legs' | 'wheels';
export type Wood = 'none' | 'corner' | 'front' | 'side';
export type Kind = 'coffee' | 'night' | 'console';
export type Drawer = 'none' | 'long' | 'short';

/** Everything a customer can choose. Lengths are cm. */
export type TableConfig = {
  /** The type of table the customer started from. It only sets the first dimensions. */
  kind: Kind;
  length: number; width: number; height: number;
  tileId: string;
  base: Base; plinthFinish: 'tile' | 'wood';
  wood: Wood; woodTone: WoodTone; platformHeight: number; platformDepth: number; mirror: boolean;
  drawer: Drawer;
};

export const WOODS = {
  smoked: { base: '#7d6350', dark: '#4e3a2c' },
  oak: { base: '#c39d6f', dark: '#96703f' },
  walnut: { base: '#664330', dark: '#3b2419' },
  ash: { base: '#d9c5a4', dark: '#b89e76' },
  black: { base: '#35302c', dark: '#1c1917' },
} as const;
export type WoodTone = keyof typeof WOODS;

export const LIMITS = { length: [30, 120], width: [30, 120], height: [25, 120], platformHeight: [8, 60], platformDepth: [15, 60] } as const;

/** Fixed construction rules. */
export const FEET_GAP = 1; // how much of the legs or wheels can be seen
export const DRAWER_MARGIN = 5; // tile left between a drawer and the corner of the table
export const PLINTH = { height: 6, inset: 6 };

/** The basic table. Plinth, wood and drawer are extras. */
export const DEFAULT_CONFIG: TableConfig = {
  kind: 'coffee', length: 100, width: 60, height: 36, tileId: '',
  base: 'legs', plinthFinish: 'tile',
  wood: 'none', woodTone: 'smoked', platformHeight: 19, platformDepth: 45, mirror: false, drawer: 'none',
};

export const KINDS: Record<Kind, Pick<TableConfig, 'length' | 'width' | 'height'>> = {
  coffee: { length: 100, width: 60, height: 36 },
  night: { length: 40, width: 40, height: 50 },
  console: { length: 120, width: 35, height: 80 },
};
/** For designs saved without a type, or with one that is no longer offered. */
const guessKind = (l: number, w: number, h: number): Kind =>
  Math.max(l, w) <= 55 ? 'night' : h >= 65 ? 'console' : 'coffee';

const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T) => (list.includes(v as T) ? (v as T) : fallback);

/** Make any input safe, including configs from links and browser storage. */
export function normalise(input: Partial<TableConfig>): TableConfig {
  const d = DEFAULT_CONFIG, i = input ?? {};
  const num = (k: keyof typeof LIMITS, hi: number = LIMITS[k][1]) => {
    const v = Math.round(Number(i[k] ?? d[k]));
    return Math.min(hi, Math.max(LIMITS[k][0], Number.isFinite(v) ? v : d[k]));
  };
  const height = num('height');
  const wood = oneOf(i.wood, ['none', 'corner', 'front', 'side'], d.wood);
  const base = oneOf(i.base, ['plinth', 'legs', 'wheels'], d.base);
  const length = num('length'), width = num('width');
  return {
    kind: oneOf(i.kind, Object.keys(KINDS) as Kind[], guessKind(length, width, height)),
    length, width, height,
    tileId: getTiles().some((t) => t.id === i.tileId)
      ? i.tileId!
      : defaultTileId() || d.tileId,
    // The platform stands on the same feet as the table, so it cannot be combined with a plinth.
    base: wood !== 'none' && base === 'plinth' ? 'legs' : base,
    plinthFinish: oneOf(i.plinthFinish, ['tile', 'wood'], d.plinthFinish),
    wood,
    woodTone: oneOf(i.woodTone, Object.keys(WOODS) as WoodTone[], d.woodTone),
    platformHeight: num('platformHeight', Math.min(60, height - 5)), platformDepth: num('platformDepth'),
    mirror: !!i.mirror, drawer: oneOf(i.drawer, ['none', 'long', 'short'], d.drawer),
  };
}

/** Short code for links: letters, digits and hyphens only. */
export const encode = (c: TableConfig) =>
  ['t2', c.kind, c.length, c.width, c.height, c.base, c.plinthFinish, c.wood, c.woodTone, c.platformHeight, c.platformDepth, c.mirror ? 'l' : 'r', c.drawer, c.tileId].join('-');

export function decode(code: string | null | undefined): TableConfig | null {
  const p = (code ?? '').replace(/^#/, '').split('-');
  // Links from before the table type existed start with "t".
  const kind = p[0] === 't2' ? (p.splice(1, 1)[0] as Kind) : undefined;
  if (!/^t2?$/.test(p[0]) || p.length < 13) return null;
  return normalise({
    kind,
    length: +p[1], width: +p[2], height: +p[3], base: p[4] as Base, plinthFinish: p[5] as 'tile', wood: p[6] as Wood,
    woodTone: p[7] as WoodTone, platformHeight: +p[8], platformDepth: +p[9], mirror: p[10] === 'l', drawer: p[11] as Drawer,
    tileId: p.slice(12).join('-'),
  });
}
