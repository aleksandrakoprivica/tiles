export type TileFinish = 'mat' | 'sjaj';
export type TileGrade = 'regular' | 'premium';

export type PonudaTile = {
  id: string;
  slug: string;
  name: string;
  lengthCm: number;
  widthCm: number;
  finish: TileFinish;
  grade: TileGrade;
  imageUrl: string;
};

export type PonudaData = {
  tiles: PonudaTile[];
  count: number;
  updatedAt: string;
};

export type TableDims = {
  d?: number | null;
  s?: number | null;
  v?: number | null;
};

function rectFits(
  tileA: number,
  tileB: number,
  x: number,
  y: number
): boolean {
  const a = Math.max(tileA, tileB);
  const b = Math.min(tileA, tileB);
  return Math.max(x, y) <= a && Math.min(x, y) <= b;
}

/** Whether a tile format can cover table dimensions D×Š (and V faces if set). */
export function tileFitsTable(
  tile: Pick<PonudaTile, 'lengthCm' | 'widthCm'>,
  dims: TableDims
): boolean {
  const d = dims.d != null && dims.d > 0 ? dims.d : null;
  const s = dims.s != null && dims.s > 0 ? dims.s : null;
  const v = dims.v != null && dims.v > 0 ? dims.v : null;

  if (d == null || s == null) return true;

  if (!rectFits(tile.lengthCm, tile.widthCm, d, s)) return false;
  if (v == null) return true;
  return (
    rectFits(tile.lengthCm, tile.widthCm, d, v) &&
    rectFits(tile.lengthCm, tile.widthCm, s, v)
  );
}

/** Display label with × (e.g. 120×60). */
export function tileFormatLabel(tile: Pick<PonudaTile, 'lengthCm' | 'widthCm'>): string {
  return `${tile.lengthCm}×${tile.widthCm}`;
}

/** URL/query value with ASCII x (e.g. 120x60), matching sales links. */
export function tileFormatParam(tile: Pick<PonudaTile, 'lengthCm' | 'widthCm'>): string {
  return `${tile.lengthCm}x${tile.widthCm}`;
}

export function normalizeFormatParam(value: string): string {
  return value.trim().toLowerCase().replace(/×/g, 'x');
}

export function finishLabel(finish: TileFinish): string {
  return finish === 'mat' ? 'Mat' : 'Sjaj';
}

function isFinish(value: unknown): value is TileFinish {
  return value === 'mat' || value === 'sjaj';
}

function isGrade(value: unknown): value is TileGrade {
  return value === 'regular' || value === 'premium';
}

export function parsePonudaPayload(payload: unknown): PonudaData {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid ponuda payload');
  }

  const data = payload as Record<string, unknown>;
  if (!Array.isArray(data.tiles)) {
    throw new Error('Invalid ponuda tiles');
  }

  const tiles: PonudaTile[] = data.tiles.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Invalid tile at ${index}`);
    }
    const tile = item as Record<string, unknown>;
    const lengthCm = Number(tile.lengthCm);
    const widthCm = Number(tile.widthCm);
    if (
      typeof tile.id !== 'string' ||
      typeof tile.slug !== 'string' ||
      typeof tile.name !== 'string' ||
      !Number.isFinite(lengthCm) ||
      !Number.isFinite(widthCm) ||
      !isFinish(tile.finish) ||
      !isGrade(tile.grade) ||
      typeof tile.imageUrl !== 'string'
    ) {
      throw new Error(`Invalid tile fields at ${index}`);
    }

    return {
      id: tile.id,
      slug: tile.slug,
      name: tile.name,
      lengthCm,
      widthCm,
      finish: tile.finish,
      grade: tile.grade,
      imageUrl: tile.imageUrl,
    };
  });

  const updatedAt =
    typeof data.updatedAt === 'string' && data.updatedAt
      ? data.updatedAt
      : new Date().toISOString();

  return {
    tiles,
    count: typeof data.count === 'number' ? data.count : tiles.length,
    updatedAt,
  };
}

/** Serbian plural helper for “pločica/pločice odgovara/odgovaraju”. */
export function formatMatchingStatus(
  count: number,
  dims: { d: number; s: number; v?: number | null }
): string {
  const size =
    dims.v != null && dims.v > 0
      ? `${dims.d}×${dims.s}×${dims.v}`
      : `${dims.d}×${dims.s}`;

  const mod100 = count % 100;
  const mod10 = count % 10;
  const isTeen = mod100 >= 11 && mod100 <= 14;

  if (count === 1) {
    return `1 pločica odgovara stolu ${size} cm`;
  }
  if (!isTeen && mod10 >= 2 && mod10 <= 4) {
    return `${count} pločice odgovaraju stolu ${size} cm`;
  }
  return `${count} pločica odgovara stolu ${size} cm`;
}
