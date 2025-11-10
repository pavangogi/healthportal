"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Label } from "@/components/ui/label"
import { User, Search, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getClientDB, setClientDB } from "@/lib/client-db"

export default function AdminPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddingPatient, setIsAddingPatient] = useState(false)
  const [newPatient, setNewPatient] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    dateOfBirth: "",
    gender: "",
    phone: "",
    address: "",
    bloodType: "",
    emergencyContactName: "",
    emergencyContactRelationship: "",
    emergencyContactPhone: "",
  })

  useEffect(() => {
    fetchPatients()
    const interval = setInterval(() => {
      fetchPatients()
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const fetchPatients = async () => {
    try {
      const clientDB = getClientDB()
      if (clientDB && clientDB.patients.length > 0) {
        console.log("[v0] Loaded patients from localStorage:", clientDB.patients.length)
        setPatients(clientDB.patients)
      }

      // Then fetch from API to sync
      const response = await fetch("/api/patients")
      const data = await response.json()
      console.log("[v0] Fetched patients count from API:", data.length)

      // Merge with localStorage data
      if (clientDB) {
        const merged = [...data]
        clientDB.patients.forEach((clientPatient) => {
          if (!merged.find((p) => p.id === clientPatient.id)) {
            merged.push(clientPatient)
          }
        })
        console.log("[v0] Merged patients count:", merged.length)
        setPatients(merged)

        // Update localStorage with merged data
        setClientDB({
          ...clientDB,
          patients: merged,
        })
      } else {
        setPatients(data)
      }

      setLoading(false)
    } catch (error) {
      console.error("[v0] Error fetching patients:", error)
      const clientDB = getClientDB()
      if (clientDB) {
        setPatients(clientDB.patients)
      }
      setLoading(false)
    }
  }

  const filteredPatients = patients.filter((patient) => {
    const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase()
    const query = searchQuery.toLowerCase()
    return fullName.includes(query) || patient.email.toLowerCase().includes(query)
  })

  const handleAddPatient = async () => {
    try {
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newPatient,
          allergies: [],
          medicalConditions: [],
          emergencyContact: {
            name: newPatient.emergencyContactName,
            relationship: newPatient.emergencyContactRelationship,
            phone: newPatient.emergencyContactPhone,
          },
        }),
      })

      if (response.ok) {
        const newPatientData = await response.json()
        const clientDB = getClientDB() || {
          patients: [],
          appointments: [],
          prescriptions: [],
          medicalRecords: [],
          labResults: [],
        }
        clientDB.patients.push(newPatientData)
        setClientDB(clientDB)

        await fetchPatients()
        setIsAddingPatient(false)
        setNewPatient({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          dateOfBirth: "",
          gender: "",
          phone: "",
          address: "",
          bloodType: "",
          emergencyContactName: "",
          emergencyContactRelationship: "",
          emergencyContactPhone: "",
        })
      }
    } catch (error) {
      console.error("[v0] Error adding patient:", error)
    }
  }

  const handleDeletePatient = async (patientId: string) => {
    if (!confirm("Are you sure you want to delete this patient? This action cannot be undone.")) {
      return
    }

    try {
      // Delete from server
      await fetch(`/api/patients/${patientId}`, { method: "DELETE" })

      // Delete from localStorage
      const clientDB = getClientDB()
      if (clientDB) {
        clientDB.patients = clientDB.patients.filter((p) => p.id !== patientId)
        setClientDB(clientDB)
      }

      // Refresh patients list
      await fetchPatients()
    } catch (error) {
      console.error("[v0] Error deleting patient:", error)
    }
  }

  if (loading) {
    return <div className="container mx-auto px-6 py-8">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Mini EMR</h1>
              <p className="text-sm text-muted-foreground">Patient Management System</p>
            </div>
            <Badge variant="outline" className="text-xs">
              Admin Portal
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search patients by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <Dialog open={isAddingPatient} onOpenChange={setIsAddingPatient}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Patient
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Patient</DialogTitle>
                <DialogDescription>Create a new patient record in the system</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={newPatient.firstName}
                      onChange={(e) => setNewPatient({ ...newPatient, firstName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={newPatient.lastName}
                      onChange={(e) => setNewPatient({ ...newPatient, lastName: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newPatient.email}
                    onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={newPatient.password}
                    onChange={(e) => setNewPatient({ ...newPatient, password: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={newPatient.dateOfBirth}
                      onChange={(e) => setNewPatient({ ...newPatient, dateOfBirth: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      value={newPatient.gender}
                      onValueChange={(value) => setNewPatient({ ...newPatient, gender: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={newPatient.address}
                    onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bloodType">Blood Type</Label>
                  <Select
                    value={newPatient.bloodType}
                    onValueChange={(value) => setNewPatient({ ...newPatient, bloodType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Emergency Contact</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="Name"
                      value={newPatient.emergencyContactName}
                      onChange={(e) => setNewPatient({ ...newPatient, emergencyContactName: e.target.value })}
                    />
                    <Input
                      placeholder="Relationship"
                      value={newPatient.emergencyContactRelationship}
                      onChange={(e) => setNewPatient({ ...newPatient, emergencyContactRelationship: e.target.value })}
                    />
                  </div>
                  <Input
                    placeholder="Phone"
                    value={newPatient.emergencyContactPhone}
                    onChange={(e) => setNewPatient({ ...newPatient, emergencyContactPhone: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddingPatient(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddPatient}>Create Patient</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Date of Birth</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell className="font-medium">{patient.id}</TableCell>
                  <TableCell>
                    {patient.firstName} {patient.lastName}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{patient.email}</TableCell>
                  <TableCell className="text-muted-foreground">{patient.dateOfBirth}</TableCell>
                  <TableCell className="text-muted-foreground">{patient.phone}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/patients/${patient.id}`}>
                        <Button variant="outline" size="sm">
                          <User className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" onClick={() => handleDeletePatient(patient.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredPatients.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">No patients found</p>
          </div>
        )}
      </div>
    </div>
  )
}
