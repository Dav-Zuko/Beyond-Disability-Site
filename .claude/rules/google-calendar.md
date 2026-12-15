---
paths:
  - "components/GoogleCalendar.tsx"
---

# GoogleCalendar invariants

Restyling is fine. Keep this logic intact:
- **All-day events** come from Google as `start.date` = `"YYYY-MM-DD"`. `new Date("YYYY-MM-DD")` parses that as UTC midnight, which shifts the event to the previous day in US timezones. The component splits the string and builds the date from its parts on purpose. Don't "simplify" this into `new Date(event.start.date)`.
- Timed events use `start.dateTime` and are parsed normally.
- Each month navigation fetches `/api/calendar?timeMin=&timeMax=` for that month's range. Don't call Google directly from the browser.
- Day cells and month arrows must stay keyboard-operable buttons with accessible names.
