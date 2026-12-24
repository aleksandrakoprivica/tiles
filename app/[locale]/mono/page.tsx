import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { generateMetadata as genMeta } from '../../lib/metadata';
import { Container } from '../../components/container';
import { Button } from '../../components/button';
import { SectionHeading } from '../../components/section-heading';
import { getPonuda } from '../../lib/ponuda';
import { JsonLd } from '../../components/json-ld';
import { breadcrumbJsonLd } from '../../lib/structured-data';
import { galleryPath } from '../../lib/gallery';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

const INSTAGRAM_DM = 'https://ig.me/m/madeoftiles';
const PHONE_LINK = 'tel:+381695445889';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'monoPage' });

  return genMeta({
    title: t('metaTitle'),
    description: t('metaDescription'),
    image: '/images/ilustracije/mono-3d-hero.jpg',
    path: `/${locale}/mono`,
    locale,
  });
}

export default async function MonoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'monoPage' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const ponuda = await getPonuda();
  const previewTiles = (ponuda?.tiles ?? []).slice(0, 6);
  const tileCount = ponuda?.count ?? previewTiles.length;

  const pieces = [
    {
      title: t('pieceCoffeeTitle'),
      copy: t('pieceCoffeeCopy'),
      alt: t('pieceCoffeeAlt'),
      image: '/images/ilustracije/mono-3d-klub-sto.jpg',
    },
    {
      title: t('pieceNightTitle'),
      copy: t('pieceNightCopy'),
      alt: t('pieceNightAlt'),
      image: '/images/ilustracije/mono-3d-nocni-stocic.jpg',
    },
    {
      title: t('pieceSideTitle'),
      copy: t('pieceSideCopy'),
      alt: t('pieceSideAlt'),
      image: '/images/ilustracije/mono-3d-pomocni-sto.jpg',
    },
  ];

  const specs = [
    { label: t('specMaterial'), value: t('specMaterialValue') },
    { label: t('specDimensions'), value: t('specDimensionsValue') },
    { label: t('specLead'), value: t('specLeadValue') },
    { label: t('specDelivery'), value: t('specDeliveryValue') },
    { label: t('specUse'), value: t('specUseValue') },
    { label: t('specCare'), value: t('specCareValue') },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: common('home'), path: `/${locale}` },
          { name: 'Mono', path: `/${locale}/mono` },
        ])}
      />
      <Container as="section" className="pb-16 pt-14">
        <p className="mb-6 mt-0 text-[13px] text-[#5F5F5F]">
          <Link href={`/${locale}`} className="text-[#5F5F5F] no-underline hover:text-[#111111]">
            {common('home')}
          </Link>
          {' / '}
          {common('collections')}
          {' / '}
          Mono
        </p>
        <div className="flex flex-wrap items-end justify-between gap-10">
          <h1 className="m-0 min-w-0 flex-[1_1_480px] font-[family-name:var(--font-inter-tight)] text-[clamp(72px,12vw,180px)] font-light leading-[0.9] tracking-[-6px] text-[#111111]">
            Mono
          </h1>
          <div className="flex max-w-[380px] flex-[0_1_380px] flex-col gap-6">
            <p className="m-0 text-lg leading-[1.6] text-[#5F5F5F]">{t('intro')}</p>
            <div className="flex flex-wrap gap-2.5">
              <Button href={`/${locale}/contact`} variant="primary">
                {t('sendInquiry')}
              </Button>
              <Button href={galleryPath(locale, 'mono')} variant="secondary">
                {t('viewTables')}
              </Button>
              <Button href="/ponuda" variant="secondary">
                {t('chooseTile')}
              </Button>
            </div>
          </div>
        </div>
      </Container>

      <Container as="section">
        <div className="relative h-[clamp(320px,42vw,580px)] overflow-hidden bg-[#F4F4F2]">
          <Image
            src="/images/ilustracije/mono-3d-hero.jpg"
            alt={t('heroAlt')}
            fill
            priority
            className="object-contain object-center p-3 md:p-6"
            sizes="(min-width: 1360px) 1360px, 100vw"
          />
        </div>
      </Container>

      <Container as="section" className="pb-10 pt-[70px] md:pt-[120px]">
        <SectionHeading className="mb-12">{t('piecesTitle')}</SectionHeading>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pieces.map((piece) => (
            <div key={piece.title} className="flex flex-col gap-4">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F4F4F2]">
                <Image
                  src={piece.image}
                  alt={piece.alt}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 33vw, 100vw"
                />
              </div>
              <h3 className="m-0 text-[17px] font-medium text-[#111111]">{piece.title}</h3>
              <p className="m-0 text-[15px] leading-[1.6] text-[#5F5F5F]">{piece.copy}</p>
            </div>
          ))}
        </div>
      </Container>

      <Container as="section" className="flex flex-wrap gap-12 py-[70px] md:py-[100px]">
        <SectionHeading className="min-w-0 flex-[1_1_300px]">
          {t('specsTitle')}
        </SectionHeading>
        <dl className="m-0 grid min-w-0 flex-[999_1_600px] grid-cols-[minmax(140px,1fr)_minmax(0,2fr)] border-t border-[#111111] text-[15px]">
          {specs.map((row) => (
            <div key={row.label} className="contents">
              <dt className="border-b border-[#E4E4E1] py-[18px] text-[#5F5F5F]">{row.label}</dt>
              <dd className="m-0 border-b border-[#E4E4E1] py-[18px] text-[#111111]">{row.value}</dd>
            </div>
          ))}
        </dl>
      </Container>

      <Container as="section" className="pb-[70px] md:pb-[100px]">
        <SectionHeading className="mb-5">{t('aboutTitle')}</SectionHeading>
        <p className="m-0 max-w-[720px] text-[17px] leading-[1.7] text-[#5F5F5F]">
          {t('aboutBody')}
        </p>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          <Link
            href={`/${locale}/blog/${locale === 'sr' ? 'kako-izabrati-klub-sto' : 'how-to-choose-a-coffee-table'}`}
            className="text-[#111111] underline underline-offset-4"
          >
            {t('relatedBlogCoffee')}
          </Link>
          <Link
            href={`/${locale}/blog/${locale === 'sr' ? 'kako-izabrati-nocni-stocic' : 'how-to-choose-a-nightstand'}`}
            className="text-[#111111] underline underline-offset-4"
          >
            {t('relatedBlogNight')}
          </Link>
        </div>
      </Container>

      {previewTiles.length > 0 && (
        <section className="bg-[#F4F4F2]">
          <Container className="py-[70px] md:py-[100px]">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div>
                <SectionHeading className="mb-3">{t('tilesTitle')}</SectionHeading>
                <p className="m-0 text-[15px] text-[#5F5F5F]">{t('tilesIntro')}</p>
              </div>
              <Button href="/ponuda" variant="primary">
                {t('tilesCta', { count: tileCount })}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {previewTiles.map((tile) => (
                <div key={tile.id} className="relative aspect-square overflow-hidden bg-white">
                  <Image
                    src={tile.imageUrl}
                    alt={tile.name}
                    fill
                    className="object-cover"
                    sizes="160px"
                  />
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="bg-[#111111] text-white">
        <Container className="flex flex-wrap items-end justify-between gap-8 py-[70px] md:py-[100px]">
          <SectionHeading size="md" className="max-w-[720px] text-white">
            {t('ctaTitle')}
          </SectionHeading>
          <div className="flex flex-wrap gap-2.5">
            <Button href={INSTAGRAM_DM} external variant="inverse">
              Instagram
            </Button>
            <Button href={PHONE_LINK} variant="inverseOutline">
              +381 69 544 5889
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
