---
name: wp-content-type
description: Add or change a WordPress content type or ACF field on the Beyond Disability site — the WordPress-side setup plus the matching query, TypeScript type, page fetch with fallback, and revalidation mapping. Use when a field is missing from GraphQL, when adding a new CPT/field, or when wiring new WordPress content into a page.
---

# WordPress content type / ACF field

Changing the WordPress data model needs David's approval first (see CLAUDE.md). Explain the plan before editing anything.

## How the pieces connect
WordPress CPT + ACF field group → WPGraphQL schema → `lib/queries.ts` → `lib/types.ts` → page in `app/` → component props.

## WordPress side (David does this in WP Admin)
1. The CPT must have **Show in GraphQL** enabled, with a GraphQL single and plural name (e.g. `event` / `events`).
2. The ACF field group must have **Show in GraphQL** enabled.
3. WPGraphQL names the group by camel-casing the ACF group name: "Story Fields" → `storyFields`, "Event Fields" → `eventFields`. Individual fields are camel-cased the same way.
4. If a field doesn't show up in GraphQL, check steps 1 and 2 first.

Confirm the field exists before writing frontend code. Run the query against `WORDPRESS_GRAPHQL_URL` in Postman (POST, JSON body `{ "query": "..." }`) or with GraphiQL in WP Admin.

## Frontend steps
1. **Query**: add to or extend `lib/queries.ts`. Follow the existing `GET_*` naming and the `nodes { … }` shape.
2. **Type**: add a `XxxFields` interface plus the node type to `lib/types.ts`, matching the response exactly. Nested ACF fields sit under the group name.
3. **Page fetch**: in the server page, follow the existing pattern (see `app/about/page.tsx`):
   ```ts
   // No try/catch on purpose: if WordPress is down this throws, and Next.js
   // keeps serving the last good version of the page.
   const data = await fetchGraphQL<{ xxxs: { nodes: Xxx[] } | null }>(
     GET_ALL_XXX,
     {},
     ["newtag"]
   );
   const items = data.xxxs?.nodes ?? [];
   ```
   **Never wrap it in try/catch with fallback data.** A caught error gets cached as a "successful" page. When `items` is empty (WordPress is up but nothing is published), render an honest empty state, e.g. *"… haven't been posted yet."*
4. **Revalidation**: add the new tag to `CONTENT_TAGS` in `lib/graphql.ts` (the webhook route reads its valid tags from there), and pass it as the third argument of every `fetchGraphQL` call for that content, e.g. `fetchGraphQL(QUERY, {}, ["newtag"])`. Tell David which webhook URL to configure in WordPress: `POST /api/revalidate?secret=…&tag=<tag>`.
5. **Images**: WordPress uploads are already allowlisted in `next.config.ts`. A new host would need adding there.
6. Run the `verify-change` skill.
