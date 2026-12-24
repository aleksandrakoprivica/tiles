import { NextResponse } from 'next/server';

const ALLOWED_HOSTS = new Set(['res.cloudinary.com']);

export async function GET(request: Request) {
  const src = new URL(request.url).searchParams.get('src');
  if (!src) {
    return NextResponse.json({ error: 'Missing src' }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return NextResponse.json({ error: 'Invalid src' }, { status: 400 });
  }

  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) {
    return NextResponse.json({ error: 'Host not allowed' }, { status: 400 });
  }

  try {
    const response = await fetch(url, { next: { revalidate: 86400 } });
    if (!response.ok || !response.body) {
      return NextResponse.json({ error: 'Image unavailable' }, { status: 502 });
    }

    return new NextResponse(response.body, {
      status: 200,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'image/jpeg',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Image unavailable' }, { status: 502 });
  }
}
