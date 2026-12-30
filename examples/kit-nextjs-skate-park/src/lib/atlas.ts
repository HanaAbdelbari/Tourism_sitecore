import { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';

export const ATLAS_ROOT = '/sitecore/content/bonsoir-ca-va/atlas';

/** A field as returned by a GraphQL query: { jsonValue } */
export type Gql<T> = { jsonValue?: T } | null | undefined;

export type CardItem = {
  id: string;
  url?: { path: string };
  cardTitle?: Gql<Field<string>>;
  cardPhoto?: Gql<ImageField>;
  cardDuration?: Gql<Field<string>>;
  priceUsd?: Gql<Field<number>>;
  priceEgp?: Gql<Field<number>>;
  featured?: Gql<Field<boolean>>;
  destinations?: { value?: string } | null;
};

export type SimpleLink = LinkField;

/** Turns {ABC-..} or abc-.. into the same form so IDs can be compared */
export const cleanId = (id: string): string => id.replace(/[{}-]/g, '').toLowerCase();

/** Removes the /ar-EG or site prefix an Edge url may carry */
export const localHref = (path: string | undefined, locale: string): string => {
  const clean = path && path !== '/' ? path : '';
  return locale === 'en' ? clean || '/' : `/${locale}${clean}`;
};
