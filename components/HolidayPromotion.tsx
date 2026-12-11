"use client"
import Link from "next/link"
import { useHolidayPromotion } from "@/lib/use-holiday-promotion"

export default function HolidayPromotion() {
  const active = useHolidayPromotion()
  if (!active) return null
  return <section aria-label="Holiday dinner" className="mb-6 rounded-md border border-gold/40 bg-[#FFF9F0] p-5 sm:p-6">
    <p lang="zh-Hant" className="font-chinese text-sm text-burgundy">聖誕及新年晚餐</p>
    <h2 className="mt-1 font-tempus text-2xl sm:text-3xl">Celebrate the holidays with us</h2>
    <p className="mt-2 text-sm">Dec 24, 25, 31 &amp; Jan 1 · Lobster Set Dinner from $32.95</p>
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
      <Link href="/holiday/reservation" className="inline-flex min-h-12 items-center rounded-sm bg-burgundy px-5 text-white focus-visible:ring-2 focus-visible:ring-gold">Reserve holiday dinner</Link>
      <Link href="/holiday" className="inline-flex min-h-12 items-center text-burgundy underline underline-offset-4">View holiday menu</Link>
    </div>
  </section>
}
