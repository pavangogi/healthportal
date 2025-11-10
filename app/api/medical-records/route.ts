import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const patientId = searchParams.get("patientId")

    const records = db.getMedicalRecords(patientId || undefined)
    return NextResponse.json(records)
  } catch (error) {
    console.error("[v0] Get medical records error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const record = db.createMedicalRecord(body)
    return NextResponse.json(record, { status: 201 })
  } catch (error) {
    console.error("[v0] Create medical record error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
