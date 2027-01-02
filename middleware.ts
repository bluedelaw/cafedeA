import { NextRequest, NextResponse } from "next/server"
import { isHolidayPromotionActive } from "@/lib/holiday-campaign"

export function middleware(request: NextRequest) {
  if (isHolidayPromotionActive()) return NextResponse.next()

  const path = request.nextUrl.pathname.replace(/\/$/, "")
  const response = NextResponse.redirect(
    new URL(path === "/holiday/reservation" ? "/reservation" : "/menu", request.url),
    307,
  )
  // Temporary and uncached so these URLs can be reused next season.
  response.headers.set("Cache-Control", "no-store")
  return response
}

export const config = {
  matcher: ["/holiday", "/holiday/reservation"],
}
