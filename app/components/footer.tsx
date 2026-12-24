'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { BrandLogo } from './brand-logo';
import { Container } from './container';
import { configuratorPath, isConfiguratorPath } from '../lib/configurator';

export function Footer() {
  const t = useTranslations('footer');
  const locale = useLocale();
  const pathname = usePathname();

  if (isConfiguratorPath(pathname)) return null;

  const localizedHref = (path: string = '') => {
    const basePath = `/${locale}`;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return path ? `${basePath}${normalizedPath}` : basePath;
  };

  const linkClass =
    'text-[#5F5F5F] no-underline hover:text-[#111111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#111111]';

  return (
    <footer className="bg-white text-sm text-[#5F5F5F]">
      <Container className="flex flex-wrap justify-between gap-8 py-12">
        <div>
          <BrandLogo href={localizedHref()} height={24} />
          <p className="mt-2.5 mb-0">{t('tagline')}</p>
        </div>

        <div className="flex flex-wrap gap-14">
          <div className="flex flex-col gap-2">
            <span className="text-[#111111]">{t('collections')}</span>
            <Link href={localizedHref('/mono')} className={linkClass}>
              Mono
            </Link>
            <Link href={localizedHref('/mosaic')} className={linkClass}>
              Mosaic
            </Link>
            <Link href="/ponuda" className={linkClass}>
              {t('tileOffer')}
            </Link>
            <Link href={localizedHref('/gallery')} className={linkClass}>
              {t('gallery')}
            </Link>
            <Link href={configuratorPath(locale)} className={linkClass}>
              {t('configurator')}
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[#111111]">{t('brand')}</span>
            <Link href={localizedHref('/about')} className={linkClass}>
              {t('about')}
            </Link>
            <Link href={localizedHref('/blog')} className={linkClass}>
              {t('blog')}
            </Link>
            <Link href={localizedHref('/contact')} className={linkClass}>
              {t('contact')}
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[#111111]">{t('location')}</span>
            <span>{t('copyright')}</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
