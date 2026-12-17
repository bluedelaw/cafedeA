# Mobile UX improvement — December 2026

Read-only audit found overlapping category controls, a nonpersistent sticky sidebar, low contrast, and menu content below the first viewport. This branch prioritizes menu content, direct navigation, bilingual category controls, local search aliases and section jumps. The original menu artwork, existing category query links, restaurant data and all reservation/ordering integrations are preserved. The /links menu action uses source=table; verify physical QR target before changing printed material.

Meal times are the existing published schedule, not independently verified business rules. Confirm BBQ hours, seasonal poster pricing, meal combinations and online order hours with management before updating source data. No new database requests. Category analytics contains category IDs only (no search text or customer details).

Release gate: npm ci, npm run typecheck, npm run build; test 320/360/390/430px, desktop, reduced motion, keyboard and screen readers, menu alias searches and direct links, scanned menu, pickup handoff, and regular/holiday reservation regression. No live test bookings or checkout without approval. CMS, multi-location operations, authoritative structured daily specials and field performance remain separate projects. Rollback: revert the feature commit or restore previous deployment with explicit approval.
