import { NextRequest, NextResponse } from 'next/server';
import client from 'src/lib/sitecore-client';
import { ATLAS_ROOT, cleanId, type CardItem } from 'lib/atlas';
import { routing } from 'src/i18n/routing';

type Tour = CardItem & {
  days?: { value?: string } | null;
};

type FolderData = { folder: { id: string } | null };

type SearchData = {
  search: {
    pageInfo: { hasNext: boolean; endCursor: string };
    results: Tour[];
  };
};

// Template ID of "Tour Page" (/sitecore/templates/Project/bonsoir-ca-va/Pages/Tour Page).
const TOUR_PAGE_TEMPLATE = '11a81dd79bd64524b8fd47de3a089fb8';

// The tours folder is the root of the search.
const FOLDER_QUERY = `
  query ToursFolder($path: String!, $language: String!) {
    folder: item(path: $path, language: $language) { id }
  }
`;

const searchQuery = (filters: string[], variables: string[]) => `
  query TourSearch($root: String!, $template: String!, $language: String!, $after: String${variables.join('')}) {
    search(
      where: {
        AND: [
          { name: "_path", value: $root, operator: CONTAINS }
          { name: "_templates", value: $template, operator: CONTAINS }
          { name: "_language", value: $language, operator: EQ }
          ${filters.join('\n          ')}
        ]
      }
      first: 10
      after: $after
    ) {
      pageInfo { hasNext endCursor }
      results {
        id
        url { path }
        cardTitle: field(name: "Card Title") { jsonValue }
        cardPhoto: field(name: "Card Photo") { jsonValue }
        cardDuration: field(name: "Card Duration") { jsonValue }
        priceUsd: field(name: "Base Price USD") { jsonValue }
        priceEgp: field(name: "Base Price EGP") { jsonValue }
        days: field(name: "Duration Days") { value }
      }
    }
  }
`;

const ID = /^[0-9a-f]{32}$/;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const requested = params.get('locale') ?? '';
  const language = (routing.locales as readonly string[]).includes(requested)
    ? requested
    : routing.defaultLocale;

  const keyword = (params.get('q') ?? '').trim().toLocaleLowerCase();
  const destination = params.get('destination') ?? '';
  const type = params.get('type') ?? '';
  const [minDays, maxDays] = (params.get('duration') ?? '').split('-').map(Number);
  const budget = Number(params.get('budget')) || 0;
  const page = Math.max(1, Math.floor(Number(params.get('page')) || 1));
  const pageSize = Math.min(24, Math.max(1, Math.floor(Number(params.get('pageSize')) || 6)));

  try {
    const { folder } = await client.getData<FolderData>(FOLDER_QUERY, {
      path: `${ATLAS_ROOT}/Home/tours`,
      language,
    });
    if (!folder) {
      return NextResponse.json({ items: [], page: 1, totalPages: 0 });
    }

    // Destination and trip type are filtered inside the Edge search.
    const filters: string[] = [];
    const variables: string[] = [];
    const values: Record<string, string> = {};
    if (ID.test(destination)) {
      filters.push('{ name: "Destinations", value: $destination, operator: CONTAINS }');
      variables.push(', $destination: String!');
      values.destination = destination;
    }
    if (ID.test(type)) {
      filters.push('{ name: "Trip Type", value: $type, operator: CONTAINS }');
      variables.push(', $type: String!');
      values.type = type;
    }

    const query = searchQuery(filters, variables);
    const tours: Tour[] = [];
    let after: string | null = null;
    // Up to 200 tours, 20 per request, to stay under Edge's query complexity limit.
    for (let i = 0; i < 20; i++) {
      const data: SearchData = await client.getData<SearchData>(query, {
        ...values,
        root: cleanId(folder.id),
        template: TOUR_PAGE_TEMPLATE,
        language,
        after,
      });
      tours.push(...data.search.results);
      if (!data.search.pageInfo.hasNext) break;
      after = data.search.pageInfo.endCursor;
    }

    // Keyword, duration and budget are filtered on the results.
    const matches = tours.filter((tour) => {
      const days = Number(tour.days?.value);
      const price = Number(tour.priceUsd?.jsonValue?.value);
      const title = String(tour.cardTitle?.jsonValue?.value ?? '').toLocaleLowerCase();
      if (keyword && !title.includes(keyword)) return false;
      if (minDays && maxDays && !(days >= minDays && days <= maxDays)) return false;
      if (budget && !(price > 0 && price <= budget)) return false;
      return true;
    });

    const totalPages = Math.ceil(matches.length / pageSize);
    const current = Math.min(page, Math.max(1, totalPages));
    const items = matches.slice((current - 1) * pageSize, current * pageSize);

    return NextResponse.json({ items, page: current, totalPages });
  } catch (error) {
    console.error('Tour search failed', error);
    // Print the GraphQL messages, which the default log hides as [Object].
    console.error(JSON.stringify((error as { response?: { errors?: unknown } }).response?.errors));
    return NextResponse.json({ error: 'Tour search failed' }, { status: 500 });
  }
}