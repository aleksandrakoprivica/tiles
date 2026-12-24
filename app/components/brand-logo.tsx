import Link from 'next/link';

type BrandLogoProps = {
  href: string;
  variant?: 'black' | 'white';
  /** Pixel height of the wordmark (brand minimum 16). */
  height?: number;
  className?: string;
};

export function BrandLogo({
  href,
  variant = 'black',
  height = 28,
  className = '',
}: BrandLogoProps) {
  const src =
    variant === 'white'
      ? '/brand/tiles-logo-beli.svg'
      : '/brand/tiles-logo-crni.svg';

  return (
    <Link
      href={href}
      className={`inline-flex items-center no-underline ${className}`}
      aria-label="tiles"
    >
      {/* SVG wordmark — curves, not live text */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="tiles"
        height={height}
        width={Math.round(height * 5.2)}
        className="w-auto"
        style={{ height }}
        decoding="async"
      />
    </Link>
  );
}
