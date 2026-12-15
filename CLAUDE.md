# CLAUDE.md

Beyond Disability Club website: a headless Next.js 16 (App Router) frontend for a WordPress + WPGraphQL backend at `wp.beyonddisabilityclub.com`, deployed on Vercel.
A working site is live. Current work is a **visual redesign** on the `design-experiment` branch, not a rebuild.

@DESIGN.md

## Commands

```bash
npm run dev     # http://localhost:3000
npm run build   # TypeScript + Next build. Must pass before handoff
npm run start   # serve the production build
npm run lint
node scripts/generate-favicon.mjs   # regenerate app/icon.png + app/apple-icon.png from the logo
```

There is no automated test suite. Never claim tests passed.

## Environment (`.env.local`: names only, never print values)

`WORDPRESS_GRAPHQL_URL`, `REVALIDATION_SECRET`, `CF7_FORM_ID`, `GOOGLE_CALENDAR_ID`, `GOOGLE_CALENDAR_API_KEY`

## Architecture

- `lib/graphql.ts`: `fetchGraphQL(query, variables, tags)` (ISR, `revalidate: 60`, cache tags). `lib/events.ts`: event filtering/sorting. `lib/queries.ts`: all queries. `lib/types.ts`: WordPress response shapes.
- Content lives in WordPress as Custom Post Types with ACF fields (stories, events, resources, team members).
- Pages in `app/` are server components. They fetch data and pass it to `components/` as props.
- Client components: Header, Footer, StoryList, StorySidebar, ResourceFilter, ContactForm, GoogleCalendar.
- WordPress post HTML is rendered raw and styled by `.wp-content` in `app/globals.css` (not Tailwind Typography).
- Tailwind v4 tokens live in `app/globals.css` under `@theme inline`. See DESIGN.md.
- `next/image` remote hosts are allowlisted in `next.config.ts`. Icons come from `lucide-react`. Analytics is `@vercel/analytics`, loaded in `app/layout.tsx`.

| Route | Data |
|---|---|
| `/` | featured and recent stories, upcoming events (WP), SurveyAnnouncement |
| `/stories`, `/stories/[slug]` | stories (WP) |
| `/resources` | resources (WP), client-side category filter |
| `/about` | team members (WP) |
| `/events` | Google Calendar via `/api/calendar`. The Past Events (WP) section is commented out |
| `/contact` | ContactForm → `/api/contact`. The page is live but its nav link is commented out |

API routes:
- `/api/revalidate?secret=&tag=`: `stories|events|resources|team|all` → `revalidateTag(tag, "max")` (stale-while-revalidate: the old page stays up until a new one builds). Called by WordPress webhooks. Also accepts GET. Every `fetchGraphQL` call must pass its content tag, or the webhook won't refresh that page.
- `/api/contact`: proxies Contact Form 7.
- `/api/calendar?timeMin=&timeMax=`: Google Calendar proxy. Keeps the API key server-side.

Known gaps. Report these to David; don't fix them unless asked:
- A page with no cached copy yet (e.g. a brand-new story's first visit) during a WordPress outage returns a bare "Internal Server Error". Next.js skips `app/error.tsx` for cached (ISR) pages. Rare, and it fixes itself once WordPress is back.
- Homepage events: `GET_ALL_EVENTS` fetches up to 100 events (WPGraphQL's default max). `lib/events.ts` filters and sorts them by event date. Past 100 events, the oldest-published 100 win, so old events would need deleting or a paginated query.
- Event dates arrive as UTC midnight (`2026-10-22T00:00:00+00:00`). `getUpcomingEvents` in `lib/events.ts` parses them with `new Date()`, so in US timezones an event can drop off on its own day. On Vercel (UTC) this is likely fine; local `npm run dev` may differ. GoogleCalendar avoids the same problem by parsing date parts manually.

## Do not break

The redesign changes presentation, not behavior. Get approval before changing any of these:
- `lib/`, `app/api/`, GraphQL queries and types, env var names, or the WordPress/ACF data model
- the outage pattern on data pages: fetches have **no try/catch** on purpose, so if WordPress is down Next.js keeps serving the last good page. Empty results show honest empty states. Never add fake fallback data back
- the manual all-day date parsing in GoogleCalendar (it prevents a UTC day-shift)
- existing routes and URLs, nav behavior, the contact form submission flow

Reuse existing components. Restyle rather than rewrite. Commented-out code stays as it is until David says otherwise.

## Club identity & content

The club is a student organization at Gulf Coast State College. It's open to all GCSC students, and members don't need to have a disability. Its focus is social connection, community, and access to resources: social events, guest speakers, educational sessions, and community partnerships. It's keeping its name.

The site should read as welcoming, student-centered, and resource-oriented. Don't frame the club as only a disability-advocacy org, and don't make every piece of content about disability.

**Never invent** events, partners, testimonials, stories, people, stats, or organizational info. Don't add new placeholder copy. Write `TODO: content needed` instead.

## Design (details in DESIGN.md)

The look is editorial, intentional, and modern: strong type and hierarchy, whitespace, and a distinct layout per page inside one system.
- Colors come only from the `@theme` tokens. No raw hex in components.
- Brand colors: navy #002D5C, gold #FACD00, a warm white background, charcoal text. Gold is for accents and use on navy. It fails contrast as text on light backgrounds.
- No new colors, fonts, or packages without a stated reason and approval.
- Avoid: identical heroes on every page, default card grids, stacked rounded and shadowed boxes, decorative gradients or blobs, motion without a purpose, stock "disability" imagery.
- Use real, approved club photography. When there is none, use no image.

## Accessibility

Target WCAG 2.2 AA: semantic HTML, full keyboard support, visible focus states, AA contrast, labeled form fields, meaningful alt text and link text.

## Workflow

1. Before significant changes: read the relevant files, say which files will change and what could break, and wait for approval on design, architecture, or CMS changes.
2. Work in small steps, one page or component at a time.
3. Afterwards, run the `verify-change` skill (lint, build, viewport and keyboard checks), then report what was tested, what passed, and what didn't.

Adding or changing a WordPress content type: use the `wp-content-type` skill.

## Git & deployment

David handles all git operations and deployments. Don't commit, push, merge, create or switch branches, run the Vercel CLI, or change env or deployment settings. Work only on the branch that's checked out.
Do point out deployment risks, and give David the commands when they'd help.
