'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { BrandLogo } from './components/brand-logo';
import { Container } from './components/container';
import { switchLocalePath } from './lib/paths';
import { configuratorPath } from './lib/configurator';
import { Button } from './components/button';

export function Header() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const otherLocale = locale === 'sr' ? 'en' : 'sr';
  const localeSwitchHref = switchLocalePath(
    pathname ?? `/${locale}`,
    locale,
    otherLocale
  );

  const configuratorHref = configuratorPath(locale);
  const navItems = [
    { label: t('mono'), href: `/${locale}/mono`, match: `/${locale}/mono` },
    { label: t('mosaic'), href: `/${locale}/mosaic`, match: `/${locale}/mosaic` },
    { label: t('tileOffer'), href: '/ponuda', match: '/ponuda' },
    { label: t('gallery'), href: `/${locale}/gallery`, match: `/${locale}/gallery` },
    { label: t('about'), href: `/${locale}/about`, match: `/${locale}/about` },
    { label: t('blog'), href: `/${locale}/blog`, match: `/${locale}/blog` },
    { label: t('contact'), href: `/${locale}/contact`, match: `/${locale}/contact` },
  ];

  function isActive(match: string) {
    if (!pathname) return false;
    if (match === '/ponuda') return pathname === '/ponuda' || pathname.startsWith('/ponuda?');
    return pathname === match || pathname.startsWith(`${match}/`);
  }

  function linkClass(active: boolean) {
    return `text-sm no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#111111] ${
      active
        ? 'text-[#111111] underline underline-offset-[6px]'
        : 'text-[#111111] hover:text-[#5F5F5F]'
    }`;
  }

  return (
    <header className="w-full bg-white">
      <Container className="flex flex-wrap items-center justify-between gap-4 py-6">
        <span className="md:hidden">
          <BrandLogo href={`/${locale}`} height={24} />
        </span>
        <span className="hidden md:inline-flex">
          <BrandLogo href={`/${locale}`} height={28} />
        </span>

        <div className="flex items-center gap-2 md:hidden">
          <Button href={configuratorHref} variant="primary" className="min-h-10 px-3 text-xs">
            {t('configuratorCta')}
          </Button>
          <button
            type="button"
            className="inline-flex min-h-10 items-center border border-[#111111] px-4 text-sm font-medium"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            {t('menu')}
          </button>
        </div>

        <nav
          aria-label={t('mainNav')}
          className="hidden items-center gap-7 text-sm md:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={linkClass(active)}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={localeSwitchHref}
            className="text-sm text-[#5F5F5F] no-underline hover:text-[#111111]"
          >
            {otherLocale.toUpperCase()}
          </Link>
          <Button href={configuratorHref} variant="primary" className="min-h-10 px-4">
            {t('configuratorCta')}
          </Button>
        </nav>
      </Container>

      {isMobileMenuOpen && (
        <div id="mobile-nav" className="border-t border-[#E4E4E1] md:hidden">
          <Container className="flex flex-col gap-4 py-5">
            {navItems.map((item) => {
              const active = isActive(item.match);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={linkClass(active)}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={localeSwitchHref}
              className="text-sm text-[#5F5F5F] no-underline"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {otherLocale.toUpperCase()}
            </Link>
          </Container>
        </div>
      )}
    </header>
  );
}
