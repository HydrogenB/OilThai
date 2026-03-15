import { getRequestConfig } from 'next-intl/server';
import type { Locale } from '@/lib/types';

export const locales: Locale[] = ['th', 'en'];
export const defaultLocale: Locale = 'th';

export default getRequestConfig(async () => {
  // Provide a static locale for static export
  const locale = defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
