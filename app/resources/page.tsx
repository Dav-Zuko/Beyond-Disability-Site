/**
 * Resources Page — /resources
 *
 * Sections:
 * 1. Hero banner — "Resources Directory"
 * 2. Filter tabs + resource cards grid
 *
 * Resources are fetched from WordPress on the server, then passed
 * to the ResourceFilter client component for interactive filtering.
 *
 * This is a great example of the "server fetch + client interactivity"
 * pattern in Next.js App Router:
 * - Server: fetches data (fast, no client JS needed)
 * - Client: handles tab switching (needs useState)
 */

import { fetchGraphQL } from "@/lib/graphql";
import { GET_ALL_RESOURCES } from "@/lib/queries";
import type { Resource } from "@/lib/types";
import HeroBanner from "@/components/HeroBanner";
import EmptyState from "@/components/EmptyState";
import ResourceFilter from "@/components/ResourceFilter";

export default async function ResourcesPage() {
  // ── Fetch resources from WordPress ──
  // No try/catch on purpose. If WordPress is down, this throws, and Next.js
  // keeps serving the last good version of this page (see app/about/page.tsx).
  const data = await fetchGraphQL<{
    resources: { nodes: Resource[] } | null;
  }>(GET_ALL_RESOURCES, {}, ["resources"]);

  // WordPress answered but has no resources published → empty state below.
  const resources = data.resources?.nodes ?? [];

  return (
    <>
      <HeroBanner
        title="Resources Directory"
        subtitle="Discover services and support available to students and community members."
      />

      <section className="mx-auto max-w-7xl px-6 py-16">
        {resources.length > 0 ? (
          <ResourceFilter resources={resources} />
        ) : (
          // Page-level empty state: nothing posted at all. Showing filter tabs
          // here would wrongly suggest only one category is empty.
          <EmptyState
            title="No resources posted yet"
            message="Looking for support or a service on or off campus? Reach out and we'll point you in the right direction."
            action={{ href: "/contact", label: "Contact the club" }}
          />
        )}
      </section>
    </>
  );
}
