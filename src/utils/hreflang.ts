import siteConfig from '@/site.config';

export interface HreflangLink {
  hreflang: string;
  href: string;
}

/**
 * 同一頁各語系版本的網址（給 <link rel="alternate" hreflang>）
 *
 * 網址規則跟 cc-i18n 一致：預設語系沒有前綴（/about），其他語系加前綴（/en/about）。
 * site.config 只有一個語系時回傳空陣列，單語系站不輸出 hreflang。
 */
export function getHreflangLinks(pathname: string, site: URL): HreflangLink[] {
  const entries = Object.entries(siteConfig.locales);
  if (entries.length < 2) return [];

  const current = entries.find(
    ([, prefix]) => prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`)),
  );
  const rest = current ? pathname.slice(current[1].length) : pathname;
  const path = rest === '/' ? '' : rest;
  const toHref = (prefix: string) => new URL(`${prefix}${path}` || '/', site).href;

  const links = entries.map(([hreflang, prefix]) => ({ hreflang, href: toHref(prefix) }));
  const defaultPrefix = entries.find(([, prefix]) => prefix === '')?.[1] ?? entries[0][1];
  return [...links, { hreflang: 'x-default', href: toHref(defaultPrefix) }];
}
