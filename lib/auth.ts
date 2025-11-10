// Simple authentication utilities for patient login/signup
import { db } from "./db"

export async function authenticatePatient(email: string, password: string) {
  console.log("[v0] Authenticating patient:", email)

  const patient = db.getPatientByEmail(email)

  console.log("[v0] Patient found:", patient ? "YES" : "NO")

  if (!patient) {
    console.log(
      "[v0] All registered emails:",
      db.getPatients().map((p) => p.email),
    )
    return { success: false, error: "Invalid credentials" }
  }

  // In production, use bcrypt to compare hashed passwords
  console.log("[v0] Comparing passwords - provided:", password, "stored:", patient.password)

  if (patient.password !== password) {
    return { success: false, error: "Invalid credentials" }
  }

  // Return patient without password
  const { password: _, ...patientData } = patient
  return { success: true, patient: patientData }
}

export async function registerPatient(data: {
  email: string
  password: string
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  phone: string
  address: string
  bloodType: string
  emergencyContactName: string
  emergencyContactRelationship: string
  emergencyContactPhone: string
}) {
  // Check if email already exists
  const existing = db.getPatientByEmail(data.email)
  if (existing) {
    return { success: false, error: "Email already registered" }
  }

  // Create new patient
  const patient = db.createPatient({
    email: data.email,
    password: data.password, // In production, hash this with bcrypt
    firstName: data.firstName,
    lastName: data.lastName,
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    phone: data.phone,
    address: data.address,
    bloodType: data.bloodType,
    allergies: [],
    medicalConditions: [],
    emergencyContact: {
      name: data.emergencyContactName,
      relationship: data.emergencyContactRelationship,
      phone: data.emergencyContactPhone,
    },
  })

  // Return patient without password
  const { password: _, ...patientData } = patient
  return { success: true, patient: patientData }
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null

  let userStr = sessionStorage.getItem("currentUser")
  if (!userStr) {
    userStr = localStorage.getItem("currentPatient")
  }

  if (!userStr) return null

  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}
