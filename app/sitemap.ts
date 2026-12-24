import type { MetadataRoute } from 'next';
import { locales, type Locale } from '@/i18n';
import { getBlogPosts } from './lib/blog';
import { SITE_URL } from './lib/site';

const staticPaths = ['', '/about', '/contact', '/mono', '/mosaic', '/gallery', '/blog'];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    const srPath = path === '' ? '/sr' : `/sr${path}`;
    const enPath = path === '' ? '/en' : `/en${path}`;

    for (const locale of locales) {
      const urlPath = locale === 'sr' ? srPath : enPath;
      entries.push({
        url: `${SITE_URL}${urlPath}`,
        lastModified: new Date(),
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1 : path === '/blog' ? 0.7 : 0.8,
        alternates: {
          languages: {
            sr: `${SITE_URL}${srPath}`,
            en: `${SITE_URL}${enPath}`,
          },
        },
      });
    }
  }

  for (const locale of locales) {
    for (const post of getBlogPosts(locale as Locale)) {
      const languages = post.alternateSlug
        ? {
            sr:
              locale === 'sr'
                ? `${SITE_URL}/sr/blog/${post.slug}`
                : `${SITE_URL}/sr/blog/${post.alternateSlug}`,
            en:
              locale === 'en'
                ? `${SITE_URL}/en/blog/${post.slug}`
                : `${SITE_URL}/en/blog/${post.alternateSlug}`,
          }
        : undefined;

      entries.push({
        url: `${SITE_URL}/${locale}/blog/${post.slug}`,
        lastModified: new Date(post.date),
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: languages ? { languages } : undefined,
      });
    }
  }

  entries.push({
    url: `${SITE_URL}/ponuda`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.8,
  });

  entries.push(
    {
      url: `${SITE_URL}/sr/konfigurator`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: {
          sr: `${SITE_URL}/sr/konfigurator`,
          en: `${SITE_URL}/en/configurator`,
        },
      },
    },
    {
      url: `${SITE_URL}/en/configurator`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: {
          sr: `${SITE_URL}/sr/konfigurator`,
          en: `${SITE_URL}/en/configurator`,
        },
      },
    }
  );

  return entries;
}
