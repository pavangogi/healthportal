"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Clock, Plus, Ban } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Appointment = {
  id: string
  provider: string
  datetime: string
  repeat: string
  status: string
  ended?: boolean
  specialty?: string
}

export default function AppointmentsPage() {
  const [open, setOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    provider: "",
    specialty: "",
    datetime: "",
    repeat: "none" as "none" | "weekly" | "monthly",
  })

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      const patientData = localStorage.getItem("currentPatient")
      if (!patientData) {
        setLoading(false)
        return
      }

      const patient = JSON.parse(patientData)

      const savedAppointments = localStorage.getItem("appointments")
      const localAppointments = savedAppointments ? JSON.parse(savedAppointments) : []

      const userLocalAppointments = localAppointments.filter((a: any) => a.patientId === patient.id)

      console.log("[v0] Loaded appointments from localStorage for patient:", patient.id, userLocalAppointments.length)

      const response = await fetch(`/api/appointments?patientId=${patient.id}`)
      if (response.ok) {
        const apiAppointments = await response.json()
        console.log("[v0] Fetched appointments from API:", apiAppointments.length)

        const allAppointments = [...userLocalAppointments]
        apiAppointments.forEach((apiApt: any) => {
          if (!allAppointments.find((a) => a.id === apiApt.id)) {
            allAppointments.push(apiApt)
          }
        })

        console.log("[v0] Total merged appointments:", allAppointments.length)
        setAppointments(Array.isArray(allAppointments) ? allAppointments : [])
      } else {
        // If API fails, use localStorage data
        setAppointments(userLocalAppointments)
      }
    } catch (error) {
      console.error("Error fetching appointments:", error)
      toast({
        title: "Error",
        description: "Failed to load appointments",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const now = new Date()
  const upcomingAppointments = appointments.filter((a) => {
    const appointmentDate = new Date(a.datetime)
    return (a.status === "scheduled" || a.status === "confirmed") && !a.ended && appointmentDate >= now
  })
  const pastAppointments = appointments.filter((a) => {
    const appointmentDate = new Date(a.datetime)
    return a.status === "completed" || a.ended || appointmentDate < now
  })

  const upcomingCount = Array.isArray(upcomingAppointments) ? upcomingAppointments.length : 0
  const pastCount = Array.isArray(pastAppointments) ? pastAppointments.length : 0

  const handleOpenDialog = () => {
    setEditingAppointment(null)
    setFormData({
      provider: "",
      specialty: "",
      datetime: "",
      repeat: "none",
    })
    setOpen(true)
  }

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment)
    setFormData({
      provider: appointment.provider,
      specialty: (appointment as any).specialty || "",
      datetime: appointment.datetime,
      repeat: appointment.repeat as "none" | "weekly" | "monthly",
    })
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const patientData = localStorage.getItem("currentPatient")
      if (!patientData) {
        toast({
          title: "Error",
          description: "Please log in to schedule appointments",
          variant: "destructive",
        })
        return
      }

      const patient = JSON.parse(patientData)

      if (editingAppointment) {
        const response = await fetch(`/api/appointments/${editingAppointment.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        })

        if (response.ok) {
          const updatedApt = await response.json()

          // Update in localStorage
          const savedAppointments = localStorage.getItem("appointments")
          const existingAppointments = savedAppointments ? JSON.parse(savedAppointments) : []
          const updatedAppointments = existingAppointments.map((a: any) =>
            a.id === editingAppointment.id ? { ...a, ...formData } : a,
          )
          localStorage.setItem("appointments", JSON.stringify(updatedAppointments))

          toast({
            title: "Success",
            description: "Appointment rescheduled successfully",
          })
          await fetchAppointments()
        } else {
          // Even if API fails, update localStorage
          const savedAppointments = localStorage.getItem("appointments")
          const existingAppointments = savedAppointments ? JSON.parse(savedAppointments) : []
          const updatedAppointments = existingAppointments.map((a: any) =>
            a.id === editingAppointment.id ? { ...a, ...formData } : a,
          )
          localStorage.setItem("appointments", JSON.stringify(updatedAppointments))

          toast({
            title: "Success",
            description: "Appointment updated successfully",
          })
          await fetchAppointments()
        }
      } else {
        // Create new appointment
        const response = await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            patientId: patient.id,
            ...formData,
            status: "scheduled",
          }),
        })

        if (response.ok) {
          const newApt = await response.json()

          const savedAppointments = localStorage.getItem("appointments")
          const existingAppointments = savedAppointments ? JSON.parse(savedAppointments) : []
          existingAppointments.push(newApt)
          localStorage.setItem("appointments", JSON.stringify(existingAppointments))

          console.log("[v0] Appointment saved to localStorage:", newApt)

          toast({
            title: "Success",
            description: "Appointment scheduled successfully",
          })
          await fetchAppointments()
        } else {
          throw new Error("Failed to schedule appointment")
        }
      }

      setOpen(false)
      setFormData({
        provider: "",
        specialty: "",
        datetime: "",
        repeat: "none",
      })
      setEditingAppointment(null)
    } catch (error) {
      console.error("Error saving appointment:", error)
      toast({
        title: "Error",
        description: "Failed to save appointment",
        variant: "destructive",
      })
    }
  }

  const handleDialogClose = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) {
      setEditingAppointment(null)
      setFormData({
        provider: "",
        specialty: "",
        datetime: "",
        repeat: "none",
      })
    }
  }

  const handleEndRecurring = async (appointmentId: string) => {
    if (!confirm("Are you sure you want to end this recurring appointment?")) {
      return
    }

    try {
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ended: true }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Recurring appointment ended successfully",
        })
        await fetchAppointments()
      } else {
        throw new Error("Failed to end appointment")
      }
    } catch (error) {
      console.error("Error ending appointment:", error)
      toast({
        title: "Error",
        description: "Failed to end appointment",
        variant: "destructive",
      })
    }
  }

  const handleCancel = async (appointmentId: string) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) {
      return
    }

    try {
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "DELETE",
      })

      // If API succeeds, great. If not, still update localStorage
      if (!response.ok) {
        console.log("[v0] API delete failed, removing from localStorage only")
      }

      // Remove from localStorage
      const savedAppointments = localStorage.getItem("appointments")
      if (savedAppointments) {
        const existingAppointments = JSON.parse(savedAppointments)
        const updatedAppointments = existingAppointments.filter((a: any) => a.id !== appointmentId)
        localStorage.setItem("appointments", JSON.stringify(updatedAppointments))
      }

      toast({
        title: "Success",
        description: "Appointment cancelled successfully",
      })
      await fetchAppointments()
    } catch (error) {
      console.error("Error cancelling appointment:", error)
      toast({
        title: "Error",
        description: "Failed to cancel appointment",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Appointments" description="Manage your healthcare appointments" />
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading appointments...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Manage your healthcare appointments"
        actions={
          <Button onClick={handleOpenDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Schedule Appointment
          </Button>
        }
      />

      <Dialog open={open} onOpenChange={handleDialogClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingAppointment ? "Reschedule Appointment" : "Schedule New Appointment"}</DialogTitle>
            <DialogDescription>
              {editingAppointment
                ? "Update the details below to reschedule your appointment."
                : "Fill out the form below to request a new appointment."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="specialty">Specialty</Label>
                <Select
                  value={formData.specialty}
                  onValueChange={(value) => setFormData({ ...formData, specialty: value })}
                >
                  <SelectTrigger id="specialty">
                    <SelectValue placeholder="Select specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cardiology">Cardiology</SelectItem>
                    <SelectItem value="dentist">Dentist</SelectItem>
                    <SelectItem value="general">General Practice</SelectItem>
                    <SelectItem value="orthopedics">Orthopedics</SelectItem>
                    <SelectItem value="pediatrics">Pediatrics</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="provider">Provider Name</Label>
                <Input
                  id="provider"
                  placeholder="Dr. Smith"
                  value={formData.provider}
                  onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="datetime">Date and Time</Label>
                <Input
                  id="datetime"
                  type="datetime-local"
                  value={formData.datetime}
                  onChange={(e) => setFormData({ ...formData, datetime: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="repeat">Repeat Schedule</Label>
                <Select
                  value={formData.repeat}
                  onValueChange={(value: "none" | "weekly" | "monthly") => setFormData({ ...formData, repeat: value })}
                >
                  <SelectTrigger id="repeat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Repeat</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleDialogClose(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingAppointment ? "Update Appointment" : "Schedule Appointment"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcomingCount})</TabsTrigger>
          <TabsTrigger value="past">Past Visits ({pastCount})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingAppointments.length > 0 ? (
            upcomingAppointments.map((appointment) => (
              <Card key={appointment.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 flex-col items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <span className="text-xs font-medium">
                          {new Date(appointment.datetime).toLocaleDateString("en-US", { month: "short" })}
                        </span>
                        <span className="text-xl font-bold">{new Date(appointment.datetime).getDate()}</span>
                      </div>
                      <div>
                        <CardTitle>{appointment.provider}</CardTitle>
                        {(appointment as any).specialty && (
                          <div className="text-sm text-muted-foreground capitalize mt-0.5">
                            {(appointment as any).specialty}
                          </div>
                        )}
                        <CardDescription className="mt-1">
                          {new Date(appointment.datetime).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge>{appointment.status}</Badge>
                      {appointment.repeat !== "none" && (
                        <Badge variant="outline" className="capitalize">
                          Repeats {appointment.repeat}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {new Date(appointment.datetime).toLocaleString("en-US", {
                        dateStyle: "full",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(appointment)}>
                      Reschedule
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleCancel(appointment.id)}>
                      Cancel
                    </Button>
                    {appointment.repeat !== "none" && (
                      <Button variant="outline" size="sm" onClick={() => handleEndRecurring(appointment.id)}>
                        <Ban className="mr-2 h-4 w-4" />
                        End Recurring
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">No Upcoming Appointments</p>
                <p className="text-sm text-muted-foreground mb-4">Schedule your next visit</p>
                <Button onClick={handleOpenDialog}>
                  <Plus className="mr-2 h-4 w-4" />
                  Schedule Appointment
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          {pastAppointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 flex-col items-center justify-center rounded-lg border bg-muted">
                      <span className="text-xs font-medium text-muted-foreground">
                        {new Date(appointment.datetime).toLocaleDateString("en-US", { month: "short" })}
                      </span>
                      <span className="text-xl font-bold">{new Date(appointment.datetime).getDate()}</span>
                    </div>
                    <div>
                      <CardTitle>{appointment.provider}</CardTitle>
                      {(appointment as any).specialty && (
                        <div className="text-sm text-muted-foreground capitalize mt-0.5">
                          {(appointment as any).specialty}
                        </div>
                      )}
                      <CardDescription className="mt-1">
                        {new Date(appointment.datetime).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline">{appointment.ended ? "ended" : appointment.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>
                    {new Date(appointment.datetime).toLocaleString("en-US", {
                      dateStyle: "full",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
