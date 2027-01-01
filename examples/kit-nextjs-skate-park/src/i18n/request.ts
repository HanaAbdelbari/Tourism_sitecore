import { getRequestConfig, GetRequestConfigParams } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';
import client from 'src/lib/sitecore-client';

type DictionaryMap = Record<string, string>;

export default getRequestConfig(async ({ requestLocale }: GetRequestConfigParams) => {
  const requested = await requestLocale;
  const [parsedSite, parsedLocale] = requested?.split('_') || [];
  const locale = hasLocale(routing.locales, parsedLocale) ? parsedLocale : routing.defaultLocale;
  const site = parsedSite || 'atlas';

  const dictionary = (await client.getDictionary({
    locale,
    site,
  })) as DictionaryMap | undefined;

  return {
    locale,
    messages: {
      [site]: dictionary ?? {},
    },
  };
});