"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

export default function AuthPage() {
  const router = useRouter()
  const [showSignup, setShowSignup] = useState(false)

  // Login state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [loginError, setLoginError] = useState("")
  const [loginLoading, setLoginLoading] = useState(false)

  // Signup state
  const [signupData, setSignupData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    age: "",
    gender: "",
    phone: "",
    address: "",
    bloodType: "",
    emergencyContactName: "",
    emergencyContactRelationship: "",
    emergencyContactPhone: "",
    parentName: "",
    parentEmail: "",
    parentPhone: "",
  })
  const [signupError, setSignupError] = useState("")
  const [signupLoading, setSignupLoading] = useState(false)
  const [showParentInfo, setShowParentInfo] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError("")
    setLoginLoading(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })

      const data = await response.json()

      if (!response.ok) {
        setLoginError(data.error || "Login failed")
        setLoginLoading(false)
        return
      }

      sessionStorage.setItem("currentUser", JSON.stringify(data.patient))
      localStorage.setItem("currentPatient", JSON.stringify(data.patient))
      router.push("/dashboard")
    } catch (err) {
      console.error("[v0] Login error:", err)
      setLoginError("An error occurred. Please try again.")
      setLoginLoading(false)
    }
  }

  const handleSignupChange = (field: string, value: string) => {
    setSignupData((prev) => ({ ...prev, [field]: value }))

    if (field === "age") {
      const ageNum = Number.parseInt(value)
      setShowParentInfo(!isNaN(ageNum) && ageNum < 16)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setSignupError("")

    if (signupData.password !== signupData.confirmPassword) {
      setSignupError("Passwords do not match")
      return
    }

    if (signupData.password.length < 8) {
      setSignupError("Password must be at least 8 characters")
      return
    }

    const age = Number.parseInt(signupData.age)
    if (!isNaN(age) && age < 16) {
      if (!signupData.parentName || !signupData.parentEmail || !signupData.parentPhone) {
        setSignupError("Parent/Guardian information is required for patients under 16")
        return
      }
    }

    setSignupLoading(true)

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupData),
      })

      const data = await response.json()

      if (!response.ok) {
        setSignupError(data.error || "Signup failed")
        setSignupLoading(false)
        return
      }

      console.log("[v0] Signup successful, patient data:", data.patient)

      // Store user data with patientId field for consistency
      const userToStore = { ...data.patient, patientId: data.patient.id }

      sessionStorage.setItem("currentUser", JSON.stringify(userToStore))
      localStorage.setItem("currentPatient", JSON.stringify(userToStore))

      console.log("[v0] Stored user data:", userToStore)

      router.push("/dashboard")
    } catch (err) {
      console.error("[v0] Signup error:", err)
      setSignupError("An error occurred. Please try again.")
      setSignupLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50 p-4 py-12">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold text-primary">Welcome to Health Portal</CardTitle>
          <CardDescription>
            {showSignup ? "Create your account to get started" : "Login to access your medical records"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!showSignup ? (
            // Login Form
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{loginError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="john.doe@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  disabled={loginLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  disabled={loginLoading}
                />
              </div>

              <Button type="submit" className="w-full" disabled={loginLoading}>
                {loginLoading ? "Logging in..." : "Login"}
              </Button>

              <div className="pt-4 border-t">
                <p className="text-xs text-center text-muted-foreground mb-4">
                  Demo credentials: john.doe@example.com / password123
                </p>
                <p className="text-sm text-center">
                  {"Don't have an account? "}
                  <button
                    type="button"
                    onClick={() => setShowSignup(true)}
                    className="text-primary font-medium hover:underline"
                  >
                    Sign up
                  </button>
                </p>
              </div>
            </form>
          ) : (
            // Signup Form
            <form onSubmit={handleSignup} className="space-y-6">
              {signupError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{signupError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Account Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john.doe@example.com"
                      value={signupData.email}
                      onChange={(e) => handleSignupChange("email", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={signupData.phone}
                      onChange={(e) => handleSignupChange("phone", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Min. 8 characters"
                      value={signupData.password}
                      onChange={(e) => handleSignupChange("password", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={signupData.confirmPassword}
                      onChange={(e) => handleSignupChange("confirmPassword", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={signupData.firstName}
                      onChange={(e) => handleSignupChange("firstName", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={signupData.lastName}
                      onChange={(e) => handleSignupChange("lastName", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Age *</Label>
                    <Input
                      id="age"
                      type="number"
                      min="0"
                      max="150"
                      placeholder="Enter your age"
                      value={signupData.age}
                      onChange={(e) => handleSignupChange("age", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={signupData.dateOfBirth}
                      onChange={(e) => handleSignupChange("dateOfBirth", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender *</Label>
                    <Select
                      value={signupData.gender}
                      onValueChange={(value) => handleSignupChange("gender", value)}
                      disabled={signupLoading}
                      required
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
                  <div className="space-y-2">
                    <Label htmlFor="bloodType">Blood Type *</Label>
                    <Select
                      value={signupData.bloodType}
                      onValueChange={(value) => handleSignupChange("bloodType", value)}
                      disabled={signupLoading}
                      required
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
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Address *</Label>
                    <Input
                      id="address"
                      value={signupData.address}
                      onChange={(e) => handleSignupChange("address", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                </div>
              </div>

              {showParentInfo && (
                <div className="space-y-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <h3 className="font-semibold text-sm text-amber-900">Parent/Guardian Information</h3>
                  <p className="text-xs text-amber-700">
                    Since you are under 16 years old, we require parent or guardian information.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="parentName">Parent/Guardian Name *</Label>
                      <Input
                        id="parentName"
                        placeholder="Full name"
                        value={signupData.parentName}
                        onChange={(e) => handleSignupChange("parentName", e.target.value)}
                        required={showParentInfo}
                        disabled={signupLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="parentEmail">Parent/Guardian Email *</Label>
                      <Input
                        id="parentEmail"
                        type="email"
                        placeholder="parent@example.com"
                        value={signupData.parentEmail}
                        onChange={(e) => handleSignupChange("parentEmail", e.target.value)}
                        required={showParentInfo}
                        disabled={signupLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="parentPhone">Parent/Guardian Phone *</Label>
                      <Input
                        id="parentPhone"
                        type="tel"
                        placeholder="(555) 123-4567"
                        value={signupData.parentPhone}
                        onChange={(e) => handleSignupChange("parentPhone", e.target.value)}
                        required={showParentInfo}
                        disabled={signupLoading}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactName">Name *</Label>
                    <Input
                      id="emergencyContactName"
                      value={signupData.emergencyContactName}
                      onChange={(e) => handleSignupChange("emergencyContactName", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactRelationship">Relationship *</Label>
                    <Input
                      id="emergencyContactRelationship"
                      placeholder="e.g., Spouse, Parent, Sibling"
                      value={signupData.emergencyContactRelationship}
                      onChange={(e) => handleSignupChange("emergencyContactRelationship", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="emergencyContactPhone">Phone *</Label>
                    <Input
                      id="emergencyContactPhone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={signupData.emergencyContactPhone}
                      onChange={(e) => handleSignupChange("emergencyContactPhone", e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={signupLoading}>
                {signupLoading ? "Creating Account..." : "Create Account"}
              </Button>

              <div className="pt-4 border-t">
                <p className="text-sm text-center">
                  {"Already have an account? "}
                  <button
                    type="button"
                    onClick={() => setShowSignup(false)}
                    className="text-primary font-medium hover:underline"
                  >
                    Login
                  </button>
                </p>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
