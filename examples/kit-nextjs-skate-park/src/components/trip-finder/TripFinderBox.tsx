'use client';

import { FormEvent, JSX, Suspense, useState } from 'react';
import { JSX, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { ComponentProps } from 'lib/component-props';

type Item = { id: string; name: string; label?: { value?: string } | null };
type List = { children?: { results: Item[] } } | null;
type Props = ComponentProps & {
  fields?: { data?: { destinations?: List; tripTypes?: List } };
};
type Option = { id: string; name: string };

const toOptions = (list?: List): Option[] =>
  (list?.children?.results ?? []).map((item) => ({
    id: item.id.replace(/[{}-]/g, '').toLowerCase(),
    name: item.label?.value || item.name,
  }));

const Finder = ({ fields, page }: Props): JSX.Element => {
  const t = useTranslations(page.siteName);
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromUrl = () => ({
    q: searchParams.get('q') ?? '',
    destination: searchParams.get('destination') ?? '',
    type: searchParams.get('type') ?? '',
    duration: searchParams.get('duration') ?? '',
    budget: searchParams.get('budget') ?? '',
  });
  const [values, setValues] = useState(fromUrl);

  // Keep the dropdowns in step with the address (reload, back button).
  const [lastQuery, setLastQuery] = useState(searchParams.toString());
  if (lastQuery !== searchParams.toString()) {
    setLastQuery(searchParams.toString());
    setValues(fromUrl());
  }

  const usd = (amount: number) =>
    `≤ ${new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)}`;

  // Keep the dropdowns in step with the address (reload, back button).
  const [lastQuery, setLastQuery] = useState(searchParams.toString());
  if (lastQuery !== searchParams.toString()) {
    setLastQuery(searchParams.toString());
    setValues(fromUrl());
  }

  const usd = (amount: number) =>
    `≤ ${new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const query = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => value && query.set(key, value));
    const prefix = locale === 'en' ? '' : `/${locale}`;
    router.push(`${prefix}/tours?${query.toString()}`);
  };

  const select = (name: keyof typeof values, label: string, options: Option[]) => (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      <select
        className="rounded-md border p-2"
        value={values[name]}
        onChange={(e) => setValues({ ...values, [name]: e.target.value })}
      >
        <option value="">{t('All')}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <form
      className="component container mx-auto grid items-end gap-3 p-4 text-start sm:grid-cols-2 lg:grid-cols-5"
      onSubmit={submit}
    >
      <label className="flex flex-col gap-1 sm:col-span-full">
        <span className="text-sm font-medium">{t('Search')}</span>
        <input
          type="search"
          className="rounded-md border p-2"
          placeholder={t('SearchPlaceholder')}
          value={values.q}
          onChange={(e) => setValues({ ...values, q: e.target.value })}
        />
      </label>
      {select('destination', t('Destination'), toOptions(fields?.data?.destinations))}
      {select('duration', t('Duration'), [
        { id: '1-3', name: `1-3 ${t('Days')}` },
        { id: '4-7', name: `4-7 ${t('Days')}` },
        { id: '8-60', name: `8+ ${t('Days')}` },
      ])}
      {select('budget', t('Budget'), [
        { id: '500', name: usd(500) },
        { id: '1000', name: usd(1000) },
        { id: '2000', name: usd(2000) },
      ])}
      {select('type', t('TripType'), toOptions(fields?.data?.tripTypes))}
      <button type="submit" className="rounded-md border px-4 py-2 font-semibold">
        {t('Search')}
      </button>
    </form>
  );
};

export const Default = (props: Props): JSX.Element => (
  <Suspense>
    <Finder {...props} />
  </Suspense>
);