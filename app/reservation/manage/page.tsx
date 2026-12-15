"use client"
import { useEffect, useState } from "react"

type Reservation = {name:string;partySize:number;reservationDate:string;reservationTime:string;timeLabel:string;status:string;holiday?:boolean;canChange:boolean;canReschedule?:boolean;specialRequests?:string}
export default function ManageReservation(){
 const [token,setToken]=useState("")
 const [reservation,setReservation]=useState<Reservation|null>(null)
 const [busy,setBusy]=useState(true)
 const [error,setError]=useState("")
 const [recovery,setRecovery]=useState(false)
 const [recoverySent,setRecoverySent]=useState(false)
 const [retryAt,setRetryAt]=useState(0)
 const [secondsLeft,setSecondsLeft]=useState(0)
 useEffect(()=>{
  if(!retryAt)return
  const tick=()=>setSecondsLeft(Math.max(0,Math.ceil((retryAt-Date.now())/1000)))
  tick();const timer=window.setInterval(tick,1000)
  return ()=>window.clearInterval(timer)
 },[retryAt])
 const [email,setEmail]=useState("")
 const [phone,setPhone]=useState("")
 const [recoveryDate,setRecoveryDate]=useState("")
 const [website,setWebsite]=useState("")
 const [editing,setEditing]=useState(false)
 const [date,setDate]=useState("")
 const [size,setSize]=useState(2)
 const [time,setTime]=useState("")
 const [notes,setNotes]=useState("")
 const [slots,setSlots]=useState<{time:string;label:string;available:boolean}[]>([])
 const [checked,setChecked]=useState(false)
 const [zh,setZh]=useState(false)
 const t=(en:string,ch:string)=>zh?ch:en
 async function load(key:string,cancel=false){
  setBusy(true);setError("")
  try{
   const response=await fetch("/api/guest-reservation"+(cancel?"":"?"+new URLSearchParams({token:key,view:"summary"})),cancel?{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:key,action:"cancel"})}:{cache:"no-store"})
   const data=await response.json()
   if(!response.ok||!data.reservation) throw new Error("Request failed")
   setReservation(data.reservation)
  }catch{setError("Unable to retrieve or update your reservation. Please refresh or call us.")}
  finally{setBusy(false)}
 }
 useEffect(()=>{
  const key=new URLSearchParams(window.location.search).get("token")||""
  setToken(key)
  if(key) void load(key)
  else setBusy(false)
 },[])
 async function recover(){
  if(busy||Date.now()<retryAt)return
  setBusy(true);setError("")
  try{
   const response=await fetch("/api/reservation-recovery",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,phone:phone.replace(/\D/g,""),date:recoveryDate,website})})
   if(!response.ok)throw Error(response.status===429?"Too many requests. Please try again later.":"Unable to request a link. Please try again or call us.")
   setRetryAt(Date.now()+60000);setSecondsLeft(60);setRecoverySent(true)
  }catch(e){setError(e instanceof Error?e.message:"Unable to request a link.")}
  finally{setBusy(false)}
 }
 async function checkSlots(){
  setBusy(true);setError("");setChecked(false)
  try{
   const response=await fetch("/api/guest-reservation?"+new URLSearchParams({token,date,partySize:String(size)}),{cache:"no-store"})
   const data=await response.json()
   if(!response.ok||!Array.isArray(data.slots))throw Error()
   setSlots(data.slots);setChecked(true)
  }catch{setError("Unable to check availability. Please try again.")}
  finally{setBusy(false)}
 }
 async function save(){
  setBusy(true);setError("")
  try{
   const response=await fetch("/api/guest-reservation",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({token,action:"update",reservationDate:date,reservationTime:time,partySize:size,specialRequests:notes})})
   const data=await response.json()
   if(!response.ok||!data.reservation)throw Error(typeof data.error==="string"?data.error:"Unable to save changes.")
   setReservation(data.reservation);setEditing(false)
  }catch(e){setError(e instanceof Error?e.message:"Unable to save changes.")}
  finally{setBusy(false)}
 }
 function addCalendar(){
  if(!reservation||reservation.status!=="confirmed")return
  const date=reservation.reservationDate.replace(/-/g,"")
  const time=reservation.reservationTime.replace(":","")
  if(!/^\d{8}$/.test(date)||!/^\d{4}$/.test(time))return
  const contents=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Cafe de A//Reservation//EN","BEGIN:VEVENT","UID:"+crypto.randomUUID()+"@cafedea.ca","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""),"DTSTART;TZID=America/Vancouver:"+date+"T"+time+"00","SUMMARY:Cafe de A reservation","LOCATION:Cafe de A\\, Richmond BC","END:VEVENT","END:VCALENDAR",""].join("\r\n")
  const url=URL.createObjectURL(new Blob([contents],{type:"text/calendar;charset=utf-8"}))
  const anchor=document.createElement("a");anchor.href=url;anchor.download="cafe-de-a-reservation.ics";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 const statuses:Record<string,[string,string]>={pending:["Pending confirmation","尚未確認"],confirmed:["Confirmed","已確認"],cancelled:["Cancelled","已取消"],declined:["Declined","未能接受"],seated:["Seated","已入座"],"no-show":["No-show","未有到場"]}
 return <main className="min-h-screen bg-[#F7F0E3] px-4 pb-16 pt-28 text-[#302117]"><section className="mx-auto max-w-xl">
 <div className="flex justify-end"><button className="min-h-11 underline" onClick={()=>setZh(!zh)}>{zh?"English":"繁體中文"}</button></div>
 <p className="text-sm uppercase tracking-widest text-[#852638]">Café de A</p>
 <h1 className="mb-6 text-3xl font-semibold">{t("Your reservation","您的訂座")}</h1>
 <div className="space-y-5 rounded-xl border border-[#302117]/20 bg-[#FFF9F0] p-6">
 {busy&&<p role="status">{t("Loading…","處理中…")}</p>}
 {error&&<p role="alert" className="text-red-800">{zh?"未能查閱或更新訂座，請重新整理或致電本店。":error}</p>}
 {!token&&<p>{t("Open the secure link in your reservation message, or call us for assistance.","請使用訂座訊息內的專屬連結，或致電本店查詢。")}</p>}
 {!busy&&!reservation&&!recovery&&<button disabled={busy} className="min-h-12 w-full rounded-md bg-[#302117] text-white" onClick={()=>{setToken("");setError("");setRecovery(true);window.history.replaceState(null,"",window.location.pathname)}}>{t("Find my reservation","尋回訂座")}</button>}
 {!token&&recovery&&(recoverySent?<div className="space-y-4"><p role="status">{t("If your details match an active reservation, a secure link will be sent to your email. Delivery may take a few minutes. Please check your junk folder too.","如資料與有效訂座相符，我們會將專屬連結發送至您的電郵。收件或需數分鐘，請同時查看垃圾郵件。")}</p><button disabled={busy||secondsLeft>0} className="min-h-12 w-full rounded border disabled:opacity-50" onClick={()=>void recover()}>{secondsLeft>0?t(`Resend in ${secondsLeft}s`,`${secondsLeft} 秒後可重新發送`):t("Resend secure link","重新發送專屬連結")}</button><button disabled={busy||secondsLeft>0} className="min-h-11 underline disabled:opacity-50" onClick={()=>{setRecoverySent(false);setError("")}}>{t("Change details","更改資料")}</button></div>:<form className="space-y-4" onSubmit={e=>{e.preventDefault();void recover()}}>
 <p>{t("Enter the details used when booking.","請輸入訂座時所用的資料。")}</p>
 <label className="block">{t("Email","電郵")}<input required type="email" autoComplete="email" maxLength={120} value={email} onChange={e=>setEmail(e.target.value)} className="block min-h-12 w-full rounded border bg-white p-2"/></label>
 <label className="block">{t("Phone number","電話號碼")}<input required type="tel" autoComplete="tel-national" maxLength={20} value={phone} onChange={e=>setPhone(e.target.value)} className="block min-h-12 w-full rounded border bg-white p-2"/></label>
 <label className="block">{t("Reservation date","訂座日期")}<input required type="date" value={recoveryDate} onChange={e=>setRecoveryDate(e.target.value)} className="block min-h-12 w-full rounded border bg-white p-2"/></label>
 <div className="hidden" aria-hidden="true"><input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></div>
 <button disabled={busy||secondsLeft>0||phone.replace(/\D/g,"").length!==10} className="min-h-12 w-full rounded bg-[#302117] text-white disabled:opacity-50" type="submit">{t("Email me a secure link","發送專屬連結至電郵")}</button>
 <button type="button" disabled={busy} className="min-h-11 underline" onClick={()=>{setRecovery(false);setError("")}}>{t("Back","返回")}</button>
 </form>)}
 {reservation&&<>
 <p className="font-semibold text-[#852638]">{reservation.holiday?t("Holiday dinner","節日晚餐"):t("Table reservation","餐廳訂座")}</p>
 <p className="text-xl font-semibold">{(statuses[reservation.status]||[reservation.status,reservation.status])[zh?1:0]}</p>
 {reservation.status==="pending"&&<p>{t("Your table is not yet confirmed. Please wait for our confirmation.","您的訂座尚未確認，請等候本店通知。")}</p>}
 <dl className="grid grid-cols-2 gap-4 border-y border-[#302117]/20 py-5">
 {[[t("Name","姓名"),reservation.name],[t("Guests","人數"),reservation.partySize],[t("Date","日期"),reservation.reservationDate],[t("Time","時間"),reservation.timeLabel||reservation.reservationTime]].map(([label,value])=><div key={label}><dt className="text-sm opacity-75">{label}</dt><dd className="font-medium">{value}</dd></div>)}
 </dl>
 {reservation.specialRequests&&<p className="whitespace-pre-wrap">{t("Notes","備註")}: {reservation.specialRequests}</p>}
 {reservation.status==="confirmed"&&<button className="min-h-12 w-full rounded-md border border-[#302117]/30" onClick={addCalendar}>{t("Add to calendar","加入行事曆")}</button>}
 {reservation.holiday&&<a className="block underline" href="/holiday">{t("View holiday menu","查看節日餐牌")}</a>}
 {!reservation.holiday&&reservation.canChange&&!editing&&<button disabled={busy} className="min-h-12 w-full rounded-md border" onClick={()=>{setDate(reservation.reservationDate);setSize(reservation.partySize);setTime(reservation.reservationTime);setNotes(reservation.specialRequests||"");setChecked(false);setSlots([]);setEditing(true)}}>{t("Modify reservation","更改訂座")}</button>}
 {editing&&!reservation.holiday&&reservation.canChange&&<fieldset disabled={busy} className="space-y-4 border-t pt-4">
 {reservation.canReschedule&&<>
 <label className="block">{t("Date","日期")}<input type="date" value={date} onChange={e=>{setDate(e.target.value);setChecked(false)}} className="block min-h-12 w-full rounded border bg-white p-2"/></label>
 <label className="block">{t("Guests","人數")}<input type="number" min={1} max={12} value={size} onChange={e=>{setSize(Number(e.target.value));setChecked(false)}} className="block min-h-12 w-full rounded border bg-white p-2"/></label>
 <button disabled={!date||!Number.isInteger(size)||size<1||size>12} className="min-h-12 w-full rounded border" onClick={()=>void checkSlots()}>{t("Check available times","查詢可訂座時間")}</button>
 {checked&&<label className="block">{t("Time","時間")}<select value={time} onChange={e=>setTime(e.target.value)} className="block min-h-12 w-full rounded border bg-white p-2"><option value="">{t("Select a time","選擇時間")}</option>{slots.filter(s=>s.available).map(s=><option key={s.time} value={s.time}>{s.label}</option>)}</select></label>}
 </>}
 <label className="block">{t("Notes","備註")}<textarea maxLength={500} value={notes} onChange={e=>setNotes(e.target.value)} className="block w-full rounded border bg-white p-2"/></label>
 <button disabled={Boolean(reservation.canReschedule&&(date!==reservation.reservationDate||size!==reservation.partySize||time!==reservation.reservationTime)&&(!checked||!slots.some(s=>s.available&&s.time===time)))} className="min-h-12 w-full rounded bg-[#302117] text-white disabled:opacity-50" onClick={()=>void save()}>{t("Save changes","儲存更改")}</button>
 <button className="min-h-11 underline" onClick={()=>setEditing(false)}>{t("Discard changes","放棄更改")}</button>
 </fieldset>}
 {reservation.canChange&&!editing&&<button disabled={busy} className="min-h-12 w-full rounded-md border border-[#852638] text-[#852638] disabled:opacity-50" onClick={()=>{if(window.confirm(t("Cancel this reservation?","確定取消訂座？")))void load(token,true)}}>{t("Cancel reservation","取消訂座")}</button>}
 </>}
 {token&&!editing&&<button disabled={busy} className="min-h-12 w-full rounded-md bg-[#302117] text-white disabled:opacity-50" onClick={()=>void load(token)}>{t("Refresh status","更新訂座狀態")}</button>}
 <p className="text-sm">{t("Need assistance?","如需協助，請致電")} <a className="underline" href="tel:+16042767800">604-276-7800</a></p>
 </div></section></main>
}
