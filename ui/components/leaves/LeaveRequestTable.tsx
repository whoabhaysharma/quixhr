import { useState } from "react";
import {
    Check,
    X,
    MoreHorizontal,
    Calendar,
    Clock,
    User,
    ArrowUpDown
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface LeaveRequest {
    id: string;
    employeeName: string;
    avatarUrl?: string;
    type: string;
    startDate: string;
    endDate: string;
    status: "pending" | "approved" | "rejected";
    submittedAt: string;
}

interface LeaveRequestTableProps {
    requests: LeaveRequest[];
    onAction: (id: string, status: "approved" | "rejected" | "pending") => void;
}

export default function LeaveRequestTable({ requests, onAction }: LeaveRequestTableProps) {
    return (
        <div className="w-full">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-muted/20 bg-muted/5">
                            <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                <div className="flex items-center gap-2 cursor-pointer hover:text-foreground transition-colors group">
                                    Employee <ArrowUpDown className="h-3 w-3 opacity-0 group-hover:opacity-40" />
                                </div>
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Type</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Duration</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Submitted</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-right">Status</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-muted/10">
                        {requests.map((request) => (
                            <tr key={request.id} className="group hover:bg-muted/5 transition-colors">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-9 w-9 border border-muted-foreground/5 shadow-sm">
                                            <AvatarImage src={request.avatarUrl} alt={request.employeeName} />
                                            <AvatarFallback className="bg-orange-50 text-orange-700 text-xs font-bold uppercase">
                                                {request.employeeName.substring(0, 2)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-sm font-bold text-foreground tracking-tight">{request.employeeName}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <Badge variant="outline" className="rounded-lg bg-orange-50/10 text-orange-600 border-orange-100 font-bold text-[10px] uppercase tracking-wider">
                                        {request.type}
                                    </Badge>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-foreground tracking-tight">
                                            <Calendar className="h-3 w-3 text-orange-500 opacity-60" />
                                            {request.startDate} - {request.endDate}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                                        <Clock className="h-3 w-3 opacity-40" />
                                        {request.submittedAt}
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-right">
                                    {request.status === "pending" && (
                                        <Badge variant="secondary" className="bg-muted/20 text-muted-foreground border-none px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                                            Pending
                                        </Badge>
                                    )}
                                    {request.status === "approved" && (
                                        <Badge variant="secondary" className="bg-green-50 text-green-600 border-none px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                                            Approved
                                        </Badge>
                                    )}
                                    {request.status === "rejected" && (
                                        <Badge variant="secondary" className="bg-red-50 text-red-600 border-none px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                                            Rejected
                                        </Badge>
                                    )}
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center justify-end gap-2">
                                        {request.status === "pending" ? (
                                            <>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() => onAction(request.id, "approved")}
                                                    className="h-8 w-8 rounded-lg text-green-600 hover:bg-green-50 transition-all border border-transparent hover:border-green-100"
                                                >
                                                    <Check className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() => onAction(request.id, "rejected")}
                                                    className="h-8 w-8 rounded-lg text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </>
                                        ) : (
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground/30 hover:text-muted-foreground">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="rounded-xl border-muted-foreground/10">
                                                    <DropdownMenuLabel className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Management</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="gap-2 rounded-lg cursor-pointer font-medium py-2">
                                                        <User className="h-4 w-4 opacity-50" />
                                                        View Profile
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        className="gap-2 rounded-lg cursor-pointer font-medium text-orange-600 focus:text-orange-600 focus:bg-orange-50 py-2"
                                                        onClick={() => onAction(request.id, "pending")}
                                                    >
                                                        Reset to Pending
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
