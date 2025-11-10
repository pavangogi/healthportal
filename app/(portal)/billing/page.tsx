"use client"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreditCard, DollarSign, Clock, CheckCircle2, AlertCircle, Download, Calendar } from "lucide-react"
import { useState } from "react"

// Mock invoices data (can be moved to API later)
const mockInvoices = [
  {
    id: "INV-001",
    description: "Annual Physical Examination",
    date: "2024-01-15",
    dueDate: "2024-02-15",
    amount: 250.0,
    status: "paid",
  },
  {
    id: "INV-002",
    description: "Blood Work - Complete Panel",
    date: "2024-02-10",
    dueDate: "2024-03-10",
    amount: 180.0,
    status: "pending",
  },
  {
    id: "INV-003",
    description: "Specialist Consultation",
    date: "2024-03-05",
    dueDate: "2024-04-05",
    amount: 300.0,
    status: "pending",
  },
]

export default function BillingPage() {
  const [invoices, setInvoices] = useState(mockInvoices)

  const pendingInvoices = invoices.filter((i) => i.status === "pending")
  const paidInvoices = invoices.filter((i) => i.status === "paid")
  const overdueInvoices = invoices.filter((i) => i.status === "overdue")

  const totalPending = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0)
  const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0)

  return (
    <div>
      <PageHeader title="Billing & Payments" description="Manage your medical bills and payment history" />

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalPending.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{pendingInvoices.length} invoice(s)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalPaid.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{paidInvoices.length} invoice(s)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overdueInvoices.length}</div>
            <p className="text-xs text-muted-foreground">Requires immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Methods</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">Visa ending in 4242</p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Alert */}
      {overdueInvoices.length > 0 && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardHeader>
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <CardTitle className="text-red-900">Overdue Payment</CardTitle>
                <CardDescription className="text-red-700">
                  You have {overdueInvoices.length} overdue invoice(s). Please make a payment to avoid late fees.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pendingInvoices.length})</TabsTrigger>
          <TabsTrigger value="paid">Paid ({paidInvoices.length})</TabsTrigger>
          <TabsTrigger value="all">All Invoices ({mockInvoices.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingInvoices.length > 0 ? (
            pendingInvoices.map((invoice) => (
              <Card key={invoice.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-amber-100">
                        <DollarSign className="h-7 w-7 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl">{invoice.description}</CardTitle>
                        <CardDescription className="mt-1">Invoice Date: {invoice.date}</CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">${invoice.amount.toFixed(2)}</p>
                      <Badge variant="secondary" className="mt-2">
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Due Date: {invoice.dueDate}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="default" size="sm">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay Now
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Download Invoice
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
                <CheckCircle2 className="h-12 w-12 text-green-600 mb-4" />
                <p className="text-lg font-medium mb-2">All Caught Up!</p>
                <p className="text-sm text-muted-foreground">You have no pending invoices</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="paid" className="space-y-4">
          {paidInvoices.map((invoice) => (
            <Card key={invoice.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-green-100">
                      <CheckCircle2 className="h-7 w-7 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{invoice.description}</CardTitle>
                      <CardDescription className="mt-1">Invoice Date: {invoice.date}</CardDescription>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${invoice.amount.toFixed(2)}</p>
                    <Badge className="mt-2 bg-green-500 hover:bg-green-600">{invoice.status}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Download Receipt
                  </Button>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {mockInvoices.map((invoice) => (
            <Card key={invoice.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-lg ${
                        invoice.status === "paid"
                          ? "bg-green-100"
                          : invoice.status === "overdue"
                            ? "bg-red-100"
                            : "bg-amber-100"
                      }`}
                    >
                      {invoice.status === "paid" ? (
                        <CheckCircle2 className="h-7 w-7 text-green-600" />
                      ) : invoice.status === "overdue" ? (
                        <AlertCircle className="h-7 w-7 text-red-600" />
                      ) : (
                        <DollarSign className="h-7 w-7 text-amber-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{invoice.description}</CardTitle>
                      <CardDescription className="mt-1">Invoice Date: {invoice.date}</CardDescription>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${invoice.amount.toFixed(2)}</p>
                    <Badge
                      variant={invoice.status === "paid" ? "default" : "secondary"}
                      className={
                        invoice.status === "paid"
                          ? "mt-2 bg-green-500 hover:bg-green-600"
                          : invoice.status === "overdue"
                            ? "mt-2 bg-red-500 hover:bg-red-600"
                            : "mt-2"
                      }
                    >
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <Calendar className="h-4 w-4" />
                  <span>Due Date: {invoice.dueDate}</span>
                </div>
                <div className="flex gap-2">
                  {invoice.status !== "paid" && (
                    <Button variant="default" size="sm">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay Now
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    {invoice.status === "paid" ? "Download Receipt" : "Download Invoice"}
                  </Button>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
