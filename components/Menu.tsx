"use client"


import { useState, useEffect, useMemo, useRef, useCallback, type TouchEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { featuredSpecials, type FeaturedSpecial } from "@/lib/specials"
import menuJson from "@/public/menu.json"
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react"
import { restaurantClock } from "@/lib/restaurant-clock"
import { menuMatches, suggestedCategory } from "@/lib/menu-search"
import { useHolidayPromotion } from "@/lib/use-holiday-promotion"
import { track } from "@vercel/analytics"

interface MenuItem {
  id?: string | number
  name?: string
  chineseName?: string
  englishName?: string
  price?: string
  halfPrice?: string
  wholePrice?: string
  hotPrice?: string
  coldPrice?: string
  size?: string
  description?: string
  chineseDescription?: string
}

interface MenuSectionGroup {
  id?: string | number
  name?: string
  chineseName?: string
  category?: string
  chineseCategory?: string
  price?: string
  note?: string
  description?: string
  availableTime?: string
  subItems?: Array<{ name?: string; chineseName?: string; englishName?: string; price?: string }>
  items?: MenuItem[]
}

interface MenuCategoryData {
  name?: string
  chineseName?: string
  subtitle?: string
  englishSubtitle?: string
  subtitleChinese?: string
  note?: string
  price?: string
  items?: MenuItem[]
  sections?: MenuSectionGroup[]
}

interface MenuData {
  [key: string]: MenuCategoryData
}

interface ScannedPage {
  id: number
  imgSrc: string
  alt: string
}

interface ScannedSection {
  id: string
  name: string
  chinese: string
  images: ScannedPage[]
}

const scannedSections: ScannedSection[] = [
  {
    id: "breakfast",
    name: "Breakfast",
    chinese: "早餐",
    images: [
      { id: 1, imgSrc: "/images/Breakfast/Breakfast1.jpg", alt: "Breakfast menu page 1" },
      { id: 2, imgSrc: "/images/Breakfast/Breakfast2.jpg", alt: "Breakfast menu page 2" },
    ],
  },
  {
    id: "lunch",
    name: "Lunch",
    chinese: "午餐",
    images: [
      { id: 1, imgSrc: "/images/Lunch/Lunch1.webp", alt: "Lunch menu page 1" },
      { id: 2, imgSrc: "/images/Lunch/Lunch2.webp", alt: "Lunch menu page 2" },
      { id: 3, imgSrc: "/images/Lunch/Lunch3.webp", alt: "Lunch menu page 3" },
      { id: 4, imgSrc: "/images/Lunch/Lunch4.webp", alt: "Lunch menu page 4" },
      { id: 5, imgSrc: "/images/Lunch/Lunch5.webp", alt: "Lunch menu page 5" },
      { id: 6, imgSrc: "/images/Lunch/Lunch6.webp", alt: "Lunch menu page 6" },
    ],
  },
  {
    id: "lunch-combo",
    name: "Lunch Special",
    chinese: "午餐套餐",
    images: [{ id: 1, imgSrc: "/images/LunchSpecial/Lunch7.webp", alt: "Lunch special combo menu" }],
  },
  {
    id: "afternoon-tea",
    name: "Afternoon Tea",
    chinese: "下午茶",
    images: [{ id: 1, imgSrc: "/images/AfternoonTea/Afternoon1LQ.webp", alt: "Afternoon tea menu" }],
  },
  {
    id: "dinner",
    name: "Dinner",
    chinese: "晚餐",
    images: [
      { id: 1, imgSrc: "/images/Dinner/Dinner1.webp", alt: "Dinner menu page 1" },
      { id: 2, imgSrc: "/images/Dinner/Dinner2.webp", alt: "Dinner menu page 2" },
      { id: 3, imgSrc: "/images/Dinner/Dinner3.webp", alt: "Dinner menu page 3" },
      { id: 4, imgSrc: "/images/Dinner/Dinner4.webp", alt: "Dinner menu page 4" },
      { id: 5, imgSrc: "/images/Dinner/Dinner5.webp", alt: "Dinner menu page 5" },
      { id: 6, imgSrc: "/images/Dinner/Dinner6.webp", alt: "Dinner menu page 6" },
      { id: 7, imgSrc: "/images/Dinner/Dinner7.webp", alt: "Dinner menu page 7" },
    ],
  },
  {
    id: "bbq",
    name: "Barbecue (BBQ)",
    chinese: "港式燒味",
    images: [
      { id: 1, imgSrc: "/images/BBQ/BBQ1.webp", alt: "BBQ menu page 1" },
      { id: 2, imgSrc: "/images/BBQ/BBQ2.webp", alt: "BBQ menu page 2" },
    ],
  },
  {
    id: "drinks",
    name: "Drinks & Beverages",
    chinese: "港式特飲",
    images: [
      { id: 1, imgSrc: "/images/Drink/Drink.jpg", alt: "Drinks menu page 1" },
      { id: 2, imgSrc: "/images/Drink/Drink2.webp", alt: "Drinks menu page 2" },
    ],
  },
  {
    id: "specials",
    name: "Chef Specials",
    chinese: "廚師推介",
    images: [
      { id: 1, imgSrc: "/images/Special/Month.webp", alt: "Monthly specials" },
      { id: 2, imgSrc: "/images/Special/Lamb.webp", alt: "Lamb Hot Pot" },
      { id: 3, imgSrc: "/images/Special/ChefRec.webp", alt: "Chef's Recommendation" },
      { id: 4, imgSrc: "/images/Special/MidWeekSpecial.webp", alt: "Mid-week Special" },
      { id: 5, imgSrc: "/images/Special/SeasonalLobster.webp", alt: "Seasonal Lobster Special" },
      { id: 6, imgSrc: "/images/Special/LobsterSpecial.webp", alt: "Lobster Baked Rice Special" },
    ],
  },
]

const categoryNavItems = [
  { id: "breakfast", label: "Breakfast", chinese: "早餐", time: "8–11 AM" },
  { id: "lunch", label: "Lunch", chinese: "午餐", time: "11 AM–2:30 PM" },
  { id: "lunch-combo", label: "Lunch special", chinese: "午餐套餐", time: "11 AM–5 PM" },
  { id: "afternoon-tea", label: "Afternoon tea", chinese: "下午茶", time: "2:30–5:30 PM" },
  { id: "dinner", label: "Dinner", chinese: "晚餐", time: "5:30 PM–close" },
  { id: "bbq", label: "BBQ", chinese: "燒味", time: "All day" },
  { id: "drinks", label: "Drinks", chinese: "飲品", time: "All day" },
  { id: "specials", label: "Specials", chinese: "推介", time: "Posted" },
]

function resolveCategoryFromParam(sectionParam: string | null): string {
  if (!sectionParam) return "breakfast"
  const normalized = sectionParam.toLowerCase().trim().replace(/_/g, "-")
  const match = categoryNavItems.find(
    (c) =>
      c.id.toLowerCase() === normalized ||
      c.label.toLowerCase() === normalized ||
      c.id.toLowerCase().replace(/-/g, " ") === normalized.replace(/-/g, " ")
  )
  return match?.id ?? "breakfast"
}

function extraPrice(item: MenuItem) {
  const bits: string[] = []
  if (item.hotPrice) bits.push(`Hot ${item.hotPrice}`)
  if (item.coldPrice) bits.push(`Iced ${item.coldPrice}`)
  return bits.join("  ·  ")
}

function DishRow({ item }: { item: MenuItem }) {
  const zh = item.chineseName
  const en = item.name || item.englishName
  const extras = extraPrice(item)
  const hasHalfWhole = Boolean(item.halfPrice || item.wholePrice)

  return (
    <div className="break-inside-avoid border-b border-[#302117]/10 py-3 lg:py-2.5">
      <div className="flex items-baseline gap-4">
        <div className="min-w-0 flex-1">
          <p lang={zh ? "zh-Hant" : undefined} className="font-chinese text-base leading-snug text-[#302117]">
            {item.id ? <span className="mr-1.5 text-[#70520F]">{item.id}</span> : null}
            {zh || en}
          </p>
          {zh && en ? <p className="mt-0.5 text-base leading-snug text-[#302117]/80">{en}</p> : null}
        </div>
        {hasHalfWhole ? (
          <div className="shrink-0 text-right font-tempus text-base font-semibold tabular-nums leading-snug text-[#302117]">
            {item.halfPrice ? (
              <p>
                <span className="mr-1.5 font-sans text-sm text-[#302117]/80">Half</span>
                {item.halfPrice}
              </p>
            ) : null}
            {item.wholePrice ? (
              <p className={item.halfPrice ? "mt-0.5" : undefined}>
                <span className="mr-1.5 font-sans text-sm text-[#302117]/80">Whole</span>
                {item.wholePrice}
              </p>
            ) : null}
          </div>
        ) : item.price ? (
          <span className="shrink-0 font-tempus text-base font-semibold tabular-nums text-[#302117]">{item.price}</span>
        ) : null}
      </div>
      {extras ? <p className="mt-1 text-sm text-[#302117]/80">{extras}</p> : null}
      {item.description ? (
        <p className="mt-1 text-sm leading-relaxed text-[#302117]/80 whitespace-pre-line">{item.description}</p>
      ) : null}
    </div>
  )
}

function ChoiceGrid({ items }: { items: MenuItem[] }) {
  return (
    <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <li
          key={String(item.id ?? item.name)}
          className="flex items-baseline gap-3 rounded-md border border-[#302117]/12 bg-[#FFF9F0] px-3 py-2.5"
        >
          <span className="w-5 shrink-0 font-tempus text-[#70520F] tabular-nums">{item.id}</span>
          <span className="min-w-0">
            <span className="block font-chinese text-base leading-snug">{item.chineseName || item.name}</span>
            {item.chineseName && item.name ? (
              <span className="mt-0.5 block text-base leading-snug text-[#302117]/80">{item.name}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  )
}

function isChoiceSection(section: MenuSectionGroup) {
  return section.category === "BBQ Rice Combo"
}

export default function Menu() {
  const searchParams = useSearchParams()
  const [menuData] = useState<MenuData>(menuJson as MenuData)
  const [activeCategory, setActiveCategory] = useState(() => resolveCategoryFromParam(searchParams.get("section")))
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "")
  const [viewMode, setViewMode] = useState<"text" | "scans">(() => searchParams.get("view") === "scans" ? "scans" : "text")
  const holiday = useHolidayPromotion()
  const searchRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const dineIn = searchParams.get("source") === "table"
  const [poster, setPoster] = useState<FeaturedSpecial | null>(null)
  const [modalState, setModalState] = useState({
    isOpen: false,
    sectionId: "breakfast",
    imageIndex: 0,
  })

  useEffect(() => {
    const sectionParam = searchParams.get("section")
    const viewParam = searchParams.get("view")
    setActiveCategory(sectionParam ? resolveCategoryFromParam(sectionParam) : suggestedCategory(restaurantClock().minutes))
    setViewMode(viewParam === "scans" ? "scans" : "text")
    setSearchQuery(searchParams.get("q") || "")
  }, [searchParams])

  function updateMenuUrl(values: Record<string, string | null>) {
    const url = new URL(window.location.href)
    Object.entries(values).forEach(([key, value]) => value ? url.searchParams.set(key, value) : url.searchParams.delete(key))
    window.history.replaceState(null, "", url.pathname + url.search + url.hash)
  }

  function scrollToMenu(id = "menu-sheet") {
    const target = document.getElementById(id)
    if (!target) return
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    target.scrollIntoView({ block: "start", behavior })
  }

  function handleCategoryChange(categoryId: string, scroll = true) {
    setSearchQuery("")
    setActiveCategory(categoryId)
    updateMenuUrl({ section: categoryId, q: null })
    track("menu_category", { category: categoryId })
    if (scroll) requestAnimationFrame(() => scrollToMenu())
  }

  function changeView(mode: "text" | "scans") {
    setViewMode(mode)
    updateMenuUrl({ section: activeCategory, view: mode === "scans" ? "scans" : null, q: searchQuery || null })
  }

  function changeSearch(value: string) {
    setSearchQuery(value)
    updateMenuUrl({ section: activeCategory, q: value || null })
  }

  const openModal = useCallback((sectionId: string, imageIndex: number) => {
    setModalState({ isOpen: true, sectionId, imageIndex })
  }, [])

  const closeModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, isOpen: false }))
  }, [])

  const navigateImage = useCallback((direction: "next" | "prev") => {
    setModalState((prev) => {
      const section = scannedSections.find((s) => s.id === prev.sectionId)
      if (!section) return prev
      const total = section.images.length
      const newIdx =
        direction === "next" ? (prev.imageIndex + 1) % total : (prev.imageIndex - 1 + total) % total
      return { ...prev, imageIndex: newIdx }
    })
  }, [])

  useEffect(() => {
    if (!modalState.isOpen && !poster) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal()
        setPoster(null)
      }
      if (modalState.isOpen && e.key === "ArrowRight") navigateImage("next")
      if (modalState.isOpen && e.key === "ArrowLeft") navigateImage("prev")
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [modalState.isOpen, poster, navigateImage, closeModal])

  useEffect(() => {
    if (!modalState.isOpen && !poster) return

    const html = document.documentElement
    const body = document.body
    const scrollY = window.scrollY
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
    }

    html.style.overflow = "hidden"
    body.style.overflow = "hidden"
    body.style.position = "fixed"
    body.style.top = `-${scrollY}px`
    body.style.width = "100%"

    return () => {
      html.style.overflow = previous.htmlOverflow
      body.style.overflow = previous.bodyOverflow
      body.style.position = previous.bodyPosition
      body.style.top = previous.bodyTop
      body.style.width = previous.bodyWidth
      window.scrollTo(0, scrollY)
    }
  }, [modalState.isOpen, poster])

  useEffect(() => {
    if (!modalState.isOpen && !poster) return
    const previous = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.querySelector<HTMLElement>("button")?.focus()
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>("button, a[href], [tabindex='0']")).filter(el => el.getClientRects().length)
      const first = focusable[0], last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    dialog.addEventListener("keydown", trap)
    return () => { dialog.removeEventListener("keydown", trap); previous?.focus({preventScroll:true}) }
  }, [modalState.isOpen, poster])

  const lightboxTouchX = useRef<number | null>(null)
  const onLightboxTouchStart = useCallback((event: TouchEvent<HTMLDivElement>) => {
    lightboxTouchX.current = event.changedTouches[0]?.clientX ?? null
  }, [])
  const onLightboxTouchEnd = useCallback(
    (event: TouchEvent<HTMLDivElement>) => {
      if (lightboxTouchX.current == null) return
      const dx = (event.changedTouches[0]?.clientX ?? lightboxTouchX.current) - lightboxTouchX.current
      lightboxTouchX.current = null
      if (Math.abs(dx) < 40) return
      navigateImage(dx < 0 ? "next" : "prev")
    },
    [navigateImage]
  )

  const currentCategoryData = menuData ? menuData[activeCategory] : null
  const currentScannedSection = scannedSections.find((s) => s.id === activeCategory) || scannedSections[0]
  const lightboxSection = scannedSections.find((s) => s.id === modalState.sectionId)
  const lightboxPage = lightboxSection?.images[modalState.imageIndex]
  const lightboxCount = lightboxSection?.images.length ?? 0
  const activeNav = categoryNavItems.find((c) => c.id === activeCategory)

  const searchResults = useMemo(() => {
    if (!menuData || !searchQuery.trim()) return null
    const q = searchQuery.toLowerCase().trim()
    const results: Array<{ categoryName: string; categoryId: string; sectionName?: string; context?: string; item: MenuItem }> = []

    Object.entries(menuData).forEach(([catKey, catData]) => {
      const catName = catData.name || catKey
      catData.items?.forEach((item) => {
        const text = `${item.name || ""} ${item.chineseName || ""} ${item.englishName || ""} ${item.description || ""} ${item.id || ""}`.toLowerCase()
        if (menuMatches(text, q)) results.push({ categoryName: catName, categoryId: catKey, item })
      })
      catData.sections?.forEach((sec) => {
        const fullSecTitle = `${sec.name || sec.category || ""} ${sec.chineseName || sec.chineseCategory || ""}`
        if (sec.description || sec.id) {
          const secText = `${fullSecTitle} ${sec.description || ""}`.toLowerCase()
          if (menuMatches(secText, q) || String(sec.id || "").toLowerCase() === q) {
            results.push({
              categoryName: catName,
              categoryId: catKey,
              sectionName: fullSecTitle,
              item: { id: sec.id, name: sec.name, chineseName: sec.chineseName, price: sec.price, description: sec.description },
            })
          }
        }
        sec.items?.forEach((item) => {
          const text = `${item.name || ""} ${item.chineseName || ""} ${item.englishName || ""} ${item.description || ""} ${item.id || ""}`.toLowerCase()
          if (menuMatches(text, q)) results.push({ categoryName: catName, categoryId: catKey, sectionName: fullSecTitle, context: [!item.price && !item.halfPrice && !item.wholePrice && !item.hotPrice && !item.coldPrice && sec.price ? `Set price / 套餐 ${sec.price}` : "", sec.note, sec.availableTime].filter(Boolean).join(" · "), item })
        })
        sec.subItems?.forEach((sub) => {
          const text = `${sub.name || ""} ${sub.chineseName || ""} ${sub.englishName || ""}`.toLowerCase()
          if (menuMatches(text, q)) {
            results.push({
              categoryName: catName,
              categoryId: catKey,
              context: [!sub.price && sec.price ? `Set price / 套餐 ${sec.price}` : "", sec.note].filter(Boolean).join(" · "),
              sectionName: fullSecTitle,
              item: { name: sub.name, chineseName: sub.chineseName, englishName: sub.englishName, price: sub.price },
            })
          }
        })
      })
    })
    featuredSpecials.forEach(s => {
      if (menuMatches(`${s.title} ${s.chineseTitle} ${s.description}`, q)) results.push({ categoryName: "Specials", categoryId: "specials", item: { name: s.title, chineseName: s.chineseTitle, description: s.description } })
    })
    return results
  }, [menuData, searchQuery])

  const sections = currentCategoryData?.sections || []
  const searching = Boolean(searchQuery.trim())
  return (
    <div className="min-h-screen bg-[#F7F0E3] text-[#302117] pt-[calc(var(--site-header-height)+0.75rem)]">
      <div className="mx-auto max-w-6xl px-3 pb-12 sm:px-8">
        <header className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 pb-2">
          <h1 className="font-tempus text-3xl sm:text-4xl">Menu <span lang="zh-Hant" className="font-chinese text-xl">餐牌</span></h1>
          <Link href="/location" className="text-sm underline underline-offset-4">8 AM–10 PM · Hours</Link>
        </header>
        <div className="relative mb-2">
          <label htmlFor="menu-search" className="sr-only">Search all dishes / 搜尋菜式</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#302117]/70" />
          <input id="menu-search" ref={searchRef} type="search" value={searchQuery}
            onChange={e => changeSearch(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); scrollToMenu() } }}
            placeholder="Search dishes / 搜尋菜式"
            className="h-12 w-full rounded-md border border-[#302117]/30 bg-[#FFF9F0] pl-11 pr-12 text-base placeholder:text-[#302117]/70 focus-visible:ring-2 focus-visible:ring-gold" />
          {searchQuery && <button type="button" onClick={() => { changeSearch(""); searchRef.current?.focus() }} aria-label="Clear search" className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center bg-[#FFF9F0] rounded-md"><X className="h-5 w-5" /></button>}
        </div>
        {!searching && <nav aria-label="Menu categories" className="mb-2 grid grid-cols-4 gap-1 sm:grid-cols-8">
          {categoryNavItems.map(cat => (
            <button key={cat.id} data-category-id={cat.id} type="button" aria-pressed={activeCategory === cat.id} aria-label={`${cat.label} ${cat.chinese}, ${cat.time}`}
              onClick={() => handleCategoryChange(cat.id)}
              className={`min-h-11 rounded-md border px-1 py-1 text-[13px] leading-tight sm:text-sm ${activeCategory === cat.id ? "border-espresso bg-espresso text-white" : "border-espresso/25 bg-[#FFF9F0] text-espresso"}`}>
              <span className="block font-semibold break-words">{cat.label}</span><span lang="zh-Hant" className="block font-chinese text-xs">{cat.chinese}</span>
            </button>
          ))}
        </nav>}
        <div className="sticky top-[var(--site-header-height)] z-40 mb-2 flex flex-wrap items-center gap-2 border-b border-espresso/15 bg-[#F7F0E3] py-2">
          <label htmlFor="menu-category" className="sr-only">Change menu category</label>
          <select id="menu-category" value={searching ? "" : activeCategory} onChange={e => handleCategoryChange(e.target.value)}
            className="h-11 min-w-0 flex-1 rounded-md border border-espresso/30 bg-[#FFF9F0] px-2 text-base font-medium">
            {searching && <option value="">Search results</option>}
            {categoryNavItems.map(cat => <option key={cat.id} value={cat.id}>{cat.label} · {cat.chinese} · {cat.time}</option>)}
          </select>
          {!searching && viewMode === "text" && sections.length > 1 && <><label htmlFor="menu-section" className="sr-only">Jump to menu subsection</label>
            <select id="menu-section" value="" onChange={e => { if (e.target.value) scrollToMenu(e.target.value) }} className="h-11 w-[38%] max-w-48 rounded-md border border-espresso/30 bg-[#FFF9F0] px-2 text-base">
              <option value="">Jump to…</option>
              {sections.map((s, i) => <option key={i} value={`menu-section-${i}`}>{s.name || s.category} · {s.chineseName || s.chineseCategory || ""}</option>)}
            </select></>}
          {searching && <button type="button" onClick={() => { searchRef.current?.scrollIntoView({block:"center"}); searchRef.current?.focus() }} className="min-h-11 rounded-md border border-espresso/30 px-3 text-sm">Search</button>}
        </div>
        {!searching && <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-xs sm:text-sm">
          <button type="button" onClick={() => changeView(viewMode === "text" ? "scans" : "text")} className="min-h-11 text-burgundy underline underline-offset-4">{viewMode === "text" ? "Original menu 原版餐牌" : "Menu list 文字餐牌"}</button>
          {holiday && <Link href="/holiday" className="inline-flex min-h-11 items-center font-medium text-burgundy underline underline-offset-4">Holiday menu 節日餐牌</Link>}
        </div>}
        <div id="menu-sheet" className="scroll-mt-[calc(var(--site-header-height)+4.5rem)] rounded-md border border-espresso/15 bg-[#FFF9F0] px-3 py-4 sm:px-8 lg:py-8">
            {searchQuery.trim() && searchResults ? (
              <div>
                <p role="status" aria-live="polite" className="text-sm text-[#302117]/80">
                  {searchResults.length} result{searchResults.length === 1 ? "" : "s"} for “{searchQuery}”
                </p>
                {searchResults.length === 0 ? (
                  <p className="mt-8 text-sm text-[#302117]/80">No dishes found. Try a shorter keyword, a dish number, or 奶茶 / milk tea.</p>
                ) : (
                  <div className="mt-2 columns-1 lg:columns-2 lg:gap-x-12">
                    {searchResults.map((res, i) => (
                      <div key={i} className="break-inside-avoid">
                        <p className="pt-2 text-sm font-medium text-[#70520F]">
                          {res.categoryName}
                          {res.sectionName ? ` · ${res.sectionName}` : ""} · {categoryNavItems.find(c => c.id === res.categoryId)?.time}
                        </p>
                        <DishRow item={res.item} />
                        {res.context && <p className="mb-3 whitespace-pre-line text-sm text-espresso/80">{res.context}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : viewMode === "scans" ? (
              <div>
                <header className="mb-5 lg:mb-6">
                  <h2 className="font-tempus text-2xl lg:text-3xl">{currentScannedSection.name}</h2>
                  <p className="mt-1 text-sm text-espresso/80">Tap a page to open the original menu.</p>
                </header>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {currentScannedSection.images.map((page, idx) => (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => openModal(currentScannedSection.id, idx)}
                      className="min-w-0 text-left"
                    >
                      <div className="overflow-hidden rounded-md border border-[#302117]/15 bg-[#FFF9F0]">
                        <Image
                          src={page.imgSrc}
                          alt={page.alt}
                          width={870}
                          height={1126}
                          className="h-auto w-full"
                          sizes="(max-width: 640px) 100vw, 40vw"
                        />
                      </div>
                      <p className="mt-2 text-xs text-[#302117]/80">
                        {currentScannedSection.name} · {idx + 1}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <header className="mb-3 lg:mb-6">
                  <h2 className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-tempus text-2xl lg:text-4xl">
                    <span>
                      {currentCategoryData?.name || activeNav?.label}{activeNav?.chinese && <span lang="zh-Hant" className="ml-2 font-chinese text-base">{activeNav.chinese}</span>}
                      {activeNav?.time ? (
                        <span className="ml-3 font-sans text-sm font-normal text-[#302117]/80 lg:hidden">
                          {activeNav.time}
                        </span>
                      ) : null}
                    </span>
                    {currentCategoryData?.price ? (
                      <span className="font-tempus text-xl tabular-nums lg:text-3xl">{currentCategoryData.price}</span>
                    ) : null}
                  </h2>
                  {activeNav?.time ? (
                    <p className="mt-1 hidden text-sm text-[#302117]/80 lg:block">{activeNav.time}</p>
                  ) : null}
                  {currentCategoryData?.subtitle ? (
                    <p className="mt-2 max-w-xl font-chinese text-sm leading-relaxed text-[#302117]/80">
                      {currentCategoryData.subtitle}
                    </p>
                  ) : null}
                  {currentCategoryData?.englishSubtitle ? (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#302117]/80">
                      {currentCategoryData.englishSubtitle}
                    </p>
                  ) : null}
                  {currentCategoryData?.note ? (
                    <p className="mt-2 text-xs text-[#302117]/80">{currentCategoryData.note}</p>
                  ) : null}
                </header>

                {activeCategory === "specials" ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {featuredSpecials.map((special) => (
                      <button
                        key={special.id}
                        type="button"
                        onClick={() => setPoster(special)}
                        className="text-left"
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md border border-[#302117]/15 bg-[#F7F0E3]">
                          <Image
                            src={special.image}
                            alt={special.alt}
                            fill
                            className="object-cover object-top"
                            sizes="(max-width: 639px) 85vw, (max-width: 1023px) 45vw, 30vw"
                          />
                        </div>
                        <p className="mt-2 font-chinese text-sm">{special.chineseTitle}</p>
                        <p className="text-base font-medium text-espresso">{special.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-espresso/80">{special.description}</p>
                        <span className="mt-2 inline-block text-sm text-burgundy underline">View poster</span>
                      </button>
                    ))}
                  </div>
                ) : null}

                {currentCategoryData?.items && currentCategoryData.items.length > 0 ? (
                  <div className="columns-1 lg:columns-2 lg:gap-x-12">
                    {currentCategoryData.items.map((item, idx) => (
                      <DishRow key={idx} item={item} />
                    ))}
                  </div>
                ) : null}

                {currentCategoryData?.sections?.map((section, sIdx) => (
                  <section key={sIdx} id={`menu-section-${sIdx}`} className="mb-7 scroll-mt-[calc(var(--site-header-height)+4.5rem)]">
                    {((section.name || section.category) !== currentCategoryData?.name || section.id || section.price) && <div className="mb-3 flex items-baseline justify-between gap-4 border-b border-[#302117]/20 pb-2">
                      <div>
                        <h3 className="text-lg font-medium">
                          {section.id ? <span className="mr-2 text-[#70520F]">{section.id}</span> : null}
                          {(section.name || section.category) === currentCategoryData?.name ? null : section.name || section.category || section.chineseName || section.chineseCategory}
                        </h3>
                        {(section.chineseCategory || section.chineseName) && (section.name || section.category) ? (
                          <p className="mt-0.5 font-chinese text-sm text-[#302117]/80">{section.chineseCategory || section.chineseName}</p>
                        ) : null}
                      </div>
                      {section.price ? (
                        <span className="shrink-0 font-tempus text-lg tabular-nums">{section.price}</span>
                      ) : null}
                    </div>}
                    {section.note ? (
                      <p className="mb-2 text-sm leading-relaxed text-[#70520F] whitespace-pre-line">{section.note}</p>
                    ) : null}
                    {section.availableTime ? (
                      <p className="mb-2 text-sm text-[#302117]/80 whitespace-pre-line">{section.availableTime}</p>
                    ) : null}
                    {section.description ? (
                      <div className="mb-4 space-y-2 text-base leading-relaxed text-[#302117]/70">
                        {section.description.split(/\n\n+/).map((block, i) => (
                          <p key={i} className="whitespace-pre-line">
                            {block}
                          </p>
                        ))}
                      </div>
                    ) : null}
                    {section.items && section.items.length > 0 ? (
                      isChoiceSection(section) ? (
                        <ChoiceGrid items={section.items} />
                      ) : (
                        <div className={activeCategory === "bbq" ? "" : "columns-1 lg:columns-2 lg:gap-x-12"}>
                          {section.items.map((item, itemIdx) => (
                            <DishRow key={itemIdx} item={item} />
                          ))}
                        </div>
                      )
                    ) : null}
                    {section.subItems && section.subItems.length > 0 ? (
                      <div className="mt-2 columns-1 lg:columns-2 lg:gap-x-12">
                        {section.subItems.map((sub, subIdx) => (
                          <DishRow key={subIdx} item={sub} />
                        ))}
                      </div>
                    ) : null}
                  </section>
                ))}
              </div>
            )}
          </div>
        {!dineIn && <div className="mt-5 flex flex-wrap gap-3"><Link href="/order" className="inline-flex min-h-11 items-center rounded-md border border-espresso px-4 text-sm font-semibold">Order pickup</Link><Link href="/reservation" className="inline-flex min-h-11 items-center px-4 text-sm underline">Reserve a table</Link></div>}
      </div>

      {poster ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3"
          onClick={() => setPoster(null)}
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={poster.title}
        >
          <button type="button" className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center text-white" onClick={() => setPoster(null)} aria-label="Close">
            <X className="h-6 w-6" />
          </button>
          <Image
            src={poster.image}
            alt={poster.alt}
            width={1200}
            height={1600}
            className="max-h-[88vh] max-w-[92vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}

      {modalState.isOpen ? (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black overscroll-none"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Scanned menu"
          onTouchStart={onLightboxTouchStart}
          onTouchEnd={onLightboxTouchEnd}
        >
          <div className="flex items-center justify-between gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 text-white">
            <p className="min-w-0 truncate text-sm text-white/80">
              {lightboxSection?.name}
              {lightboxCount ? ` · ${modalState.imageIndex + 1} of ${lightboxCount}` : ""}
            </p>
            <button
              type="button"
              onClick={closeModal}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center"
              aria-label="Close"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2">
            {lightboxCount > 1 ? (
              <button
                type="button"
                onClick={() => navigateImage("prev")}
                className="absolute left-1 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center text-white sm:inline-flex"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-8 w-8" />
              </button>
            ) : null}
            {lightboxPage ? (
              <Image
                src={lightboxPage.imgSrc}
                alt={lightboxPage.alt}
                width={1200}
                height={1600}
                className="max-h-full w-auto max-w-full object-contain"
                priority
              />
            ) : null}
            {lightboxCount > 1 ? (
              <button
                type="button"
                onClick={() => navigateImage("next")}
                className="absolute right-1 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center text-white sm:inline-flex"
                aria-label="Next page"
              >
                <ChevronRight className="h-8 w-8" />
              </button>
            ) : null}
          </div>

          {lightboxCount > 1 ? (
            <div className="flex items-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:hidden">
              <button
                type="button"
                onClick={() => navigateImage("prev")}
                className="inline-flex h-12 flex-1 items-center justify-center gap-1 rounded-md bg-white/15 text-sm font-medium text-white"
              >
                <ChevronLeft className="h-5 w-5" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => navigateImage("next")}
                className="inline-flex h-12 flex-1 items-center justify-center gap-1 rounded-md bg-white text-sm font-medium text-black"
              >
                Next
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="pb-[max(1rem,env(safe-area-inset-bottom))]" />
          )}
        </div>
      ) : null}
    </div>
  )
}
