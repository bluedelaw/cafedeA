"use client"
import { useEffect, useState } from "react"

// Midnight January 2 in Vancouver (PST).
export const HOLIDAY_END = Date.parse("2027-01-02T00:00:00-08:00")
export function useHolidayPromotion() {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const refresh = () => setActive(Date.now() < HOLIDAY_END)
    refresh()
    const timer = window.setInterval(refresh, 30000)
    window.addEventListener("focus", refresh)
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh) }
  }, [])
  return active
}
