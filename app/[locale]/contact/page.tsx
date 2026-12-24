import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { generateMetadata as genMeta } from '../../lib/metadata';
import { Container } from '../../components/container';
import { ContactForm } from '../../components/contact-form';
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
  const t = await getTranslations({ locale, namespace: 'contactPage' });

  return genMeta({
    title: t('metaTitle'),
    description: t('metaDescription'),
    image: '/images/enterijer-svetli.jpg',
    path: `/${locale}/contact`,
    locale,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contactPage' });
  const common = await getTranslations({ locale, namespace: 'common' });

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: common('home'), path: `/${locale}` },
          { name: common('contact'), path: `/${locale}/contact` },
        ])}
      />
    <Container
      as="section"
      className="flex flex-wrap gap-16 pb-[120px] pt-14"
    >
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-12">
        <div>
          <p className="mb-6 mt-0 text-[13px] text-[#5F5F5F]">{t('eyebrow')}</p>
          <h1 className="m-0 font-[family-name:var(--font-inter-tight)] text-[clamp(44px,6vw,88px)] font-light leading-none tracking-[-2.5px] text-[#111111]">
            {t('title')}
          </h1>
          <p className="mb-0 mt-6 max-w-[440px] text-[17px] leading-[1.6] text-[#5F5F5F]">
            {t('subtitle')}
          </p>
        </div>

        <dl className="m-0 grid max-w-[480px] grid-cols-[110px_minmax(0,1fr)] border-t border-[#111111] text-[15px]">
          <dt className="border-b border-[#E4E4E1] py-4 text-[#5F5F5F]">
            {t('methods.phoneTitle')}
          </dt>
          <dd className="m-0 border-b border-[#E4E4E1] py-4">
            <a href={t('methods.phoneLink')} className="text-[#111111] no-underline hover:text-[#5F5F5F]">
              {t('methods.phoneValue')}
            </a>
          </dd>
          <dt className="border-b border-[#E4E4E1] py-4 text-[#5F5F5F]">
            {t('methods.emailTitle')}
          </dt>
          <dd className="m-0 border-b border-[#E4E4E1] py-4">
            <a
              href={`mailto:${t('methods.emailValue')}`}
              className="text-[#111111] no-underline hover:text-[#5F5F5F]"
            >
              {t('methods.emailValue')}
            </a>
          </dd>
          <dt className="border-b border-[#E4E4E1] py-4 text-[#5F5F5F]">
            {t('methods.instagramTitle')}
          </dt>
          <dd className="m-0 border-b border-[#E4E4E1] py-4">
            <a
              href="https://ig.me/m/madeoftiles"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#111111] no-underline hover:text-[#5F5F5F]"
            >
              {t('methods.instagramValue')}
            </a>
          </dd>
          <dt className="border-b border-[#E4E4E1] py-4 text-[#5F5F5F]">
            {t('locationLabel')}
          </dt>
          <dd className="m-0 border-b border-[#E4E4E1] py-4 text-[#111111]">
            {t('locationValue')}
          </dd>
        </dl>
      </div>

      <div className="min-w-0 flex-[1_1_460px] bg-[#F4F4F2] p-[clamp(28px,4vw,56px)]">
        <ContactForm />
      </div>
    </Container>
    </>
  );
}
