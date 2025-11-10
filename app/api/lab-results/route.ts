import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const patientId = searchParams.get("patientId")

    const results = db.getLabResults(patientId || undefined)
    return NextResponse.json(results)
  } catch (error) {
    console.error("[v0] Get lab results error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = db.createLabResult(body)
    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error("[v0] Create lab result error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
