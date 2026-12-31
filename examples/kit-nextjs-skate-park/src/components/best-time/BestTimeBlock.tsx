import { JSX } from 'react';
import { useTranslations } from 'next-intl';
import { Field, Text } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

// Fields of the Destination Page. All optional, so an empty page is safe.
type DestinationFields = {
  'Best Time'?: Field<string>;
  'Water Temperature'?: Field<string>;
  'Flight From Cairo'?: Field<string>;
};

// Which field goes with which dictionary label.
const ROWS: { field: keyof DestinationFields; label: string }[] = [
  { field: 'Best Time', label: 'BestTimeToVisit' },
  { field: 'Water Temperature', label: 'WaterTemperature' },
  { field: 'Flight From Cairo', label: 'FlightFromCairo' },
];

/** Destination page: best time to visit, water temperature and flight time. */
export const Default = ({ params, page }: ComponentProps): JSX.Element => {
  const t = useTranslations(page.siteName);
  const editing = page.mode.isEditing;
  const fields = page.layout.sitecore.route?.fields as DestinationFields | undefined;

  // Visitors only see rows with a value. Editors see all, so they can fill them.
  const rows = ROWS.filter(({ field }) => fields?.[field]?.value || (editing && fields?.[field]));

  if (!rows.length) {
    return editing ? <span className="is-empty-hint">BestTimeBlock</span> : <></>;
  }

  return (
    <section
      className={`component best-time container mx-auto p-4 text-start ${params?.styles ?? ''}`}
      id={params?.RenderingIdentifier}
    >
      <dl className="grid gap-4 sm:grid-cols-3">
        {rows.map(({ field, label }) => (
          <div key={field} className="rounded-lg border p-4">
            <dt className="text-sm">{t(label)}</dt>
            <dd className="font-semibold">
              <Text field={fields?.[field]} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
