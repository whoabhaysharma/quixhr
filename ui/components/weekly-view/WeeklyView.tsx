import { useState, useMemo } from "react";
import {
    format,
    addDays,
    startOfWeek,
    subWeeks,
    addWeeks,
    isSameDay,
    eachDayOfInterval,
    endOfWeek
} from "date-fns";
import Header from "./Header";
import DepartmentFilter from "./DepartmentFilter";
import DayColumn from "./DayColumn";

export type Status = "ALL" | "IN-OFFICE" | "REMOTE" | "ON LEAVE";

interface Person {
    id: string;
    name: string;
    role: string;
    status: "IN-OFFICE" | "REMOTE" | "ON LEAVE";
    avatarUrl?: string;
}

// Mock data generator for dynamic dates
const getPeopleForDay = (date: Date): Person[] => {
    // Return different mock data based on day of week for demonstration
    const day = date.getDay();
    if (day === 0 || day === 6) return []; // Empty weekends

    const allPeople: Person[] = [
        { id: "1", name: "Alex Rivera", role: "Lead Designer", status: "IN-OFFICE", avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg" },
        { id: "2", name: "Sarah Chen", role: "DevOps Engineer", status: "REMOTE", avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg" },
        { id: "3", name: "James Wilson", role: "Frontend Dev", status: "ON LEAVE", avatarUrl: "https://randomuser.me/api/portraits/men/86.jpg" },
        { id: "4", name: "Maya Patel", role: "Product Manager", status: "IN-OFFICE", avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg" }
    ];

    // Randomize slightly for demo feel
    return allPeople.filter(() => Math.random() > 0.3);
};

export default function WeeklyView() {
    const [statusFilter, setStatusFilter] = useState<Status>("ALL");
    const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

    const days = useMemo(() => {
        const weekDays = eachDayOfInterval({
            start: currentWeekStart,
            end: endOfWeek(currentWeekStart, { weekStartsOn: 1 })
        });

        return weekDays.map(date => {
            const people = getPeopleForDay(date);
            return {
                dateObj: date,
                dayName: format(date, "EEEE"),
                date: format(date, "MMM d"),
                stats: {
                    office: people.filter(p => p.status === "IN-OFFICE").length,
                    home: people.filter(p => p.status === "REMOTE").length,
                    leave: people.filter(p => p.status === "ON LEAVE").length,
                },
                people,
                isToday: isSameDay(date, new Date()),
                isEmpty: people.length === 0
            };
        });
    }, [currentWeekStart]);

    const weekRangeLabel = `${format(days[0].dateObj, "d MMM")} - ${format(days[6].dateObj, "d MMM, yyyy")}`;

    const handlePrevWeek = () => setCurrentWeekStart(prev => subWeeks(prev, 1));
    const handleNextWeek = () => setCurrentWeekStart(prev => addWeeks(prev, 1));
    const handleToday = () => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));

    return (
        <div className="flex flex-col h-screen bg-white">
            <Header />
            <DepartmentFilter
                activeStatus={statusFilter}
                onStatusChange={setStatusFilter}
                currentWeekRange={weekRangeLabel}
                onPrevWeek={handlePrevWeek}
                onNextWeek={handleNextWeek}
                onToday={handleToday}
                isCurrentWeek={isSameDay(currentWeekStart, startOfWeek(new Date(), { weekStartsOn: 1 }))}
            />
            <div className="flex-1 overflow-x-auto p-8 scrollbar-hide">
                <div className="flex min-w-max">
                    {days.map((day, index) => {
                        const filteredPeople = statusFilter === "ALL"
                            ? day.people
                            : day.people.filter(p => p.status === statusFilter);

                        return (
                            <div key={day.dateObj.toISOString()} className="flex">
                                <div className="w-[320px] shrink-0 px-3">
                                    <DayColumn
                                        dayName={day.dayName}
                                        date={day.date}
                                        stats={day.stats}
                                        people={filteredPeople}
                                        isToday={day.isToday}
                                        isEmpty={filteredPeople.length === 0}
                                    />
                                </div>
                                {index < days.length - 1 && (
                                    <div className="w-[1px] h-[calc(100vh-280px)] bg-muted-foreground/10 my-auto shadow-sm" />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}



