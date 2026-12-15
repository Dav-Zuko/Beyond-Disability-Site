/**
 * On-Demand Revalidation API Route — /api/revalidate
 *
 * HOW THIS WORKS:
 *
 * 1. You install a webhook plugin in WordPress (like "WP Webhooks").
 *
 * 2. When you publish/update/delete content, WordPress sends a POST to:
 *    https://beyonddisabilityclub.com/api/revalidate?secret=YOUR_SECRET&tag=stories
 *
 * 3. This route validates the secret, then calls revalidateTag(tag, "max").
 *    Every page whose fetches carry that tag (see lib/graphql.ts) is marked
 *    stale.
 *
 * 4. The next visitor still gets the old page instantly while a fresh one
 *    builds in the background. The visitor after that sees the update.
 *
 * WHY revalidateTag(tag, "max") instead of revalidatePath:
 * - revalidatePath THROWS AWAY the cached page. If WordPress is down at that
 *   moment, visitors get a bare "Internal Server Error" until it's back.
 * - revalidateTag with the "max" profile is stale-while-revalidate: the old
 *   page stays up until a new one builds successfully.
 * - Tags follow the DATA, not a hand-written list of paths, so every page
 *   using story data (/, /stories, every /stories/[slug]) refreshes together.
 *
 * Tags: "stories", "events", "resources", "team", or "all" (everything).
 *
 * EXAMPLE WEBHOOK URLS to configure in WordPress:
 * - Story changed:    POST https://beyonddisabilityclub.com/api/revalidate?secret=xxx&tag=stories
 * - Event changed:    POST https://beyonddisabilityclub.com/api/revalidate?secret=xxx&tag=events
 * - Resource changed: POST https://beyonddisabilityclub.com/api/revalidate?secret=xxx&tag=resources
 * - Team changed:     POST https://beyonddisabilityclub.com/api/revalidate?secret=xxx&tag=team
 * - Everything:       POST https://beyonddisabilityclub.com/api/revalidate?secret=xxx&tag=all
 */

import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { ALL_CONTENT_TAG, CONTENT_TAGS } from "@/lib/graphql";

const VALID_TAGS = [...CONTENT_TAGS, "all"];

export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");
  const tag = request.nextUrl.searchParams.get("tag");

  // ── Security check ──
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  // ── Validate the tag ──
  if (!tag || !VALID_TAGS.includes(tag)) {
    return NextResponse.json(
      { message: `Invalid tag. Use one of: ${VALID_TAGS.join(", ")}` },
      { status: 400 }
    );
  }

  // ── Mark tagged data stale (stale-while-revalidate) ──
  // "all" maps to the tag every fetch carries.
  const cacheTag = tag === "all" ? ALL_CONTENT_TAG : tag;
  revalidateTag(cacheTag, "max");

  return NextResponse.json({
    revalidated: true,
    tag,
    cacheTag,
    now: Date.now(),
  });
}

// Support GET requests for easy testing in the browser
export async function GET(request: NextRequest) {
  return POST(request);
}
