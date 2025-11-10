import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const data = await request.json()

    // Sync patients from client to server
    if (data.patients && Array.isArray(data.patients)) {
      for (const patient of data.patients) {
        // Check if patient already exists
        const existing = db.getPatient(patient.id)
        if (!existing) {
          // Manually add to server database
          db.createPatient({
            email: patient.email,
            password: patient.password,
            firstName: patient.firstName,
            lastName: patient.lastName,
            dateOfBirth: patient.dateOfBirth,
            gender: patient.gender,
            phone: patient.phone,
            address: patient.address,
            bloodType: patient.bloodType,
            allergies: patient.allergies,
            medicalConditions: patient.medicalConditions,
            emergencyContact: patient.emergencyContact,
          })
        }
      }
    }

    console.log("[v0] Synced data from client. Total patients:", db.getPatients().length)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Sync error:", error)
    return NextResponse.json({ error: "Sync failed" }, { status: 500 })
  }
}

export async function GET() {
  try {
    // Return all server data to client
    const data = {
      patients: db.getPatients(),
      appointments: db.getAppointments(),
      prescriptions: db.getPrescriptions(),
      medicalRecords: db.getMedicalRecords(),
      labResults: db.getLabResults(),
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Get sync data error:", error)
    return NextResponse.json({ error: "Failed to get data" }, { status: 500 })
  }
}
