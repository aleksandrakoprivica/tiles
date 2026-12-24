import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { Container } from '../components/container';
import { Button } from '../components/button';

export default async function LocaleNotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'notFound' });

  return (
    <Container className="py-20 md:py-28">
      <p className="mb-4 mt-0 text-[13px] text-[#5F5F5F]">404</p>
      <h1 className="m-0 max-w-[720px] font-[family-name:var(--font-inter-tight)] text-[clamp(40px,6vw,72px)] font-light leading-none tracking-[-2px] text-[#111111]">
        {t('title')}
      </h1>
      <p className="mt-6 max-w-xl text-[17px] leading-[1.6] text-[#5F5F5F]">
        {t('body')}
      </p>
      <div className="mt-10 flex flex-wrap gap-2.5">
        <Button href={`/${locale}/mono`} variant="primary">
          {t('mono')}
        </Button>
        <Button href={`/${locale}/mosaic`} variant="secondary">
          {t('mosaic')}
        </Button>
        <Button href={`/${locale}/contact`} variant="secondary">
          {t('contact')}
        </Button>
      </div>
      <p className="mt-8 text-sm text-[#5F5F5F]">
        <Link href={`/${locale}`} className="text-[#111111] underline underline-offset-4">
          {t('home')}
        </Link>
      </p>
    </Container>
  );
}
