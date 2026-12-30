'use client';

import { JSX } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CardView, type CardItem } from 'components/card/CardView';
import { ComponentProps } from 'lib/component-props';

type Tour = CardItem & {
  featured?: { jsonValue?: { value?: boolean } } | null;
  destinations?: { value?: string } | null;
};
type Props = ComponentProps & {
  fields?: { data?: { tours?: { children?: { results: Tour[] } } } };
};

const clean = (id: string) => id.replace(/[{}-]/g, '').toLowerCase();

const Carousel = ({ items, title, siteName }: { items: Tour[]; title: string; siteName: string }) => {
  const t = useTranslations(siteName);
  const locale = useLocale();
  const prefix = locale === 'en' ? '' : `/${locale}`;

  if (!items.length) return <span className="is-empty-hint">TourCarousel: no matching tours</span>;

  return (
    <section className="component container mx-auto p-4">
      <h2 className="mb-3 text-2xl font-semibold">{title}</h2>
      <div className="flex snap-x gap-4 overflow-x-auto pb-2" tabIndex={0}>
        {items.map((item) => (
          <div key={item.id} className="w-72 shrink-0 snap-start">
            <CardView
              item={{ ...item, url: item.url && { path: `${prefix}${item.url.path}` } }}
              look="tour"
              currency="USD"
              locale={locale}
              priceFromLabel={t('Card_PriceFrom')}
              noImageLabel={t('Common_NoImage')}
              untitledLabel={t('Common_Untitled')}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

/* Home: tours with Featured ticked */
export const Default = ({ fields, page }: Props): JSX.Element => {
  const t = useTranslations(page.siteName);
  const all = fields?.data?.tours?.children?.results ?? [];
  const items = all.filter((tour) => Boolean(tour.featured?.jsonValue?.value));
  return <Carousel items={items} title={t('Carousel_Featured')} siteName={page.siteName ?? ''} />;
};

/* Destination page: tours that go to this destination */
export const ByDestination = ({ fields, page }: Props): JSX.Element => {
  const t = useTranslations(page.siteName);
  const all = fields?.data?.tours?.children?.results ?? [];
  const current = clean(page.layout.sitecore.route?.itemId ?? '');
  const items = all.filter((tour) => current && clean(tour.destinations?.value ?? '').includes(current));
  return <Carousel items={items} title={t('Carousel_ByDestination')} siteName={page.siteName ?? ''} />;
};
