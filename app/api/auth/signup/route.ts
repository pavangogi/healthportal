import { type NextRequest, NextResponse } from "next/server"
import { registerPatient } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    console.log("[v0] Signup attempt for email:", body.email)

    const result = await registerPatient(body)

    if (!result.success) {
      console.log("[v0] Signup failed:", result.error)
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    console.log("[v0] Signup successful, patient created:", result.patient.id, result.patient.email)

    return NextResponse.json({ patient: result.patient })
  } catch (error) {
    console.error("[v0] Signup error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    console.error("[v0] Error details:", errorMessage)
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
