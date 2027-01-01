'use client';

import { JSX, useState } from 'react';
import { Field, ImageField, NextImage, Text } from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import { ComponentProps } from 'lib/component-props';

type Media = { id: string; url?: string; fields?: { Alt?: { value?: string } } };

type TourFields = {
  Title?: Field<string>;
  Summary?: Field<string>;
  Gallery?: Media[];
  'Gallery Photo 1'?: ImageField;
  'Gallery Photo 2'?: ImageField;
  'Gallery Photo 3'?: ImageField;
};

/* A photo from the Gallery list. It hides itself if its address does not load. */
const ListPhoto = ({ photo }: { photo: Media }): JSX.Element | null => {
  const [broken, setBroken] = useState(false);
  if (broken || !photo.url) return null;

  return (
    <li>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.url}
        alt={photo.fields?.Alt?.value ?? ''}
        width={640}
        height={420}
        loading="lazy"
        onError={() => setBroken(true)}
        className="aspect-[3/2] w-full rounded-lg object-cover"
      />
    </li>
  );
};

export const Default = ({ page }: ComponentProps): JSX.Element => {
  const t = useTranslations(page.siteName);
  const fields = page.layout.sitecore.route?.fields as unknown as TourFields | undefined;

  // The three image fields win when filled; otherwise the Gallery list is used
  const single = [fields?.['Gallery Photo 1'], fields?.['Gallery Photo 2'], fields?.['Gallery Photo 3']].filter(
    (image): image is ImageField => Boolean(image?.value?.src)
  );
  const list = Array.isArray(fields?.Gallery) ? fields.Gallery : [];

  return (
    <section className="component container mx-auto p-4 text-start">
      <Text tag="h1" field={fields?.Title} className="text-3xl font-bold" />
      <Text tag="p" field={fields?.Summary} className="mt-2" />
      {(single.length > 0 || list.length > 0) && (
        <>
          <h2 className="mt-4 mb-3 text-2xl font-semibold">{t('Gallery')}</h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {single.length
              ? single.map((image) => (
                  <li key={String(image.value?.src)}>
                    <NextImage field={image} width={640} height={420} className="aspect-[3/2] w-full rounded-lg object-cover" />
                  </li>
                ))
              : list.map((photo) => <ListPhoto key={photo.id} photo={photo} />)}
          </ul>
        </>
      )}
    </section>
  );
};