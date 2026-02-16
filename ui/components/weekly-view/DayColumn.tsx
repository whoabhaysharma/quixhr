import PeopleCard from "./PeopleCard";
import { Plus, Building2, Home, Palmtree } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DayStats {
    office: number;
    home: number;
    leave: number;
}

interface DayColumnProps {
    dayName: string;
    date: string;
    stats?: DayStats;
    people: Array<{
        id: string;
        name: string;
        role: string;
        status: "IN-OFFICE" | "REMOTE" | "ON LEAVE";
        avatarUrl?: string;
    }>;
    isToday?: boolean;
    isEmpty?: boolean;
}

export default function DayColumn({ dayName, date, stats, people, isToday }: DayColumnProps) {
    return (
        <div className={`flex flex-col gap-6 py-6 px-4 transition-all group/column h-full ${isToday
                ? 'bg-orange-50/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] rounded-b-3xl'
                : ''
            }`}>
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                        <h2 className={`text-base font-bold tracking-tight transition-colors ${isToday ? 'text-orange-600' : 'text-foreground'}`}>
                            {dayName}
                        </h2>
                        {isToday && (
                            <div className="h-1.5 w-1.5 rounded-full bg-orange-500 ring-4 ring-orange-500/20" />
                        )}
                    </div>
                    <p className={`text-[11px] font-bold uppercase tracking-widest transition-colors ${isToday ? 'text-orange-500/60' : 'text-muted-foreground/60'}`}>{date}</p>
                </div>
                {!isToday && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl bg-muted/30 text-muted-foreground hover:bg-orange-50 hover:text-orange-600 opacity-0 group-hover/column:opacity-100 transition-all">
                        <Plus className="h-4 w-4" />
                    </Button>
                )}
            </div>

            {/* Stats Summary - Minimalist Dots & Counts */}
            {stats && (
                <div className="flex flex-wrap gap-4 px-1">
                    <div className="flex items-center gap-1.5 leading-none">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500 shrink-0" />
                        <span className="text-[11px] font-bold text-foreground">{stats.office}</span>
                    </div>
                    <div className="flex items-center gap-1.5 leading-none">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                        <span className="text-[11px] font-bold text-foreground">{stats.home}</span>
                    </div>
                    <div className="flex items-center gap-1.5 leading-none">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0" />
                        <span className="text-[11px] font-bold text-foreground">{stats.leave}</span>
                    </div>
                </div>
            )}

            {/* People Cards List */}
            <div className="flex flex-col gap-4 mt-2">
                {people.length > 0 ? (
                    people.map((person) => (
                        <PeopleCard key={person.id} {...person} />
                    ))
                ) : (
                    <div className="h-32 rounded-2xl border border-dashed border-muted-foreground/10 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">No Entries</span>
                    </div>
                )}
            </div>
        </div>
    );
}
