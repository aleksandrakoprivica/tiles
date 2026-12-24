import Link from 'next/link';
import type { ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'inverse' | 'inverseOutline';

type CommonProps = {
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
};

type ButtonAsLink = CommonProps & {
  href: string;
  external?: boolean;
  onClick?: never;
  type?: never;
};

type ButtonAsButton = CommonProps & {
  href?: never;
  external?: never;
  onClick?: () => void;
  type?: 'button' | 'submit';
};

type ButtonProps = ButtonAsLink | ButtonAsButton;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--ink)] text-white hover:bg-[#333333]',
  secondary:
    'bg-transparent text-[var(--ink)] border border-[var(--ink)] hover:bg-[var(--stone)]',
  inverse:
    'bg-white text-[var(--ink)] hover:bg-[var(--stone)]',
  inverseOutline:
    'bg-transparent text-white border border-white hover:bg-white hover:text-[var(--ink)]',
};

const baseClasses =
  'inline-flex items-center justify-center min-h-12 px-6 text-sm font-medium no-underline transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]';

export function Button(props: ButtonProps) {
  const {
    children,
    className = '',
    variant = 'primary',
  } = props;

  const classes = `${baseClasses} ${variantClasses[variant]} ${className}`;

  if ('href' in props && props.href) {
    const isSpecial =
      props.external ||
      props.href.startsWith('tel:') ||
      props.href.startsWith('mailto:');

    if (isSpecial) {
      return (
        <a
          href={props.href}
          {...(props.external
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {})}
          className={classes}
        >
          {children}
        </a>
      );
    }

    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? 'button'}
      onClick={props.onClick}
      className={classes}
    >
      {children}
    </button>
  );
}
