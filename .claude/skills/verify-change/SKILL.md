---
name: verify-change
description: Verify a change to the Beyond Disability site before handing it to David — lint, build, run the dev server, check layouts at 375/768/1280, keyboard and focus pass, anti-generic design check, then report. Use after any UI, style, or code change, or when asked to "check", "verify", or "test" the site.
---

# Verify a change

There is no automated test suite. This is the verification. Report honestly: if a step was skipped or failed, say so.

## 1. Static checks
```bash
npm run lint
npm run build
```
Both must pass. If the build fails, stop and report the error with its output. Don't paper over type errors with `any` or `// @ts-ignore`.

## 2. Run it
`npm run dev` (http://localhost:3000). Visit every route the change touches, plus `/` and any route that uses a changed component.
To find which pages use a component: `grep -rn "components/<Name>" app`.

## 3. Viewports
Check each affected page at **375, 768, and 1280** px wide. Look for:
- horizontal scroll or overflow
- text over images or colors that loses contrast
- the mobile nav (Header) opening, closing, and reaching every link

## 4. Keyboard & a11y
- Tab through the page. Every interactive element is reachable, the order makes sense, and **focus is visible**.
- The mobile menu toggle works from the keyboard.
- Form fields (ContactForm) have associated labels, and errors are announced in text, not by color alone.
- Images have meaningful `alt` (or `alt=""` when decorative).
- No gold (`gold` token) text on white, cream, or light-gray backgrounds.

## 5. Behavior regressions (when relevant)
- **Calendar** (`/events`): switch months, click a day with an event, and check that all-day events land on the correct day.
- **Filters** (`/stories`, `/resources`): every category filters, and "All" resets.
- **Contact** (`/contact`): only submit for real if David asks, since it sends a real email through CF7.
- **WP fallback**: pages still render if WordPress is unreachable.

## 6. Design check
Run the anti-generic checklist in `DESIGN.md` for each page you changed.

## 7. Report
```
Changed: <files>
Lint: pass/fail   Build: pass/fail
Checked: <routes> at 375/768/1280, keyboard pass
Passed: …
Issues / not checked: …
```
