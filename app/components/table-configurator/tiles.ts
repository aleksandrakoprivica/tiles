export type TilePattern = 'marble' | 'stone' | 'travertine' | 'concrete';
export type Tile = {
  id: string;
  name: string;
  /** Tile format in cm, long side first. */
  size: [number, number];
  finish: 'mat' | 'sjaj';
  pattern: TilePattern;
  /** Placeholder colours used only if the picture fails to load. */
  base: string;
  vein: string;
  /** Real picture. Swatches, the 3D table and the grout colour use it. */
  image?: string;
};

export type PonudaTileInput = {
  slug: string;
  name: string;
  lengthCm: number;
  widthCm: number;
  finish: 'mat' | 'sjaj';
  imageUrl: string;
};

let catalog: Tile[] = [];

const guessPattern = (name: string): TilePattern => {
  const n = name.toLowerCase();
  if (n.includes('travertin')) return 'travertine';
  if (n.includes('cement') || n.includes('concrete') || n.includes('beton')) {
    return 'concrete';
  }
  if (
    n.includes('marble') ||
    n.includes('calacata') ||
    n.includes('gold') ||
    n.includes('pulpis')
  ) {
    return 'marble';
  }
  return 'stone';
};

export function tilesFromPonuda(tiles: PonudaTileInput[]): Tile[] {
  return tiles.map((tile) => ({
    id: tile.slug,
    name: tile.name,
    size: [tile.lengthCm, tile.widthCm],
    finish: tile.finish,
    pattern: guessPattern(tile.name),
    base: '#c8c4be',
    vein: '#9a958e',
    image: tile.imageUrl.startsWith('https://res.cloudinary.com/')
      ? `/api/tile-image?src=${encodeURIComponent(tile.imageUrl)}`
      : tile.imageUrl,
  }));
}

export function setTileCatalog(tiles: Tile[]) {
  catalog = tiles;
}

export function getTiles(): Tile[] {
  return catalog;
}

export function getTile(id: string): Tile {
  return catalog.find((t) => t.id === id) ?? catalog[0] ?? FALLBACK_TILE;
}

export function defaultTileId(): string {
  return (
    catalog.find((t) => t.id.includes('calacata'))?.id ??
    catalog[0]?.id ??
    FALLBACK_TILE.id
  );
}

const FALLBACK_TILE: Tile = {
  id: 'fallback',
  name: 'Pločica',
  size: [120, 60],
  finish: 'mat',
  pattern: 'stone',
  base: '#c8c4be',
  vein: '#9a958e',
};
