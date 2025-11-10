// In-memory database for storing all application data
export type Patient = {
  id: string
  email: string
  password: string // In production, this should be hashed
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  phone: string
  address: string
  bloodType: string
  allergies: string[]
  medicalConditions: string[]
  emergencyContact: {
    name: string
    relationship: string
    phone: string
  }
  createdAt: string
}

export type Appointment = {
  id: string
  patientId: string
  provider: string
  datetime: string
  repeat: "none" | "weekly" | "monthly"
  status: "scheduled" | "completed" | "cancelled"
  ended?: boolean
  createdAt: string
}

export type Prescription = {
  id: string
  patientId: string
  medication: string
  dosage: string
  quantity: number
  refillOn: string
  refillSchedule: "weekly" | "monthly"
  prescribedBy: string
  status: "active" | "completed" | "cancelled"
  createdAt: string
}

export type MedicalRecord = {
  id: string
  patientId: string
  date: string
  visitType: string
  provider: string
  diagnosis: string
  symptoms: string[]
  treatment: string
  vitals: {
    bloodPressure: string
    heartRate: string
    temperature: string
    weight: string
    height: string
  }
  notes: string
  createdAt: string
}

export type LabResult = {
  id: string
  patientId: string
  testName: string
  date: string
  orderedBy: string
  status: "pending" | "completed" | "reviewed"
  results: {
    component: string
    value: string
    range: string
    status: "normal" | "abnormal" | "critical"
  }[]
  notes?: string
  createdAt: string
}

// Medications and dosages
export const MEDICATIONS = ["Diovan", "Lexapro", "Metformin", "Ozempic", "Prozac", "Seroquel", "Tegretol"]

export const DOSAGES = ["1mg", "2mg", "3mg", "5mg", "10mg", "25mg", "50mg", "100mg", "250mg", "500mg", "1000mg"]

export const REFILL_SCHEDULES = ["weekly", "monthly"]

// In-memory storage
class InMemoryDatabase {
  private patients: Map<string, Patient> = new Map()
  private appointments: Map<string, Appointment> = new Map()
  private prescriptions: Map<string, Prescription> = new Map()
  private medicalRecords: Map<string, MedicalRecord> = new Map()
  private labResults: Map<string, LabResult> = new Map()

  constructor() {
    this.seedData()
  }

  // Patients
  getPatients() {
    return Array.from(this.patients.values())
  }

  getPatient(id: string) {
    return this.patients.get(id)
  }

  getPatientByEmail(email: string) {
    return Array.from(this.patients.values()).find((p) => p.email === email)
  }

  createPatient(patient: Omit<Patient, "id" | "createdAt">) {
    const id = `PAT${Date.now()}`
    const newPatient: Patient = {
      ...patient,
      id,
      createdAt: new Date().toISOString(),
    }
    this.patients.set(id, newPatient)
    console.log("[v0] Patient created in database. Total patients now:", this.patients.size)
    console.log("[v0] All patient IDs:", Array.from(this.patients.keys()))
    return newPatient
  }

  updatePatient(id: string, updates: Partial<Patient>) {
    const patient = this.patients.get(id)
    if (!patient) return null
    const updated = { ...patient, ...updates }
    this.patients.set(id, updated)
    return updated
  }

  deletePatient(id: string) {
    const result = this.patients.delete(id)
    return result
  }

  // Appointments
  getAppointments(patientId?: string) {
    const appointments = Array.from(this.appointments.values())
    return patientId ? appointments.filter((a) => a.patientId === patientId) : appointments
  }

  getAppointment(id: string) {
    return this.appointments.get(id)
  }

  createAppointment(appointment: Omit<Appointment, "id" | "createdAt">) {
    const id = `APT${Date.now()}`
    const newAppointment: Appointment = {
      ...appointment,
      id,
      createdAt: new Date().toISOString(),
    }
    this.appointments.set(id, newAppointment)
    return newAppointment
  }

  updateAppointment(id: string, updates: Partial<Appointment>) {
    const appointment = this.appointments.get(id)
    if (!appointment) return null
    const updated = { ...appointment, ...updates }
    this.appointments.set(id, updated)
    return updated
  }

  deleteAppointment(id: string) {
    const result = this.appointments.delete(id)
    return result
  }

  // Prescriptions
  getPrescriptions(patientId?: string) {
    const prescriptions = Array.from(this.prescriptions.values())
    return patientId ? prescriptions.filter((p) => p.patientId === patientId) : prescriptions
  }

  getPrescription(id: string) {
    return this.prescriptions.get(id)
  }

  createPrescription(prescription: Omit<Prescription, "id" | "createdAt">) {
    const id = `RX${Date.now()}`
    const newPrescription: Prescription = {
      ...prescription,
      id,
      createdAt: new Date().toISOString(),
    }
    this.prescriptions.set(id, newPrescription)
    return newPrescription
  }

  updatePrescription(id: string, updates: Partial<Prescription>) {
    const prescription = this.prescriptions.get(id)
    if (!prescription) return null
    const updated = { ...prescription, ...updates }
    this.prescriptions.set(id, updated)
    return updated
  }

  deletePrescription(id: string) {
    const result = this.prescriptions.delete(id)
    return result
  }

  // Medical Records
  getMedicalRecords(patientId?: string) {
    const records = Array.from(this.medicalRecords.values())
    return patientId ? records.filter((r) => r.patientId === patientId) : records
  }

  getMedicalRecord(id: string) {
    return this.medicalRecords.get(id)
  }

