import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { HOLIDAY_CAMPAIGN, isHolidayPromotionActive } from "@/lib/holiday-campaign"
const dates=HOLIDAY_CAMPAIGN.dates
function campaignClosed() {
 return NextResponse.json({error:"Holiday reservations are closed. Please visit our regular reservations page.",bookingClosed:true},{status:410,headers:{"Cache-Control":"no-store"}})
}
const times=["18:00","19:30","20:30"]
const schema=z.object({name:z.string().trim().min(1).max(80),phone:z.string().regex(/^\d{10}$/),email:z.string().email().max(254),partySize:z.number().int().min(1).max(12),reservationDate:z.string().refine(v=>dates.includes(v)),reservationTime:z.string().refine(v=>times.includes(v)),specialRequests:z.string().max(500).optional(),website:z.string().max(200).optional()})
async function proxy(path:string,body?:unknown){
 const url=process.env.HOLIDAY_WAITLIST_API_URL
 const secret=process.env.WEBSITE_RESERVATION_SECRET
 if(!url||!secret)return NextResponse.json({error:"Online holiday reservations are temporarily unavailable. Please call 604-276-7800."},{status:503})
 try{const r=await fetch(url.replace(/\/$/,"")+path,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+secret,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,cache:"no-store",signal:AbortSignal.timeout(12000)})
 const data=await r.json()
 if(!r.ok)return NextResponse.json({error:r.status>=500||r.status===401?"Reservation service unavailable. Please call 604-276-7800.":data.error||"Please try again."},{status:r.status===401?503:r.status})
 return NextResponse.json(body?{success:data.success===true,status:data.status}:{seatings:data.seatings,bookingClosed:data.bookingClosed===true},{headers:{"Cache-Control":"no-store"}})
 }catch{return NextResponse.json({error:"Reservation service unavailable. Please call 604-276-7800."},{status:503})}
}
export async function GET(req:NextRequest){if(!isHolidayPromotionActive())return campaignClosed();const date=req.nextUrl.searchParams.get("date")||"";const partySize=Number(req.nextUrl.searchParams.get("partySize"));if(!dates.includes(date)||!Number.isInteger(partySize)||partySize<1||partySize>12)return NextResponse.json({error:"Invalid date or party size"},{status:400});return proxy("/api/public-events?"+new URLSearchParams({date,partySize:String(partySize)}))}
export async function POST(req:NextRequest){if(!isHolidayPromotionActive())return campaignClosed();const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Please check your reservation details."},{status:400});if(parsed.data.website)return NextResponse.json({success:true,status:"pending"});return proxy("/api/public-reservations",{...parsed.data,eventId:"holiday-2026"})}
