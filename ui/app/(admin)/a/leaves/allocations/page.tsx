"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Loader2, Plus, Calendar as CalendarIcon, Filter, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AllocateLeaveModal } from "@/components/leaves/AllocateLeaveModal"
import { allocationsService } from "@/lib/services/allocations"
import { format } from "date-fns"

export default function AllocationsPage() {
    const [isAllocateModalOpen, setIsAllocateModalOpen] = useState(false)
    const [yearFilter, setYearFilter] = useState<number>(new Date().getFullYear())
    const [typeFilter, setTypeFilter] = useState<string>("ALL")

    const { data: allocationsResponse, isLoading, error } = useQuery({
        queryKey: ['allocations', yearFilter, typeFilter],
        queryFn: () => allocationsService.getAllocations({
            year: yearFilter,
            leaveType: typeFilter === "ALL" ? undefined : typeFilter
        }),
    })

    const allocations = (allocationsResponse as any)?.data?.data || (Array.isArray((allocationsResponse as any)?.data) ? (allocationsResponse as any)?.data : [])

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Leave Allocations</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage leave balances for all employees.
                    </p>
                </div>
                <Button onClick={() => setIsAllocateModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Allocate Leave
                </Button>
            </div>

            <Card>
                <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                        <CardTitle>Allocations Overview</CardTitle>
                        <div className="flex gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" className="w-[120px] justify-between">
                                        {yearFilter || "Year"}
                                        <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    {[2023, 2024, 2025, 2026].map(y => (
                                        <DropdownMenuItem
                                            key={y}
                                            onSelect={() => setYearFilter(y)}
                                        >
                                            {y}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" className="w-[180px] justify-between">
                                        {typeFilter === "ALL" ? "All Types" : typeFilter}
                                        <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onSelect={() => setTypeFilter("ALL")}>
                                        All Types
                                    </DropdownMenuItem>
                                    {["ANNUAL", "SICK", "CASUAL", "MATERNITY", "PATERNITY", "UNPAID", "OTHER"].map(type => (
                                        <DropdownMenuItem
                                            key={type}
                                            onSelect={() => setTypeFilter(type)}
                                        >
                                            {type}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 text-rose-500">
                            Failed to load allocations. Please try again.
                        </div>
                    ) : allocations.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Filter className="h-12 w-12 mx-auto mb-3 opacity-20" />
                            <p>No allocations found for the selected filters.</p>
                        </div>
                    ) : (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Employee</TableHead>
                                        <TableHead>Year</TableHead>
                                        <TableHead>Leave Type</TableHead>
                                        <TableHead className="text-right">Allocated</TableHead>
                                        <TableHead className="text-right">Used</TableHead>
                                        <TableHead className="text-right">Balance</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {allocations.map((allocation: any) => (
                                        <TableRow key={allocation.id}>
                                            <TableCell className="font-medium">
                                                {allocation.employee
                                                    ? `${allocation.employee.firstName} ${allocation.employee.lastName}`
                                                    : 'Unknown Employee'}
                                                {allocation.employee?.code && (
                                                    <span className="ml-2 text-xs text-muted-foreground p-1 bg-slate-100 rounded">
                                                        {allocation.employee.code}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>{allocation.year}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{allocation.leaveType}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">{allocation.allocated}</TableCell>
                                            <TableCell className="text-right text-muted-foreground">{allocation.used}</TableCell>
                                            <TableCell className="text-right font-bold text-green-600">
                                                {allocation.allocated - allocation.used}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <AllocateLeaveModal
                open={isAllocateModalOpen}
                onOpenChange={setIsAllocateModalOpen}
            />
        </div>
    )
}
