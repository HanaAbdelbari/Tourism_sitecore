import type { JSX } from 'react';
import {
  Field,
  Link as SitecoreLink,
  LinkField,
  Text,
} from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import { ComponentProps } from 'lib/component-props';

// Dictionary keys: each value must equal the "Key" field of the entry in Sitecore.
const LABELS = {
  priceFrom: 'PriceFrom',
  duration: 'Duration',
  bestTime: 'BestTimeToVisit',
};

// Result of the Component GraphQL Query on the rendering.
type CtaData = {
  datasource?: {
    heading?: { jsonValue?: Field<string> };
    text?: { jsonValue?: Field<string> };
    link?: { jsonValue?: LinkField };
  };
  settings?: {
    children?: { results?: { whatsApp?: { jsonValue?: Field<string> } }[] };
  };
};

// Fields of the current page, used by the side box.
type PageFields = {
  'Card Duration'?: Field<string>;
  'Base Price USD'?: Field<number>;
  'From Price USD'?: Field<number>;
  'Best Time'?: Field<string>;
};

type CtaProps = ComponentProps & { fields?: { data?: CtaData } };

function useCta({ fields, page }: CtaProps) {
  const item = fields?.data?.datasource;

  return {
    heading: item?.heading?.jsonValue,
    text: item?.text?.jsonValue,
    link: item?.link?.jsonValue,
    editing: page.mode.isEditing,
  };
}

function Button({ link, editing, className }: { link?: LinkField; editing: boolean; className: string }) {
  if (!link || (!link.value?.href && !editing)) return null;

  return <SitecoreLink field={link} className={`inline-block rounded-md px-5 py-2 font-semibold ${className}`} />;
}

function Shell({ params, children }: { params: CtaProps['params']; children: React.ReactNode }) {
  return (
    <section className={`component cta-banner ${params.styles ?? ''}`} id={params.RenderingIdentifier}>
      {children}
    </section>
  );
}

/** Home: full-width coloured strip with one button. */
export const Default = (props: CtaProps): JSX.Element => {
  const { heading, text, link, editing } = useCta(props);

  return (
    <Shell params={props.params}>
      <div className="flex w-full flex-col items-center gap-3 bg-sky-800 px-4 py-10 text-center text-white">
        {heading && <Text tag="h2" field={heading} className="text-2xl font-bold" />}
        {text && <Text tag="p" field={text} />}
        <Button link={link} editing={editing} className="bg-white text-sky-900" />
      </div>
    </Shell>
  );
};

/** Thin line: heading and button on one row. */
export const Strip = (props: CtaProps): JSX.Element => {
  const { heading, link, editing } = useCta(props);

  return (
    <Shell params={props.params}>
      <div className="flex w-full flex-wrap items-center justify-between gap-3 bg-sky-800 px-4 py-3 text-white">
        {heading && <Text tag="p" field={heading} className="font-semibold" />}
        <Button link={link} editing={editing} className="bg-white text-sky-900" />
      </div>
    </Shell>
  );
};

/** Detail pages (tour, destination): price or key fact, button, phone number. */
export const SideBox = (props: CtaProps): JSX.Element => {
  const { page, fields } = props;
  const { heading, link, editing } = useCta(props);
  const t = useTranslations('atlas'); // dictionary is grouped by site name

  const route = (page.layout.sitecore.route?.fields ?? {}) as PageFields;
  const price = route['Base Price USD']?.value ?? route['From Price USD']?.value;

  // Price first; if the page has none, show a key fact instead.
  let fact: { label: string; value: string } | undefined;
  if (price) {
    const amount = new Intl.NumberFormat(page.locale, { style: 'currency', currency: 'USD' }).format(Number(price));
    fact = { label: t(LABELS.priceFrom), value: amount };
  } else if (route['Card Duration']?.value) {
    fact = { label: t(LABELS.duration), value: route['Card Duration'].value };
  } else if (route['Best Time']?.value) {
    fact = { label: t(LABELS.bestTime), value: route['Best Time'].value };
  }

  const phone = fields?.data?.settings?.children?.results?.[0]?.whatsApp?.jsonValue?.value;

  return (
    <Shell params={props.params}>
      <aside className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-5 text-start">
        {heading && <Text tag="h2" field={heading} className="text-lg font-bold" />}
        {fact && (
          <p>
            <span className="block text-sm text-gray-600">{fact.label}</span>
            <span className="text-2xl font-bold">{fact.value}</span>
          </p>
        )}
        <Button link={link} editing={editing} className="bg-sky-800 text-center text-white" />
        {phone && (
          // dir="ltr" keeps the + and the digits in order on Arabic pages
          <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="underline">
            <bdi dir="ltr">{phone}</bdi>
          </a>
        )}
      </aside>
    </Shell>
  );
};

/** Article pages: small box between two blocks of the page. */
export const Inline = (props: CtaProps): JSX.Element => {
  const { heading, text, link, editing } = useCta(props);

  return (
    <Shell params={props.params}>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3 rounded-md border-s-4 border-sky-800 bg-gray-100 p-4 text-start">
        <div>
          {heading && <Text tag="p" field={heading} className="font-semibold" />}
          {text && <Text tag="p" field={text} className="text-sm" />}
        </div>
        <Button link={link} editing={editing} className="bg-sky-800 text-white" />
      </div>
    </Shell>
  );
};