---
paths:
  - "app/api/**"
---

# API route notes

These routes are working production integrations. Changing their behavior or contract needs David's approval.

- **`/api/contact`**: proxies Contact Form 7 at `{WP}/wp-json/contact-form-7/v1/contact-forms/{CF7_FORM_ID}/feedback`. CF7 requires `multipart/form-data` (FormData, not JSON) with `_wpcf7_unit_tag` = `wpcf7-f{id}-o1`, `your-name`, `your-email`, `your-subject`, and `your-message`. These field names must match the CF7 form template in WordPress. Success is `result.status === "mail_sent"`. The WP base URL comes from `WORDPRESS_GRAPHQL_URL` with `/graphql` stripped off.
- **`/api/calendar`**: server-side proxy so `GOOGLE_CALENDAR_API_KEY` never reaches the browser. Never move this fetch client-side.
- **`/api/revalidate`**: tag-based. Calls `revalidateTag(tag, "max")`, which is stale-while-revalidate, so the old page stays up if WordPress is down. Valid tags come from `CONTENT_TAGS` in `lib/graphql.ts`, plus `all` (→ the `wordpress` tag every fetch carries). Don't switch back to `revalidatePath`: it throws the cached page away, and an outage at that moment gives visitors a bare 500.
- Never log or echo secrets or env values.
