export interface Patient {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  email: string
  phone: string
  address: string
  bloodType: string
  allergies: string[]
  conditions: string[]
}

export interface Appointment {
  id: string
  patientId: string
  date: string
  time: string
  provider: string
  specialty: string
  location: string
  status: "scheduled" | "completed" | "cancelled"
  reason: string
}

export interface MedicalRecord {
  id: string
  patientId: string
  date: string
  provider: string
  diagnosis: string
  notes: string
  vitals: {
    bloodPressure: string
    heartRate: number
    temperature: number
    weight: number
    height: number
  }
}

export interface Prescription {
  id: string
  patientId: string
  medication: string
  dosage: string
  frequency: string
  prescribedBy: string
  prescribedDate: string
  refills: number
  status: "active" | "completed" | "discontinued"
}

export interface LabResult {
  id: string
  patientId: string
  testName: string
  date: string
  result: string
  range: string
  status: "normal" | "abnormal" | "pending"
  orderedBy: string
}

export interface Invoice {
  id: string
  patientId: string
  date: string
  description: string
  amount: number
  status: "paid" | "pending" | "overdue"
  dueDate: string
}

// Mock patient data
export const mockPatient: Patient = {
  id: "1",
  firstName: "Sarah",
  lastName: "Johnson",
  dateOfBirth: "1985-06-15",
  email: "sarah.johnson@example.com",
  phone: "(555) 123-4567",
  address: "123 Main Street, Chicago, IL 60601",
  bloodType: "A+",
  allergies: ["Penicillin", "Peanuts"],
  conditions: ["Hypertension", "Type 2 Diabetes"],
}

// Mock patients array for admin portal
export const mockPatients: Patient[] = [
  {
    id: "P001",
    firstName: "Sarah",
    lastName: "Johnson",
    dateOfBirth: "1985-06-15",
    email: "sarah.johnson@example.com",
    phone: "(555) 123-4567",
    address: "123 Main Street, Chicago, IL 60601",
    bloodType: "A+",
    allergies: ["Penicillin", "Peanuts"],
    conditions: ["Hypertension", "Type 2 Diabetes"],
  },
  {
    id: "P002",
    firstName: "Michael",
    lastName: "Chen",
    dateOfBirth: "1978-03-22",
    email: "michael.chen@example.com",
    phone: "(555) 234-5678",
    address: "456 Oak Avenue, Chicago, IL 60602",
    bloodType: "O+",
    allergies: ["Shellfish"],
    conditions: ["Asthma"],
  },
  {
    id: "P003",
    firstName: "Emily",
    lastName: "Rodriguez",
    dateOfBirth: "1992-11-08",
    email: "emily.rodriguez@example.com",
    phone: "(555) 345-6789",
    address: "789 Pine Street, Chicago, IL 60603",
    bloodType: "B+",
    allergies: [],
    conditions: ["Seasonal Allergies"],
  },
  {
    id: "P004",
    firstName: "James",
    lastName: "Williams",
    dateOfBirth: "1965-07-30",
    email: "james.williams@example.com",
    phone: "(555) 456-7890",
    address: "321 Elm Drive, Chicago, IL 60604",
    bloodType: "AB+",
    allergies: ["Latex", "Sulfa drugs"],
    conditions: ["High Cholesterol", "Arthritis"],
  },
  {
    id: "P005",
    firstName: "Lisa",
    lastName: "Anderson",
    dateOfBirth: "1988-09-14",
    email: "lisa.anderson@example.com",
    phone: "(555) 567-8901",
    address: "654 Maple Court, Chicago, IL 60605",
    bloodType: "A-",
    allergies: ["Dust mites"],
    conditions: [],
  },
]

// Mock appointments
export const mockAppointments: Appointment[] = [
  {
    id: "1",
    patientId: "1",
    date: "2025-11-15",
    time: "10:00 AM",
    provider: "Dr. Michael Chen",
    specialty: "Primary Care",
    location: "Main Clinic - Room 203",
    status: "scheduled",
    reason: "Annual Physical Examination",
  },
  {
    id: "2",
    patientId: "1",
    date: "2025-10-20",
    time: "2:30 PM",
    provider: "Dr. Emily Rodriguez",
    specialty: "Endocrinology",
    location: "Specialty Center - Room 405",
    status: "completed",
    reason: "Diabetes Follow-up",
  },
  {
    id: "3",
    patientId: "1",
    date: "2025-09-10",
    time: "9:00 AM",
    provider: "Dr. Michael Chen",
    specialty: "Primary Care",
    location: "Main Clinic - Room 203",
    status: "completed",
    reason: "Blood Pressure Check",
  },
]

