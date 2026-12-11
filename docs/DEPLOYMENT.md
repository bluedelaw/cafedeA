# Deployment

1. Confirm Vercel quota restored and review current PR diffs/checks. Do not redeploy an old source revision.
2. Verify production configuration without exposing or rotating existing secrets: shared WEBSITE_RESERVATION_SECRET on both; backend STAFF_SESSION_SECRET (minimum 32 characters), GUEST_LINK_SECRET (preserve existing); website HOLIDAY_WAITLIST_API_URL=https://cafedeawaitlist.vercel.app. Verify existing Firebase, SMS, push and email configuration as applicable.
3. On each feature branch run npm install (or npm ci with valid lockfile), npx tsc --noEmit, npm run build. Backend also npm test. Record results. Stop on failure.
4. With explicit approval merge backend PR #2 first; verify successful Vercel production deployment, regular waitlist/reservations, staff login and authenticated holiday availability. Then merge website PR #3 and verify production deployment.
5. Verify public menu, availability, pending request, staff approval, secure guest link and live SMS using an approved controlled test. Clean up test records. Do not expose tokens or customer data.
6. If regression, stop release; coordinate rollback to known-good deployment and review compatibility with any newly written records. Do not delete production data.

Local: backend npm run dev -- --port 3001; website npm run dev (3000). Website HOLIDAY_WAITLIST_API_URL and WAITLIST_API_URL should explicitly point to localhost:3001 for isolated tests; matching shared secret. Regular API defaults to production if unset. Confirm emulator/test database before writes. Live SMS intentionally disabled in development/preview/emulator; do not bypass. A stopped backend produces expected service unavailable.

## Deployment controls (2026-12-11)

The holiday feature branches configure Vercel git.deploymentEnabled with "**": false and "main": true. Intended behavior: suppress automatic non-main Git deployments, retain automatic main deployments after explicitly approved merges. Branches without this configuration may still deploy. Verify actual behavior in Vercel before relying on it; no production merge or deployment is authorized by this change.

Production projects: v0-waitlist-cafede-amain (cafedeawaitlist.vercel.app) and cafede-a (www.cafedea.ca). The owner reports disconnecting redundant waitlist-cafede-a and waitlist Git integrations; independently verify in Vercel. Do not delete existing projects or data. Preserve backend cleanup cron at /api/cleanup-waitlist?mode=all, schedule 0 6 * * *.

Use npm and local or GitHub CI checks before requesting an intentional preview. Batch related changes. For a manual preview, select the intended feature revision in Vercel and verify Preview environment and isolated data before testing. Never select production without explicit approval. Verify non-main pushes do not create new deployments, and verify main deployment behavior only during an approved release. Check Vercel quota and deployment history; skipped or failed checks alone do not establish successful builds. If controls fail, stop repeated pushes and inspect Vercel configuration. To restore previous behavior, revert the deployment-control change on a feature branch and obtain approval before merging.
