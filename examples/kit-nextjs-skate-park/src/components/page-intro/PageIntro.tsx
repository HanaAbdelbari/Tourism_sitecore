import { JSX } from 'react';
import { Field, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

// Fields of the current page. Both optional, so an empty page is safe.
type PageFields = { Title?: Field<string>; Intro?: Field<string> };

type ViewProps = ComponentProps & { withTitle: boolean };

const PageIntroView = ({ params, page, withTitle }: ViewProps): JSX.Element => {
  const editing = page.mode.isEditing;
  const fields = page.layout.sitecore.route?.fields as PageFields | undefined;

  // Keep empty fields in edit mode so the editor can fill them.
  const title = withTitle && (fields?.Title?.value || editing) ? fields?.Title : undefined;
  const intro = fields?.Intro?.value || editing ? fields?.Intro : undefined;

  if (!title && !intro) {
    return editing ? <span className="is-empty-hint">PageIntro</span> : <></>;
  }

  return (
    <div
      className={`component page-intro container mx-auto p-4 text-start ${params?.styles ?? ''}`}
      id={params?.RenderingIdentifier}
    >
      {title && <Text tag="h1" field={title} className="text-3xl font-bold" />}
      {intro && <RichText field={intro} />}
    </div>
  );
};

/** Listing page: title and intro. */
export const Default = (props: ComponentProps): JSX.Element => (
  <PageIntroView {...props} withTitle />
);

/** Destination page: the Hero already shows the title, so only the intro. */
export const TextOnly = (props: ComponentProps): JSX.Element => (
  <PageIntroView {...props} withTitle={false} />
);
