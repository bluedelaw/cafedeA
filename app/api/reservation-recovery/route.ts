import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
const schema=z.object({email:z.string().trim().email().max(120),phone:z.string().regex(/^\d{10}$/),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),website:z.string().max(200).optional()})
export async function POST(req:NextRequest){
 const headers={"Cache-Control":"no-store"}
 const reply=(status:number,success=false)=>NextResponse.json({success},{status,headers})
 if(req.headers.get("origin")!==req.nextUrl.origin)return reply(403)
 const body=await req.text()
 if(body.length>2048)return reply(400)
 let raw:unknown
 try{raw=JSON.parse(body)}catch{return reply(400)}
 const parsed=schema.safeParse(raw)
 if(!parsed.success)return reply(400)
 if(parsed.data.website)return reply(200,true)
 const secret=process.env.WEBSITE_RESERVATION_SECRET
 const base=process.env.HOLIDAY_WAITLIST_API_URL
 if(!secret||!base)return reply(503)
 try{
  const response=await fetch(base.replace(/\/$/,"")+"/api/reservation-recovery",{method:"POST",headers:{Authorization:"Bearer "+secret,"Content-Type":"application/json"},body:JSON.stringify(parsed.data),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)})
  return response.ok?reply(200,true):reply(response.status===429?429:503)
 }catch{return reply(503)}
}
