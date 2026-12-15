/**
 * Stories Listing Page — /stories
 *
 * Shows all student stories with a category sidebar.
 * Data is fetched on the server and passed to the StoryList
 * client component for interactive category filtering.
 */

import { fetchGraphQL } from "@/lib/graphql";
import { GET_ALL_STORIES } from "@/lib/queries";
import type { Story } from "@/lib/types";
import HeroBanner from "@/components/HeroBanner";
import EmptyState from "@/components/EmptyState";
import StoryList from "@/components/StoryList";

export default async function StoriesPage() {
  // ── Fetch stories from WordPress ──
  // No try/catch on purpose. If WordPress is down, this throws, and Next.js
  // keeps serving the last good version of this page (see app/about/page.tsx).
  const data = await fetchGraphQL<{ allStory: { nodes: Story[] } | null }>(
    GET_ALL_STORIES,
    {},
    ["stories"]
  );

  // WordPress answered but has no stories published → empty state below.
  const stories = data.allStory?.nodes ?? [];

  return (
    <>
      <HeroBanner
        title="Student Stories"
        subtitle="Real experiences from our community members sharing their journeys and insights."
      />

      <section className="mx-auto max-w-7xl px-6 py-16">
        {stories.length > 0 ? (
          <StoryList stories={stories} />
        ) : (
          // Page-level empty state: nothing posted at all. Showing the category
          // sidebar here would wrongly suggest only one category is empty.
          <EmptyState
            title="No stories posted yet"
            message="Student stories will appear here once they're published. In the meantime, see what the club is up to."
            action={{ href: "/events", label: "See the club calendar" }}
          />
        )}
      </section>
    </>
  );
}
