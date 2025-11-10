"use client"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, FileText, Pill, FlaskConical, AlertCircle, CheckCircle2, Clock, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"

export default function DashboardPage() {
  const [patient, setPatient] = useState<any>(null)
  const [appointments, setAppointments] = useState<any[]>([])
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [labResults, setLabResults] = useState<any[]>([])
  const [medicalRecords, setMedicalRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    try {
      const user = getCurrentUser()
      if (!user) return

      const savedAppointments = localStorage.getItem("appointments")
      const savedPrescriptions = localStorage.getItem("prescriptions")
      const savedLabResults = localStorage.getItem("labResults")
      const savedMedicalRecords = localStorage.getItem("medicalRecords")

      let appointmentsFromLocal: any[] = []
      let prescriptionsFromLocal: any[] = []
      let labResultsFromLocal: any[] = []
      let medicalRecordsFromLocal: any[] = []

      if (savedAppointments) {
        const allAppointments = JSON.parse(savedAppointments)
        appointmentsFromLocal = allAppointments.filter((apt: any) => apt.patientId === user.patientId)
      }

      if (savedPrescriptions) {
        const allPrescriptions = JSON.parse(savedPrescriptions)
        prescriptionsFromLocal = allPrescriptions.filter((rx: any) => rx.patientId === user.patientId)
      }

      if (savedLabResults) {
        const allLabResults = JSON.parse(savedLabResults)
        labResultsFromLocal = allLabResults.filter((lab: any) => lab.patientId === user.patientId)
      }

      if (savedMedicalRecords) {
        const allMedicalRecords = JSON.parse(savedMedicalRecords)
        medicalRecordsFromLocal = allMedicalRecords.filter((rec: any) => rec.patientId === user.patientId)
      }

      const [patientRes, appointmentsRes, prescriptionsRes, labResultsRes, medicalRecordsRes] = await Promise.all([
        fetch(`/api/patients/${user.patientId}`),
        fetch(`/api/appointments?patientId=${user.patientId}`),
        fetch(`/api/prescriptions?patientId=${user.patientId}`),
        fetch(`/api/lab-results?patientId=${user.patientId}`),
        fetch(`/api/medical-records?patientId=${user.patientId}`),
      ])

      const patientData = await patientRes.json()
      const appointmentsData = await appointmentsRes.json()
      const prescriptionsData = await prescriptionsRes.json()
      const labResultsData = await labResultsRes.json()
      const medicalRecordsData = await medicalRecordsRes.json()

      const mergedAppointments = [...appointmentsFromLocal]
      if (Array.isArray(appointmentsData)) {
        appointmentsData.forEach((apt: any) => {
          if (!mergedAppointments.find((a) => a.id === apt.id)) {
            mergedAppointments.push(apt)
          }
        })
      }

      const mergedPrescriptions = [...prescriptionsFromLocal]
      if (Array.isArray(prescriptionsData)) {
        prescriptionsData.forEach((rx: any) => {
          if (!mergedPrescriptions.find((r) => r.id === rx.id)) {
            mergedPrescriptions.push(rx)
          }
        })
      }

      const mergedLabResults = [...labResultsFromLocal]
      if (Array.isArray(labResultsData)) {
        labResultsData.forEach((lab: any) => {
          if (!mergedLabResults.find((l) => l.id === lab.id)) {
            mergedLabResults.push(lab)
          }
        })
      }

      const mergedMedicalRecords = [...medicalRecordsFromLocal]
      if (Array.isArray(medicalRecordsData)) {
        medicalRecordsData.forEach((rec: any) => {
          if (!mergedMedicalRecords.find((r) => r.id === rec.id)) {
            mergedMedicalRecords.push(rec)
          }
        })
      }

      setPatient(patientData)
      setAppointments(mergedAppointments)
      setPrescriptions(mergedPrescriptions)
      setLabResults(mergedLabResults)
      setMedicalRecords(mergedMedicalRecords)
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const upcomingAppointments = appointments.filter((a) => a.status === "scheduled")
  const activePrescriptions = prescriptions.filter((p) => p.status === "active")
  const recentLabResults = labResults.slice(0, 3)

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${patient?.firstName || "Patient"}`}
        description="Here's an overview of your health information"
      />

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Next: {upcomingAppointments[0]?.date}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Prescriptions</CardTitle>
            <Pill className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePrescriptions.length}</div>
            <p className="text-xs text-muted-foreground">All medications current</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Lab Results</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentLabResults.length}</div>
            <p className="text-xs text-muted-foreground">View all results</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Medical Records</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{medicalRecords.length}</div>
            <p className="text-xs text-muted-foreground">Recent visits</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Appointments */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Upcoming Appointments</CardTitle>
                <CardDescription>Your scheduled healthcare visits</CardDescription>
              </div>
              <Link href="/appointments">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.slice(0, 3).map((appointment) => (
                <div key={appointment.id} className="flex items-start gap-4 rounded-lg border p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="font-medium leading-none">{appointment.provider}</p>
                    <p className="text-sm text-muted-foreground">{appointment.specialty}</p>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-3 w-3" />
                      <span>
                        {appointment.datetime
                          ? new Date(appointment.datetime).toLocaleString()
                          : `${appointment.date} at ${appointment.time}`}
                      </span>
                    </div>
                  </div>
                  <Badge variant="outline">{appointment.status}</Badge>
                </div>
              ))
            ) : (
              <p className="text-center text-sm text-muted-foreground py-8">No upcoming appointments scheduled</p>
            )}
          </CardContent>
        </Card>

        {/* Active Prescriptions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Active Prescriptions</CardTitle>
                <CardDescription>Current medications</CardDescription>
              </div>
              <Link href="/prescriptions">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {activePrescriptions.length > 0 ? (
              activePrescriptions.slice(0, 3).map((prescription) => (
                <div key={prescription.id} className="flex items-start gap-4 rounded-lg border p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Pill className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="font-medium leading-none">{prescription.medication}</p>
                    <p className="text-sm text-muted-foreground">{prescription.dosage}</p>
                    <p className="text-xs text-muted-foreground">{prescription.frequency}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-muted-foreground">{prescription.refillsRemaining || 0} refills</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-sm text-muted-foreground py-8">No active prescriptions</p>
            )}
          </CardContent>
        </Card>

        {/* Health Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>Health Alerts</CardTitle>
            <CardDescription>Important notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-amber-900">Low Vitamin D Levels</p>
                <p className="text-sm text-amber-700">
                  Your recent lab results show vitamin D deficiency. Please schedule a follow-up.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-green-900">Blood Sugar Well Controlled</p>
                <p className="text-sm text-green-700">
                  Your HbA1c levels are in the normal range. Keep up the great work!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Lab Results */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Lab Results</CardTitle>
                <CardDescription>Latest test results</CardDescription>
              </div>
              <Link href="/lab-results">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentLabResults.length > 0 ? (
              recentLabResults.map((result) => (
                <div key={result.id} className="flex items-start justify-between rounded-lg border p-4">
                  <div className="flex-1">
                    <p className="font-medium">{result.testName}</p>
                    <p className="text-sm text-muted-foreground">{result.date}</p>
                    <p className="text-sm mt-1">{result.result}</p>
                  </div>
                  <Badge
                    variant={
                      result.status === "normal"
                        ? "outline"
                        : result.status === "abnormal"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {result.status}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-center text-sm text-muted-foreground py-8">No recent lab results</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
