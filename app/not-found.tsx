import Link from 'next/link';
import { Container } from './components/container';
import { Button } from './components/button';

export default function NotFound() {
  return (
    <Container className="py-20 md:py-28">
      <p className="mb-4 mt-0 text-[13px] text-[#5F5F5F]">404</p>
      <h1 className="m-0 max-w-[720px] font-[family-name:var(--font-inter-tight)] text-[clamp(40px,6vw,72px)] font-light leading-none tracking-[-2px] text-[#111111]">
        Stranica nije pronađena
      </h1>
      <p className="mt-6 max-w-xl text-[17px] leading-[1.6] text-[#5F5F5F]">
        Link je pogrešan ili je stranica uklonjena. Pogledaj kolekcije ili nam
        pošalji upit.
      </p>
      <div className="mt-10 flex flex-wrap gap-2.5">
        <Button href="/sr/mono" variant="primary">
          Mono kolekcija
        </Button>
        <Button href="/sr/mosaic" variant="secondary">
          Mosaic kolekcija
        </Button>
        <Button href="/sr/contact" variant="secondary">
          Kontakt
        </Button>
      </div>
      <p className="mt-8 text-sm text-[#5F5F5F]">
        <Link href="/sr" className="text-[#111111] underline underline-offset-4">
          Nazad na početnu
        </Link>
      </p>
    </Container>
  );
}
