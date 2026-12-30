'use client';

import { JSX, useState } from 'react';
import { useRouter } from 'next/navigation';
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

export const Default = ({ fields, page }: Props): JSX.Element => {
  const t = useTranslations(page.siteName);
  const locale = useLocale();
  const router = useRouter();
  const [values, setValues] = useState({ destination: '', type: '', duration: '', budget: '' });

  const submit = (event: React.FormEvent) => {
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
        <option value="">{t('Finder_Any')}</option>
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
      {select('destination', t('Finder_Destination'), toOptions(fields?.data?.destinations))}
      {select('duration', t('Finder_Duration'), [
        { id: '1-3', name: t('Finder_Days1to3') },
        { id: '4-7', name: t('Finder_Days4to7') },
        { id: '8-60', name: t('Finder_Days8Plus') },
      ])}
      {select('budget', t('Finder_Budget'), [
        { id: '500', name: t('Finder_Under500') },
        { id: '1000', name: t('Finder_Under1000') },
        { id: '2000', name: t('Finder_Under2000') },
      ])}
      {select('type', t('Finder_TripType'), toOptions(fields?.data?.tripTypes))}
      <button type="submit" className="rounded-md border px-4 py-2 font-semibold">
        {t('Finder_Search')}
      </button>
    </form>
  );
};
