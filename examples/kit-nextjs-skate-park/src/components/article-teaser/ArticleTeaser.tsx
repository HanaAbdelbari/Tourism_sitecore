'use client';

import { JSX } from 'react';
import { Field, ImageField, NextImage, Text } from '@sitecore-content-sdk/nextjs';
import { useLocale, useTranslations } from 'next-intl';
import { Card } from 'components/card/Card';
import { ComponentProps } from 'lib/component-props';

type Article = {
  id: string;
  url?: { path: string };
  title?: { jsonValue: Field<string> };
  summary?: { jsonValue: Field<string> };
  image?: { jsonValue: ImageField };
  date?: { value?: string } | null;
};

type Props = ComponentProps & {
  fields?: { data?: { blog?: { children?: { results: Article[] } } } };
};

/* Sitecore stores a date as 20261220T000000Z */
const formatDate = (raw: string | undefined, locale: string) => {
  const match = raw?.match(/^(\d{4})(\d{2})(\d{2})/);
  if (!match) return undefined;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
};

export const Default = ({ fields, page }: Props): JSX.Element => {
  const t = useTranslations(page.siteName);
  const locale = useLocale();
  const prefix = locale === 'en' ? '' : `/${locale}`;
  const posts = [...(fields?.data?.blog?.children?.results ?? [])]
    .sort((a, b) => (b.date?.value ?? '').localeCompare(a.date?.value ?? ''))
    .slice(0, 3);

  if (!posts.length) return <span className="is-empty-hint">ArticleTeaser: no posts published</span>;

  return (
    <section className="component container mx-auto p-4">
      <h2 className="mb-3 text-2xl font-semibold">{t('Home_LatestPosts')}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const photo = post.image?.jsonValue;
          return (
            <Card
              key={post.id}
              look="article"
              href={post.url && `${prefix}${post.url.path}`}
              noImageLabel={t('Common_NoImage')}
              image={
                photo?.value?.src ? (
                  <NextImage field={photo} width={600} height={450} className="h-full w-full object-cover" />
                ) : undefined
              }
              title={<Text field={post.title?.jsonValue} />}
              summary={<Text field={post.summary?.jsonValue} />}
              date={formatDate(post.date?.value, locale)}
            />
          );
        })}
      </div>
    </section>
  );
};
