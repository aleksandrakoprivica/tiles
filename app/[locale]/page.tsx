import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { generateMetadata as genMeta } from '../lib/metadata';
import { Container } from '../components/container';
import { Button } from '../components/button';
import { SectionHeading } from '../components/section-heading';
import { JsonLd } from '../components/json-ld';
import { faqPageJsonLd, webSiteJsonLd } from '../lib/structured-data';
import { configuratorPath } from '../lib/configurator';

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

  return genMeta({
    title:
      locale === 'sr'
        ? 'Klub stolovi od keramičkih pločica po meri'
        : 'Custom Tiled Coffee Tables',
    description:
      locale === 'sr'
        ? 'Ručno rađeni klub stolovi, noćni i pomoćni stočići od keramičkih pločica, po meri tvog prostora. Izrada 4–6 nedelja, dostava po celoj Srbiji.'
        : 'Handmade custom coffee tables, nightstands and side tables from ceramic tiles. Made in 4–6 weeks, delivery across Serbia.',
    keywords: [
      'klub sto po meri',
      'sto od pločica',
      'klub sto od keramike',
      'noćni stočić po meri',
      'klub sto Novi Sad',
      'klub sto Srbija',
      'tile coffee table',
      'custom coffee table',
    ],
    image: '/images/enterijer-svetli.jpg',
    path: `/${locale}`,
    locale,
  });
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'main' });

  const facts = [
    { title: t('factCustomTitle'), copy: t('factCustomCopy') },
    { title: t('factLeadTitle'), copy: t('factLeadCopy') },
    { title: t('factOutdoorTitle'), copy: t('factOutdoorCopy') },
    { title: t('factHandmadeTitle'), copy: t('factHandmadeCopy') },
  ];

  const processSteps = [
    { num: '01', title: t('process1Title'), copy: t('process1Copy') },
    { num: '02', title: t('process2Title'), copy: t('process2Copy') },
    { num: '03', title: t('process3Title'), copy: t('process3Copy') },
    { num: '04', title: t('process4Title'), copy: t('process4Copy') },
  ];

  const faqs = [
    { q: t('faq1Question'), a: t('faq1Answer') },
    { q: t('faqDeliveryQuestion'), a: t('faqDeliveryAnswer') },
    { q: t('faq2Question'), a: t('faq2Answer') },
    { q: t('faq3Question'), a: t('faq3Answer') },
    // TODO: Replace faq4Answer with final pricing once confirmed
    { q: t('faq4Question'), a: t('faq4Answer') },
  ];

  const guides = [
    {
      title: t('guide1Title'),
      copy: t('guide1Copy'),
      slug: t('guide1Slug'),
    },
    {
      title: t('guide2Title'),
      copy: t('guide2Copy'),
      slug: t('guide2Slug'),
    },
    {
      title: t('guide3Title'),
      copy: t('guide3Copy'),
      slug: t('guide3Slug'),
    },
  ];

  return (
    <>
      <JsonLd data={webSiteJsonLd()} />
      <JsonLd
        data={faqPageJsonLd(
          faqs.map((item) => ({ question: item.q, answer: item.a }))
        )}
      />
      {/* Hero */}
      <Container
        as="section"
        className="flex flex-wrap items-end justify-between gap-10 pb-14 pt-[72px]"
      >
        <h1 className="m-0 min-w-0 flex-[1_1_560px] font-[family-name:var(--font-inter-tight)] text-[clamp(48px,6.6vw,104px)] font-light leading-none tracking-[-3px] text-[#111111]">
          {t('heroTitleLine1')}
          <br />
          {t('heroTitleLine2')}
        </h1>
        <div className="flex max-w-[360px] flex-[0_1_360px] flex-col gap-6">
          <p className="m-0 text-[17px] leading-[1.6] text-[#5F5F5F]">
            {t('heroCopy')}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Button href={configuratorPath(locale)} variant="primary">
              {t('configuratorCta')}
            </Button>
            <Button href={INSTAGRAM_DM} external variant="secondary">
              {t('instagramCta')}
            </Button>
            <Button href={PHONE_LINK} variant="secondary">
              {t('callCta')}
            </Button>
          </div>
        </div>
      </Container>

      {/* Photos + facts */}
      <Container as="section">
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--stone)] md:aspect-[4/5]">
            <Image
              src="/images/enterijer-svetli.jpg"
              alt={t('photoLightAlt')}
              fill
              priority
              quality={92}
              className="object-cover object-[center_65%]"
              sizes="(min-width: 1360px) 650px, (min-width: 768px) 48vw, 100vw"
            />
          </div>
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--stone)] md:aspect-[4/5]">
            <Image
              src="/images/enterijer-kamen.jpg"
              alt={t('photoStoneAlt')}
              fill
              quality={92}
              className="object-cover object-center"
              sizes="(min-width: 1360px) 650px, (min-width: 768px) 48vw, 100vw"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 pt-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div
              key={fact.title}
              className="border-t border-[#111111] pt-3.5"
            >
              <p className="mb-1 mt-0 font-medium text-[#111111]">
                {fact.title}
              </p>
              <p className="m-0 text-[#5F5F5F]">{fact.copy}</p>
            </div>
          ))}
        </div>
      </Container>

      {/* Collections */}
      <Container
        as="section"
        id="kolekcije"
        className="py-[70px] md:pb-[120px] md:pt-[140px]"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
          <SectionHeading>{t('collectionsTitle')}</SectionHeading>
          <p className="m-0 max-w-[360px] text-[15px] leading-[1.6] text-[#5F5F5F]">
            {t('collectionsIntro')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-x-6 md:gap-y-12">
          {/* Mono */}
          <article className="flex flex-col gap-6">
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--stone)]">
              <Image
                src="/images/galerija/mono-bez-narandzasti-jastuci.jpg"
                alt={t('monoPhotoAlt')}
                fill
                quality={92}
                className="object-cover object-center"
                sizes="(min-width: 768px) 45vw, 100vw"
              />
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="m-0 font-[family-name:var(--font-inter-tight)] text-4xl font-normal tracking-[-0.8px] text-[#111111]">
                {t('monoName')}
              </h3>
              <Link
                href={`/${locale}/mono`}
                className="text-sm text-[#111111] no-underline hover:text-[#5F5F5F]"
              >
                {t('viewCollection')}
              </Link>
            </div>
            <p className="m-0 max-w-[520px] text-base leading-[1.6] text-[#5F5F5F]">
              {t('monoCopy')}
            </p>
            <dl className="m-0 grid grid-cols-[120px_minmax(0,1fr)] border-t border-[#E4E4E1] text-sm">
              <dt className="border-b border-[#E4E4E1] py-3 text-[#5F5F5F]">
                {t('monoMaterialLabel')}
              </dt>
              <dd className="m-0 border-b border-[#E4E4E1] py-3 text-[#111111]">
                {t('monoMaterialValue')}
              </dd>
              <dt className="border-b border-[#E4E4E1] py-3 text-[#5F5F5F]">
                {t('monoPiecesLabel')}
              </dt>
              <dd className="m-0 border-b border-[#E4E4E1] py-3 text-[#111111]">
                {t('monoPiecesValue')}
              </dd>
            </dl>
          </article>

          {/* Mosaic */}
          <article className="flex flex-col gap-6">
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--stone)]">
              <Image
                src="/images/mosaic-beige.png"
                alt={t('mosaicPhotoAlt')}
                fill
                quality={92}
                className="object-cover object-center"
                sizes="(min-width: 768px) 45vw, 100vw"
              />
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="m-0 font-[family-name:var(--font-inter-tight)] text-4xl font-normal tracking-[-0.8px] text-[#111111]">
                {t('mosaicName')}
              </h3>
              <Link
                href={`/${locale}/mosaic`}
                className="text-sm text-[#111111] no-underline hover:text-[#5F5F5F]"
              >
                {t('viewCollection')}
              </Link>
            </div>
            <p className="m-0 max-w-[520px] text-base leading-[1.6] text-[#5F5F5F]">
              {t('mosaicCopy')}
            </p>
            <dl className="m-0 grid grid-cols-[120px_minmax(0,1fr)] border-t border-[#E4E4E1] text-sm">
              <dt className="border-b border-[#E4E4E1] py-3 text-[#5F5F5F]">
                {t('mosaicMaterialLabel')}
              </dt>
              <dd className="m-0 border-b border-[#E4E4E1] py-3 text-[#111111]">
                {t('mosaicMaterialValue')}
              </dd>
              <dt className="border-b border-[#E4E4E1] py-3 text-[#5F5F5F]">
                {t('mosaicPiecesLabel')}
              </dt>
              <dd className="m-0 border-b border-[#E4E4E1] py-3 text-[#111111]">
                {t('mosaicPiecesValue')}
              </dd>
            </dl>
          </article>
        </div>
      </Container>

      {/* Process */}
      <section id="proces" className="bg-[#F4F4F2]">
        <Container className="py-[70px] md:py-[120px]">
          <SectionHeading className="mb-10 md:mb-14">
            {t('processTitle')}
          </SectionHeading>
          <ol className="m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step) => (
              <li
                key={step.num}
                className="border-t border-[#111111] pt-5"
              >
                <p className="mb-7 mt-0 text-[13px] text-[#5F5F5F]">
                  {step.num}
                </p>
                <h3 className="mb-2 mt-0 text-[17px] font-medium text-[#111111]">
                  {step.title}
                </h3>
                <p className="m-0 text-[15px] leading-[1.6] text-[#5F5F5F]">
                  {step.copy}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* FAQ */}
      <Container
        as="section"
        className="flex flex-wrap gap-12 py-[70px] md:py-[120px]"
      >
        <SectionHeading className="min-w-0 flex-[1_1_300px]">
          {t('faqTitle')}
        </SectionHeading>
        <div className="min-w-0 flex-[999_1_600px] border-t border-[#111111]">
          {faqs.map((item) => (
            <div
              key={item.q}
              className="flex flex-wrap gap-x-8 gap-y-2 border-b border-[#E4E4E1] py-[22px]"
            >
              <h3 className="m-0 min-w-0 flex-[1_1_240px] text-base font-medium text-[#111111]">
                {item.q}
              </h3>
              <p className="m-0 min-w-0 flex-[2_1_320px] text-[15px] leading-[1.6] text-[#5F5F5F]">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </Container>

      {/* Guides */}
      <Container as="section" className="pb-[70px] md:pb-[120px]">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
          <SectionHeading size="sm">{t('guidesTitle')}</SectionHeading>
          <Link
            href={`/${locale}/blog`}
            className="text-sm text-[#111111] no-underline hover:text-[#5F5F5F]"
          >
            {t('guidesAll')}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/${locale}/blog/${guide.slug}`}
              className="border-t border-[#E4E4E1] py-5 text-[#111111] no-underline hover:text-[#5F5F5F]"
            >
              <h3 className="mb-1.5 mt-0 text-base font-medium">
                {guide.title}
              </h3>
              <p className="m-0 text-sm leading-[1.55] text-[#5F5F5F]">
                {guide.copy}
              </p>
            </Link>
          ))}
        </div>
      </Container>

      {/* Dark CTA */}
      <section className="bg-[#111111] text-white">
        <Container className="flex flex-wrap items-end justify-between gap-8 py-[70px] md:py-[110px]">
          <SectionHeading
            size="md"
            className="max-w-[720px] text-white"
          >
            {t('ctaTitle')}
          </SectionHeading>
          <div className="flex flex-wrap gap-2.5">
            <Button href={INSTAGRAM_DM} external variant="inverse">
              {t('ctaInstagram')}
            </Button>
            <Button href={PHONE_LINK} variant="inverseOutline">
              {t('ctaPhone')}
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
