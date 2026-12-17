import Menu from "@/components/Menu"
import ErrorBoundary from "@/components/ErrorBoundary"
import Script from "next/script"
import { Suspense } from "react"
import { absoluteUrl, pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  path: "/menu",
  title: "Menu | café de A",
  description:
    "Browse the bilingual café de A Richmond menu with dish prices: breakfast, lunch sets, afternoon tea, dinner, Cantonese BBQ, drinks and specials.",
})

const menuSchema = {
  "@context": "https://schema.org",
  "@type": "Menu",
  "@id": absoluteUrl("/menu") + "#menu",
  name: "café de A menu",
  url: absoluteUrl("/menu"),
  inLanguage: ["en-CA", "zh-Hant"],
  hasMenuSection: [
    ["Breakfast", "breakfast"], ["Lunch", "lunch"], ["Lunch Special", "lunch-combo"],
    ["Afternoon Tea", "afternoon-tea"], ["Dinner", "dinner"], ["BBQ", "bbq"],
    ["Drinks", "drinks"], ["Specials", "specials"],
  ].map(([name, id]) => ({ "@type": "MenuSection", name, url: absoluteUrl("/menu") + "?section=" + id })),
}
const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
    { "@type": "ListItem", position: 2, name: "Menu", item: absoluteUrl("/menu") },
  ],
}

export default function MenuPage() {
  return (
    <ErrorBoundary>
      <Script
        id="breadcrumb-schema-menu"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Script id="menu-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(menuSchema) }} />
      <Suspense fallback={<div className="min-h-screen bg-[#F7F0E3] pt-24" />}>
        <Menu />
      </Suspense>
    </ErrorBoundary>
  )
}
