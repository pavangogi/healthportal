"use client"

import type React from "react"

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
import { Pill, User, Calendar, RefreshCw, Clock, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { MEDICATIONS, DOSAGES, REFILL_SCHEDULES } from "@/lib/db"
import { useToast } from "@/hooks/use-toast"

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    medication: "",
    dosage: "",
    quantity: "1",
    refillOn: "",
    refillSchedule: "monthly" as "weekly" | "monthly",
  })

  useEffect(() => {
    loadPrescriptions()
  }, [])

  async function loadPrescriptions() {
    try {
      const user = getCurrentUser()
      if (!user) return

      const savedPrescriptions = localStorage.getItem("prescriptions")
      const localPrescriptions = savedPrescriptions ? JSON.parse(savedPrescriptions) : []

      // Filter for current user's prescriptions
      const userLocalPrescriptions = localPrescriptions.filter((p: any) => p.patientId === user.patientId)

      console.log(
        "[v0] Loaded prescriptions from localStorage for patient:",
        user.patientId,
        userLocalPrescriptions.length,
      )

      const res = await fetch(`/api/prescriptions?patientId=${user.patientId}`)
      const apiPrescriptions = await res.json()

      console.log("[v0] Fetched prescriptions from API:", apiPrescriptions.length)

      // Merge both sources, avoiding duplicates
      const allPrescriptions = [...userLocalPrescriptions]
      apiPrescriptions.forEach((apiRx: any) => {
        if (!allPrescriptions.find((p) => p.id === apiRx.id)) {
          allPrescriptions.push(apiRx)
        }
      })

      console.log("[v0] Total merged prescriptions:", allPrescriptions.length)
      setPrescriptions(allPrescriptions)
    } catch (error) {
      console.error("Error loading prescriptions:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const user = getCurrentUser()
      if (!user) {
        toast({
          title: "Error",
          description: "Please log in to add prescriptions",
          variant: "destructive",
        })
        return
      }

      const response = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: user.patientId,
          ...formData,
          quantity: Number.parseInt(formData.quantity),
          prescribedBy: "Dr. Smith",
          status: "active",
        }),
      })

      if (response.ok) {
        const newPrescription = await response.json()
        const savedPrescriptions = localStorage.getItem("prescriptions")
        const existingPrescriptions = savedPrescriptions ? JSON.parse(savedPrescriptions) : []
        existingPrescriptions.push(newPrescription)
        localStorage.setItem("prescriptions", JSON.stringify(existingPrescriptions))
        console.log("[v0] Prescription saved to localStorage:", newPrescription)

        toast({
          title: "Success",
          description: "Prescription added successfully",
        })
        await loadPrescriptions()
        setOpen(false)
        setFormData({
          medication: "",
          dosage: "",
          quantity: "1",
          refillOn: "",
          refillSchedule: "monthly",
        })
      } else {
        throw new Error("Failed to add prescription")
      }
    } catch (error) {
      console.error("Error adding prescription:", error)
      toast({
        title: "Error",
        description: "Failed to add prescription",
        variant: "destructive",
      })
    }
  }

  const activePrescriptions = prescriptions.filter((p) => p.status === "active")
  const inactivePrescriptions = prescriptions.filter((p) => p.status !== "active")

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        description="Manage your medications and refills"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Prescription
          </Button>
        }
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Prescription</DialogTitle>
            <DialogDescription>Fill out the form to add a new prescription to your records.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="medication">Medication Name</Label>
                <Select
                  value={formData.medication}
                  onValueChange={(value) => setFormData({ ...formData, medication: value })}
                >
                  <SelectTrigger id="medication">
                    <SelectValue placeholder="Select medication" />
                  </SelectTrigger>
                  <SelectContent>
                    {MEDICATIONS.map((med) => (
                      <SelectItem key={med} value={med}>
                        {med}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="dosage">Dosage</Label>
                <Select value={formData.dosage} onValueChange={(value) => setFormData({ ...formData, dosage: value })}>
                  <SelectTrigger id="dosage">
                    <SelectValue placeholder="Select dosage" />
                  </SelectTrigger>
                  <SelectContent>
                    {DOSAGES.map((dose) => (
                      <SelectItem key={dose} value={dose}>
                        {dose}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="refillOn">Refill Date</Label>
                <Input
                  id="refillOn"
                  type="date"
                  value={formData.refillOn}
                  onChange={(e) => setFormData({ ...formData, refillOn: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="refillSchedule">Refill Schedule</Label>
                <Select
                  value={formData.refillSchedule}
                  onValueChange={(value: "weekly" | "monthly") => setFormData({ ...formData, refillSchedule: value })}
                >
                  <SelectTrigger id="refillSchedule">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REFILL_SCHEDULES.map((schedule) => (
                      <SelectItem key={schedule} value={schedule}>
                        {schedule.charAt(0).toUpperCase() + schedule.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Prescription</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList>
          <TabsTrigger value="active">Active ({activePrescriptions.length})</TabsTrigger>
          <TabsTrigger value="history">History ({inactivePrescriptions.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activePrescriptions.length > 0 ? (
            activePrescriptions.map((prescription) => (
              <Card key={prescription.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10">
                        <Pill className="h-7 w-7 text-primary" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl">{prescription.medication}</CardTitle>
                        <CardDescription className="mt-1">
                          {prescription.dosage} • Quantity: {prescription.quantity}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-green-500 text-white hover:bg-green-600">{prescription.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Prescribed By</p>
                        <p className="text-sm text-muted-foreground">{prescription.prescribedBy}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Refill Date</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(prescription.refillOn).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <RefreshCw className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Refill Schedule</p>
                        <p className="text-sm text-muted-foreground capitalize">{prescription.refillSchedule}</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">Dosage</p>
                        <p className="text-sm text-blue-700 mt-1">
                          {prescription.dosage} - {prescription.quantity} dose(s)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="default" size="sm">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Request Refill
                    </Button>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Pill className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">No Active Prescriptions</p>
                <p className="text-sm text-muted-foreground mb-4">Add your first prescription</p>
                <Button onClick={() => setOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Prescription
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {inactivePrescriptions.length > 0 ? (
            inactivePrescriptions.map((prescription) => (
              <Card key={prescription.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg border bg-muted">
                        <Pill className="h-7 w-7 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl">{prescription.medication}</CardTitle>
                        <CardDescription className="mt-1">
                          {prescription.dosage} • Quantity: {prescription.quantity}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline">{prescription.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-3 text-sm">
                    <div>
                      <p className="font-medium">Prescribed By</p>
                      <p className="text-muted-foreground">{prescription.prescribedBy}</p>
                    </div>
                    <div>
                      <p className="font-medium">Refill Date</p>
                      <p className="text-muted-foreground">{new Date(prescription.refillOn).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="font-medium">Status</p>
                      <p className="text-muted-foreground capitalize">{prescription.status}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Pill className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No Prescription History</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
