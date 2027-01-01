'use client';

import { JSX } from 'react';
import Link from 'next/link';
import { Field, RichText } from '@sitecore-content-sdk/nextjs';
import { useLocale, useTranslations } from 'next-intl';
import { ComponentProps } from 'lib/component-props';

type PriceFields = {
  'Base Price USD'?: Field<number>;
  'Base Price EGP'?: Field<number>;
  'Price Box Points'?: Field<string>;
};

/* Sprint 2: base price and quote button. The season rule comes later. */
export const Default = ({ page }: ComponentProps): JSX.Element => {
  const t = useTranslations(page.siteName);
  const locale = useLocale();
  const route = page.layout.sitecore.route;
  const fields = route?.fields as unknown as PriceFields | undefined;
  const usd = Number(fields?.['Base Price USD']?.value) || 0;
  const egp = Number(fields?.['Base Price EGP']?.value) || 0;
  const prefix = locale === 'en' ? '' : `/${locale}`;
  const money = (amount: number, currency: string) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);

  return (
    <aside className="component container mx-auto p-4 text-start">
      <div className="max-w-md rounded-lg border p-4">
        {usd || egp ? (
          <p className="text-xl font-semibold">
            {t('PriceFrom')}{' '}
            <bdi>{usd ? money(usd, 'USD') : money(egp, 'EGP')}</bdi>
            {usd > 0 && egp > 0 && <bdi className="block text-base font-normal">{money(egp, 'EGP')}</bdi>}
          </p>
        ) : (
          <p>{t('PriceUnavailable')}</p>
        )}
        <div className="my-3">
          <RichText field={fields?.['Price Box Points']} />
        </div>
        <Link
          className="inline-block rounded-md border px-4 py-2 font-semibold"
          href={`${prefix}/plan-my-trip?tour=${encodeURIComponent(route?.name ?? '')}`}
        >
          {t('RequestQuote')}
        </Link>
      </div>
    </aside>
  );
};