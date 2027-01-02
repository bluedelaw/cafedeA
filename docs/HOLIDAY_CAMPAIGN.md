# Seasonal holiday campaign archive (2026–27)

The public Christmas/New Year campaign is archived using `lib/holiday-campaign.ts`.
- `enabled: false` disables public promotions, navigation, menu links in guest management, and holiday booking UI immediately; the finite Vancouver start/end window also closes an enabled campaign outside that window.
- Middleware temporarily redirects `/holiday` to `/menu` and `/holiday/reservation` to `/reservation` (307, no-store).
- The public website's `/api/holiday` returns 410 without forwarding GET or POST while inactive, including stale forms.
- Keep the archived holiday menu artwork, pages and booking implementation. Do not remove or change existing reservations, guest status/cancellation, or staff history. The regular dinner restriction on the four actual event dates remains in force even if the promotion is disabled. The waitlist backend is authoritative.
- No database migration, backend deployment, secret changes or SMS needed.

## Reactivate for a future season

Coordinate with the waitlist backend first: configure new event ID, dates, seatings, capacity, cutoff and regular-reservation exclusion. Update the campaign start/end (explicit Vancouver UTC offsets), event dates, booking API event ID/time validation, archived page/form date text, menu artwork/prices, metadata and promotional copy. Review the historical date restriction with the backend; do not enable an old event. Set enabled to true only after integration testing and approval. Do not assume changing the flag alone creates a new event.

## Verification

With the campaign archived, verify that both old URLs redirect to the normal pages; GET and POST /api/holiday return 410 without any backend call; home, menu, header/footer and reservation form no longer advertise holiday dinner; regular menu/reservation pages and secure existing guest links remain accessible. On an old event date, regular dinner slots must remain excluded; future regular dates stay unaffected. CI runs a local production-server smoke test with isolated backend configuration; no production booking or SMS is sent.
