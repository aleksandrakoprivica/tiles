'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { Inquiry } from './table-configurator/TableLanding';
import type { PonudaTileInput } from './table-configurator/tiles';

const TableLanding = dynamic(
  () => import('./table-configurator/TableLanding'),
  { ssr: false, loading: () => <p className="px-6 py-16 text-[#5F5F5F]">…</p> }
);

async function sendInquiry(inquiry: Inquiry) {
  const message = [inquiry.summary, inquiry.link, inquiry.note]
    .map((part) => part.trim())
    .filter(Boolean)
    .join('\n\n');

  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      message,
    }),
  });

  return response.ok;
}

export function ConfiguratorApp({
  locale,
  tiles,
}: {
  locale: 'sr' | 'en';
  tiles: PonudaTileInput[];
}) {
  const [header, setHeader] = useState(88);

  useEffect(() => {
    const el = document.querySelector('header');
    if (!el) return;
    const measure = () => setHeader(el.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div style={{ ['--tb-header' as string]: `${header}px` }}>
      <TableLanding locale={locale} tiles={tiles} onInquiry={sendInquiry} />
    </div>
  );
}
