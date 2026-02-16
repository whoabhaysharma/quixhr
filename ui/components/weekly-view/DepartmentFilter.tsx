import { ChevronLeft, ChevronRight, Calendar, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

const departments = [
    "All",
    "Engineering",
    "Design",
    "Marketing",
    "Operations"
];

export default function DepartmentFilter() {
    return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 px-6 py-5 bg-background border-b border-muted-foreground/10">
            {/* Department Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-muted/20 rounded-2xl border border-muted-foreground/5 shadow-inner">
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

            {/* Date Navigation & Additional Filters */}
            <div className="flex items-center gap-3">
                <div className="flex items-center bg-muted/20 rounded-2xl p-1 border border-muted-foreground/5">
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-white hover:text-orange-600 transition-colors">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center gap-2 px-4 py-2 cursor-pointer group">
                        <Calendar className="h-4 w-4 text-orange-500 opacity-60 group-hover:opacity-100 transition-opacity" />
                        <span className="text-sm font-bold text-foreground whitespace-nowrap">23 Oct - 29 Oct, 2023</span>
                    </div>

                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-white hover:text-orange-600 transition-colors">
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
