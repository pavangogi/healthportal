"use client"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, Phone, MapPin, Calendar, Droplet } from "lucide-react"
import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { getClientDB } from "@/lib/client-db"

export default function ProfilePage() {
  const [patient, setPatient] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPatient()
  }, [])

  async function loadPatient() {
    try {
      const user = getCurrentUser()
      if (!user) return

      const res = await fetch(`/api/patients/${user.patientId}`)

      if (res.ok) {
        const data = await res.json()
        setPatient(data)
      } else {
        const clientDB = getClientDB()
        const localPatient = clientDB.patients?.find((p: any) => p.id === user.patientId)

        if (localPatient) {
          setPatient(localPatient)
        } else {
          console.error("Patient not found in API or localStorage")
        }
      }
    } catch (error) {
      console.error("Error loading patient:", error)
      try {
        const user = getCurrentUser()
        if (user) {
          const clientDB = getClientDB()
          const localPatient = clientDB.patients?.find((p: any) => p.id === user.patientId)
          if (localPatient) {
            setPatient(localPatient)
          }
        }
      } catch (fallbackError) {
        console.error("Fallback also failed:", fallbackError)
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  if (!patient) {
    return <div className="flex items-center justify-center h-64">Patient not found</div>
  }

  const age = patient.dateOfBirth ? new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear() : "N/A"

  return (
    <div>
      <PageHeader
        title="My Profile"
        description="View and manage your personal information"
        actions={<Button>Edit Profile</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Personal Information */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Your basic details and contact information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <span className="text-3xl font-bold">
                  {patient.firstName?.[0] || ""}
                  {patient.lastName?.[0] || ""}
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {patient.firstName || ""} {patient.lastName || ""}
                </h2>
                <p className="text-muted-foreground">Patient ID: {patient.id}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Date of Birth</p>
                  <p className="text-sm text-muted-foreground">
                    {patient.dateOfBirth || "N/A"} ({age} years old)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Droplet className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Blood Type</p>
                  <p className="text-sm text-muted-foreground">{patient.bloodType || "N/A"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">{patient.email || "N/A"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm text-muted-foreground">{patient.phone || "N/A"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Address</p>
                  <p className="text-sm text-muted-foreground">{patient.address || "N/A"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Medical Information */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Allergies</CardTitle>
              <CardDescription>Known allergies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {patient.allergies && patient.allergies.length > 0 ? (
                  patient.allergies.map((allergy: string) => (
                    <div
                      key={allergy}
                      className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3"
                    >
                      <span className="text-sm font-medium text-red-900">{allergy}</span>
                      <Badge variant="destructive" className="ml-2">
                        Alert
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No known allergies</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Chronic Conditions</CardTitle>
              <CardDescription>Ongoing health conditions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {patient.medicalConditions && patient.medicalConditions.length > 0 ? (
                  patient.medicalConditions.map((condition: string) => (
                    <div key={condition} className="rounded-lg border p-3">
                      <p className="text-sm font-medium">{condition}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No chronic conditions</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
