import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import {
  parsePonudaPayload,
  type PonudaData,
} from './ponuda-shared';

export type {
  PonudaData,
  PonudaTile,
  TableDims,
  TileFinish,
  TileGrade,
} from './ponuda-shared';
export {
  finishLabel,
  formatMatchingStatus,
  parsePonudaPayload,
  tileFitsTable,
  tileFormatLabel,
} from './ponuda-shared';

const CACHE_FILE = path.join(process.cwd(), '.cache', 'ponuda.json');

declare global {
  var __tilesPonudaMemoryCache: PonudaData | undefined;
}

async function writeCache(data: PonudaData): Promise<void> {
  globalThis.__tilesPonudaMemoryCache = data;
  try {
    await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true });
    await fs.writeFile(CACHE_FILE, JSON.stringify(data), 'utf8');
  } catch {
    // Cache write is best-effort (read-only FS in some hosts).
  }
}

async function readCache(): Promise<PonudaData | null> {
  if (globalThis.__tilesPonudaMemoryCache) {
    return globalThis.__tilesPonudaMemoryCache;
  }
  try {
    const raw = await fs.readFile(CACHE_FILE, 'utf8');
    return parsePonudaPayload(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function getPonuda(): Promise<PonudaData | null> {
  const url =
    process.env.SALES_PONUDA_API_URL ||
    'https://sales.tiles.rs/api/public/ponuda';

  try {
    const response = await fetch(url, {
      next: { revalidate: 300, tags: ['ponuda'] },
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Ponuda API ${response.status}`);
    }

    const json = await response.json();
    const data = parsePonudaPayload(json);
    await writeCache(data);
    return data;
  } catch {
    return readCache();
  }
}
