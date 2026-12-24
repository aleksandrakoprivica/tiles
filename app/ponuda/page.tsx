import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Container } from '../components/container';
import { Button } from '../components/button';
import { PonudaCatalog } from '../components/ponuda-catalog';
import { JsonLd } from '../components/json-ld';
import { getPonuda } from '../lib/ponuda';
import { generateMetadata as genMeta } from '../lib/metadata';
import { breadcrumbJsonLd } from '../lib/structured-data';

export const metadata: Metadata = genMeta({
  title: 'Ponuda pločica za sto po meri',
  description:
    'Pogledaj sve dostupne keramičke pločice za svoj sto. Unesi dimenzije i izaberi mat ili sjaj da vidiš koje odgovaraju.',
  path: '/ponuda',
  locale: 'sr',
  languagePaths: null,
  image: '/images/plocice/calacata-60x60.jpg',
});

export default async function PonudaPage() {
  const data = await getPonuda();

  const crumbs = (
    <JsonLd
      data={breadcrumbJsonLd([
        { name: 'Početna', path: '/sr' },
        { name: 'Ponuda pločica', path: '/ponuda' },
      ])}
    />
  );

  if (!data) {
    return (
      <>
        {crumbs}
        <Container className="py-20 md:py-28">
          <p className="mb-4 mt-0 text-[13px] text-[#5F5F5F]">Ponuda pločica</p>
          <h1 className="m-0 font-[family-name:var(--font-inter-tight)] text-[clamp(44px,6vw,88px)] font-light leading-none tracking-[-2.5px]">
            Ponuda pločica
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-[1.6] text-[#5F5F5F]">
            Ponuda trenutno nije dostupna. Pozovi nas na 069 544 5889.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <Button href="tel:+381695445889" variant="primary">
              Pozovi: 069 544 5889
            </Button>
            <Button href="https://ig.me/m/madeoftiles" external variant="secondary">
              Instagram
            </Button>
          </div>
        </Container>
      </>
    );
  }

  return (
    <>
      {crumbs}
      <Suspense fallback={<Container className="py-20">Učitavanje ponude…</Container>}>
        <PonudaCatalog tiles={data.tiles} count={data.count} />
      </Suspense>
    </>
  );
}
