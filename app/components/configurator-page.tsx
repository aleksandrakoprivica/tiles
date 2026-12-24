import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container } from './container';
import { Button } from './button';
import { ConfiguratorApp } from './configurator-app';
import { JsonLd } from './json-ld';
import { getPonuda } from '../lib/ponuda';
import { generateMetadata as genMeta } from '../lib/metadata';
import { configuratorPath } from '../lib/configurator';
import { breadcrumbJsonLd } from '../lib/structured-data';

export async function configuratorMetadata(locale: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'configuratorPage' });
  return genMeta({
    title: t('metaTitle'),
    description: t('metaDescription'),
    image: '/images/enterijer-svetli.jpg',
    path: configuratorPath(locale),
    locale,
    languagePaths: {
      sr: '/sr/konfigurator',
      en: '/en/configurator',
    },
  });
}

export async function ConfiguratorPage({ locale }: { locale: 'sr' | 'en' }) {
  const t = await getTranslations({ locale, namespace: 'configuratorPage' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const data = await getPonuda();

  const crumbs = (
    <JsonLd
      data={breadcrumbJsonLd([
        { name: common('home'), path: `/${locale}` },
        { name: common('configurator'), path: configuratorPath(locale) },
      ])}
    />
  );

  if (!data || data.tiles.length === 0) {
    return (
      <>
        {crumbs}
        <Container className="py-20 md:py-28">
          <p className="mb-4 mt-0 text-[13px] text-[#5F5F5F]">{t('eyebrow')}</p>
          <h1 className="m-0 font-[family-name:var(--font-inter-tight)] text-[clamp(40px,6vw,72px)] font-light leading-none tracking-[-2px]">
            {t('title')}
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-[1.6] text-[#5F5F5F]">
            {t('unavailable')}
          </p>
          <div className="mt-8">
            <Button href={`/${locale}/contact`} variant="primary">
              {common('contact')}
            </Button>
          </div>
        </Container>
      </>
    );
  }

  return (
    <>
      {crumbs}
      <ConfiguratorApp
        locale={locale}
        tiles={data.tiles.map((tile) => ({
          slug: tile.slug,
          name: tile.name,
          lengthCm: tile.lengthCm,
          widthCm: tile.widthCm,
          finish: tile.finish,
          imageUrl: tile.imageUrl,
        }))}
      />
    </>
  );
}
