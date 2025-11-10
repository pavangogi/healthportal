"use client"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { FileText, Activity, Thermometer, Heart, Weight, Ruler } from "lucide-react"
import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"

export default function MedicalRecordsPage() {
  const [patient, setPatient] = useState<any>(null)
  const [medicalRecords, setMedicalRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const user = getCurrentUser()
      if (!user) return

      const [patientRes, recordsRes] = await Promise.all([
        fetch(`/api/patients/${user.patientId}`),
        fetch(`/api/medical-records?patientId=${user.patientId}`),
      ])

      const patientData = await patientRes.json()
      const recordsData = await recordsRes.json()

      setPatient(patientData)
      setMedicalRecords(recordsData)
    } catch (error) {
      console.error("Error loading medical records:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div>
      <PageHeader title="Medical Records" description="View your complete medical history and visit notes" />

      {/* Patient Summary */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Patient Summary</CardTitle>
          <CardDescription>Current health information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Blood Type</p>
              <p className="text-2xl font-bold">{patient?.bloodType}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Allergies</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {patient?.allergies?.map((allergy: string) => (
                  <Badge key={allergy} variant="destructive">
                    {allergy}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <p className="text-sm font-medium text-muted-foreground">Chronic Conditions</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {patient?.conditions?.map((condition: string) => (
                  <Badge key={condition} variant="outline">
                    {condition}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Medical Records */}
      <div className="space-y-6">
        {medicalRecords.map((record) => (
          <Card key={record.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{record.diagnosis}</CardTitle>
                    <CardDescription className="mt-1">
                      {record.provider} • {record.date}
                    </CardDescription>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Vitals */}
              <div>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Vital Signs
                </h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="rounded-lg border p-3">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Activity className="h-4 w-4" />
                      <span className="text-xs font-medium">Blood Pressure</span>
                    </div>
                    <p className="text-lg font-semibold">{record.vitals.bloodPressure}</p>
                    <p className="text-xs text-muted-foreground">mmHg</p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Heart className="h-4 w-4" />
                      <span className="text-xs font-medium">Heart Rate</span>
                    </div>
                    <p className="text-lg font-semibold">{record.vitals.heartRate}</p>
                    <p className="text-xs text-muted-foreground">bpm</p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Thermometer className="h-4 w-4" />
                      <span className="text-xs font-medium">Temperature</span>
                    </div>
                    <p className="text-lg font-semibold">{record.vitals.temperature}°F</p>
                    <p className="text-xs text-muted-foreground">Fahrenheit</p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Weight className="h-4 w-4" />
                      <span className="text-xs font-medium">Weight</span>
                    </div>
                    <p className="text-lg font-semibold">{record.vitals.weight}</p>
                    <p className="text-xs text-muted-foreground">lbs</p>
                  </div>

                  <div className="rounded-lg border p-3">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Ruler className="h-4 w-4" />
                      <span className="text-xs font-medium">Height</span>
                    </div>
                    <p className="text-lg font-semibold">{record.vitals.height}"</p>
                    <p className="text-xs text-muted-foreground">inches</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Visit Notes */}
              <div>
                <h3 className="font-semibold mb-3">Visit Notes</h3>
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-sm leading-relaxed">{record.notes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
