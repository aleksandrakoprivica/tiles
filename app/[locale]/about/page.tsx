import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { generateMetadata as genMeta } from '../../lib/metadata';
import { Container } from '../../components/container';
import { Button } from '../../components/button';
import { SectionHeading } from '../../components/section-heading';
import { JsonLd } from '../../components/json-ld';
import { breadcrumbJsonLd } from '../../lib/structured-data';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'aboutPage' });

  return genMeta({
    title: t('metaTitle'),
    description: t('metaDescription'),
    image: '/images/enterijer-kamen.jpg',
    path: `/${locale}/about`,
    locale,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'aboutPage' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const values = [
    { title: t('value1Title'), copy: t('value1Copy') },
    { title: t('value2Title'), copy: t('value2Copy') },
    { title: t('value3Title'), copy: t('value3Copy') },
    { title: t('value4Title'), copy: t('value4Copy') },
  ];

  const story = [t('story1'), t('story2'), t('story3')];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: common('home'), path: `/${locale}` },
          { name: common('about'), path: `/${locale}/about` },
        ])}
      />
      <Container as="section" className="pb-20 pt-14">
        <p className="mb-6 mt-0 text-[13px] text-[#5F5F5F]">{t('eyebrow')}</p>
        <h1 className="m-0 max-w-[1000px] font-[family-name:var(--font-inter-tight)] text-[clamp(44px,6vw,92px)] font-light leading-none tracking-[-2.5px] text-[#111111]">
          {t('title')}
        </h1>
      </Container>

      <Container as="section" className="flex flex-wrap gap-12 md:gap-16">
        <div className="relative min-h-[420px] min-w-0 flex-[1_1_480px] overflow-hidden md:h-[720px]">
          <Image
            src="/images/enterijer-svetli.jpg"
            alt={t('photoAlt')}
            fill
            priority
            className="object-cover object-[center_72%]"
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-7 pt-2">
          <h2 className="m-0 font-[family-name:var(--font-inter-tight)] text-[28px] font-normal tracking-[-0.5px] text-[#111111]">
            {t('storyTitle')}
          </h2>
          {story.map((paragraph) => (
            <p
              key={paragraph.slice(0, 24)}
              className="m-0 text-[17px] leading-[1.7] text-[#3F3F3D]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </Container>

      <Container as="section" className="py-[70px] md:pb-[120px] md:pt-[140px]">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div key={value.title} className="border-t border-[#111111] pt-5">
              <h3 className="mb-2 mt-0 text-[17px] font-medium text-[#111111]">
                {value.title}
              </h3>
              <p className="m-0 text-[15px] leading-[1.6] text-[#5F5F5F]">
                {value.copy}
              </p>
            </div>
          ))}
        </div>
      </Container>

      <section className="bg-[#F4F4F2]">
        <Container className="flex flex-wrap items-end justify-between gap-8 py-[70px] md:py-[110px]">
          <div className="max-w-[680px]">
            <SectionHeading className="mb-4">{t('ctaTitle')}</SectionHeading>
            <p className="m-0 text-base leading-[1.6] text-[#5F5F5F]">
              {t('ctaCopy')}
            </p>
          </div>
          <Button href={`/${locale}/contact`} variant="primary">
            {t('ctaButton')}
          </Button>
        </Container>
      </section>
    </>
  );
}
