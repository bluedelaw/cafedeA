import { NextResponse } from "next/server"

// Self-service recovery is intentionally disabled. Existing signed links are unaffected.
export async function POST() {
  return NextResponse.json({ error: "Please use your reservation SMS or email, or call 604-276-7800." }, { status: 410, headers: { "Cache-Control": "no-store" } })
}
