/**
 * Individual Story Page — /stories/[slug]
 *
 * DYNAMIC ROUTE with SSG + ISR:
 *
 * - generateStaticParams() tells Next.js which story slugs to pre-render
 *   at BUILD TIME. This creates static HTML for each story → great for SEO.
 *   Search engines see fully rendered pages, not loading spinners.
 *
 * - When a NEW story is published (slug that wasn't pre-built), Next.js
 *   uses "dynamic rendering" — it fetches the data on first request,
 *   generates the page, then caches it for future visitors.
 *
 * - Refreshing: fetches here are tagged "stories", so the "stories"
 *   webhook refreshes every story page too (see lib/graphql.ts).
 *
 * - Outages: there's no try/catch here on purpose. If WordPress is down,
 *   the fetch throws and Next.js keeps serving the last good version of
 *   the page. notFound() only runs when WordPress answers "no such story".
 */

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, User, Calendar, ImageIcon } from "lucide-react";
import { fetchGraphQL } from "@/lib/graphql";
import { GET_STORY_BY_SLUG, GET_ALL_STORIES } from "@/lib/queries";
import type { Story } from "@/lib/types";

function getCategoryColor(category: string) {
  const colors: Record<string, string> = {
    Inspiration: "bg-gold text-navy",
    Resources: "bg-blue-100 text-blue-800",
    Tips: "bg-green-100 text-green-800",
    Community: "bg-purple-100 text-purple-800",
  };
  return colors[category] ?? "bg-gray-100 text-gray-800";
}

/**
 * generateStaticParams — tells Next.js which pages to pre-build.
 *
 * At build time, Next.js calls this function to get a list of all
 * story slugs. It then pre-renders a static HTML page for each one.
 *
 * This is SSG (Static Site Generation) — the pages are ready before
 * any visitor arrives. Search engines can crawl them immediately.
 *
 * If a story is added AFTER the build, Next.js will generate it
 * on the first request (ISR fallback behavior).
 */
export async function generateStaticParams() {
  // No try/catch: if WordPress is down at build time, the build fails and
  // Vercel keeps the previous deployment, instead of shipping zero stories.
  const data = await fetchGraphQL<{
    allStory: { nodes: { slug: string }[] } | null;
  }>(GET_ALL_STORIES, {}, ["stories"]);

  return (data.allStory?.nodes ?? []).map((story) => ({
    slug: story.slug,
  }));
}

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params;

  const data = await fetchGraphQL<{ story: Story | null }>(
    GET_STORY_BY_SLUG,
    { slug },
    ["stories"]
  );
  const story = data.story;

  // WordPress answered, but there's no story with this slug → real 404.
  if (!story) {
    notFound();
  }

  const category = story.storyFields?.storyCategory;
  const image = story.featuredImage?.node;
  const formattedDate = new Date(story.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      {/* ── Back Link + Category Badge ── */}
      <div className="flex items-center gap-3">
        <Link
          href="/stories"
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-navy"
        >
          <ArrowLeft size={16} />
          Back to Stories
        </Link>
        {category && (
          <span
            className={`rounded px-2.5 py-1 text-xs font-semibold ${getCategoryColor(category)}`}
          >
            {category}
          </span>
        )}
      </div>

      {/* ── Title ── */}
      <h1 className="mt-6 font-serif text-3xl font-bold text-gray-900 md:text-4xl">
        {story.title}
      </h1>

      {/* ── Author & Date ── */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-500">
        {story.storyFields?.storyAuthorName && (
          <span className="flex items-center gap-1.5">
            <User size={15} />
            {story.storyFields.storyAuthorName}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Calendar size={15} />
          {formattedDate}
        </span>
      </div>

      <hr className="mt-6 border-gray-200" />

      {/* ── Featured Image ── */}
      <div className="relative mt-8 aspect-video overflow-hidden rounded-lg bg-gray-200">
        {image ? (
          <Image
            src={image.sourceUrl}
            alt={image.altText || story.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            <ImageIcon size={48} />
          </div>
        )}
      </div>

      {/* ── Story Content ── */}
      <div
        className="wp-content mt-8"
        dangerouslySetInnerHTML={{ __html: story.content }}
      />

      <hr className="mt-10 border-gray-200" />

      <div className="mt-6">
        <Link
          href="/stories"
          className="flex items-center gap-2 rounded-md border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:border-navy hover:text-navy"
        >
          <ArrowLeft size={16} />
          Read More Stories
        </Link>
      </div>
    </article>
  );
}
