import Header from "./Header";
import DepartmentFilter from "./DepartmentFilter";
import DayColumn from "./DayColumn";

export default function WeeklyView() {
    const days = [
        {
            dayName: "Monday",
            date: "Oct 23",
            stats: { office: 12, home: 4, leave: 1 },
            people: [
                {
                    id: "1",
                    name: "Alex Rivera",
                    role: "Lead Designer",
                    status: "IN-OFFICE" as "IN-OFFICE",
                    avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
                },
                {
                    id: "2",
                    name: "Sarah Chen",
                    role: "DevOps Engineer",
                    status: "REMOTE" as "REMOTE",
                    avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
                },
                {
                    id: "3",
                    name: "James Wilson",
                    role: "Frontend Dev",
                    status: "ON LEAVE" as "ON LEAVE",
                    avatarUrl: "https://randomuser.me/api/portraits/men/86.jpg",
                }
            ],
        },
        {
            dayName: "Tuesday",
            date: "Oct 24",
            stats: { office: 10, home: 6, leave: 0 },
            people: [
                {
                    id: "4",
                    name: "Maya Patel",
                    role: "Product Manager",
                    status: "IN-OFFICE" as "IN-OFFICE",
                    avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg",
                },
                {
                    id: "5",
                    name: "Alex Rivera",
                    role: "Lead Designer",
                    status: "IN-OFFICE" as "IN-OFFICE",
                    avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
                },
            ],
        },
        {
            dayName: "Wednesday",
            date: "Oct 25",
            stats: { office: 8, home: 7, leave: 1 },
            people: [
                {
                    id: "6",
                    name: "Sarah Chen",
                    role: "DevOps Engineer",
                    status: "REMOTE" as "REMOTE",
                    avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
                },
            ],
        },
        {
            dayName: "Thursday",
            date: "Oct 26",
            stats: { office: 11, home: 4, leave: 1 },
            people: [],
            isEmpty: true
        },
        {
            dayName: "Friday",
            date: "Oct 27",
            stats: { office: 15, home: 2, leave: 0 },
            people: [
                {
                    id: "7",
                    name: "James Wilson",
                    role: "Frontend Dev",
                    status: "IN-OFFICE" as "IN-OFFICE",
                    avatarUrl: "https://randomuser.me/api/portraits/men/86.jpg",
                }
            ],
        },
        {
            dayName: "Saturday",
            date: "Oct 28",
            stats: { office: 0, home: 0, leave: 0 },
            people: [],
            isEmpty: true
        },
        {
            dayName: "Sunday",
            date: "Oct 29",
            stats: { office: 0, home: 0, leave: 0 },
            people: [],
            isEmpty: true
        },
    ];

    return (
        <div className="flex flex-col h-screen bg-gray-50/50">
            <Header />
            <DepartmentFilter />
            <div className="flex-1 overflow-x-auto p-6 scrollbar-hide">
                <div className="flex min-w-max pb-4">
                    {days.map((day, index) => (
                        <div key={index} className="flex">
                            <div className="w-[320px] shrink-0 px-3">
                                <DayColumn {...day} />
                            </div>
                            {index < days.length - 1 && (
                                <div className="w-[1px] h-[calc(100vh-280px)] bg-muted-foreground/10 my-auto shadow-sm" />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
