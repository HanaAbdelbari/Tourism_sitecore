import type { JSX } from 'react';
import Link from 'next/link';
import {
  AppPlaceholder,
  Field,
  ImageField,
  Link as SitecoreLink,
  LinkField,
  NextImage,
  Text,
} from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import componentMap from '.sitecore/component-map';
import { ComponentProps } from 'lib/component-props';

// Fields of the Hero datasource item (Data/Heroes). All optional.
type HeroFields = {
  Heading?: Field<string>;
  Subheading?: Field<string>;
  Image?: ImageField;
  'Primary Link'?: LinkField;
  'Secondary Link'?: LinkField;
};

// Fields of the current page, used when there is no datasource.
type PageFields = {
  Title?: Field<string>;
  'Hero Image'?: ImageField;
  'Card Duration'?: Field<string>;
  'Base Price USD'?: Field<number>;
  'From Price USD'?: Field<number>;
  'Best Time'?: Field<string>;
};

type HeroProps = ComponentProps & { fields?: HeroFields };

function useHero({ fields, page }: HeroProps) {
  const route = (page.layout.sitecore.route?.fields ?? {}) as PageFields;

  return {
    route,
    editing: page.mode.isEditing,
    heading: fields?.Heading ?? route.Title,
    image: fields?.Image ?? route['Hero Image'],
  };
}

function HeroImage({
  image,
  editing,
}: {
  image?: ImageField;
  editing: boolean;
}) {
  // Keep the field in edit mode so the editor can choose an image.
  if (!image || (!image.value?.src && !editing)) return null;

  return (
    <NextImage
      field={image}
      width={1600}
      height={900}
      priority
      className="h-full w-full object-cover"
    />
  );
}

/** Home: full-width image, headline, subtitle and a search box. */
export const Default = (props: HeroProps): JSX.Element => {
  const { fields, params, page, rendering } = props;
  const { heading, image, editing } = useHero(props);

  const links = [fields?.['Primary Link'], fields?.['Secondary Link']];

  return (
    <section
      className={`component hero ${params.styles ?? ''}`}
      id={params.RenderingIdentifier}
    >
      <div className="relative min-h-[28rem] w-full overflow-hidden bg-gray-800">
        <div className="absolute inset-0">
          <HeroImage image={image} editing={editing} />
        </div>

        {/* Dark layer keeps the white text readable without blocking clicks. */}
        <div className="pointer-events-none absolute inset-0 bg-black/40" />

        <div className="relative flex min-h-[28rem] flex-col items-center justify-center gap-4 px-4 text-center text-white">
          {heading && (
            <Text tag="h1" field={heading} className="text-4xl font-bold" />
          )}

          {fields?.Subheading && (
            <Text tag="p" field={fields.Subheading} className="text-lg" />
          )}

          <div className="flex flex-wrap justify-center gap-3">
            {links.map((link, index) =>
              link && (link.value?.href || editing) ? (
                <SitecoreLink
                  key={index}
                  field={link}
                  className="rounded-md border px-4 py-2"
                />
              ) : null,
            )}
          </div>

          {/* TripFinderBox is dropped here in Page Builder. */}
          <div className="w-full max-w-3xl text-black">
            <AppPlaceholder
              name={`hero-search-${params.DynamicPlaceholderId}`}
              rendering={rendering}
              page={page}
              componentMap={componentMap}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

/** Listing pages: short banner with title and breadcrumb only. */
export const Banner = (props: HeroProps): JSX.Element => {
  const { params, page } = props;
  const { heading } = useHero(props);
  const t = useTranslations('atlas');

  const home = page.locale && page.locale !== 'en' ? `/${page.locale}` : '/';

  return (
    <section
      className={`component hero ${params.styles ?? ''}`}
      id={params.RenderingIdentifier}
    >
      <div className="w-full bg-gray-100 px-4 py-8 text-start">
        <nav aria-label={t('Breadcrumbs')} className="text-sm">
          <ol className="flex gap-2">
            <li>
              <Link href={home}>{t('Home')}</Link>
            </li>

            <li aria-hidden="true">/</li>

            <li aria-current="page">{heading?.value}</li>
          </ol>
        </nav>

        {heading && (
          <Text tag="h1" field={heading} className="text-3xl font-bold" />
        )}
      </div>
    </section>
  );
};

/** Detail pages: image on one side, title and key facts on the other. */
export const Split = (props: HeroProps): JSX.Element => {
  const { params, page } = props;
  const { route, heading, image, editing } = useHero(props);
  const t = useTranslations('atlas');

  const price = route['Base Price USD'] ?? route['From Price USD'];

  const facts = [
    {
      label: t('Duration'),
      value: route['Card Duration']?.value,
    },
    {
      label: t('BestTimeToVisit'),
      value: route['Best Time']?.value,
    },
    {
      label: t('PriceFrom'),
      value:
        price?.value != null
          ? new Intl.NumberFormat(page.locale, {
              style: 'currency',
              currency: 'USD',
            }).format(Number(price.value))
          : undefined,
    },
  ].filter((fact) => fact.value);

  return (
    <section
      className={`component hero ${params.styles ?? ''}`}
      id={params.RenderingIdentifier}
    >
      {/* The grid flips by itself in Arabic (dir="rtl"). */}
      <div className="grid gap-6 px-4 py-6 md:grid-cols-2 md:items-center">
        <div className="aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
          <HeroImage image={image} editing={editing} />
        </div>

        <div className="text-start">
          {heading && (
            <Text tag="h1" field={heading} className="text-3xl font-bold" />
          )}

          <dl className="mt-4 space-y-2">
            {facts.map((fact) => (
              <div key={fact.label} className="flex gap-2">
                <dt className="font-semibold">{fact.label}:</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};