# DESIGN.md — Beyond Disability Club

The design source of truth for the redesign (branch `design-experiment`). CLAUDE.md imports this file.
When the design changes, update this file in the same step.

## Direction
Editorial, intentional, modern. Think student magazine or campus publication, not a SaaS landing page.
The club is welcoming, student-centered, and resource-oriented. It is open to every GCSC student.
The design should feel like a community people want to join, not a service desk.

## Color

### Current tokens (`app/globals.css` → `@theme inline`)
| Token | Value | Notes |
|---|---|---|
| `navy` | #1e3a5f | header, heroes, headings |
| `navy-dark` | #152d4a | |
| `navy-light` | #2a4f7a | |
| `gold` | #d4a843 | accents, active nav, buttons |
| `gold-light` | #f5e6b8 | tinted backgrounds |
| `gold-dark` | #b8922e | gold text on light backgrounds |
| `cream` | #f9f6ef | warm section background |
| `light-gray` | #f5f5f5 | |
| body text | #374151 | set on `body`, not a token |

### Brand target (not yet applied)
| Role | Value |
|---|---|
| Navy | #002D5C |
| Gold | #FACD00 |
| Warm white | supporting background (exact value TBD; `cream` is the current stand-in) |
| Charcoal | primary text (exact value TBD; body #374151 is the current stand-in) |

**Migration is a planned, deliberate step. Don't do it as a side effect of other work.** When it happens:
1. Change the values in `@theme inline` only. Keep the token names, so the ~40 class usages don't change.
2. Add `--color-charcoal` and `--color-warm-white` tokens, and point `body` at them.
3. Update the hardcoded hex in `.wp-content` (link #1e3a5f, blockquote #d4a843, headings #1f2937) to use `var(--color-*)`.
4. Update `NAVY` in `scripts/generate-favicon.mjs`, then rerun it.
5. Recheck every gold usage for contrast (see below).

### Color rules
- Components use tokens only. No raw hex or `[#xxxxxx]` arbitrary values.
- **Gold contrast:** #FACD00 on white is about 1.4:1, which fails WCAG. Gold is for fills on navy, text on navy, borders, underlines, and decoration. Never use it as text on white, cream, or light gray. For gold-colored text on light backgrounds, use `gold-dark` and verify it reaches 4.5:1.
- Navy on white/cream and white on navy both pass easily. These are the default text pairings.
- No new colors without a stated reason and David's approval.

## Typography
- `font-serif`: Playfair Display, for headings and editorial moments.
- `font-sans`: Geist, for body text and UI.
- Both load through `next/font` in `app/layout.tsx`. Their variable classes **must stay on `<html>`**, not `<body>`. Tailwind's `--font-sans`/`--font-serif` live on `:root`, and CSS variables only pass down the page. On `<body>`, every font silently falls back to the system font (this happened until Dec 2026).
- Changing either font is a design decision for David. Propose it with a reason; don't switch on your own.
- Build hierarchy with size, weight, and spacing before reaching for color or boxes.

## Shape & surface
- Pick one radius scale and use it consistently. The current code mixes `rounded-md`, `rounded-lg`, and `rounded-xl` (~40 uses). The redesign should consolidate them rather than add more.
- Prefer rules, whitespace, and alignment over bordered and shadowed containers.
- `rounded-full` is fine for avatars, pills, and icon buttons.

## Imagery
- Use real club photography only, and only once David has approved the photos.
- If no approved photo exists, use no image. Type and layout carry the page.
- Never use generic disability stock photography or AI-generated people.
- The logo lives at `public/BDC-website-logo-2.png`.

## Anti-generic checklist
Run this before calling any page done:
- [ ] The page doesn't open with the same `HeroBanner` treatment as every other page.
- [ ] Content isn't a default 3-up card grid unless a grid is genuinely the best way to scan it.
- [ ] No stacked rounded-and-shadowed boxes, no "card inside card".
- [ ] No decorative gradients, blobs, or floating shapes.
- [ ] Any motion has a purpose (feedback or orientation) and respects `prefers-reduced-motion`.
- [ ] Copy is real club content or a visible `TODO: content needed`, never invented.
- [ ] Colors come from tokens and pass contrast. Focus states are visible.
- [ ] Checked at 375 / 768 / 1280 widths.

## Current pages (starting point, from the Lovable prototype)
| Route | Current structure | Redesign intent |
|---|---|---|
| / | Featured story, recent story cards, upcoming event cards, resource cards, SurveyAnnouncement | TBD |
| /about | HeroBanner, value cards, team member cards | TBD |
| /events | HeroBanner, Google Calendar in a bordered box (Past Events commented out) | TBD |
| /resources | HeroBanner, category filter, resource cards | TBD |
| /stories, /stories/[slug] | HeroBanner, filterable story list; article + sidebar | TBD |
| /contact | HeroBanner, form + contact info + map (hidden from nav) | TBD |

Fill in "Redesign intent" as David decides each page. Don't fill it in on his behalf.
