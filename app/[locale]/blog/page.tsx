import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { generateMetadata as genMeta } from '../../lib/metadata';
import { getBlogPosts } from '../../lib/blog';
import { Container } from '../../components/container';
import { Button } from '../../components/button';
import { SectionHeading } from '../../components/section-heading';
import type { Locale } from '@/i18n';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'blog' });

  return genMeta({
    title: t('indexTitle'),
    description: t('indexDescription'),
    path: `/${locale}/blog`,
    locale,
  });
}

export default async function BlogIndexPage({ params }: PageProps) {
  const { locale } = await params;
  const loc = locale as Locale;
  const t = await getTranslations({ locale: loc, namespace: 'blog' });
  const posts = getBlogPosts(loc);

  return (
    <>
      <Container
        as="section"
        className="flex flex-wrap items-end justify-between gap-8 pb-[72px] pt-14"
      >
        <div>
          <p className="mb-6 mt-0 text-[13px] text-[#5F5F5F]">{t('eyebrow')}</p>
          <h1 className="m-0 font-[family-name:var(--font-inter-tight)] text-[clamp(44px,6vw,88px)] font-light leading-none tracking-[-2.5px] text-[#111111]">
            {t('indexTitle')}
          </h1>
        </div>
        <p className="m-0 max-w-[380px] flex-[0_1_380px] text-base leading-[1.6] text-[#5F5F5F]">
          {t('indexIntro')}
        </p>
      </Container>

      <Container as="section" className="pb-[120px]">
        {posts.map((post, index) => {
          const isFirst = index === 0;
          const isLast = index === posts.length - 1;
          return (
            <Link
              key={post.slug}
              href={`/${loc}/blog/${post.slug}`}
              className={`flex flex-wrap gap-6 py-9 text-[#111111] no-underline hover:text-[#5F5F5F] md:gap-12 ${
                isFirst ? 'border-t border-[#111111]' : 'border-t border-[#E4E4E1]'
              } ${isLast ? 'border-b border-[#E4E4E1]' : ''}`}
            >
              <span className="w-20 flex-none text-[13px] text-[#5F5F5F]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex min-w-0 flex-[1_1_420px] flex-col gap-2.5">
                <span className="font-[family-name:var(--font-inter-tight)] text-[clamp(26px,2.6vw,36px)] font-normal leading-[1.1] tracking-[-0.6px]">
                  {post.title}
                </span>
                <span className="max-w-[620px] text-base leading-[1.6] text-[#5F5F5F]">
                  {post.description}
                </span>
              </span>
              <span className="flex-none self-center text-sm">{t('readMore')}</span>
            </Link>
          );
        })}
      </Container>

      <section className="bg-[#F4F4F2]">
        <Container className="flex flex-wrap items-end justify-between gap-8 py-[70px] md:py-[100px]">
          <SectionHeading className="max-w-[640px]">{t('ctaTitle')}</SectionHeading>
          <Button href={`/${loc}/contact`} variant="primary">
            {t('ctaButton')}
          </Button>
        </Container>
      </section>
    </>
  );
}
