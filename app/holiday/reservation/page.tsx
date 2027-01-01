"use client"
import {useEffect,useState,type FormEvent} from "react"
import Link from "next/link"
const dates=[["2026-12-24","Dec 24","Christmas Eve","平安夜"],["2026-12-25","Dec 25","Christmas Day","聖誕節"],["2026-12-31","Dec 31","New Year’s Eve","除夕"],["2027-01-01","Jan 1","New Year’s Day","元旦"]]
type Slot={time:string;label:string;available:boolean}
export default function HolidayReservation(){
 const [date,setDate]=useState(dates[dates.length-1][0]),[size,setSize]=useState(2),[time,setTime]=useState(""),[slots,setSlots]=useState<Slot[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[done,setDone]=useState(false)
 const [availabilityError,setAvailabilityError]=useState(""),[retry,setRetry]=useState(0)
 useEffect(()=>{const ctrl=new AbortController();setTime("");setSlots([]);setLoading(true);setAvailabilityError("");const timer=setTimeout(async()=>{try{const r=await fetch("/api/holiday?"+new URLSearchParams({date,partySize:String(size)}),{signal:ctrl.signal});const d=await r.json();if(!r.ok)throw Error(d.error);if(!ctrl.signal.aborted){setSlots(d.seatings||[]);if(d.bookingClosed)setAvailabilityError("Online bookings close the day before. Please call 604-276-7800 for same-day availability.")}}catch(e){if(!ctrl.signal.aborted)setAvailabilityError(e instanceof Error?e.message:"Unable to load times")}finally{if(!ctrl.signal.aborted)setLoading(false)}},300);return()=>{clearTimeout(timer);ctrl.abort()}},[date,size,retry])
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(busy||loading||!slots.some(s=>s.time===time&&s.available))return;setBusy(true);setError("");const f=new FormData(e.currentTarget);try{const r=await fetch("/api/holiday",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:f.get("name"),phone:String(f.get("phone")).replace(/\D/g,""),email:f.get("email"),specialRequests:f.get("notes"),website:f.get("website"),partySize:size,reservationDate:date,reservationTime:time})});const d=await r.json();if(!r.ok||!d.success||d.status!=="pending")throw Error(d.error||"Unable to verify your request. Please call us before retrying.");setDone(true)}catch(e){setError(e instanceof Error?e.message:"Please call us to verify your request.")}finally{setBusy(false)}}
 const field="mt-2 block w-full rounded-md border border-espresso/20 bg-white px-3 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
 const selectedDate=new Date(date+"T12:00:00").toLocaleDateString("en-CA",{weekday:"long",month:"long",day:"numeric"})
 return (
  <div className="min-h-screen bg-paper pt-20 text-espresso md:pt-28">
   <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-8">
    <header className="max-w-2xl pb-8">
     <Link href="/holiday" className="text-sm font-semibold text-burgundy underline underline-offset-4">Back to holiday menu</Link>
     <p className="mt-6 font-chinese text-sm text-burgundy">聖誕及新年晚餐訂座</p>
     <h1 className="mt-2 font-tempus text-4xl leading-tight sm:text-5xl">Reserve your holiday dinner</h1>
     <p className="mt-4 text-[15px] leading-relaxed text-espresso/75">December 24, 25, 31 &amp; January 1 · Lobster Set Dinner from $32.95</p>
     <p className="mt-3 text-sm">Shrimp salad, soup, lobster tail main course and dessert. <Link href="/holiday" className="font-semibold text-burgundy underline">See the menu</Link>.</p>
    </header>
    {done ? <section role="status" className="max-w-2xl rounded-md border border-espresso/15 bg-[#FFF9F0] p-6 sm:p-8">
     <h2 className="font-tempus text-3xl">We have your request</h2>
     <p className="mt-3">{size} guests · {selectedDate} · {slots.find(s=>s.time===time)?.label || time}</p>
     <p className="mt-3 leading-relaxed">Your reservation is not yet confirmed. Our staff will review your request and notify you by SMS.</p>
     <p className="mt-2 font-chinese text-sm">訂座尚未確認，我們將以短訊通知您。</p>
     <Link href="/holiday" className="mt-6 inline-block text-sm font-semibold text-burgundy underline">View holiday menu</Link>
    </section> : <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:items-start lg:gap-8">
     <fieldset disabled={busy} className="min-w-0 overflow-hidden rounded-md border border-espresso/15 bg-[#FFF9F0]">
      <section className="border-b border-espresso/10 px-5 py-7 sm:px-8">
       <h2 className="font-tempus text-2xl">Party <span className="font-chinese text-sm text-espresso/60">人數</span></h2>
       <label className="mt-4 block max-w-xs text-sm">Number of guests<select className={field} value={size} onChange={e=>{setSize(Number(e.target.value));setTime("");setSlots([]);setLoading(true)}}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1} {i===0?"guest":"guests"}</option>)}</select></label>
      </section>
      <section className="border-b border-espresso/10 bg-paper/50 px-5 py-7 sm:px-8">
       <h2 className="font-tempus text-2xl">When <span className="font-chinese text-sm text-espresso/60">日期及時間</span></h2>
       <div className="mt-5 grid grid-cols-2 gap-2 xl:grid-cols-4">{dates.map(([v,l,occasion,zh])=><button type="button" key={v} aria-pressed={date===v} onClick={()=>{if(date!==v){setDate(v);setTime("");setSlots([]);setLoading(true)}}} className={"rounded-md border border-espresso/20 px-3 py-3 text-sm "+(date===v?"bg-espresso text-white":"bg-white hover:border-espresso")}><span className="block text-xs opacity-75">{new Date(v+"T12:00:00").toLocaleDateString("en-CA",{weekday:"short"})}</span><span className="block font-semibold">{l}</span><span className="mt-1 block text-xs">{occasion}</span><span lang="zh-Hant" className="block font-chinese text-xs">{zh}</span></button>)}</div>
       <p className="mt-6 text-sm font-medium">Dinner seating · 訂座時間</p>
       {loading?<p role="status" className="mt-3 text-sm text-espresso/70">Checking availability…</p>:<div className="mt-3 grid grid-cols-3 gap-2">{slots.map(s=><button type="button" key={s.time} disabled={!s.available} aria-pressed={time===s.time} onClick={()=>setTime(s.time)} className={"rounded-md border border-espresso/20 px-2 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-45 "+(time===s.time?"bg-espresso text-white":"bg-white")}>{s.label}{!s.available&&<small className="block">Unavailable</small>}</button>)}</div>}
       {availabilityError && <div role="alert" className="mt-3 rounded border border-burgundy/30 bg-white p-3 text-sm"><p>{availabilityError}</p><button type="button" onClick={()=>{setLoading(true);setRetry(v=>v+1)}} className="mt-2 min-h-11 font-semibold text-burgundy underline">Retry availability</button><a href="tel:6042767800" className="ml-4 underline">Call us</a></div>}
       {!loading&&!slots.length&&!availabilityError&&<p className="mt-3 text-sm">No seatings available. Please call us.</p>}
      </section>
      <section className="space-y-5 px-5 py-7 sm:px-8">
       <h2 className="font-tempus text-2xl">Your details <span className="font-chinese text-sm text-espresso/60">聯絡資料</span></h2>
       <label className="block text-sm">Name · 姓名<input className={field} name="name" autoComplete="name" required maxLength={80}/></label>
       <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm">Phone · 電話<input className={field} name="phone" type="tel" autoComplete="tel" required/></label>
        <label className="block text-sm">Email · 電郵<input className={field} name="email" type="email" autoComplete="email" required/></label>
       </div>
       <label className="block text-sm">Special requests · 備註 (optional)<textarea className={field} name="notes" maxLength={500} rows={3}/></label>
       <div hidden><input name="website" tabIndex={-1} autoComplete="off"/></div>
       <div className="rounded-md border border-gold/40 bg-paper p-4 text-sm"><p className="font-semibold">{size} guests · {selectedDate} · {slots.find(s=>s.time===time)?.label || "Select a time"}</p><p className="mt-2">No deposit required. Your request is not confirmed until you receive a confirmation SMS.</p><p lang="zh-Hant" className="mt-1 font-chinese text-xs">毋須訂金，收到確認短訊後方為訂座成功。</p></div>
       {error&&<p role="alert" className="text-sm text-red-800">{error}</p>}
       <button disabled={busy||loading||!slots.some(s=>s.time===time&&s.available)} className="min-h-12 w-full rounded-md bg-espresso px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">{busy?"Sending…":"Send reservation request"}</button>
      </section>
     </fieldset>
     <aside className="rounded-md border border-espresso/15 bg-[#FFF9F0] p-5 lg:sticky lg:top-28">
      <div className="mb-5 border-b border-espresso/15 pb-5"><p className="font-chinese text-sm text-burgundy" lang="zh-Hant">龍蝦晚餐套餐</p><h2 className="mt-1 font-tempus text-2xl">Lobster Set Dinner</h2><p className="mt-1 font-semibold text-burgundy">From $32.95 per set</p><p className="mt-3 text-sm leading-relaxed">Shrimp salad, choice of soup, lobster tail combination main course and complimentary dessert. À la carte dishes also available.</p><Link href="/holiday" className="mt-3 inline-block min-h-11 text-sm font-semibold text-burgundy underline">Explore the holiday menu</Link></div>
      <h2 className="font-tempus text-2xl">Your reservation</h2>
      <dl className="mt-4 space-y-3 border-y border-espresso/10 py-4 text-sm">
       <div className="flex justify-between gap-3"><dt>Date</dt><dd className="text-right font-medium">{selectedDate}</dd></div>
       <div className="flex justify-between gap-3"><dt>Guests</dt><dd>{size}</dd></div>
       <div className="flex justify-between gap-3"><dt>Time</dt><dd>{slots.find(s=>s.time===time)?.label || "Select a time"}</dd></div>
      </dl>
      <p className="mt-4 text-sm leading-relaxed">Holiday dinner menu only. No deposit required. Same-day requests are accepted on January 1, subject to availability.</p>
      <p className="mt-3 text-sm font-medium">Your table is not confirmed until you receive a confirmation SMS.</p>
      <p className="mt-2 font-chinese text-xs leading-relaxed text-espresso/75">只供應節日晚餐餐牌，毋須訂金。元旦當日可視乎供應情況接受即日訂座，須收到確認短訊方為訂座成功。</p>
      <Link href="/holiday" className="mt-5 block text-sm font-semibold text-burgundy underline underline-offset-4">View holiday menu</Link>
      <a href="tel:6042767800" className="mt-3 block text-sm underline underline-offset-4">Call us · (604) 276-7800</a>
     </aside>
    </form>}
   </div>
  </div>
 )
}
