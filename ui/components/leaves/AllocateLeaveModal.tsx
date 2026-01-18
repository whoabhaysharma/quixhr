"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Check, ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { allocationsService, CreateAllocationDto } from "@/lib/services/allocations"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "@/lib/api"

// Schema
const allocationFormSchema = z.object({
    employeeId: z.string().min(1, "Employee is required"),
    year: z.coerce.number().min(2020),
    type: z.string().min(1, "Type is required"), // Simplified enum check
    allocated: z.coerce.number().min(0),
})

type AllocationFormValues = z.infer<typeof allocationFormSchema>

interface AllocateLeaveModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function AllocateLeaveModal({ open, onOpenChange, onSuccess }: AllocateLeaveModalProps) {
    const queryClient = useQueryClient()
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Fetch employees (Simplified: In real app, might need search/pagination)
    const { data: employeesResponse, isLoading: isLoadingEmployees } = useQuery({
        queryKey: ['employees', 'list'],
        queryFn: async () => {
            // Fetch employees logic remains same
            const res = await api.get('/users?role=EMPLOYEE'); // Better to use users endpoint with role filter if available, or just org members
            // Original code used /org/employees which was placeholder.
            // Let's use /users which is usually available. Or stick to placeholder if backend not fully analyzed for users.
            // Backend `members.routes.ts` has `GET /users`.
            return res.data;
        },
        enabled: open,
        retry: false
    })

    // Fallback if endpoint fails layout
    const employees = (employeesResponse as any)?.data || (employeesResponse as any) || []

    const form = useForm<AllocationFormValues>({
        resolver: zodResolver(allocationFormSchema) as any,
        defaultValues: {
            year: new Date().getFullYear(),
            allocated: 0,
            type: "ANNUAL"
        },
    })

    const mutation = useMutation({
        mutationFn: (data: AllocationFormValues) => {
            const { employeeId, type, ...rest } = data;
            return allocationsService.createAllocation(employeeId, { ...rest, leaveType: type } as CreateAllocationDto);
        },
        onSuccess: () => {
            toast.success("Leave balance allocated successfully")
            onOpenChange(false)
            form.reset()
            if (onSuccess) onSuccess()
            // Invalidate allocations query if it exists
            queryClient.invalidateQueries({ queryKey: ['allocations'] })
        },
        onError: (error: any) => {
            toast.error(error.message || "Failed to allocate leave")
        }
    })

    function onSubmit(data: AllocationFormValues) {
        mutation.mutate(data)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Allocate Leave Balance</DialogTitle>
                    <DialogDescription>
                        Manually assign or adjust leave balance for an employee.
                        This will override existing positive balances or add to them depending on backend logic.
                        (Usually sets the 'allocated' field).
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-4">

                        <FormField
                            control={form.control}
                            name="employeeId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Employee</FormLabel>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <FormControl>
                                                <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value && "text-muted-foreground")}>
                                                    {field.value
                                                        ? employees.find((emp: any) => emp.id === field.value)?.firstName + " " + employees.find((emp: any) => emp.id === field.value)?.lastName
                                                        : "Select an employee"}
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-[300px] h-[300px] overflow-y-auto">
                                            {isLoadingEmployees ? (
                                                <DropdownMenuItem disabled>Loading...</DropdownMenuItem>
                                            ) : (
                                                employees.map((emp: any) => (
                                                    <DropdownMenuItem
                                                        key={emp.id}
                                                        onSelect={() => field.onChange(emp.id)}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                emp.id === field.value ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {emp.firstName} {emp.lastName} ({emp.code || emp.email})
                                                    </DropdownMenuItem>
                                                ))
                                            )}
                                            {employees.length === 0 && !isLoadingEmployees && (
                                                <DropdownMenuItem disabled>No employees found</DropdownMenuItem>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="year"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Year</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="allocated"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Days</FormLabel>
                                        <FormControl>
                                            <Input type="number" step="0.5" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Leave Type</FormLabel>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <FormControl>
                                                <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value && "text-muted-foreground")}>
                                                    {field.value ? field.value : "Select type"}
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-[200px]">
                                            {["ANNUAL", "SICK", "CASUAL", "MATERNITY", "PATERNITY", "UNPAID", "OTHER"].map((type) => (
                                                <DropdownMenuItem
                                                    key={type}
                                                    onSelect={() => field.onChange(type)}
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            type === field.value ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                    {type}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button type="submit" disabled={mutation.isPending}>
                                {mutation.isPending ? "Allocating..." : "Allocate"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
