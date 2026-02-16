import { Mail, MoreHorizontal, User, UserMinus, UserPlus, Settings2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface MemberCardProps {
    name: string;
    role: string;
    team: string;
    email: string;
    avatarUrl?: string;
    invitationStatus?: 'active' | 'pending';
}

export default function MemberCard({ name, role, team, email, avatarUrl, invitationStatus = 'active' }: MemberCardProps) {
    const isPending = invitationStatus === 'pending';

    return (
        <div className={`group relative flex flex-col gap-5 rounded-2xl border border-muted-foreground/10 bg-white p-6 transition-all duration-300 hover:shadow-lg hover:border-orange-200/50 ${isPending ? 'opacity-80' : ''}`}>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Avatar className={`h-14 w-14 border border-muted-foreground/5 shadow-sm transition-all ${isPending ? 'grayscale-[0.5]' : ''}`}>
                            <AvatarImage src={avatarUrl} alt={name} className="object-cover" />
                            <AvatarFallback className="bg-orange-50 text-orange-700 text-lg font-bold uppercase">
                                {name.substring(0, 2)}
                            </AvatarFallback>
                        </Avatar>
                        {isPending && (
                            <div className="absolute -top-1 -right-1 h-4 w-4 bg-orange-500 border-2 border-white rounded-full animate-pulse" />
                        )}
                    </div>
                    <div className="flex flex-col">
                        <h3 className="text-base font-bold text-foreground leading-tight">
                            {name}
                        </h3>
                        <p className="text-xs text-muted-foreground font-medium mt-0.5">
                            {role}
                        </p>
                    </div>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/20 hover:text-muted-foreground transition-colors rounded-lg hover:bg-muted/50">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl border-muted-foreground/10">
                        <DropdownMenuLabel className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-2 py-1.5 disabled:opacity-50">Member Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="gap-2 rounded-lg cursor-pointer font-medium py-2">
                            <User className="h-4 w-4 opacity-50" />
                            View Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 rounded-lg cursor-pointer font-medium py-2">
                            <Settings2 className="h-4 w-4 opacity-50" />
                            Edit Details
                        </DropdownMenuItem>
                        {isPending && (
                            <DropdownMenuItem className="gap-2 rounded-lg cursor-pointer font-medium text-orange-600 focus:text-orange-600 focus:bg-orange-50 py-2">
                                <UserPlus className="h-4 w-4 opacity-50" />
                                Resend Invite
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="gap-2 rounded-lg cursor-pointer font-medium text-destructive focus:text-destructive focus:bg-destructive/5 py-2">
                            <UserMinus className="h-4 w-4 opacity-50" />
                            {isPending ? "Cancel Invite" : "Remove Member"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-xs text-muted-foreground font-medium px-3 py-2 rounded-xl bg-muted/20 border border-muted-foreground/5">
                    <Mail className="h-3.5 w-3.5 opacity-40 shrink-0" />
                    <span className="truncate">{email}</span>
                </div>

                <div className="flex items-center justify-between pt-1">
                    <Badge variant="secondary" className="bg-orange-50 text-orange-600 border-orange-100/50 px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                        {team}
                    </Badge>
                    <div className="flex items-center gap-1.5">
                        {isPending ? (
                            <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-orange-200 text-orange-600 bg-orange-50/50 px-2 py-0 border-dashed">
                                Pending
                            </Badge>
                        ) : (
                            <>
                                <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Active</span>
                                <div className="h-1.5 w-1.5 rounded-full bg-orange-500/30" />
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
