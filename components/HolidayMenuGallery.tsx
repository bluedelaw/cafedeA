"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

const src = (page: number) => "/images/holiday/holiday-menu-" + page + ".webp"
const alt = (page: number) => page === 1 ? "Holiday lobster set dinner and à la carte menu" : "Holiday Chinese dishes and Hong Kong BBQ menu"

export default function HolidayMenuGallery() {
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const oldOverflow = useRef<string | null>(null)
  function open(p: number, button: HTMLButtonElement) {
    trigger.current = button
    setPage(p)
    setZoom(false)
    dialog.current?.showModal()
    oldOverflow.current = document.body.style.overflow
    document.body.style.overflow = "hidden"
  }
  function restore() {
    if (oldOverflow.current !== null) {
      document.body.style.overflow = oldOverflow.current
      oldOverflow.current = null
    }
    trigger.current?.focus({preventScroll:true})
  }
  useEffect(() => () => {
    if (oldOverflow.current !== null) document.body.style.overflow = oldOverflow.current
  }, [])
  useEffect(() => { viewport.current?.scrollTo(0,0) }, [page, zoom])
  function changePage(p: number) { setPage(p); setZoom(false) }
  return <>
    <div className="mx-auto mt-10 grid max-w-6xl gap-5 lg:grid-cols-2">
      {[1,2].map(p => <button type="button" key={p} onClick={e=>open(p,e.currentTarget)} aria-label={"Enlarge "+alt(p)} className="block overflow-hidden rounded-lg bg-white shadow-md focus-visible:outline focus-visible:outline-2">
        <Image src={src(p)} alt={alt(p)} width={1800} height={2330} sizes="(min-width: 1024px) 50vw, 100vw" priority={p===1} className="h-auto w-full"/>
        <span className="block p-2 text-center text-sm underline">Tap to enlarge · 放大餐牌</span>
      </button>)}
    </div>
    <dialog ref={dialog} aria-label="Holiday menu preview" onClose={restore} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} onKeyDown={e=>{if(e.key==="ArrowLeft")changePage(1);if(e.key==="ArrowRight")changePage(2)}} className="fixed inset-0 m-auto h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 text-white backdrop:bg-black/90">
      <div className="pointer-events-none flex h-full flex-col">
        <div className="pointer-events-auto flex shrink-0 flex-wrap items-center justify-center gap-2 bg-black/80 p-3 text-sm">
          <button type="button" onClick={()=>changePage(1)} disabled={page===1} className="rounded border border-white/50 px-3 py-2 disabled:opacity-40">‹ Previous</button>
          <span aria-live="polite">{page} / 2</span>
          <button type="button" onClick={()=>changePage(2)} disabled={page===2} className="rounded border border-white/50 px-3 py-2 disabled:opacity-40">Next ›</button>
          <button type="button" onClick={()=>setZoom(z=>!z)} className="rounded border border-white/50 px-3 py-2">{zoom?"Fit screen":"Zoom +"}</button>
          <button type="button" aria-label="Close menu preview" onClick={()=>dialog.current?.close()} className="ml-auto rounded px-3 py-2 text-xl">×</button>
        </div>
        <div ref={viewport} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} className="pointer-events-auto min-h-0 flex-1 overflow-auto p-2 sm:p-4">
          <Image unoptimized src={src(page)} alt={alt(page)} width={1800} height={2330} className={zoom?"mx-auto h-auto w-[max(100%,1000px)] max-w-none":"mx-auto h-full w-auto max-w-full object-contain"} />
        </div>
      </div>
    </dialog>
  </>
}