// Mock medical records
export const mockMedicalRecords: MedicalRecord[] = [
  {
    id: "1",
    patientId: "1",
    date: "2025-10-20",
    provider: "Dr. Emily Rodriguez",
    diagnosis: "Type 2 Diabetes Mellitus - Controlled",
    notes:
      "Patient reports good adherence to medication regimen. Blood glucose levels well controlled. Continue current treatment plan. Recommended dietary consultation.",
    vitals: {
      bloodPressure: "128/82",
      heartRate: 72,
      temperature: 98.4,
      weight: 165,
      height: 66,
    },
  },
  {
    id: "2",
    patientId: "1",
    date: "2025-09-10",
    provider: "Dr. Michael Chen",
    diagnosis: "Essential Hypertension",
    notes:
      "Blood pressure slightly elevated. Increased medication dosage. Advised to reduce sodium intake and increase physical activity. Follow-up in 6 weeks.",
    vitals: {
      bloodPressure: "142/88",
      heartRate: 78,
      temperature: 98.6,
      weight: 168,
      height: 66,
    },
  },
]

// Mock prescriptions
export const mockPrescriptions: Prescription[] = [
  {
    id: "1",
    patientId: "1",
    medication: "Metformin",
    dosage: "1000mg",
    frequency: "Twice daily with meals",
    prescribedBy: "Dr. Emily Rodriguez",
    prescribedDate: "2025-10-20",
    refills: 3,
    status: "active",
  },
  {
    id: "2",
    patientId: "1",
    medication: "Lisinopril",
    dosage: "20mg",
    frequency: "Once daily in the morning",
    prescribedBy: "Dr. Michael Chen",
    prescribedDate: "2025-09-10",
    refills: 5,
    status: "active",
  },
  {
    id: "3",
    patientId: "1",
    medication: "Atorvastatin",
    dosage: "40mg",
    frequency: "Once daily at bedtime",
    prescribedBy: "Dr. Michael Chen",
    prescribedDate: "2025-08-15",
    refills: 4,
    status: "active",
  },
]

// Mock lab results
export const mockLabResults: LabResult[] = [
  {
    id: "1",
    patientId: "1",
    testName: "HbA1c (Hemoglobin A1c)",
    date: "2025-10-18",
    result: "6.8%",
    range: "Normal: <5.7%",
    status: "normal",
    orderedBy: "Dr. Emily Rodriguez",
  },
  {
    id: "2",
    patientId: "1",
    testName: "Lipid Panel",
    date: "2025-10-18",
    result: "Total Cholesterol: 195 mg/dL",
    range: "Normal: <200 mg/dL",
    status: "normal",
    orderedBy: "Dr. Emily Rodriguez",
  },
  {
    id: "3",
    patientId: "1",
    testName: "Complete Blood Count (CBC)",
    date: "2025-09-08",
    result: "WBC: 7.2 K/uL",
    range: "Normal: 4.5-11.0 K/uL",
    status: "normal",
    orderedBy: "Dr. Michael Chen",
  },
  {
    id: "4",
    patientId: "1",
    testName: "Vitamin D",
    date: "2025-09-08",
    result: "22 ng/mL",
    range: "Normal: 30-100 ng/mL",
    status: "abnormal",
    orderedBy: "Dr. Michael Chen",
  },
]

// Mock invoices
export const mockInvoices: Invoice[] = [
  {
    id: "1",
    patientId: "1",
    date: "2025-10-20",
    description: "Endocrinology Consultation & Lab Work",
    amount: 325.0,
    status: "paid",
    dueDate: "2025-11-20",
  },
  {
    id: "2",
    patientId: "1",
    date: "2025-09-10",
    description: "Primary Care Visit & Blood Pressure Monitoring",
    amount: 150.0,
    status: "paid",
    dueDate: "2025-10-10",
  },
  {
    id: "3",
    patientId: "1",
    date: "2025-11-05",
    description: "Prescription Refill Processing Fee",
    amount: 25.0,
    status: "pending",
    dueDate: "2025-12-05",
  },
]
