import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const patient = db.getPatient(id)

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 })
    }

    const { password, ...sanitizedPatient } = patient
    return NextResponse.json(sanitizedPatient)
  } catch (error) {
    console.error("[v0] Get patient error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const patient = db.updatePatient(id, body)

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 })
    }

    const { password, ...sanitizedPatient } = patient
    return NextResponse.json(sanitizedPatient)
  } catch (error) {
    console.error("[v0] Update patient error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const deleted = db.deletePatient(id)

    if (!deleted) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete patient error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
