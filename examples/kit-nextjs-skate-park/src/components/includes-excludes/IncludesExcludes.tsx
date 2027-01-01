'use client';

import { JSX } from 'react';
import { Field, RichText } from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import { ComponentProps } from 'lib/component-props';

type ListFields = { Included?: Field<string>; Excluded?: Field<string> };

export const Default = ({ page }: ComponentProps): JSX.Element => {
  const t = useTranslations(page.siteName);
  const fields = page.layout.sitecore.route?.fields as unknown as ListFields | undefined;

  if (!fields?.Included?.value && !fields?.Excluded?.value && !page.mode.isEditing) {
    return <span className="is-empty-hint">IncludesExcludes: nothing to show</span>;
  }

  return (
    <section className="component container mx-auto grid gap-4 p-4 text-start sm:grid-cols-2">
      <div>
        <h2 className="mb-2 text-2xl font-semibold">{t('Includes')}</h2>
        <RichText field={fields?.Included} />
      </div>
      <div>
        <h2 className="mb-2 text-2xl font-semibold">{t('Excludes')}</h2>
        <RichText field={fields?.Excluded} />
      </div>
    </section>
  );
};