'use client';

import { JSX, Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { CardView, type CardItem } from 'components/card/CardView';
import { useCurrency } from 'components/shared/Price';
import { ComponentProps } from 'lib/component-props';
import { localHref } from 'lib/atlas';

type Result = { items: CardItem[]; page: number; totalPages: number };

const List = ({ page }: ComponentProps): JSX.Element => {
  const t = useTranslations(page.siteName);
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { currency } = useCurrency();

  // Settings on the listing page item.
  const route = (page.layout.sitecore.route?.fields ?? {}) as {
    'Items Per Page'?: { value?: number | string };
    'Empty Message'?: { value?: string };
  };
  const pageSize = Number(route['Items Per Page']?.value) || 6;

  const api = new URLSearchParams(searchParams.toString());
  api.set('locale', locale);
  api.set('pageSize', String(pageSize));
  const request = api.toString();

  // The answer remembers its request, so an old answer counts as "loading".
  const [answer, setAnswer] = useState<{ request: string; data?: Result }>();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/tours?${request}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<Result>;
      })
      .then((data) => setAnswer({ request, data }))
      .catch(() => {
        if (!controller.signal.aborted) setAnswer({ request });
      });
    return () => controller.abort();
  }, [request]);

  const goTo = (next: number) => {
    const query = new URLSearchParams(searchParams.toString());
    query.set('page', String(next));
    router.push(`${pathname}?${query.toString()}`);
  };

  const content = () => {
    if (!answer || answer.request !== request) return <p role="status">{t('Loading')}</p>;
    const data = answer.data;
    if (!data) return <p role="alert">{t('LoadError')}</p>;
    if (!data.items.length)
      return <p role="status">{route['Empty Message']?.value || t('NoResults')}</p>;

    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((item) => (
            <CardView
              key={item.id}
              item={{ ...item, url: item.url && { path: localHref(item.url.path, locale) } }}
              look="tour"
              currency={currency === 'EGP' ? 'EGP' : 'USD'}
              locale={locale}
              priceFromLabel={t('PriceFrom')}
              noImageLabel={t('NoImage')}
              untitledLabel={t('Untitled')}
            />
          ))}
        </div>

        {data.totalPages > 1 && (
          <nav aria-label={t('Results')} className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              className="rounded-md border px-4 py-2 disabled:opacity-50"
              disabled={data.page <= 1}
              onClick={() => goTo(data.page - 1)}
            >
              {t('Previous')}
            </button>
            <bdi>
              {data.page} / {data.totalPages}
            </bdi>
            <button
              type="button"
              className="rounded-md border px-4 py-2 disabled:opacity-50"
              disabled={data.page >= data.totalPages}
              onClick={() => goTo(data.page + 1)}
            >
              {t('Next')}
            </button>
          </nav>
        )}
      </>
    );
  };

  return <section className="component container mx-auto p-4 text-start">{content()}</section>;
};

export const Default = (props: ComponentProps): JSX.Element => (
  <Suspense>
    <List {...props} />
  </Suspense>
);