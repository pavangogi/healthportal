"use client"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FlaskConical, Download, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react"
import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"

export default function LabResultsPage() {
  const [labResults, setLabResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLabResults()
  }, [])

  async function loadLabResults() {
    try {
      const user = getCurrentUser()
      if (!user) return

      const res = await fetch(`/api/lab-results?patientId=${user.patientId}`)
      const data = await res.json()
      setLabResults(data)
    } catch (error) {
      console.error("Error loading lab results:", error)
    } finally {
      setLoading(false)
    }
  }

  const normalResults = labResults.filter((r) => r.status === "normal")
  const abnormalResults = labResults.filter((r) => r.status === "abnormal")
  const pendingResults = labResults.filter((r) => r.status === "pending")

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div>
      <PageHeader title="Lab Results" description="View your laboratory test results and trends" />

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Normal Results</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{normalResults.length}</div>
            <p className="text-xs text-muted-foreground">Within normal range</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Abnormal Results</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{abnormalResults.length}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Results</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingResults.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting results</p>
          </CardContent>
        </Card>
      </div>

      {/* Abnormal Results Alert */}
      {abnormalResults.length > 0 && (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardHeader>
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <CardTitle className="text-amber-900">Abnormal Results Detected</CardTitle>
                <CardDescription className="text-amber-700">
                  Some of your lab results are outside the normal range. Please consult with your healthcare provider.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Lab Results */}
      <div className="space-y-4">
        {labResults.map((result) => (
          <Card
            key={result.id}
            className={
              result.status === "abnormal" ? "border-amber-200" : result.status === "pending" ? "border-blue-200" : ""
            }
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-lg ${
                      result.status === "normal"
                        ? "bg-green-100"
                        : result.status === "abnormal"
                          ? "bg-amber-100"
                          : "bg-blue-100"
                    }`}
                  >
                    <FlaskConical
                      className={`h-7 w-7 ${
                        result.status === "normal"
                          ? "text-green-600"
                          : result.status === "abnormal"
                            ? "text-amber-600"
                            : "text-blue-600"
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl">{result.testName}</CardTitle>
                    <CardDescription className="mt-1">Test performed on {result.date}</CardDescription>
                  </div>
                </div>
                <Badge
                  variant={
                    result.status === "normal" ? "outline" : result.status === "abnormal" ? "destructive" : "secondary"
                  }
                  className={
                    result.status === "normal"
                      ? "bg-green-50 text-green-700 border-green-300"
                      : result.status === "abnormal"
                        ? ""
                        : "bg-blue-50 text-blue-700 border-blue-300"
                  }
                >
                  {result.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-sm font-medium mb-1">Result</p>
                  <p className="text-lg font-semibold">{result.result}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Reference Range</p>
                  <p className="text-sm text-muted-foreground">{result.range}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Ordered By</p>
                  <p className="text-sm text-muted-foreground">{result.orderedBy}</p>
                </div>
              </div>

              {result.status === "abnormal" && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-900">Action Required</p>
                      <p className="text-sm text-amber-700 mt-1">
                        This result is outside the normal range. Please schedule a follow-up appointment with your
                        healthcare provider to discuss these findings.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Download Report
                </Button>
                <Button variant="outline" size="sm">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Trends
                </Button>
                <Button variant="outline" size="sm">
                  Share with Provider
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
