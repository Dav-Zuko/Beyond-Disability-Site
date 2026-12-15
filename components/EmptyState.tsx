/**
 * EmptyState — shown when WordPress is working but nothing is published
 * for a section (e.g. all stories are drafts).
 *
 * Design (see DESIGN.md):
 * - Reuses the short gold bar from the homepage hero as a quiet marker.
 *   Gold is decoration only here, never text on white (contrast rule).
 * - No box, border, or shadow: whitespace and type carry it.
 * - Copy must be honest: say what's true now, never promise dates or
 *   invent content.
 * - `action` should point somewhere real and useful, so the visitor isn't
 *   stuck on a dead end.
 *
 * Variants:
 * - With `title`: full-page empty state (e.g. /resources), serif heading.
 * - Without `title`: inside a section that already has its own heading
 *   (e.g. homepage "Recent Stories"), so it stays compact.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  message: string;
  action?: { href: string; label: string };
  align?: "center" | "left";
}

export default function EmptyState({
  title,
  message,
  action,
  align = "center",
}: EmptyStateProps) {
  const isCentered = align === "center";

  return (
    <div
      className={`${title ? "py-12" : "py-6"} ${
        isCentered ? "mx-auto max-w-xl text-center" : "max-w-xl"
      }`}
    >
      {title && (
        <>
          {/* Gold bar: same motif as the homepage hero underline. Only on the
              full-page variant; under a section heading it would read as a
              heading underline that appears only when the section is empty. */}
          <div
            aria-hidden="true"
            className={`h-1 w-12 rounded bg-gold ${isCentered ? "mx-auto" : ""}`}
          />
          <h2 className="mt-6 font-serif text-2xl font-bold text-navy">
            {title}
          </h2>
        </>
      )}

      <p className={title ? "mt-3 text-gray-600" : "text-gray-600"}>{message}</p>

      {action && (
        <Link
          href={action.href}
          className="group mt-6 inline-flex items-center gap-2 font-semibold text-navy underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
        >
          {action.label}
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      )}
    </div>
  );
}
