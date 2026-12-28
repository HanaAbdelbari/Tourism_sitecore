
import {
  NextImage,
  Text,
  type Field,
  type ImageField,
} from '@sitecore-content-sdk/nextjs';

import { Card, type CardLook } from './Card';

export type CardItem = {
  id: string;
  url?: { path: string };
  cardTitle?: { jsonValue: Field<string> };
  cardPhoto?: { jsonValue: ImageField };
  cardDuration?: { jsonValue: Field<string> };
  summary?: { jsonValue: Field<string> };
  priceUsd?: { jsonValue: Field<number> };
  priceEgp?: { jsonValue: Field<number> };

  // Add the article date here after confirming
  // the actual GraphQL field name and response shape.
};

type Props = {
  item: CardItem;
  look: CardLook;
  currency: 'USD' | 'EGP';
  priceFromLabel: string;
  noImageLabel: string;
  untitledLabel: string;
  locale: string;
  tag?: string;
};

export function CardView(props: Props) {
  const {
    item,
    look,
    currency,
    priceFromLabel,
    noImageLabel,
    untitledLabel,
    locale,
    tag,
  } = props;

  const title = item.cardTitle?.jsonValue;
  const photo = item.cardPhoto?.jsonValue;
  const duration = item.cardDuration?.jsonValue;
  const summary = item.summary?.jsonValue;

  const amount = (
    currency === 'USD' ? item.priceUsd : item.priceEgp
  )?.jsonValue?.value;

  const formattedPrice =
    amount != null
      ? `${priceFromLabel} ${new Intl.NumberFormat(locale, {
          style: 'currency',
          currency,
        }).format(Number(amount))}`
      : undefined;

  return (
    <Card
      look={look}
      href={item.url?.path}
      tag={tag}
      noImageLabel={noImageLabel}
      title={
        title?.value ? (
          <Text field={title} />
        ) : (
          untitledLabel
        )
      }
      image={
        photo?.value?.src ? (
          <NextImage
            field={photo}
            width={600}
            height={450}
            className="h-full w-full object-cover"
          />
        ) : undefined
      }
      summary={
        summary?.value ? <Text field={summary} /> : undefined
      }
      duration={
        duration?.value ? <Text field={duration} /> : undefined
      }
      price={formattedPrice}
    />
  );
}
