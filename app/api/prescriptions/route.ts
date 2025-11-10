import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const patientId = searchParams.get("patientId")

    const prescriptions = db.getPrescriptions(patientId || undefined)
    return NextResponse.json(prescriptions)
  } catch (error) {
    console.error("[v0] Get prescriptions error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const prescription = db.createPrescription(body)
    return NextResponse.json(prescription, { status: 201 })
  } catch (error) {
    console.error("[v0] Create prescription error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
