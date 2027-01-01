'use client';

import { JSX } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CardView, type CardItem } from 'components/card/CardView';
import { ComponentProps } from 'lib/component-props';

type Props = ComponentProps & {
  fields?: { data?: { contextItem?: { similar?: { targetItems?: CardItem[] } } } };
};

export const Default = ({ fields, page }: Props): JSX.Element | null => {
  const t = useTranslations(page.siteName);
  const locale = useLocale();
  const prefix = locale === 'en' ? '' : `/${locale}`;
  const items = fields?.data?.contextItem?.similar?.targetItems ?? [];

  if (!items.length) {
    return page.mode.isEditing ? <span className="is-empty-hint">SimilarTours: none chosen</span> : null;
  }

  return (
    <section className="component container mx-auto p-4 text-start">
      <h2 className="mb-3 text-2xl font-semibold">{t('SimilarTours')}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <CardView
            key={item.id}
            item={{ ...item, url: item.url && { path: `${prefix}${item.url.path}` } }}
            look="compact"
            currency="USD"
            locale={locale}
            priceFromLabel={t('PriceFrom')}
            noImageLabel={t('NoImage')}
            untitledLabel={t('Untitled')}
          />
        ))}
      </div>
    </section>
  );
};