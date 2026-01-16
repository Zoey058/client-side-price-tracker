# Design Decisions

This document records intentional design choices made for this project.
The goal is to keep the scope controlled, explain trade-offs, and make
future changes explicit rather than accidental.

---

## Project Goal

Build a browser-based price tracking tool that works on modern websites
by observing price changes directly in the user’s own browser session,
without relying on server-side scraping.

---

## V1 Scope (Intentionally Limited)

The first version focuses only on the core functionality needed to prove
the idea works.

### Included in V1
- Manually add the current page to a list of tracked items
- Extract price using a user-provided CSS selector
- Periodically check the price while the browser is open
- Notify the user (sound + browser notification) when the price drops

### Explicitly Excluded from V1
- Backend services
- User accounts or authentication
- Automatic price detection
- Server-side or headless scraping
- Automated purchasing or checkout behavior

These exclusions are intentional to prevent scope creep and reduce
complexity in the initial implementation.

---

## Client-Side Fetching Decision

This project uses client-side DOM extraction rather than server-side
HTTP fetching.

### Rationale
- Many modern e-commerce websites block automated server requests
- Client-side fetching operates within a real browser session that the
  website already allows
- This approach respects site security mechanisms and avoids attempting
  to bypass anti-bot protections

The extension only reads information from pages that the user has
already loaded manually.

---

## Ethical and Practical Constraints

- The extension does not attempt to bypass bot detection systems
- No fingerprint spoofing, proxy rotation, or automated interaction
- All monitoring is user-initiated and passive

These constraints are design choices, not technical limitations.

---

## Future Work (Out of Scope for V1)

Possible future extensions of the project include:
- Optional backend for persistent tracking and notifications
- Mobile application acting as a notification client
- Improved price extraction helpers
- Price history visualization

Any future additions should be evaluated against the original goals
and constraints documented here.
