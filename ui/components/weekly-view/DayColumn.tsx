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
        <div className="flex h-full min-h-[600px] flex-col gap-4 rounded-2xl bg-muted/30 p-4 transition-all hover:bg-muted/40">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-lg font-bold text-foreground">{dayName}</h2>
                    <p className="text-sm font-medium text-muted-foreground">{date}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full bg-orange-100 text-orange-600 hover:bg-orange-200 hover:text-orange-700">
                    <Plus className="h-3.5 w-3.5" />
                </Button>
            </div>

            <div className="flex flex-wrap gap-2 min-h-[24px]">
                {stats && (
                    <>
                        <div className="flex items-center gap-2 px-2 py-1 rounded bg-green-50 text-green-700 border border-green-100 leading-none">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500 shrink-0" />
                            <span className="text-[10px] font-bold uppercase tracking-wider pt-[1px]">OFFICE: {stats.office}</span>
                        </div>
                        <div className="flex items-center gap-2 px-2 py-1 rounded bg-blue-50 text-blue-700 border border-blue-100 leading-none">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                            <span className="text-[10px] font-bold uppercase tracking-wider pt-[1px]">HOME: {stats.home}</span>
                        </div>
                        <div className="flex items-center gap-2 px-2 py-1 rounded bg-red-50 text-red-700 border border-red-100 leading-none">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
                            <span className="text-[10px] font-bold uppercase tracking-wider pt-[1px]">LEAVE: {stats.leave}</span>
                        </div>
                    </>
                )}
            </div>

            <div className="flex flex-col gap-3 mt-2">
                {people.map((person) => (
                    <PeopleCard key={person.id} {...person} />
                ))}
            </div>
        </div>
    );
}
