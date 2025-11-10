// Client-side database persistence using localStorage
import type { Patient, Appointment, Prescription, MedicalRecord, LabResult } from "./db"

const DB_KEY = "emr_database"

export type ClientDatabase = {
  patients: Patient[]
  appointments: Appointment[]
  prescriptions: Prescription[]
  medicalRecords: MedicalRecord[]
  labResults: LabResult[]
}

export function getClientDB(): ClientDatabase | null {
  if (typeof window === "undefined") return null
  const data = localStorage.getItem(DB_KEY)
  return data ? JSON.parse(data) : null
}

export function setClientDB(db: ClientDatabase) {
  if (typeof window === "undefined") return
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

export function syncToServer(db: ClientDatabase) {
  // Send to server to sync
  fetch("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(db),
  }).catch(console.error)
}
