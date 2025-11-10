import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const patients = db.getPatients()
    console.log("[v0] GET /api/patients - Total patients in database:", patients.length)
    console.log(
      "[v0] Patient IDs:",
      patients.map((p) => p.id),
    )
    // Remove passwords from response
    const sanitizedPatients = patients.map(({ password, ...patient }) => patient)
    return NextResponse.json(sanitizedPatients)
  } catch (error) {
    console.error("[v0] Get patients error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const patient = db.createPatient(body)
    const { password, ...sanitizedPatient } = patient
    return NextResponse.json(sanitizedPatient, { status: 201 })
  } catch (error) {
    console.error("[v0] Create patient error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