  createMedicalRecord(record: Omit<MedicalRecord, "id" | "createdAt">) {
    const id = `MR${Date.now()}`
    const newRecord: MedicalRecord = {
      ...record,
      id,
      createdAt: new Date().toISOString(),
    }
    this.medicalRecords.set(id, newRecord)
    return newRecord
  }

  // Lab Results
  getLabResults(patientId?: string) {
    const results = Array.from(this.labResults.values())
    return patientId ? results.filter((r) => r.patientId === patientId) : results
  }

  getLabResult(id: string) {
    return this.labResults.get(id)
  }

  createLabResult(result: Omit<LabResult, "id" | "createdAt">) {
    const id = `LAB${Date.now()}`
    const newResult: LabResult = {
      ...result,
      id,
      createdAt: new Date().toISOString(),
    }
    this.labResults.set(id, newResult)
    return newResult
  }

  updateLabResult(id: string, updates: Partial<LabResult>) {
    const result = this.labResults.get(id)
    if (!result) return null
    const updated = { ...result, ...updates }
    this.labResults.set(id, updated)
    return updated
  }

  deleteLabResult(id: string) {
    return this.labResults.delete(id)
  }

  private seedData() {
    // Seed initial patient data
    const patient1: Patient = {
      id: "PAT001",
      email: "john.doe@example.com",
      password: "password123", // In production, hash this
      firstName: "John",
      lastName: "Doe",
      dateOfBirth: "1985-03-15",
      gender: "Male",
      phone: "(555) 123-4567",
      address: "123 Main St, Springfield, IL 62701",
      bloodType: "O+",
      allergies: ["Penicillin", "Peanuts"],
      medicalConditions: ["Hypertension", "Type 2 Diabetes"],
      emergencyContact: {
        name: "Jane Doe",
        relationship: "Spouse",
        phone: "(555) 123-4568",
      },
      createdAt: "2024-01-15T00:00:00.000Z",
    }
    this.patients.set(patient1.id, patient1)

    // Seed additional patients
    const patient2: Patient = {
      id: "PAT002",
      email: "sarah.smith@example.com",
      password: "password123",
      firstName: "Sarah",
      lastName: "Smith",
      dateOfBirth: "1990-07-22",
      gender: "Female",
      phone: "(555) 234-5678",
      address: "456 Oak Ave, Springfield, IL 62702",
      bloodType: "A+",
      allergies: ["Latex"],
      medicalConditions: ["Asthma"],
      emergencyContact: {
        name: "Mike Smith",
        relationship: "Brother",
        phone: "(555) 234-5679",
      },
      createdAt: "2024-02-01T00:00:00.000Z",
    }
    this.patients.set(patient2.id, patient2)

    // Seed appointments
    const apt1: Appointment = {
      id: "APT001",
      patientId: "PAT001",
      provider: "Dr. Michael Chen",
      datetime: "2025-01-15T10:00:00",
      repeat: "none",
      status: "scheduled",
      createdAt: "2025-01-01T00:00:00.000Z",
    }
    this.appointments.set(apt1.id, apt1)

    // Seed prescriptions
    const rx1: Prescription = {
      id: "RX001",
      patientId: "PAT001",
      medication: "Lisinopril",
      dosage: "10mg",
      quantity: 30,
      refillOn: "2025-01-15",
      refillSchedule: "monthly",
      prescribedBy: "Dr. Michael Chen",
      status: "active",
      createdAt: "2024-12-01T00:00:00.000Z",
    }
    this.prescriptions.set(rx1.id, rx1)

    // Seed medical records
    const mr1: MedicalRecord = {
      id: "MR001",
      patientId: "PAT001",
      date: "2024-12-01",
      visitType: "Follow-up",
      provider: "Dr. Michael Chen",
      diagnosis: "Hypertension - Controlled",
      symptoms: ["No symptoms reported"],
      treatment: "Continue current medication",
      vitals: {
        bloodPressure: "128/82",
        heartRate: "72",
        temperature: "98.6°F",
        weight: "180 lbs",
        height: "5'10\"",
      },
      notes: "Patient reports good adherence to medication. Blood pressure well controlled.",
      createdAt: "2024-12-01T00:00:00.000Z",
    }
    this.medicalRecords.set(mr1.id, mr1)

    // Seed lab results
    const lab1: LabResult = {
      id: "LAB001",
      patientId: "PAT001",
      testName: "Complete Blood Count (CBC)",
      date: "2024-12-15",
      orderedBy: "Dr. Michael Chen",
      status: "completed",
      results: [
        { component: "WBC", value: "7.2", range: "4.5-11.0 K/uL", status: "normal" },
        { component: "RBC", value: "4.8", range: "4.5-5.9 M/uL", status: "normal" },
        { component: "Hemoglobin", value: "14.5", range: "13.5-17.5 g/dL", status: "normal" },
        { component: "Platelets", value: "225", range: "150-400 K/uL", status: "normal" },
      ],
      notes: "All values within normal range.",
      createdAt: "2024-12-15T00:00:00.000Z",
    }
    this.labResults.set(lab1.id, lab1)
  }
}

declare global {
  var __db: InMemoryDatabase | undefined
}

// Export singleton instance that persists across hot reloads
export const db = globalThis.__db ?? new InMemoryDatabase()

// Store reference in globalThis for development hot reload persistence
if (process.env.NODE_ENV !== "production") {
  globalThis.__db = db
}
