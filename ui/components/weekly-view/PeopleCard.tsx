import { MoreHorizontal, Building2, Home, Palmtree } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface PeopleCardProps {
    name: string;
    role: string;
    status: "IN-OFFICE" | "REMOTE" | "ON LEAVE";
    avatarUrl?: string;
}

export default function PeopleCard({ name, role, status, avatarUrl }: PeopleCardProps) {
    const getStatusStyles = (status: string) => {
        switch (status) {
            case "IN-OFFICE":
                return "bg-orange-50 text-orange-700 border-orange-200";
            case "REMOTE":
                return "bg-blue-50 text-blue-700 border-blue-200";
            case "ON LEAVE":
                return "bg-purple-50 text-purple-700 border-purple-200";
            default:
                return "bg-muted text-muted-foreground border-transparent";
        }
    };

    const getStatusDotColor = (status: string) => {
        switch (status) {
            case "IN-OFFICE": return "bg-orange-500";
            case "REMOTE": return "bg-blue-500";
            case "ON LEAVE": return "bg-purple-500";
            default: return "bg-muted-foreground";
        }
    };

    return (
        <div className="group relative flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-orange-200/50">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <Avatar className="h-11 w-11 border-2 border-background shadow-sm">
                        <AvatarImage src={avatarUrl} alt={name} />
                        <AvatarFallback className="bg-orange-50 text-orange-700 font-bold">
                            {name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col overflow-hidden">
                        <h3 className="text-[15px] font-bold text-foreground leading-tight tracking-tight truncate">{name}</h3>
                        <p className="text-xs text-muted-foreground font-medium mt-0.5 truncate">{role}</p>
                    </div>
                </div>
                <button className="text-muted-foreground/50 hover:text-muted-foreground transition-colors p-1 rounded-md hover:bg-muted opacity-0 group-hover:opacity-100">
                    <MoreHorizontal className="h-4 w-4" />
                </button>
            </div>

            <div className="flex items-center">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider leading-none ${getStatusStyles(status)}`}>
                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${getStatusDotColor(status)}`} />
                    <span className="pt-[1px]">{status}</span>
                </div>
            </div>
        </div>
    );
}
