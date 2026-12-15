/**
 * GraphQL fetch utility for WPGraphQL — with ISR caching.
 *
 * HOW CACHING/REVALIDATION WORKS:
 *
 * 1. SSG (Static Site Generation):
 *    Pages are pre-built into static HTML at build time.
 *    Search engines can crawl them immediately → great for SEO.
 *
 * 2. ISR (Incremental Static Regeneration) — TWO layers:
 *
 *    a) TIME-BASED (fallback): `revalidate: 60` means after 60 seconds,
 *       the next visitor triggers a background page rebuild. Worst case,
 *       content is 60 seconds stale. This is the safety net.
 *
 *    b) ON-DEMAND (primary): When you publish/edit/delete content in
 *       WordPress, a webhook hits /api/revalidate, which calls
 *       revalidateTag(tag, "max"). Every page whose fetches carry that tag
 *       is marked stale: the next visitor still gets the old page while a
 *       fresh one builds in the background (stale-while-revalidate). If
 *       WordPress is down at that moment, the old page simply stays up.
 *
 * CACHE TAGS: each fetch is tagged with its content type (e.g. "stories"),
 * plus "wordpress" on every fetch so one webhook can refresh everything.
 *
 * The combination means:
 * - Publish a new story → webhook fires → pages using story data refresh
 * - If the webhook fails → time-based catches it within 60 seconds
 * - Delete a story → webhook fires → pages refresh with it gone
 * - Search engines always see fully rendered static HTML
 */

const GRAPHQL_URL = process.env.WORDPRESS_GRAPHQL_URL!;

/**
 * One tag per WordPress content type. The webhook's ?tag= value must be one
 * of these (or "all"). Shared with app/api/revalidate/route.ts so the two
 * lists can't drift apart.
 */
export const CONTENT_TAGS = ["stories", "events", "resources", "team"] as const;
export type ContentTag = (typeof CONTENT_TAGS)[number];

/** Added to every fetch, so tag=all can refresh the whole site. */
export const ALL_CONTENT_TAG = "wordpress";

export async function fetchGraphQL<T = unknown>(
  query: string,
  variables: Record<string, unknown> = {},
  tags: ContentTag[] = []
): Promise<T> {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    next: {
      revalidate: 60, // Time-based ISR: rebuild every 60 seconds as fallback
      tags: [ALL_CONTENT_TAG, ...tags], // On-demand: see /api/revalidate
    },
  });

  if (!res.ok) {
    throw new Error(`GraphQL request failed: ${res.status}`);
  }

  const json = await res.json();

  if (json.errors) {
    console.error("GraphQL errors:", json.errors);
    throw new Error(json.errors[0]?.message ?? "Unknown GraphQL error");
  }

  return json.data as T;
}
