import type { ReactNode } from 'react';

type SectionHeadingProps = {
  children: ReactNode;
  className?: string;
  as?: 'h2' | 'h3';
  size?: 'lg' | 'md' | 'sm';
};

const sizeClasses = {
  lg: 'text-[clamp(36px,4.4vw,64px)] tracking-[-1.6px] font-light',
  md: 'text-[clamp(36px,4.8vw,72px)] tracking-[-1.8px] font-light',
  sm: 'text-2xl tracking-[-0.4px] font-normal',
};

export function SectionHeading({
  children,
  className = '',
  as: Tag = 'h2',
  size = 'lg',
}: SectionHeadingProps) {
  return (
    <Tag
      className={`m-0 font-[family-name:var(--font-inter-tight)] leading-none ${sizeClasses[size]} ${className}`}
    >
      {children}
    </Tag>
  );
}
