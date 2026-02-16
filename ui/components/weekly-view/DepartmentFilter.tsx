import { ChevronLeft, ChevronRight, Calendar, Filter, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Status } from "./WeeklyView";

const departments = [
    "All",
    "Engineering",
    "Design",
    "Marketing",
    "Operations"
];

interface DepartmentFilterProps {
    activeStatus: Status;
    onStatusChange: (status: Status) => void;
    currentWeekRange: string;
    onPrevWeek: () => void;
    onNextWeek: () => void;
    onToday: () => void;
    isCurrentWeek: boolean;
}

export default function DepartmentFilter({
    activeStatus,
    onStatusChange,
    currentWeekRange,
    onPrevWeek,
    onNextWeek,
    onToday,
    isCurrentWeek
}: DepartmentFilterProps) {
    const statusItems: { label: string; value: Status; color: string; activeColor: string }[] = [
        { label: "Office", value: "IN-OFFICE", color: "bg-orange-500", activeColor: "bg-orange-600/10 border-orange-200/50 text-orange-600" },
        { label: "Remote", value: "REMOTE", color: "bg-blue-500", activeColor: "bg-blue-600/10 border-blue-200/50 text-blue-600" },
        { label: "Leave", value: "ON LEAVE", color: "bg-purple-500", activeColor: "bg-purple-600/10 border-purple-200/50 text-purple-600" },
    ];

    const toggleStatus = (status: Status) => {
        if (activeStatus === status) {
            onStatusChange("ALL");
        } else {
            onStatusChange(status);
        }
    };

    return (
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-6 px-6 py-5 bg-background border-b border-muted-foreground/10">
            <div className="flex items-center gap-6 overflow-x-auto pb-1 xl:pb-0 scrollbar-hide">
                {/* Department Segmented Control */}
                <div className="flex items-center gap-1 p-1 bg-muted/20 rounded-2xl border border-muted-foreground/5 shadow-inner shrink-0">
                    {departments.map((dept, index) => (
                        <button
                            key={dept}
                            className={`px-5 py-2.5 rounded-xl text-[13px] font-bold transition-all duration-300 ${index === 0
                                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20 transform scale-[1.02]"
                                : "text-muted-foreground hover:text-foreground hover:bg-white/50"
                                }`}
                        >
                            {dept}
                        </button>
                    ))}
                </div>

                <div className="h-6 w-[1px] bg-muted-foreground/10 shrink-0 hidden sm:block" />

                {/* Interactive Status Toggles */}
                <div className="flex items-center gap-2 shrink-0">
                    {statusItems.map((item) => {
                        const isActive = activeStatus === item.value;
                        return (
                            <button
                                key={item.value}
                                onClick={() => toggleStatus(item.value)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-200 ${isActive
                                    ? `${item.activeColor} shadow-sm transform scale-[1.02] border font-bold`
                                    : "bg-muted/10 border-transparent text-muted-foreground/60 hover:bg-muted/20 hover:text-muted-foreground"
                                    }`}
                            >
                                <div className={`h-2 w-2 rounded-full ${item.color} ${isActive ? "ring-4 ring-current/10" : ""}`} />
                                <span className="text-[11px] font-bold uppercase tracking-widest">{item.label}</span>
                                {isActive && <X className="h-3 w-3 ml-1 opacity-60" />}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Date Navigation & Additional Filters */}
            <div className="flex items-center gap-4 shrink-0 self-end xl:self-auto">
                {!isCurrentWeek && (
                    <Button
                        variant="ghost"
                        onClick={onToday}
                        className="h-11 px-4 rounded-2xl text-orange-600 font-bold text-xs gap-2 hover:bg-orange-50 transition-all animate-in fade-in slide-in-from-right-4 duration-300"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Back to Today
                    </Button>
                )}

                <div className="flex items-center bg-muted/20 rounded-2xl p-1 border border-muted-foreground/5">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onPrevWeek}
                        className="h-9 w-9 rounded-xl hover:bg-white hover:text-orange-600 transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center gap-2 px-4 py-2 cursor-pointer group" onClick={onToday}>
                        <Calendar className="h-4 w-4 text-orange-500 opacity-60 group-hover:opacity-100 transition-opacity" />
                        <span className="text-sm font-bold text-foreground whitespace-nowrap">{currentWeekRange}</span>
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onNextWeek}
                        className="h-9 w-9 rounded-xl hover:bg-white hover:text-orange-600 transition-colors"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                <Button variant="outline" size="icon" className="h-11 w-11 rounded-2xl border-muted-foreground/10 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 transition-all shadow-sm">
                    <Filter className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

