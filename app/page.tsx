/**
 * Homepage — the main landing page.
 *
 * This is a SERVER COMPONENT that fetches data at build time (SSG)
 * and re-fetches when revalidation is triggered (ISR).
 *
 * CACHING STRATEGY:
 * - The "stories" and "events" webhooks hit /api/revalidate, which calls
 *   revalidatePath("/") to rebuild THIS page
 * - Fallback: time-based revalidation every 60 seconds
 *
 * OUTAGES: no try/catch on purpose. If WordPress is down, the fetches
 * throw and Next.js keeps serving the last good version of this page.
 * Empty results (nothing published) get honest empty states instead.
 *
 * Sections (matching the Lovable design):
 * 1. Hero — dark navy with club name and mission
 * 2. Featured Story — highlighted student story
 * 3. Quick Access Resources — 3 resource cards with gold icons
 * 4. Recent Stories — 3-card grid of latest stories
 * 5. Upcoming Events — stacked event cards
 */

import { fetchGraphQL } from "@/lib/graphql";
import { GET_FEATURED_STORY, GET_RECENT_STORIES, GET_ALL_EVENTS } from "@/lib/queries";
import type { Story, Event } from "@/lib/types";
import { getUpcomingEvents } from "@/lib/events";
import FeaturedStory from "@/components/FeaturedStory";
import StoryCard from "@/components/StoryCard";
import EventCard from "@/components/EventCard";
import Link from "next/link";
import ResourceCard from "@/components/ResourceCard";
import SurveyAnnouncement from "@/components/SurveyAnnouncement";
import EmptyState from "@/components/EmptyState";

export default async function HomePage() {
  // The three fetches don't depend on each other, so run them at the same
  // time. If any one fails, the whole page throws (see OUTAGES above).
  const [featuredData, recentData, eventsData] = await Promise.all([
    fetchGraphQL<{ allStory: { nodes: Story[] } | null }>(GET_FEATURED_STORY, {}, ["stories"]),
    fetchGraphQL<{ allStory: { nodes: Story[] } | null }>(GET_RECENT_STORIES, {}, ["stories"]),
    fetchGraphQL<{ events: { nodes: Event[] } | null }>(GET_ALL_EVENTS, {}, ["events"]),
  ]);

  const featuredStory = featuredData.allStory?.nodes[0] ?? null;
  const recentStories = recentData.allStory?.nodes ?? [];

  // Future events only, soonest first (logic lives in lib/events.ts)
  const upcomingEvents = getUpcomingEvents(eventsData.events?.nodes ?? []);

  return (
    <>
      {/* ═══════════════════════════════════════════
          SECTION 1: HERO
          ═══════════════════════════════════════════ */}
      <section className="bg-navy px-6 py-24 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-4xl font-bold md:text-6xl">
            Beyond Disability Club
          </h1>
          <div className="mx-auto mt-4 h-1 w-16 rounded bg-gold" />
          <p className="mt-8 text-lg leading-relaxed text-gray-300">
            The Beyond Disability Club empowers students by connecting them with
            essential services, fostering skill development, and promoting
            active community engagement. Our mission is to create an inclusive
            environment where every student can thrive, participate fully, and
            feel supported both in college and beyond.
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 2: FEATURED STORY
          ═══════════════════════════════════════════ */}
      {/* Skipped entirely when there's no story to feature */}
      {featuredStory && <FeaturedStory story={featuredStory} />}

      {/* ═══════════════════════════════════════════
          SECTION 3: QUICK ACCESS RESOURCES
          ═══════════════════════════════════════════ */}
      <section className="bg-light-gray px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center font-serif text-3xl font-bold text-gray-900">
            Quick Access Resources
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Link href="/resources">
              <ResourceCard
                title="Student Accessibility Resources"
                description="On-campus support services for students with disabilities"
                iconType="accessibility"
              />
            </Link>
            <Link href="/resources">
              <ResourceCard
                title="Disability Resource Center"
                description="Local community resources and advocacy services"
                iconType="document"
              />
            </Link>
            <Link href="/resources">
              <ResourceCard
                title="Vocational Rehabilitation"
                description="Statewide employment and career development programs"
                iconType="building"
              />
            </Link>
          </div>
          <SurveyAnnouncement />
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 4: RECENT STORIES
          ═══════════════════════════════════════════ */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="font-serif text-3xl font-bold text-gray-900">
          Recent Stories
        </h2>
        {recentStories.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {recentStories.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </div>
        ) : (
          <EmptyState align="left" message="Stories haven't been posted yet." />
        )}
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 5: UPCOMING EVENTS
          ═══════════════════════════════════════════ */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="font-serif text-3xl font-bold text-gray-900">
          Upcoming Events
        </h2>
        {upcomingEvents.length > 0 ? (
          <div className="mt-8 space-y-6">
            {upcomingEvents.map((event) => (
              <EventCard key={event.slug} event={event} />
            ))}
          </div>
        ) : (
          // Honest empty state that points to a real, useful page
          <EmptyState
            align="left"
            message="No upcoming events are posted right now."
            action={{ href: "/events", label: "See the club calendar" }}
          />
        )}
      </section>
    </>
  );
}
