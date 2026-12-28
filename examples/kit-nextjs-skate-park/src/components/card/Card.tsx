import Link from 'next/link';
import type { ReactNode } from 'react';

export type CardLook =
  | 'tour'
  | 'destination'
  | 'compact'
  | 'horizontal'
  | 'article'
  | 'sight';

export type CardProps = {
  look: CardLook;
  title: ReactNode;
  href?: string;
  image?: ReactNode;
  noImageLabel?: string;
  summary?: ReactNode;
  tag?: ReactNode;
  date?: ReactNode;
  duration?: ReactNode;
  price?: ReactNode;
};

type Part = 'image' | 'summary' | 'tag' | 'date' | 'duration' | 'price';

// The only place that decides what each look shows.
const PARTS: Record<CardLook, Part[]> = {
  tour: ['image', 'tag', 'summary', 'duration', 'price'],
  destination: ['image', 'duration', 'price'],
  compact: ['image'],
  horizontal: ['image', 'summary'],
  article: ['image', 'date', 'summary'],
  sight: ['image', 'summary'],
};

export function Card(props: CardProps) {
  const { look, title, href, image, noImageLabel, summary, tag, date, duration, price } = props;
  const show = (part: Part) => PARTS[look].includes(part);
  const horizontal = look === 'horizontal';

  return (
    // flex-row mirrors by itself when the page is dir="rtl"
    <article
      className={`relative flex gap-3 rounded-lg border p-3 text-start focus-within:ring-2 ${
        horizontal ? 'flex-row items-center' : 'h-full flex-col'
      }`}
    >
      {show('image') && (
        <div
          className={`overflow-hidden rounded-md bg-gray-100 ${
            horizontal ? 'aspect-square w-24 shrink-0' : 'aspect-[4/3] w-full'
          }`}
        >
          {image ?? (
            <span className="flex h-full items-center justify-center text-sm">{noImageLabel}</span>
          )}
        </div>
      )}
      <div className="min-w-0">
        {show('tag') && tag && <div className="text-xs uppercase">{tag}</div>}
        {show('date') && date && <div className="text-xs">{date}</div>}
        <h3 className="font-semibold">
          {href ? (
            // after:inset-0 makes the whole card clickable
            <Link href={href} className="after:absolute after:inset-0">
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        {show('summary') && summary && (
          <div className={horizontal ? 'line-clamp-1' : 'line-clamp-2'}>{summary}</div>
        )}
        {show('duration') && duration && <div className="text-sm">{duration}</div>}
        {show('price') && price && <div className="font-medium">{price}</div>}
      </div>
    </article>
  );
}