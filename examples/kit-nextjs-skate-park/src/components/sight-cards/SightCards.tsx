import { JSX } from 'react';
import { useTranslations } from 'next-intl';
import { Field, ImageField, NextImage, Text } from '@sitecore-content-sdk/nextjs';
import { Card } from 'components/card/Card';
import { ComponentProps } from 'lib/component-props';

// One item from Data/Top Sights.
type Sight = {
  id: string;
  fields?: { Title?: Field<string>; Summary?: Field<string>; Image?: ImageField };
};

/** Destination page: the sights chosen in the page's Top Sights field. */
export const Default = ({ params, page }: ComponentProps): JSX.Element => {
  const t = useTranslations(page.siteName);
  const value = page.layout.sitecore.route?.fields?.['Top Sights'] as unknown;
  const sights = Array.isArray(value) ? (value as Sight[]) : [];

  if (!sights.length) {
    return page.mode.isEditing ? (
      <span className="is-empty-hint">SightCards: no top sights chosen</span>
    ) : (
      <></>
    );
  }

  return (
    <section
      className={`component sight-cards w-full ${params?.styles ?? ''}`}
      id={params?.RenderingIdentifier}
    >
      {/* The section fills the row, so the next block always starts below it. */}
      <div className="container mx-auto p-4 text-start">
        <h2 className="mb-3 text-2xl font-semibold">{t('TopSights')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sights.map(({ id, fields }) => (
            <Card
              key={id}
              look="sight"
              title={fields?.Title?.value ? <Text field={fields.Title} /> : t('Untitled')}
              summary={fields?.Summary?.value ? <Text field={fields.Summary} /> : undefined}
              noImageLabel={t('NoImage')}
              image={
                fields?.Image?.value?.src ? (
                  <NextImage
                    field={fields.Image}
                    width={600}
                    height={450}
                    className="h-full w-full object-cover"
                  />
                ) : undefined
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
};
