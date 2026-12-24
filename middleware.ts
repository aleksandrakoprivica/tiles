import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { locales } from './i18n';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale: 'sr',
  localePrefix: 'always',
  localeDetection: false,
});

/** Attach a request header that Server Components can read via headers(). */
function withRequestLocale(response: Response, locale: string) {
  response.headers.set('x-middleware-request-x-tiles-locale', locale);
  const existing = response.headers.get('x-middleware-override-headers');
  const next = existing
    ? `${existing},x-tiles-locale`
    : 'x-tiles-locale';
  response.headers.set('x-middleware-override-headers', next);
  return response;
}

export default function middleware(request: NextRequest) {
  const first = request.nextUrl.pathname.split('/').filter(Boolean)[0];
  const locale =
    first && (locales as readonly string[]).includes(first) ? first : 'sr';

  const response = intlMiddleware(request);
  return withRequestLocale(response, locale);
}

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|ponuda|.*\\..*).*)',
  ],
};
