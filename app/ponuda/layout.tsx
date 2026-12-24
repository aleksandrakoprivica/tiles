import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { Header } from '../header';
import { Footer } from '../components/footer';

export default async function PonudaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  setRequestLocale('sr');
  const messages = await getMessages({ locale: 'sr' });

  return (
    <NextIntlClientProvider locale="sr" messages={messages}>
      <Header />
      <main>{children}</main>
      <Footer />
    </NextIntlClientProvider>
  );
}
