type GraphQLResponse<T> = {
  data?: T;
  errors?: Array<{ message: string }>;
};

type FieldJson<T = unknown> = { jsonValue?: { value?: T; src?: string } | null } | null;

type TourCardItem = {
  id: string;
  name: string;
  url?: { path?: string } | null;
  featured?: { jsonValue?: { value?: boolean } } | null;
  destinations?: { value?: string } | null;
  cardTitle?: FieldJson<string>;
  cardPhoto?: FieldJson<string>;
  cardDuration?: FieldJson<string>;
  summary?: FieldJson<string>;
  priceUsd?: FieldJson<number>;
};

async function runQuery<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T | null> {
  const contextId =
    process.env.SITECORE_EDGE_CONTEXT_ID ||
    process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID;

  if (!contextId) {
    console.error('[tour-graphql] Missing SITECORE_EDGE_CONTEXT_ID');
    return null;
  }

  const edgeUrl =
    process.env.NEXT_PUBLIC_SITECORE_EDGE_URL ||
    'https://edge-platform.sitecorecloud.io';

  const url = `${edgeUrl.replace(/\/$/, '')}/v1/content/api/graphql/v1?sitecoreContextId=${encodeURIComponent(contextId)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sitecore-contextid': contextId,
    },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  });

  if (!res.ok) {
    console.error('[tour-graphql] HTTP error:', res.status, await res.text());
    return null;
  }

  const json = (await res.json()) as GraphQLResponse<T>;
  if (json.errors?.length) {
    console.error('[tour-graphql] GraphQL errors:', JSON.stringify(json.errors));
    return null;
  }
  if (!json.data) {
    console.error('[tour-graphql] Missing data');
    return null;
  }

  return json.data;
}

export async function fetchItineraryData(contextItem: string, language: string) {
  const query = `
    query ItineraryAccordion($contextItem: String!, $language: String!) {
      contextItem: item(path: $contextItem, language: $language) {
        children(first: 20) {
          results {
            id
            template { name }
            dayNumber: field(name: "Day Number") { jsonValue }
            title: field(name: "Title") { jsonValue }
            description: field(name: "Description") { jsonValue }
          }
        }
      }
    }
  `;

  return runQuery<{
    contextItem?: {
      children?: {
        results: Array<{
          id: string;
          template?: { name: string };
          dayNumber?: { jsonValue?: { value?: number } };
          title?: { jsonValue?: { value?: string } };
          description?: { jsonValue?: { value?: string } };
        }>;
      };
    };
  }>(query, { contextItem, language });
}

export async function fetchTripFinderData(language = 'en') {
  const query = `
    query TripFinderBox($language: String!) {
      destinations: item(path: "/sitecore/content/bonsoir-ca-va/atlas/Home/destinations", language: $language) {
        children(first: 10) {
          results {
            id
            name
            label: field(name: "Card Title") { value }
          }
        }
      }
      tripTypes: item(path: "/sitecore/content/bonsoir-ca-va/atlas/Data/Trip Types", language: $language) {
        children(first: 10) {
          results {
            id
            name
            label: field(name: "Name") { value }
          }
        }
      }
    }
  `;

  return runQuery(query, { language });
}

async function fetchTourCardDetails(
  id: string,
  language: string
): Promise<Partial<TourCardItem> | null> {
  const normalizedId = id.replace(/[{}]/g, '');
  const query = `
    query TourCardDetails($id: String!, $language: String!) {
      item(path: $id, language: $language) {
        url { path }
        cardTitle: field(name: "Card Title") { jsonValue }
        cardPhoto: field(name: "Card Photo") { jsonValue }
        cardDuration: field(name: "Card Duration") { jsonValue }
        summary: field(name: "Summary") { jsonValue }
        priceUsd: field(name: "Price USD") { jsonValue }
      }
    }
  `;

  const res = await runQuery<{ item?: Partial<TourCardItem> | null }>(query, {
    id: normalizedId,
    language,
  });
  return res?.item ?? null;
}

export async function fetchTourCarouselData(language = 'en') {
  const listQuery = `
    query TourCarousel($language: String!) {
      tours: item(path: "/sitecore/content/bonsoir-ca-va/atlas/Home/tours", language: $language) {
        children(first: 10) {
          results {
            id
            name
            featured: field(name: "Featured") { jsonValue }
            destinations: field(name: "Destinations") { value }
          }
        }
      }
    }
  `;

  const base = await runQuery<{
    tours?: { children?: { results: TourCardItem[] } };
  }>(listQuery, { language });

  const results = base?.tours?.children?.results ?? [];
  if (!results.length) return base;

  const enriched = await Promise.all(
    results.map(async (tour) => {
      const details = await fetchTourCardDetails(tour.id, language);
      const merged = details ? { ...tour, ...details } : tour;
      return {
        ...merged,
        cardTitle: merged.cardTitle?.jsonValue?.value
          ? merged.cardTitle
          : { jsonValue: { value: tour.name } },
      };
    })
  );

  return {
    tours: {
      children: {
        results: enriched,
      },
    },
  };
}