"use client"

import { AppShell, NavGroup } from "@/components/layout/app-shell"
import { Users, Clock, Calendar, FileText, LayoutDashboard } from "lucide-react"

import { useAuth } from "@/context/auth-context"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user } = useAuth()
    const navGroups: NavGroup[] = [
        {
            title: "Overview",
            items: [
                { name: "Dashboard", href: "/a/dashboard", icon: LayoutDashboard }
            ]
        },
        {
            title: "Workforce",
            items: [
                { name: "People", href: "/a/people", icon: Users },
                { name: "Attendance", href: "/a/attendance", icon: Clock, disabled: true, badge: "Soon" }
            ]
        },
        {
            title: "Leave & Holidays",
            items: [
                { name: "Allocations", href: "/a/leaves/allocations", icon: Calendar },
                { name: "Calendars & Rules", href: "/a/calendars", icon: Calendar }
            ]
        },
        {
            title: "Requests",
            items: [
                { name: "Leave Requests", href: "/a/leaves", icon: FileText }
            ]
        },
        {
            title: "System",
            items: [
                { name: "Audit Logs", href: "/a/audit", icon: LayoutDashboard, disabled: true, badge: "Soon" }
            ]
        }
    ]

    return (
        <AppShell
            navGroups={navGroups}
            allowedRoles={['ORG_ADMIN', 'HR_ADMIN', 'MANAGER']}
            basePath="/a"
            brand={{ name: "QuixHR", badge: "Admin", color: "bg-blue-600" }}
        >
            {children}
        </AppShell>
    )
}
