/**
 * Event helpers: pure functions, no fetching, so they're easy to test.
 */

import type { Event } from "@/lib/types";

/**
 * Turn an ACF eventDate string into a Date.
 *
 * Moved here unchanged from app/page.tsx. Known gap (see CLAUDE.md):
 * WordPress sends UTC midnight ("2026-10-22T00:00:00+00:00"), which in US
 * timezones is the evening before, so an event can drop off on its own day
 * when this runs outside UTC.
 */
function parseEventDate(raw: string): Date {
  return new Date(/^\d{4}-\d{2}$/.test(raw) ? raw + "T00:00:00" : raw);
}

/**
 * Keep events from today onward, sorted soonest first.
 *
 * Sorting happens here because WPGraphQL can't order by the ACF eventDate
 * field; the query returns events in publish order.
 *
 * `today` is a parameter (defaulting to now) so tests can pass a fixed date.
 */
export function getUpcomingEvents(events: Event[], today: Date = new Date()): Event[] {
  const startOfToday = new Date(today);
  startOfToday.setHours(0, 0, 0, 0);

  return events
    .map((event) => ({ event, day: parseEventDate(event.eventFields.eventDate) }))
    .filter(({ day }) => !isNaN(day.getTime()) && day >= startOfToday)
    .sort((a, b) => a.day.getTime() - b.day.getTime())
    .map(({ event }) => event);
}
