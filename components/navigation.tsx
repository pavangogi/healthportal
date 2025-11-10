"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, Calendar, FileText, Pill, FlaskConical, CreditCard, User, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/appointments", label: "Appointments", icon: Calendar },
  { href: "/medical-records", label: "Medical Records", icon: FileText },
  { href: "/prescriptions", label: "Prescriptions", icon: Pill },
  { href: "/lab-results", label: "Lab Results", icon: FlaskConical },
  { href: "/billing", label: "Billing", icon: CreditCard },
]

export function Navigation() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = () => {
    sessionStorage.removeItem("patient")
    sessionStorage.removeItem("currentUser")
    localStorage.removeItem("currentPatient")
    router.push("/login")
  }

  return (
    <div className="flex h-screen flex-col border-r bg-muted/20">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">HP</span>
          </div>
          <span className="text-lg font-semibold">HealthPortal</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User Section */}
      <div className="border-t p-4 space-y-2">
        <Link href="/profile">
          <Button variant="ghost" className="w-full justify-start gap-3">
            <User className="h-5 w-5" />
            Profile
          </Button>
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </Button>
      </div>
    </div>
  )
}
