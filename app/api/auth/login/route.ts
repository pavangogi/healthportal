import { type NextRequest, NextResponse } from "next/server"
import { authenticatePatient } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    console.log("[v0] Login attempt for email:", email)

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const clientDB = body.clientDB
    console.log("[v0] clientDB received:", clientDB ? "YES" : "NO")
    console.log("[v0] clientDB.patients exists:", clientDB?.patients ? "YES" : "NO")
    console.log("[v0] clientDB.patients length:", clientDB?.patients?.length || 0)

    if (clientDB?.patients) {
      console.log(
        "[v0] All patient emails in clientDB:",
        clientDB.patients.map((p: any) => p.email),
      )

      const patient = clientDB.patients.find((p: any) => p.email === email)
      console.log("[v0] Patient found by email:", patient ? "YES" : "NO")

      if (patient) {
        console.log("[v0] Patient object keys:", Object.keys(patient))
        console.log("[v0] Patient has password field:", "password" in patient)
        console.log("[v0] Password value:", patient.password)
        console.log("[v0] Entered password:", password)
        console.log("[v0] Passwords match:", patient.password === password)

        if (patient.password && patient.password === password) {
          console.log("[v0] Password match SUCCESS - logging in")
          const { password: _, ...patientData } = patient
          const patientWithId = { ...patientData, patientId: patientData.id }
          return NextResponse.json({ patient: patientWithId })
        } else {
          console.log("[v0] Password match FAILED")
        }
      }
    }

    const result = await authenticatePatient(email, password)

    console.log("[v0] Authentication result:", result.success ? "SUCCESS" : "FAILED", result.error || "")

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 })
    }

    const patientWithId = { ...result.patient, patientId: result.patient.id }

    return NextResponse.json({ patient: patientWithId })
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
