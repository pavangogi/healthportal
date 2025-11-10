"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Calendar, Pill, Plus, Trash2, User, Phone, Mail, MapPin } from "lucide-react"
import Link from "next/link"
import { getClientDB } from "@/lib/client-db"

export default async function PatientDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <PatientDetailsContent id={id} />
}

function PatientDetailsContent({ id }: { id: string }) {
  const [patient, setPatient] = useState<any>(null)
  const [appointments, setAppointments] = useState<any[]>([])
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isAddingAppointment, setIsAddingAppointment] = useState(false)
  const [isAddingPrescription, setIsAddingPrescription] = useState(false)

  const [newAppointment, setNewAppointment] = useState({
    date: "",
    time: "",
    provider: "",
    specialty: "",
    location: "",
    reason: "",
    status: "scheduled",
  })

  const [newPrescription, setNewPrescription] = useState({
    medication: "",
    dosage: "",
    frequency: "",
    startDate: "",
    endDate: "",
    prescribedBy: "",
    refillsRemaining: "0",
    instructions: "",
    status: "active",
  })

  useEffect(() => {
    fetchPatientData()
  }, [id])

  const fetchPatientData = async () => {
    try {
      const clientDB = getClientDB()
      let patientData: any = null
      let appointmentsFromLocal: any[] = []
      let prescriptionsFromLocal: any[] = []

      if (clientDB?.patients) {
        const localPatient = clientDB.patients.find((p) => p.id === id)
        if (localPatient) {
          patientData = localPatient
        }
      }

      const savedAppointments = localStorage.getItem("appointments")
      if (savedAppointments) {
        const allAppointments = JSON.parse(savedAppointments)
        appointmentsFromLocal = allAppointments.filter((apt: any) => apt.patientId === id)
        console.log("[v0] Loaded appointments from localStorage for patient:", id, appointmentsFromLocal.length)
      }

      const savedPrescriptions = localStorage.getItem("prescriptions")
      if (savedPrescriptions) {
        const allPrescriptions = JSON.parse(savedPrescriptions)
        prescriptionsFromLocal = allPrescriptions.filter((rx: any) => rx.patientId === id)
        console.log("[v0] Loaded prescriptions from localStorage for patient:", id, prescriptionsFromLocal.length)
      }

      const [patientRes, appointmentsRes, prescriptionsRes] = await Promise.all([
        fetch(`/api/patients/${id}`),
        fetch(`/api/appointments?patientId=${id}`),
        fetch(`/api/prescriptions?patientId=${id}`),
      ])

      const apiPatientData = await patientRes.json()
      const appointmentsData = await appointmentsRes.json()
      const prescriptionsData = await prescriptionsRes.json()

      if (apiPatientData.error && patientData) {
        // Use localStorage data if API fails
      } else if (!apiPatientData.error) {
        patientData = apiPatientData
      }

      const mergedAppointments = [...appointmentsFromLocal]
      if (Array.isArray(appointmentsData)) {
        appointmentsData.forEach((apt: any) => {
          if (!mergedAppointments.find((a) => a.id === apt.id)) {
            mergedAppointments.push(apt)
          }
        })
      }
      console.log("[v0] Total appointments after merge:", mergedAppointments.length)

      const mergedPrescriptions = [...prescriptionsFromLocal]
      if (Array.isArray(prescriptionsData)) {
        prescriptionsData.forEach((rx: any) => {
          if (!mergedPrescriptions.find((r) => r.id === rx.id)) {
            mergedPrescriptions.push(rx)
          }
        })
      }
      console.log("[v0] Total prescriptions after merge:", mergedPrescriptions.length)

      setPatient(patientData)
      setAppointments(mergedAppointments)
      setPrescriptions(mergedPrescriptions)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching patient data:", error)
      setLoading(false)
    }
  }

  const handleAddAppointment = async () => {
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: id,
          ...newAppointment,
        }),
      })

      if (response.ok) {
        const newApt = await response.json()

        const savedAppointments = localStorage.getItem("appointments")
        const existingAppointments = savedAppointments ? JSON.parse(savedAppointments) : []
        existingAppointments.push(newApt)
        localStorage.setItem("appointments", JSON.stringify(existingAppointments))

        await fetchPatientData()
        setIsAddingAppointment(false)
        setNewAppointment({
          date: "",
          time: "",
          provider: "",
          specialty: "",
          location: "",
          reason: "",
          status: "scheduled",
        })
      }
    } catch (error) {
      console.error("Error adding appointment:", error)
    }
  }

  const handleAddPrescription = async () => {
    try {
      const response = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: id,
          ...newPrescription,
          refillsRemaining: Number.parseInt(newPrescription.refillsRemaining) || 0,
        }),
      })

      if (response.ok) {
        const newRx = await response.json()

        const savedPrescriptions = localStorage.getItem("prescriptions")
        const existingPrescriptions = savedPrescriptions ? JSON.parse(savedPrescriptions) : []
        existingPrescriptions.push(newRx)
        localStorage.setItem("prescriptions", JSON.stringify(existingPrescriptions))

        await fetchPatientData()
        setIsAddingPrescription(false)
        setNewPrescription({
          medication: "",
          dosage: "",
          frequency: "",
          startDate: "",
          endDate: "",
          prescribedBy: "",
          refillsRemaining: "0",
          instructions: "",
          status: "active",
        })
      }
    } catch (error) {
      console.error("Error adding prescription:", error)
    }
  }

  const handleDeleteAppointment = async (aptId: string) => {
    try {
      await fetch(`/api/appointments/${aptId}`, { method: "DELETE" })

      // Remove from localStorage
      const savedAppointments = localStorage.getItem("appointments")
      if (savedAppointments) {
        const allAppointments = JSON.parse(savedAppointments)
        const updatedAppointments = allAppointments.filter((apt: any) => apt.id !== aptId)
        localStorage.setItem("appointments", JSON.stringify(updatedAppointments))
      }

      await fetchPatientData()
    } catch (error) {
      console.error("Error deleting appointment:", error)
    }
  }

  const handleDeletePrescription = async (rxId: string) => {
    try {
      await fetch(`/api/prescriptions/${rxId}`, { method: "DELETE" })

      // Remove from localStorage
      const savedPrescriptions = localStorage.getItem("prescriptions")
      if (savedPrescriptions) {
        const allPrescriptions = JSON.parse(savedPrescriptions)
        const updatedPrescriptions = allPrescriptions.filter((rx: any) => rx.id !== rxId)
        localStorage.setItem("prescriptions", JSON.stringify(updatedPrescriptions))
      }

      await fetchPatientData()
    } catch (error) {
      console.error("Error deleting prescription:", error)
    }
  }

  if (loading) {
    return <div className="container mx-auto px-6 py-8">Loading...</div>
  }

  if (!patient) {
    return (
      <div className="container mx-auto px-6 py-8">
        <p>Patient not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {patient.firstName} {patient.lastName}
              </h1>
              <p className="text-sm text-muted-foreground">Patient ID: {patient.id}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Date of Birth</Label>
                <p className="text-base">{patient.dateOfBirth}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground flex items-center gap-2">
                  <Mail className="h-4 w-4" /> Email
                </Label>
                <p className="text-base">{patient.email || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground flex items-center gap-2">
                  <Phone className="h-4 w-4" /> Phone
                </Label>
                <p className="text-base">{patient.phone || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> Address
                </Label>
                <p className="text-base">{patient.address || "N/A"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Appointments
                </CardTitle>
                <CardDescription>Manage patient appointments</CardDescription>
              </div>
              <Dialog open={isAddingAppointment} onOpenChange={setIsAddingAppointment}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Appointment
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Appointment</DialogTitle>
                    <DialogDescription>Schedule a new appointment for this patient</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="date">Date</Label>
                        <Input
                          id="date"
                          type="date"
                          value={newAppointment.date}
                          onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="time">Time</Label>
                        <Input
                          id="time"
                          type="time"
                          value={newAppointment.time}
                          onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="provider">Provider</Label>
                      <Input
                        id="provider"
                        value={newAppointment.provider}
                        onChange={(e) => setNewAppointment({ ...newAppointment, provider: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="specialty">Specialty</Label>
                      <Input
                        id="specialty"
                        placeholder="e.g., Primary Care, Cardiology"
                        value={newAppointment.specialty}
                        onChange={(e) => setNewAppointment({ ...newAppointment, specialty: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        placeholder="e.g., Main Clinic - Room 203"
                        value={newAppointment.location}
                        onChange={(e) => setNewAppointment({ ...newAppointment, location: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reason">Reason</Label>
                      <Textarea
                        id="reason"
                        value={newAppointment.reason}
                        onChange={(e) => setNewAppointment({ ...newAppointment, reason: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={newAppointment.status}
                        onValueChange={(value) => setNewAppointment({ ...newAppointment, status: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="scheduled">Scheduled</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddingAppointment(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddAppointment}>Create Appointment</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Specialty</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell className="font-medium">
                      {apt.datetime ? new Date(apt.datetime).toLocaleString() : `${apt.date} at ${apt.time}`}
                    </TableCell>
                    <TableCell>{apt.provider}</TableCell>
                    <TableCell>{apt.specialty}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          apt.status === "scheduled" ? "default" : apt.status === "completed" ? "secondary" : "outline"
                        }
                      >
                        {apt.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteAppointment(apt.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {appointments.length === 0 && (
              <div className="py-8 text-center text-muted-foreground">No appointments scheduled</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5" />
                  Prescriptions
                </CardTitle>
                <CardDescription>Manage patient prescriptions</CardDescription>
              </div>
              <Dialog open={isAddingPrescription} onOpenChange={setIsAddingPrescription}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Prescription
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Prescription</DialogTitle>
                    <DialogDescription>Prescribe medication for this patient</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="medication">Medication Name</Label>
                      <Select
                        value={newPrescription.medication}
                        onValueChange={(value) =>
                          setNewPrescription({
                            ...newPrescription,
                            medication: value,
                          })
                        }
                      >
                        <SelectTrigger id="medication">
                          <SelectValue placeholder="Select medication" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Diovan">Diovan</SelectItem>
                          <SelectItem value="Lexapro">Lexapro</SelectItem>
                          <SelectItem value="Metformin">Metformin</SelectItem>
                          <SelectItem value="Ozempic">Ozempic</SelectItem>
                          <SelectItem value="Prozac">Prozac</SelectItem>
                          <SelectItem value="Seroquel">Seroquel</SelectItem>
                          <SelectItem value="Tegretol">Tegretol</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="dosage">Dosage</Label>
                        <Select
                          value={newPrescription.dosage}
                          onValueChange={(value) =>
                            setNewPrescription({
                              ...newPrescription,
                              dosage: value,
                            })
                          }
                        >
                          <SelectTrigger id="dosage">
                            <SelectValue placeholder="Select dosage" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2.5mg">2.5mg</SelectItem>
                            <SelectItem value="5mg">5mg</SelectItem>
                            <SelectItem value="10mg">10mg</SelectItem>
                            <SelectItem value="20mg">20mg</SelectItem>
                            <SelectItem value="25mg">25mg</SelectItem>
                            <SelectItem value="40mg">40mg</SelectItem>
                            <SelectItem value="50mg">50mg</SelectItem>
                            <SelectItem value="80mg">80mg</SelectItem>
                            <SelectItem value="100mg">100mg</SelectItem>
                            <SelectItem value="150mg">150mg</SelectItem>
                            <SelectItem value="200mg">200mg</SelectItem>
                            <SelectItem value="300mg">300mg</SelectItem>
                            <SelectItem value="400mg">400mg</SelectItem>
                            <SelectItem value="500mg">500mg</SelectItem>
                            <SelectItem value="850mg">850mg</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="frequency">Frequency</Label>
                        <Input
                          id="frequency"
                          placeholder="e.g., Twice daily"
                          value={newPrescription.frequency}
                          onChange={(e) =>
                            setNewPrescription({
                              ...newPrescription,
                              frequency: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="prescribedBy">Prescribed By</Label>
                      <Input
                        id="prescribedBy"
                        value={newPrescription.prescribedBy}
                        onChange={(e) =>
                          setNewPrescription({
                            ...newPrescription,
                            prescribedBy: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={newPrescription.startDate}
                          onChange={(e) =>
                            setNewPrescription({
                              ...newPrescription,
                              startDate: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endDate">End Date</Label>
                        <Input
                          id="endDate"
                          type="date"
                          value={newPrescription.endDate}
                          onChange={(e) =>
                            setNewPrescription({
                              ...newPrescription,
                              endDate: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="refills">Refills Remaining</Label>
                      <Input
                        id="refills"
                        type="number"
                        value={newPrescription.refillsRemaining}
                        onChange={(e) =>
                          setNewPrescription({
                            ...newPrescription,
                            refillsRemaining: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instructions">Instructions</Label>
                      <Textarea
                        id="instructions"
                        value={newPrescription.instructions}
                        onChange={(e) =>
                          setNewPrescription({
                            ...newPrescription,
                            instructions: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rxStatus">Status</Label>
                      <Select
                        value={newPrescription.status}
                        onValueChange={(value) => setNewPrescription({ ...newPrescription, status: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddingPrescription(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddPrescription}>Create Prescription</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medication</TableHead>
                  <TableHead>Dosage</TableHead>
                  <TableHead>Frequency</TableHead>
                  <TableHead>Prescribed By</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prescriptions.map((rx) => (
                  <TableRow key={rx.id}>
                    <TableCell className="font-medium">{rx.medication}</TableCell>
                    <TableCell>{rx.dosage}</TableCell>
                    <TableCell>{rx.frequency}</TableCell>
                    <TableCell>{rx.prescribedBy}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          rx.status === "active" ? "default" : rx.status === "completed" ? "secondary" : "outline"
                        }
                      >
                        {rx.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleDeletePrescription(rx.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {prescriptions.length === 0 && (
              <div className="py-8 text-center text-muted-foreground">No prescriptions on file</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
