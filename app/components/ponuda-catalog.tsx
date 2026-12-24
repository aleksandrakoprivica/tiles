'use client';

import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Button } from './button';
import { Container } from './container';
import {
  finishLabel,
  formatMatchingStatus,
  tileFitsTable,
  tileFormatLabel,
  type PonudaTile,
  type TileFinish,
} from '../lib/ponuda-shared';

const INSTAGRAM_DM = 'https://ig.me/m/madeoftiles';
const PHONE_LINK = 'tel:+381695445889';

type Props = {
  tiles: PonudaTile[];
  count: number;
};

function parsePositive(value: string | null): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function PonudaCatalog({ tiles, count }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const d = parsePositive(searchParams.get('d'));
  const s = parsePositive(searchParams.get('s'));
  const v = parsePositive(searchParams.get('v'));
  const obrada = (searchParams.get('obrada') || '') as TileFinish | '';

  const [showSmaller, setShowSmaller] = useState(false);
  const [activeTileId, setActiveTileId] = useState<string | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();

  const replaceQuery = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      // Drop retired filters if they linger in old links.
      next.delete('format');
      next.delete('klasa');
      for (const [key, value] of Object.entries(patch)) {
        if (value == null || value === '') next.delete(key);
        else next.set(key, value);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const hasDims = d != null && s != null;
  const hasAnyFilter = hasDims || v != null || Boolean(obrada);

  const matching = useMemo(() => {
    return tiles.filter((tile) => {
      if (obrada && tile.finish !== obrada) return false;
      if (hasDims && !tileFitsTable(tile, { d, s, v })) return false;
      return true;
    });
  }, [tiles, obrada, hasDims, d, s, v]);

  const smaller = useMemo(() => {
    if (!hasDims) return [];
    return tiles.filter((tile) => {
      if (obrada && tile.finish !== obrada) return false;
      return !tileFitsTable(tile, { d, s, v });
    });
  }, [tiles, obrada, hasDims, d, s, v]);

  const activeTile = tiles.find((tile) => tile.id === activeTileId) ?? null;

  useEffect(() => {
    if (!activeTile) return;

    const dialog = dialogRef.current;
    const focusables = dialog?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveTileId(null);
        return;
      }
      if (event.key !== 'Tab' || !dialog || !focusables?.length) return;

      const list = Array.from(focusables);
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      lastFocusRef.current?.focus();
    };
  }, [activeTile]);

  function openTile(tile: PonudaTile, button: HTMLButtonElement) {
    lastFocusRef.current = button;
    setActiveTileId(tile.id);
  }

  function clearFilters() {
    setShowSmaller(false);
    replaceQuery({
      d: null,
      s: null,
      v: null,
      obrada: null,
    });
  }

  const statusText = hasDims
    ? formatMatchingStatus(matching.length, { d: d!, s: s!, v })
    : `Prikazano ${matching.length} od ${count} pločica`;

  function chipClass(active: boolean) {
    return active
      ? 'min-h-11 border border-[#111111] bg-[#111111] px-3.5 text-sm text-white'
      : 'min-h-11 border border-[#C9C9C5] bg-white px-3.5 text-sm text-[#111111]';
  }

  function fitMessage(tile: PonudaTile): string {
    if (!hasDims) return 'Unesi dimenzije stola da proverimo';
    if (tileFitsTable(tile, { d, s, v })) {
      const size =
        v != null ? `${d}×${s}×${v} cm` : `${d}×${s} cm`;
      return `Odgovara za ${size}`;
    }
    return 'Format je manji od stola — možeš kombinovati više pločica ili izabrati veći format';
  }

  return (
    <>
      <Container as="section" className="pb-10 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="min-w-0 flex-[1_1_520px]">
            <p className="mb-4 mt-0 text-[13px] text-[#5F5F5F]">
              {count} pločica u ponudi
            </p>
            <h1 className="m-0 font-[family-name:var(--font-inter-tight)] text-[clamp(44px,6vw,88px)] font-light leading-none tracking-[-2.5px]">
              Ponuda pločica
            </h1>
          </div>
          <div className="flex max-w-[380px] flex-[0_1_380px] flex-col gap-5">
            <p className="m-0 text-base leading-[1.6] text-[#5F5F5F]">
              Unesi dimenzije stola i izaberi mat ili sjaj — videćeš samo pločice
              koje odgovaraju. Klikni na pločicu za veći prikaz.
            </p>
            <Button href="/sr/konfigurator" variant="primary">
              Napravi svoj sto
            </Button>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-end gap-x-10 gap-y-6 border-b border-[#E4E4E1] border-t border-t-[#111111] py-7">
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-3 p-0 text-[13px] font-medium">
              Dimenzije stola (cm)
            </legend>
            <div className="flex flex-wrap items-center gap-2.5">
              {(
                [
                  ['d', 'Dužina', d],
                  ['s', 'Širina', s],
                  ['v', 'Visina', v],
                ] as const
              ).map(([key, label, value], index) => (
                <div key={key} className="flex items-center gap-2.5">
                  {index > 0 && (
                    <span aria-hidden className="pt-5 text-[#8A8A86]">
                      ×
                    </span>
                  )}
                  <label className="flex flex-col gap-1.5 text-xs text-[#5F5F5F]">
                    {label}
                    <input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      placeholder={
                        key === 'd' ? 'npr. 100' : key === 's' ? 'npr. 60' : 'npr. 40'
                      }
                      value={value ?? ''}
                      onChange={(event) => {
                        const next = event.target.value;
                        replaceQuery({
                          [key]: next === '' ? null : String(Math.max(1, Number(next) || 1)),
                        });
                        setShowSmaller(false);
                      }}
                      className="box-border h-12 w-[110px] border border-[#C9C9C5] bg-white px-3.5 text-base text-[#111111]"
                    />
                  </label>
                </div>
              ))}
            </div>
          </fieldset>

          <div role="group" aria-label="Završna obrada" className="flex flex-col gap-3">
            <span className="text-[13px] font-medium">Obrada</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['', 'Sve'],
                  ['mat', 'Mat'],
                  ['sjaj', 'Sjaj'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={obrada === value}
                  className={chipClass(obrada === value)}
                  onClick={() => replaceQuery({ obrada: value || null })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-sm">
          <p className="m-0" aria-live="polite">
            {statusText}
          </p>
          {hasAnyFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-11 bg-transparent px-1 text-sm font-medium text-[#111111] underline"
            >
              Poništi filtere
            </button>
          )}
        </div>
      </Container>

      <Container as="section" className="pb-24">
        {matching.length === 0 ? (
          <div className="border-t border-[#E4E4E1] py-16">
            <h2 className="m-0 font-[family-name:var(--font-inter-tight)] text-[28px] font-normal tracking-[-0.5px]">
              Nema pločice za te dimenzije
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-[1.6] text-[#5F5F5F]">
              Probaj druge mere, drugu obradu ili nam pošalji upit — predložićemo
              pločicu.
            </p>
            <div className="mt-6">
              <Button href={INSTAGRAM_DM} external variant="primary">
                Pošalji upit
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(220px,1fr))]">
            {matching.map((tile) => (
              <TileCard
                key={tile.id}
                tile={tile}
                onOpen={openTile}
              />
            ))}
          </div>
        )}

        {hasDims && smaller.length > 0 && (
          <div className="mt-14 border-t border-[#E4E4E1] pt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="m-0 text-sm text-[#5F5F5F]">
                {smaller.length} pločica je manjeg formata od tvog stola.
              </p>
              <button
                type="button"
                className="min-h-11 border border-[#111111] bg-white px-4 text-sm font-medium"
                onClick={() => setShowSmaller((open) => !open)}
              >
                {showSmaller ? 'Sakrij ih' : 'Prikaži i njih'}
              </button>
            </div>
            {showSmaller && (
              <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 opacity-55 [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(220px,1fr))]">
                {smaller.map((tile) => (
                  <TileCard key={tile.id} tile={tile} onOpen={openTile} />
                ))}
              </div>
            )}
          </div>
        )}

        {matching.length > 0 && (
          <div className="mt-16 flex flex-wrap items-end justify-between gap-8 bg-[#F4F4F2] p-6 md:p-10">
            <div className="min-w-0 flex-[1_1_360px]">
              <h2 className="m-0 font-[family-name:var(--font-inter-tight)] text-[28px] font-normal tracking-[-0.5px]">
                Ne vidiš dezen koji tražiš?
              </h2>
              <p className="mb-0 mt-3 max-w-xl text-[15px] leading-[1.6] text-[#5F5F5F]">
                Piši nam kakvu pločicu želiš: boju, šaru ili sliku koja ti se
                sviđa. Potražićemo je za tebe.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button href="/sr/contact" variant="primary">
                Piši nam
              </Button>
              <Button href={INSTAGRAM_DM} external variant="secondary">
                Pošalji sliku na Instagram
              </Button>
            </div>
          </div>
        )}
      </Container>

      {activeTile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveTileId(null);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-auto bg-white md:grid-cols-2"
          >
            <button
              type="button"
              aria-label="Zatvori"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center border border-[#E4E4E1] bg-white text-lg"
              onClick={() => setActiveTileId(null)}
            >
              ×
            </button>
            <div className="relative aspect-square bg-[#F4F4F2]">
              <Image
                src={activeTile.imageUrl}
                alt={activeTile.name}
                fill
                className="object-cover"
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            </div>
            <div className="flex flex-col gap-6 p-6 md:p-8">
              <h2
                id={titleId}
                className="m-0 font-[family-name:var(--font-inter-tight)] text-[32px] font-normal tracking-[-0.6px]"
              >
                {activeTile.name}
              </h2>
              <dl className="m-0 grid grid-cols-[110px_minmax(0,1fr)] border-t border-[#111111] text-[15px]">
                <dt className="border-b border-[#E4E4E1] py-3.5 text-[#5F5F5F]">
                  Format
                </dt>
                <dd className="m-0 border-b border-[#E4E4E1] py-3.5">
                  {tileFormatLabel(activeTile)} cm
                </dd>
                <dt className="border-b border-[#E4E4E1] py-3.5 text-[#5F5F5F]">
                  Obrada
                </dt>
                <dd className="m-0 border-b border-[#E4E4E1] py-3.5">
                  {finishLabel(activeTile.finish)}
                </dd>
                <dt className="border-b border-[#E4E4E1] py-3.5 text-[#5F5F5F]">
                  Klasa
                </dt>
                <dd className="m-0 border-b border-[#E4E4E1] py-3.5">
                  {activeTile.grade === 'premium' ? 'Premium' : 'Regular'}
                </dd>
                <dt className="border-b border-[#E4E4E1] py-3.5 text-[#5F5F5F]">
                  Tvoj sto
                </dt>
                <dd className="m-0 border-b border-[#E4E4E1] py-3.5">
                  {fitMessage(activeTile)}
                </dd>
              </dl>
              <div className="mt-auto flex flex-wrap gap-2.5">
                <Button
                  href={`/sr/konfigurator?tile=${encodeURIComponent(activeTile.slug)}`}
                  variant="primary"
                >
                  Prikaži na stolu
                </Button>
                <Button href={INSTAGRAM_DM} external variant="secondary">
                  Pošalji upit za ovu pločicu
                </Button>
                <Button href={PHONE_LINK} variant="secondary">
                  Pozovi: 069 544 5889
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TileCard({
  tile,
  onOpen,
}: {
  tile: PonudaTile;
  onOpen: (tile: PonudaTile, button: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      className="flex flex-col gap-3 border-0 bg-transparent p-0 text-left text-[#111111]"
      onClick={(event) => onOpen(tile, event.currentTarget)}
    >
      <span className="relative block aspect-square w-full overflow-hidden bg-[#F4F4F2]">
        <Image
          src={tile.imageUrl}
          alt={tile.name}
          fill
          className="object-cover"
          sizes="(min-width: 640px) 220px, 50vw"
        />
      </span>
      <span className="flex w-full items-baseline justify-between gap-2">
        <span className="text-[15px] font-medium">{tile.name}</span>
        {tile.grade === 'premium' && (
          <span className="border border-[#111111] px-1.5 py-0.5 text-[11px] uppercase tracking-[1px]">
            Premium
          </span>
        )}
      </span>
      <span className="text-[13px] text-[#5F5F5F]">
        {tileFormatLabel(tile)} cm · {finishLabel(tile.finish)}
      </span>
    </button>
  );
}
