import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import path from 'path';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const TILES = [
  'baredo-beige-60x60.jpg',
  'calacata-60x60.jpg',
  'cement-vibes-solid-nat-60x60.jpg',
  'emerita-dark-60x60.jpg',
  'journey-cumbria-nat-120x120.jpg',
  'the-room-bree-120x60.jpg',
];

async function loadTile(name: string) {
  const file = await readFile(
    path.join(process.cwd(), 'public/images/plocice', name)
  );
  return `data:image/jpeg;base64,${file.toString('base64')}`;
}

export default async function Image() {
  const images = await Promise.all(TILES.map(loadTile));

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#F4F4F2',
          padding: 40,
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        {images.map((src, i) => (
          <div
            key={i}
            style={{
              width: 360,
              height: 260,
              display: 'flex',
              overflow: 'hidden',
              background: '#fff',
            }}
          >
            <img
              src={src}
              alt=""
              width={360}
              height={260}
              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
            />
          </div>
        ))}
      </div>
    ),
    { ...size }
  );
}
