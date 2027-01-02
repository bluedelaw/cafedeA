// Website campaign visibility only. The waitlist backend remains authoritative
// for event dates, capacity, existing bookings and regular dinner restrictions.
export const HOLIDAY_CAMPAIGN = {
  enabled: false,
  startsAt: Date.parse("2026-12-01T00:00:00-08:00"),
  endsAt: Date.parse("2027-01-02T00:00:00-08:00"),
  dates: ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"],
  dinnerStartsAt: "17:30",
}

export function isHolidayPromotionActive(now = Date.now()) {
  return HOLIDAY_CAMPAIGN.enabled && now >= HOLIDAY_CAMPAIGN.startsAt && now < HOLIDAY_CAMPAIGN.endsAt
}

export function isHolidayDate(date: string) {
  return HOLIDAY_CAMPAIGN.dates.includes(date)
}
