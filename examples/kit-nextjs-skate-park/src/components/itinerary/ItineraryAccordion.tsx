'use client';

import { JSX } from 'react';
import { Field, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import { ComponentProps } from 'lib/component-props';

type Day = {
  id: string;
  template?: { name: string };
  dayNumber?: { jsonValue?: Field<number> };
  title?: { jsonValue?: Field<string> };
  description?: { jsonValue?: Field<string> };
};

type Props = ComponentProps & {
  fields?: { data?: { contextItem?: { children?: { results: Day[] } } } };
};

export const Default = ({ fields, page }: Props): JSX.Element => {
  const t = useTranslations(page.siteName);
  const days = (fields?.data?.contextItem?.children?.results ?? [])
    .filter((child) => child.template?.name === 'Itinerary Day')
    .sort((a, b) => Number(a.dayNumber?.jsonValue?.value) - Number(b.dayNumber?.jsonValue?.value));

  console.log('[ItineraryAccordion fields]', JSON.stringify(fields));  
  if (!days.length) return <span className="is-empty-hint">ItineraryAccordion: no days yet</span>;

  console.log('[gql fields]', page.layout.sitecore.route?.name, JSON.stringify(fields));
  return (
    <section className="component container mx-auto p-4 text-start">
      <h2 className="mb-3 text-2xl font-semibold">{t('Itinerary')}</h2>
      {days.map((day) => (
        <details key={day.id} className="mb-2 rounded-lg border p-3">
          <summary className="cursor-pointer font-medium">
            {t('Day')} {day.dayNumber?.jsonValue?.value}: <Text field={day.title?.jsonValue} />
          </summary>
          <div className="mt-2">
            <RichText field={day.description?.jsonValue} />
          </div>
        </details>
      ))}
    </section>
  );
};