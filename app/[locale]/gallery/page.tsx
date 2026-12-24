import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { generateMetadata as genMeta } from '../../lib/metadata';
import { Container } from '../../components/container';
import { Button } from '../../components/button';
import { SectionHeading } from '../../components/section-heading';
import { JsonLd } from '../../components/json-ld';
import { breadcrumbJsonLd } from '../../lib/structured-data';
import { configuratorPath } from '../../lib/configurator';
import { galleryPath, galleryPhotos, isGalleryCollection } from '../../lib/gallery';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'galleryPage' });

  return genMeta({
    title: t('metaTitle'),
    description: t('metaDescription'),
    image: '/images/enterijer-svetli.jpg',
    path: `/${locale}/gallery`,
    locale,
  });
}

export default async function GalleryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ collection?: string | string[] }>;
}) {
  const { locale } = await params;
  const { collection } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'galleryPage' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const active = isGalleryCollection(collection) ? collection : undefined;
  const photos = galleryPhotos.filter((p) => !active || p.collection === active);
  const filters = [
    { value: undefined, label: t('all') },
    { value: 'mono' as const, label: common('mono') },
    { value: 'mosaic' as const, label: common('mosaic') },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: common('home'), path: `/${locale}` },
          { name: common('gallery'), path: `/${locale}/gallery` },
        ])}
      />
      <Container as="section" className="pb-10 pt-14">
        <p className="mb-6 mt-0 text-[13px] text-[#5F5F5F]">
          <Link href={`/${locale}`} className="text-[#5F5F5F] no-underline hover:text-[#111111]">
            {common('home')}
          </Link>
          {' / '}
          {common('gallery')}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-10">
          <h1 className="m-0 min-w-0 flex-[1_1_480px] font-[family-name:var(--font-inter-tight)] text-[clamp(56px,10vw,150px)] font-light leading-[0.95] tracking-[-0.035em] text-[#111111]">
            {t('title')}
          </h1>
          <p className="m-0 max-w-[380px] flex-[0_1_380px] text-lg leading-[1.6] text-[#5F5F5F]">
            {t('intro')}
          </p>
        </div>
      </Container>

      <Container as="section" className="pb-[70px] md:pb-[120px]">
        <nav aria-label={t('filterLabel')} className="mb-8 flex flex-wrap gap-2.5">
          {filters.map((f) => (
            <Link
              key={f.label}
              href={galleryPath(locale, f.value)}
              scroll={false}
              aria-current={f.value === active ? 'true' : undefined}
              className={`inline-flex min-h-11 items-center border border-[#111111] px-5 text-sm font-medium no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                f.value === active
                  ? 'bg-[#111111] text-white'
                  : 'text-[#111111] hover:bg-[#F4F4F2]'
              }`}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        <div className="columns-2 gap-3 md:gap-5 lg:columns-3">
          {photos.map((photo, i) => (
            <Image
              key={photo.src}
              src={photo.src}
              alt={t(`photos.${photo.key}`)}
              width={photo.width}
              height={photo.height}
              priority={i === 0}
              className="mb-3 block h-auto w-full break-inside-avoid bg-[#F4F4F2] md:mb-5"
              sizes="(min-width: 1024px) 33vw, 50vw"
            />
          ))}
        </div>
      </Container>

      <section className="bg-[#111111] text-white">
        <Container className="flex flex-wrap items-end justify-between gap-8 py-[70px] md:py-[100px]">
          <SectionHeading size="md" className="max-w-[720px] text-white">
            {t('ctaTitle')}
          </SectionHeading>
          <div className="flex flex-wrap gap-2.5">
            <Button href={configuratorPath(locale)} variant="inverse">
              {common('configuratorCta')}
            </Button>
            <Button href={`/${locale}/contact`} variant="inverseOutline">
              {t('sendInquiry')}
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
