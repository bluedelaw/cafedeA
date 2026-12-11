import type { ReactNode } from "react"
import { pageMetadata } from "@/lib/seo"

const title = "Christmas & New Year Dinner Reservations | café de A"
const description = "Request a holiday dinner table in Richmond on December 24, 25, 31 or January 1. Lobster set dinner from $32.95."
const image = "/images/holiday/holiday-menu-1.webp"
const base = pageMetadata({ title, description, path: "/holiday/reservation" })
export const metadata = {
  ...base,
  openGraph: { ...base.openGraph, images: [{ url: image, alt: "Café de A holiday dinner menu" }] },
  twitter: { card: "summary_large_image" as const, title, description, images: [image] },
}
export default function Layout({ children }: { children: ReactNode }) { return children }
