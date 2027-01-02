import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { setTimeout as delay } from "node:timers/promises"
import { HOLIDAY_CAMPAIGN, isHolidayDate, isHolidayPromotionActive } from "../lib/holiday-campaign.ts"

assert.equal(isHolidayPromotionActive(HOLIDAY_CAMPAIGN.startsAt), false)
assert.equal(isHolidayPromotionActive(HOLIDAY_CAMPAIGN.endsAt - 1), false)
assert.equal(isHolidayPromotionActive(HOLIDAY_CAMPAIGN.endsAt), false)
assert.equal(isHolidayDate("2027-01-01"), true)
assert.equal(isHolidayDate("2027-01-02"), false)

const origin = "http://127.0.0.1:4317"
const server = spawn(process.execPath, [".next/standalone/server.js"], {
  env: { ...process.env, HOSTNAME: "127.0.0.1", PORT: "4317",
    WAITLIST_API_URL: "http://127.0.0.1:1", HOLIDAY_WAITLIST_API_URL: "http://127.0.0.1:1",
    WEBSITE_RESERVATION_SECRET: "isolated-smoke-test-secret" },
  stdio: "inherit",
})
try {
  let ready = false
  for (let i = 0; i < 60; i++) {
    try { ready = (await fetch(origin + "/", { signal: AbortSignal.timeout(2000) })).ok } catch {}
    if (ready) break
    assert.equal(server.exitCode, null, "Next server exited early")
    await delay(500)
  }
  assert.ok(ready, "Next server did not respond")
  for (const [path, destination] of [["/holiday", "/menu"], ["/holiday/reservation", "/reservation"]]) {
    const response = await fetch(origin + path, { redirect: "manual" })
    assert.equal(response.status, 307)
    assert.equal(new URL(response.headers.get("location"), origin).pathname, destination)
    assert.match(response.headers.get("cache-control") || "", /no-store/)
  }
  for (const method of ["GET", "POST"]) {
    const response = await fetch(origin + "/api/holiday?date=2027-01-01&partySize=2", {
      method, ...(method === "POST" ? { body: "{}", headers: { "Content-Type": "application/json" } } : {}),
    })
    assert.equal(response.status, 410)
    assert.equal((await response.json()).bookingClosed, true)
    assert.match(response.headers.get("cache-control") || "", /no-store/)
  }
  for (const path of ["/", "/menu", "/reservation", "/reservation/manage"]) {
    const response = await fetch(origin + path)
    assert.equal(response.status, 200, path)
    const html = await response.text()
    assert.doesNotMatch(html, /href="\/holiday(?:\/reservation)?"/, path)
  }
  console.log("Holiday archive smoke checks passed")
} finally {
  server.kill()
}
