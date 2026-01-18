"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { calendarService } from "@/lib/services/calendar"
import { Button } from "@/components/ui/button"
import { Plus, Calendar as CalendarIcon, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreateCalendarModal } from "@/components/calendars/CreateCalendarModal"

export default function CalendarsPage() {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

    const { data: calendarsResponse, isLoading, error } = useQuery({
        queryKey: ['calendars'],
        queryFn: () => calendarService.getCalendars(),
    })

    const calendarsData = calendarsResponse?.data
    const calendars = Array.isArray(calendarsData) ? calendarsData : (calendarsData as any)?.data || []

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Calendars</h1>
                    <p className="text-muted-foreground">Manage work schedules and holidays for your organization.</p>
                </div>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Calendar
                </Button>
            </div>

            {isLoading && (
                <div className="flex justify-center p-12">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            )}

            {!isLoading && calendars.length === 0 && (
                <div className="flex flex-col items-center justify-center p-12 border rounded-lg bg-slate-50 border-dashed">
                    <CalendarIcon className="h-10 w-10 text-slate-300 mb-4" />
                    <h3 className="text-lg font-medium text-slate-900">No calendars created</h3>
                    <p className="text-sm text-slate-500 mb-6 text-center max-w-sm">
                        Create your first calendar to define working hours and holidays for your employees.
                    </p>
                    <Button variant="outline" onClick={() => setIsCreateModalOpen(true)}>
                        Create Calendar
                    </Button>
                </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {calendars.map((calendar: any) => (
                    <Card key={calendar.id} className="hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-start">
                                <CardTitle className="text-lg font-bold">{calendar.name}</CardTitle>
                                <Badge variant="outline">{calendar.year}</Badge>
                            </div>
                            <CardDescription>
                                {calendar.weeklyRules.length} weekly rules configured
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 text-sm text-slate-600">
                                <div className="flex justify-between">
                                    <span>Work Hours:</span>
                                    <span className="font-medium">{calendar.dayStartTime} - {calendar.dayEndTime}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Holidays:</span>
                                    <span className="font-medium">{calendar.holidays.length}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Employees:</span>
                                    <span className="font-medium">{calendar.assignedEmployees?.length || 0}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <CreateCalendarModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
            />
        </div>
    )
}
