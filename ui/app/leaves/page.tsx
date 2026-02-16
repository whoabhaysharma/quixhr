"use client";

import { useState, useMemo } from "react";
import { Palmtree } from "lucide-react";
import Header from "@/components/weekly-view/Header";
import LeaveStats from "@/components/leaves/LeaveStats";
import LeaveRequestTable, { LeaveRequest } from "@/components/leaves/LeaveRequestTable";
import LeavesFilter from "@/components/leaves/LeavesFilter";
import PageContainer from "@/components/layout/PageContainer";

const initialRequests: LeaveRequest[] = [
    {
        id: "1",
        employeeName: "Alex Rivera",
        avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
        type: "Vacation",
        startDate: "Feb 20, 2026",
        endDate: "Feb 24, 2026",
        status: "pending",
        submittedAt: "2 hours ago"
    },
    {
        id: "2",
        employeeName: "Sarah Chen",
        avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
        type: "Sick Leave",
        startDate: "Feb 18, 2026",
        endDate: "Feb 18, 2026",
        status: "pending",
        submittedAt: "5 hours ago"
    },
    {
        id: "3",
        employeeName: "Marcus Thorne",
        avatarUrl: "https://randomuser.me/api/portraits/men/45.jpg",
        type: "Personal",
        startDate: "Mar 02, 2026",
        endDate: "Mar 03, 2026",
        status: "pending",
        submittedAt: "Yesterday"
    },
    {
        id: "4",
        employeeName: "Elena Rodriguez",
        avatarUrl: "https://randomuser.me/api/portraits/women/62.jpg",
        type: "Bereavement",
        startDate: "Feb 15, 2026",
        endDate: "Feb 17, 2026",
        status: "approved",
        submittedAt: "3 days ago"
    }
];

export default function LeavesPage() {
    const [requests, setRequests] = useState(initialRequests);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const filteredRequests = useMemo(() => {
        return requests.filter(req => {
            const matchesSearch = req.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [requests, searchQuery, statusFilter]);

    const handleAction = (id: string, status: "approved" | "rejected" | "pending") => {
        setRequests(prev => prev.map(req =>
            req.id === id ? { ...req, status } : req
        ));
    };

    return (
        <main className="flex flex-col min-h-screen bg-white">
            <Header />

            <PageContainer>
                {/* Page Header */}
                <div className="flex items-center justify-between mb-10">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-orange-50 rounded-2xl flex items-center justify-center border border-orange-100">
                                <Palmtree className="h-5 w-5 text-orange-600" />
                            </div>
                            <h1 className="text-2xl font-bold text-foreground tracking-tight">Leave Management</h1>
                        </div>
                        <p className="text-muted-foreground text-sm font-medium ml-13">Review and manage employee leave requests</p>
                    </div>
                </div>

                <LeaveStats />

                <div className="space-y-6">
                    <LeavesFilter
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        statusFilter={statusFilter}
                        onStatusFilterChange={setStatusFilter}
                    />

                    <div className="bg-white rounded-3xl border border-muted-foreground/10 shadow-md overflow-hidden transition-all hover:shadow-lg">
                        <div className="p-1">
                            <LeaveRequestTable
                                requests={filteredRequests}
                                onAction={handleAction}
                            />
                        </div>
                    </div>
                </div>
            </PageContainer>
        </main>
    );
}
