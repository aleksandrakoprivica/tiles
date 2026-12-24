'use client';
import { useEffect, useRef } from 'react';
import { WOODS, type WoodTone } from './config';
import { drawTile, drawWood } from './textures';
import type { Tile } from './tiles';

const cache = new Map<string, HTMLCanvasElement>();
function Drawn({ id, draw }: { id: string; draw: () => HTMLCanvasElement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const src = cache.get(id) ?? draw(), cv = ref.current!;
    cache.set(id, src);
    cv.width = src.width; cv.height = src.height;
    cv.getContext('2d')!.drawImage(src, 0, 0);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} aria-hidden />;
}
export const TileSwatch = ({ tile }: { tile: Tile }) =>
  tile.image ? <img src={tile.image} alt="" loading="lazy" /> : <Drawn id={tile.id} draw={() => drawTile(tile, 160 / tile.size[0])} />;
export const WoodSwatch = ({ tone }: { tone: WoodTone }) => <Drawn id={`wood-${tone}-${WOODS[tone].base}`} draw={() => drawWood(tone, 128)} />;
