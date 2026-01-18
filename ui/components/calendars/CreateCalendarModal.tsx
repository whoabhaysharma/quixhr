"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Calendar as CalendarIcon, Trash2, Plus } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

import { toast } from "sonner"
import { calendarService, CreateCalendarDto } from "@/lib/services/calendar"
import { useQueryClient } from "@tanstack/react-query"

// Validation Schema (Same as before)
const calendarFormSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    year: z.coerce.number().min(2000).max(2100),
    dayStartTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
    midDayCutoff: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
    dayEndTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
    weeklyRules: z.array(z.object({
        dayOfWeek: z.number().min(0).max(6),
        rule: z.enum(["WORKING", "OFF", "ALTERNATE"]),
    })),
    holidays: z.array(z.object({
        name: z.string().min(1, "Holiday name is required"),
        startDate: z.date(),
        endDate: z.date(),
    }))
})

type CalendarFormValues = z.infer<typeof calendarFormSchema>

const DAYS = [
    { id: 1, label: "Mon" },
    { id: 2, label: "Tue" },
    { id: 3, label: "Wed" },
    { id: 4, label: "Thu" },
    { id: 5, label: "Fri" },
    { id: 6, label: "Sat" },
    { id: 0, label: "Sun" },
]

interface CreateCalendarModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function CreateCalendarModal({ open, onOpenChange }: CreateCalendarModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const queryClient = useQueryClient()

    const form = useForm<CalendarFormValues>({
        resolver: zodResolver(calendarFormSchema) as any,
        defaultValues: {
            name: "",
            year: new Date().getFullYear(),
            dayStartTime: "09:00",
            midDayCutoff: "13:00",
            dayEndTime: "18:00",
            weeklyRules: [
                { dayOfWeek: 1, rule: "WORKING" },
                { dayOfWeek: 2, rule: "WORKING" },
                { dayOfWeek: 3, rule: "WORKING" },
                { dayOfWeek: 4, rule: "WORKING" },
                { dayOfWeek: 5, rule: "WORKING" },
                { dayOfWeek: 6, rule: "OFF" },
                { dayOfWeek: 0, rule: "OFF" },
            ],
            holidays: [],
        },
    })

    const { fields, append, remove } = useFieldArray({
        name: "holidays",
        control: form.control,
    })

    const toggleDay = (dayId: number, checked: boolean) => {
        const currentRules = form.getValues("weeklyRules")
        if (checked) {
            if (!currentRules.find(r => r.dayOfWeek === dayId)) {
                form.setValue("weeklyRules", [...currentRules, { dayOfWeek: dayId, rule: "WORKING" }])
            }
        } else {
            form.setValue("weeklyRules", currentRules.filter(r => r.dayOfWeek !== dayId))
        }
    }

    const isDayWorking = (dayId: number) => {
        const rule = form.watch("weeklyRules").find(r => r.dayOfWeek === dayId)
        return !!rule
    }

    async function onSubmit(data: CalendarFormValues) {
        setIsSubmitting(true)
        try {
            const apiData: CreateCalendarDto = {
                ...data,
                companyId: "",
                holidays: data.holidays.map(h => ({
                    name: h.name,
                    startDate: format(h.startDate, "yyyy-MM-dd"),
                    endDate: format(h.endDate, "yyyy-MM-dd"),
                })),
                weeklyRules: data.weeklyRules.map(r => ({
                    ...r,
                    rule: r.rule,
                }))
            }

            await calendarService.createCalendar(apiData);

            toast.success("Calendar created successfully")
            onOpenChange(false)
            form.reset()
            queryClient.invalidateQueries({ queryKey: ['calendars'] })
        } catch (error: any) {
            toast.error(error.message || "Something went wrong")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl h-[90vh] flex flex-col p-0">
                <DialogHeader className="px-6 py-4 border-b">
                    <DialogTitle>Create New Calendar</DialogTitle>
                    <DialogDescription>
                        Define work hours, weekly schedule, and holidays for a new fiscal year calendar.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6 py-4">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-8 pb-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>Calendar Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Regular Shift" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="year"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>Fiscal Year</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <FormField
                                    control={form.control}
                                    name="dayStartTime"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>Start Time</FormLabel>
                                            <FormControl>
                                                <Input type="time" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="midDayCutoff"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>Half Day Cutoff</FormLabel>
                                            <FormControl>
                                                <Input type="time" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="dayEndTime"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>End Time</FormLabel>
                                            <FormControl>
                                                <Input type="time" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-sm font-medium">Weekly Schedule</h3>
                                <div className="flex flex-wrap gap-4">
                                    {DAYS.map((day) => (
                                        <div key={day.id} className="flex items-center space-x-2 border p-3 rounded-md">
                                            <Checkbox
                                                id={`day-${day.id}`}
                                                checked={isDayWorking(day.id)}
                                                onCheckedChange={(checked) => toggleDay(day.id, checked as boolean)}
                                            />
                                            <label
                                                htmlFor={`day-${day.id}`}
                                                className="text-sm font-medium leading-none cursor-pointer"
                                            >
                                                {day.label}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                <FormDescription>
                                    Unchecked days are considered OFF days.
                                </FormDescription>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-medium">Holidays</h3>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => append({ name: "", startDate: new Date(), endDate: new Date() })}
                                    >
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Holiday
                                    </Button>
                                </div>

                                {fields.length === 0 && (
                                    <p className="text-sm text-slate-500 italic">No holidays added yet.</p>
                                )}

                                <div className="space-y-4">
                                    {fields.map((field, index) => (
                                        <div key={field.id} className="flex gap-4 items-start border p-4 rounded-lg bg-slate-50">
                                            <FormField
                                                control={form.control}
                                                name={`holidays.${index}.name`}
                                                render={({ field }: { field: any }) => (
                                                    <FormItem className="flex-1">
                                                        <FormLabel className="text-xs">Holiday Name</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="New Year" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name={`holidays.${index}.startDate`}
                                                render={({ field }: { field: any }) => (
                                                    <FormItem className="flex-1">
                                                        <FormLabel className="text-xs">Start Date</FormLabel>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <FormControl>
                                                                    <Button
                                                                        variant={"outline"}
                                                                        className={cn(
                                                                            "w-full pl-3 text-left font-normal",
                                                                            !field.value && "text-muted-foreground"
                                                                        )}
                                                                    >
                                                                        {field.value ? (
                                                                            format(field.value, "PPP")
                                                                        ) : (
                                                                            <span>Pick a date</span>
                                                                        )}
                                                                        <CalendarIcon className="opacity-50 ml-auto h-4 w-4" />
                                                                    </Button>
                                                                </FormControl>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0" align="start">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={field.value}
                                                                    onSelect={field.onChange}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name={`holidays.${index}.endDate`}
                                                render={({ field }: { field: any }) => (
                                                    <FormItem className="flex-1">
                                                        <FormLabel className="text-xs">End Date</FormLabel>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <FormControl>
                                                                    <Button
                                                                        variant={"outline"}
                                                                        className={cn(
                                                                            "w-full pl-3 text-left font-normal",
                                                                            !field.value && "text-muted-foreground"
                                                                        )}
                                                                    >
                                                                        {field.value ? (
                                                                            format(field.value, "PPP")
                                                                        ) : (
                                                                            <span>Pick a date</span>
                                                                        )}
                                                                        <CalendarIcon className="opacity-50 ml-auto h-4 w-4" />
                                                                    </Button>
                                                                </FormControl>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0" align="start">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={field.value}
                                                                    onSelect={field.onChange}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="mt-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                                                onClick={() => remove(index)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-4 pt-4 border-t">
                                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? "Creating..." : "Create Calendar"}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
