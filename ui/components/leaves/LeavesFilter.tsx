import { Search, ListFilter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface LeavesFilterProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    statusFilter: string;
    onStatusFilterChange: (status: string) => void;
}

const statuses = [
    { id: 'all', label: 'All Requests' },
    { id: 'pending', label: 'Pending' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
];

export default function LeavesFilter({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusFilterChange
}: LeavesFilterProps) {
    return (
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
            {/* Status Tabs */}
            <div className="flex items-center bg-muted/20 p-1 rounded-xl border border-muted-foreground/5 w-fit">
                {statuses.map((status) => (
                    <button
                        key={status.id}
                        onClick={() => onStatusFilterChange(status.id)}
                        className={cn(
                            "px-5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap",
                            statusFilter === status.id
                                ? "bg-white text-orange-600 shadow-sm"
                                : "text-muted-foreground hover:text-foreground hover:bg-white/50"
                        )}
                    >
                        {status.label}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="relative w-full md:w-80 group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 transition-colors group-focus-within:text-orange-500" />
                <Input
                    placeholder="Search by employee name..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="h-11 pl-10 pr-4 rounded-xl bg-white border-muted-foreground/10 focus:border-orange-200 focus:ring-2 focus:ring-orange-500/5 transition-all shadow-sm font-medium"
                />
            </div>
        </div>
    );
}
