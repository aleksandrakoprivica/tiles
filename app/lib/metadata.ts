import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, absoluteUrl } from './site';

const defaultDescription =
  'Ručno rađeni stolovi od keramičkih pločica po meri. Dostava po celoj Srbiji.';
const defaultImage = '/images/enterijer-svetli.jpg';

interface MetadataParams {
  title?: string;
  description?: string;
  image?: string;
  path?: string;
  locale?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  keywords?: string[];
  languagePaths?: {
    en: string;
    sr: string;
  } | null;
}

function formatTitle(title?: string): string {
  if (!title) return SITE_NAME;
  const cleaned = title.replace(/\s*[|–—-]\s*Tiles\s*$/i, '').trim();
  if (!cleaned) return SITE_NAME;
  if (/\| Tiles$/i.test(cleaned)) return cleaned;
  return `${cleaned} | ${SITE_NAME}`;
}

export function generateMetadata({
  title,
  description = defaultDescription,
  image = defaultImage,
  path = '',
  locale = 'sr',
  type = 'website',
  noindex = false,
  keywords = [
    'klub sto po meri',
    'sto od pločica',
    'klub sto od keramike',
    'noćni stočić po meri',
    'sto od mozaika',
    'klub sto Novi Sad',
    'klub sto Srbija',
    'tile coffee table',
    'custom coffee table Serbia',
  ],
  languagePaths,
}: MetadataParams): Metadata {
  const fullTitle = formatTitle(title);
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  const isJpeg =
    image.toLowerCase().endsWith('.jpg') ||
    image.toLowerCase().endsWith('.jpeg');
  const imageType = isJpeg ? 'image/jpeg' : 'image/png';

  const pathWithoutLocale = path.replace(/^\/[a-z]{2}/, '') || '';
  const srPath =
    languagePaths?.sr ??
    `/sr${pathWithoutLocale === '/' ? '' : pathWithoutLocale}`;
  const enPath =
    languagePaths?.en ??
    `/en${pathWithoutLocale === '/' ? '' : pathWithoutLocale}`;

  const alternates: Metadata['alternates'] = {
    canonical: url.split('?')[0],
  };

  if (languagePaths !== null && path !== '/ponuda' && !path.startsWith('/ponuda?')) {
    alternates.languages = {
      sr: absoluteUrl(srPath),
      en: absoluteUrl(enPath),
      'x-default': absoluteUrl(srPath),
    };
  }

  return {
    title: fullTitle,
    description,
    keywords,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    metadataBase: new URL(SITE_URL),
    alternates,
    openGraph: {
      type,
      title: fullTitle,
      description,
      url: url.split('?')[0],
      siteName: SITE_NAME,
      locale: locale === 'sr' ? 'sr_RS' : 'en_US',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
          type: imageType,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    robots: {
      index: !noindex,
      follow: !noindex,
      googleBot: {
        index: !noindex,
        follow: !noindex,
      },
    },
  };
}
