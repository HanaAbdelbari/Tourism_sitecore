'use client';

import { JSX } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CardView, type CardItem } from 'components/card/CardView';
import { ComponentProps } from 'lib/component-props';

type Props = ComponentProps & {
  fields?: { data?: { destinations?: { children?: { results: CardItem[] } } } };
};

export const Default = ({ fields, page }: Props): JSX.Element => {
  const t = useTranslations(page.siteName);
  const locale = useLocale();
  const prefix = locale === 'en' ? '' : `/${locale}`;
  const items = fields?.data?.destinations?.children?.results ?? [];

  if (!items.length) return <span className="is-empty-hint">DestinationGrid: no destinations published</span>;

  return (
    <section className="component container mx-auto grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.slice(0, 6).map((item) => (
        <CardView
          key={item.id}
          item={{ ...item, url: item.url && { path: `${prefix}${item.url.path}` } }}
          look="destination"
          currency="USD"
          locale={locale}
          priceFromLabel={t('Card_PriceFrom')}
          noImageLabel={t('Common_NoImage')}
          untitledLabel={t('Common_Untitled')}
        />
      ))}
    </section>
  );
};
