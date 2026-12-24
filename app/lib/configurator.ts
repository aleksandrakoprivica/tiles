export function configuratorPath(locale: string, query?: string): string {
  const path = locale === 'en' ? '/en/configurator' : '/sr/konfigurator';
  return query ? `${path}?${query}` : path;
}

export function isConfiguratorPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === '/sr/konfigurator' ||
    pathname === '/en/configurator' ||
    pathname.startsWith('/sr/konfigurator/') ||
    pathname.startsWith('/en/configurator/')
  );
}
