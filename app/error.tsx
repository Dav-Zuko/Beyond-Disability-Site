"use client";

/**
 * Error page — shown when a page throws while rendering.
 *
 * When does this appear? (tested Dec 2026, Next 16.1.6)
 * - Errors thrown while rendering in the browser, e.g. a client component
 *   like GoogleCalendar crashing on unexpected data.
 * - Server errors on pages rendered per-request (dynamic pages, `next dev`).
 *
 * When does it NOT appear? WordPress outages on our cached (ISR) pages.
 * Next.js deliberately skips error boundaries while generating a cached
 * page, so an error screen is never saved as the page. That's what keeps
 * the last good copy up during an outage. The /api/revalidate webhook uses
 * revalidateTag(tag, "max"), so even a webhook during an outage keeps the
 * old copy. The only bare "Internal Server Error" left is a page with no
 * copy at all, e.g. a brand-new story's first visit while WordPress is down.
 *
 * It renders INSIDE app/layout.tsx, so the Header and Footer stay visible
 * and visitors can still navigate away.
 *
 * Must be a client component: the "Try again" button needs an onClick.
 */

import { startTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ErrorPageProps {
  // `digest` is an ID Next.js adds so a production error can be matched to
  // the full error in the server logs (Vercel → Logs). The real message is
  // hidden from visitors in production.
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const router = useRouter();

  // Log to the browser console so it's visible while debugging
  useEffect(() => {
    console.error(error);
  }, [error]);

  function handleRetry() {
    // reset() alone only re-renders in the browser. Our errors come from the
    // SERVER (the WordPress fetch), so router.refresh() asks the server to
    // render the page again, and reset() clears this error screen.
    // startTransition runs both together, keeping this screen up until the
    // new page is ready.
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-serif text-3xl font-bold text-gray-900 md:text-4xl">
        This page didn&apos;t load
      </h1>
      <p className="mt-4 text-gray-600">
        Something went wrong on our end. Please try again in a moment.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={handleRetry}
          className="rounded-md bg-navy px-8 py-3 font-semibold text-white transition-colors hover:bg-navy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Try again
        </button>
        <Link
          href="/"
          className="font-semibold text-navy underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          Go to the homepage
        </Link>
      </div>
    </section>
  );
}
