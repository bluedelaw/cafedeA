import { NextRequest, NextResponse } from "next/server"

const endpoint = "https://cafedeawaitlist.vercel.app/api/guest-reservation"
const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" }

async function forward(request: NextRequest, method: "GET" | "PATCH") {
  try {
    const url = new URL(endpoint)
    let body: string | undefined
    if (method === "GET") {
      const token = request.nextUrl.searchParams.get("token") || ""
      if (!token || token.length > 2048) return NextResponse.json({error:"A secure reservation link is required."},{status:401,headers})
      for (const key of ["token","date","partySize","view"]) {
        const value = request.nextUrl.searchParams.get(key)
        if (value) url.searchParams.set(key,value)
      }
    } else {
      if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({error:"Invalid origin."},{status:403,headers})
      body = await request.text()
      if (body.length > 8192) return NextResponse.json({error:"Request too large."},{status:413,headers})
    }
    const response = await fetch(url,{method,body,headers:{"Content-Type":"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)})
    const data = await response.json()
    return NextResponse.json(data,{status:response.status,headers})
  } catch {
    return NextResponse.json({error:"Reservation service temporarily unavailable. Please call 604-276-7800."},{status:503,headers})
  }
}
export const GET = (request: NextRequest) => forward(request,"GET")
export const PATCH = (request: NextRequest) => forward(request,"PATCH")
