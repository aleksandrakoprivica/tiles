import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ConfiguratorPage,
  configuratorMetadata,
} from '../../components/configurator-page';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return configuratorMetadata(locale);
}

export default async function ConfiguratorRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'en') notFound();
  return <ConfiguratorPage locale="en" />;
}
