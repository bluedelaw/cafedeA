"use client"
import { useEffect, useState } from "react"

import { HOLIDAY_CAMPAIGN, isHolidayPromotionActive } from "@/lib/holiday-campaign"
export function useHolidayPromotion() {
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (!HOLIDAY_CAMPAIGN.enabled) return
    const refresh = () => setActive(isHolidayPromotionActive())
    refresh()
    const timer = window.setInterval(refresh, 30000)
    window.addEventListener("focus", refresh)
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh) }
  }, [])
  return active
}
