import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface StatProps {
    label: string;
    value: string | number;
    description: string;
    trend?: string;
}

function StatCard({ label, value, description, trend }: StatProps) {
    return (
        <div className="bg-white rounded-xl border border-muted-foreground/10 p-6 flex flex-col gap-2 transition-all shadow-sm">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{label}</span>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 text-muted-foreground/30 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="rounded-xl">
                            <p>{description}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
            <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-foreground">{value}</span>
                {trend && (
                    <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg">
                        {trend}
                    </span>
                )}
            </div>
        </div>
    );
}

export default function LeaveStats() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <StatCard
                label="Total Requests"
                value="24"
                description="Total leave requests submitted this month"
                trend="+12%"
            />
            <StatCard
                label="Pending Approval"
                value="08"
                description="Requests currently waiting for admin action"
            />
            <StatCard
                label="Approved this Month"
                value="16"
                description="Number of requests successfully approved"
            />
        </div>
    );
}
