import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { generateMetadata as genMeta } from '../../../lib/metadata';
import { locales, type Locale } from '@/i18n';
import { getBlogPost, getBlogPosts, getBlogSlugs } from '../../../lib/blog';
import { Button } from '../../../components/button';
import { JsonLd } from '../../../components/json-ld';
import { blogPostingJsonLd } from '../../../lib/structured-data';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getBlogSlugs(locale).map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!locales.includes(locale as Locale)) return {};

  const post = getBlogPost(locale as Locale, slug);
  if (!post) return {};

  const languagePaths = post.alternateSlug
    ? {
        sr: locale === 'sr' ? `/sr/blog/${post.slug}` : `/sr/blog/${post.alternateSlug}`,
        en: locale === 'en' ? `/en/blog/${post.slug}` : `/en/blog/${post.alternateSlug}`,
      }
    : undefined;

  return genMeta({
    title: post.title,
    description: post.description,
    image: post.cover,
    path: `/${locale}/blog/${post.slug}`,
    locale,
    type: 'article',
    languagePaths,
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const loc = locale as Locale;
  const post = getBlogPost(loc, slug);
  if (!post) {
    notFound();
  }

  const t = await getTranslations({ locale: loc, namespace: 'blog' });
  const related = getBlogPosts(loc)
    .filter((item) => item.slug !== post.slug)
    .slice(0, 2);

  const collectionHref =
    post.slug.includes('nocni') || post.slug.includes('nightstand')
      ? `/${loc}/mono`
      : post.slug.includes('mosaic')
        ? `/${loc}/mosaic`
        : `/${loc}/mono`;

  return (
    <article className="bg-white text-[#111111]">
      <JsonLd
        data={blogPostingJsonLd({
          title: post.title,
          description: post.description,
          date: post.date,
          cover: post.cover,
          path: `/${loc}/blog/${post.slug}`,
        })}
      />
      <div className="mx-auto max-w-[680px] px-[clamp(20px,4vw,56px)] pt-6">
        <Link
          href={`/${loc}/blog`}
          className="text-[13px] text-[#5F5F5F] no-underline hover:text-[#111111]"
        >
          {t('backToBlog')}
        </Link>
      </div>

      <header className="mx-auto max-w-[680px] space-y-5 px-[clamp(20px,4vw,56px)] py-12 md:py-16">
        <h1 className="m-0 font-[family-name:var(--font-inter-tight)] text-[clamp(36px,5vw,64px)] font-light leading-none tracking-[-1.6px]">
          {post.title}
        </h1>
        <p className="m-0 text-[13px] text-[#5F5F5F]">{post.description}</p>
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            className="object-cover object-[center_75%]"
            priority
            sizes="680px"
          />
        </div>
      </header>

      <div
        className="mx-auto max-w-[680px] space-y-5 px-[clamp(20px,4vw,56px)] pb-10 text-[17px] leading-[1.7] text-[#3F3F3D] md:text-lg [&_a]:text-[#111111] [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-6 [&_h2]:pb-1 [&_h2]:font-[family-name:var(--font-inter-tight)] [&_h2]:text-[28px] [&_h2]:font-normal [&_h2]:tracking-[-0.5px] [&_h2]:text-[#111111] [&_img]:my-8 [&_img]:w-full [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
      >
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      <nav
        aria-label={t('postCollectionLinksTitle')}
        className="mx-auto flex max-w-[680px] flex-wrap gap-x-6 gap-y-2 px-[clamp(20px,4vw,56px)] pb-16 text-[15px]"
      >
        <Link href={collectionHref} className="text-[#111111] underline underline-offset-4">
          {collectionHref.endsWith('/mosaic') ? t('postLinkMosaic') : t('postLinkMono')}
        </Link>
        <Link href="/ponuda" className="text-[#111111] underline underline-offset-4">
          {t('postLinkPonuda')}
        </Link>
      </nav>

      <section className="bg-[#F4F4F2]">
        <div className="mx-auto flex max-w-[680px] flex-wrap items-end justify-between gap-6 px-[clamp(20px,4vw,56px)] py-16">
          <h2 className="m-0 max-w-[360px] font-[family-name:var(--font-inter-tight)] text-[clamp(28px,4vw,40px)] font-light tracking-[-1px] text-[#111111]">
            {t('postCtaTitle')}
          </h2>
          <Button href={`/${loc}/contact`} variant="primary">
            {t('postCtaButton')}
          </Button>
        </div>
      </section>

      {related.length > 0 && (
        <div className="mx-auto max-w-[680px] px-[clamp(20px,4vw,56px)] py-16">
          <h2 className="mb-6 mt-0 text-base font-medium text-[#111111]">
            {t('related')}
          </h2>
          <div className="flex flex-col">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/${loc}/blog/${item.slug}`}
                className="border-t border-[#E4E4E1] py-5 text-[#111111] no-underline last:border-b hover:text-[#5F5F5F]"
              >
                <span className="block text-base font-medium">{item.title}</span>
                <span className="mt-1 block text-sm text-[#5F5F5F]">
                  {item.description}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
