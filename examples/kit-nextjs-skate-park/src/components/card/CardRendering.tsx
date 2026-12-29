import { useLocale, useTranslations } from 'next-intl';
import { CardView, type CardItem } from './CardView';
import type { CardLook } from './Card';

type Result = CardItem & {
  // Destination price fields. Tours use priceUsd and priceEgp.
  fromUsd?: CardItem['priceUsd'];
  fromEgp?: CardItem['priceEgp'];
  tripType?: { targetItem?: { name?: { value?: string } } };
};

type Props = {
  params: { styles?: string; RenderingIdentifier?: string };
  // Filled by the Component GraphQL Query on the rendering.
  fields?: { data?: { item?: Result } };
};

function CardBase({ params, fields, look }: Props & { look: CardLook }) {
  const t = useTranslations('atlas'); // dictionary is grouped by site name
  const locale = useLocale();
  const result = fields?.data?.item;

  return (
    <div className={`component card-rendering ${params.styles ?? ''}`} id={params.RenderingIdentifier}>
      {result ? (
        <CardView
          item={{
            ...result,
            priceUsd: result.priceUsd ?? result.fromUsd,
            priceEgp: result.priceEgp ?? result.fromEgp,
          }}
          look={look}
          currency="USD"
          locale={locale}
          tag={result.tripType?.targetItem?.name?.value}
          priceFromLabel={t('Card_PriceFrom')}
          noImageLabel={t('Common_NoImage')}
          untitledLabel={t('Common_Untitled')}
        />
      ) : (
        // Shown until the editor picks a tour or destination.
        <span className="is-empty-hint">CardRendering</span>
      )}
    </div>
  );
}

export const Default = (props: Props) => <CardBase {...props} look="tour" />;
export const Compact = (props: Props) => <CardBase {...props} look="compact" />;
export const Horizontal = (props: Props) => <CardBase {...props} look="horizontal" />;