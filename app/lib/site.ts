export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tiles.rs';
export const SITE_NAME = 'Tiles';
export const SITE_EMAIL = 'tileityourway@gmail.com';
export const SITE_PHONE = '+381695445889';
export const SITE_PHONE_DISPLAY = '+381 69 544 5889';
export const SITE_INSTAGRAM = 'https://www.instagram.com/madeoftiles/';
export const SITE_LOGO = `${SITE_URL}/brand/tiles-logo-crni.png`;
export const SITE_DEFAULT_IMAGE = `${SITE_URL}/images/enterijer-svetli.jpg`;

export function absoluteUrl(path = ''): string {
  if (!path) return SITE_URL;
  if (path.startsWith('http')) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function htmlLang(locale: string): string {
  return locale === 'en' ? 'en' : 'sr-Latn';
}
