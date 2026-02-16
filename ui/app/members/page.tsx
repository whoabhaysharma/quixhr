"use client";

import { useState } from "react";
import { Users as UsersIcon, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/weekly-view/Header";
import MembersFilter from "@/components/members/MembersFilter";
import MemberCard from "@/components/members/MemberCard";
import AddMemberModal from "@/components/members/AddMemberModal";
import PageContainer from "@/components/layout/PageContainer";

const initialMembers = [
    {
        id: "1",
        name: "Alex Rivera",
        role: "Lead Designer",
        team: "Product Squad",
        email: "alex.rivera@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/men/32.jpg",
        invitationStatus: "active" as const
    },
    {
        id: "2",
        name: "Sarah Chen",
        role: "DevOps Engineer",
        team: "Platform Ops",
        email: "sarah.chen@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/women/44.jpg",
        invitationStatus: "active" as const
    },
    {
        id: "3",
        name: "James Wilson",
        role: "Frontend Dev",
        team: "Product Squad",
        email: "james.wilson@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/men/86.jpg",
        invitationStatus: "active" as const
    },
    {
        id: "4",
        name: "Maya Patel",
        role: "Product Manager",
        team: "Growth Hub",
        email: "maya.patel@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/women/68.jpg",
        invitationStatus: "active" as const
    },
    {
        id: "5",
        name: "Marcus Thorne",
        role: "Backend Architect",
        team: "Platform Ops",
        email: "m.thorne@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/men/45.jpg",
        invitationStatus: "active" as const
    },
    {
        id: "6",
        name: "Elena Rodriguez",
        role: "Head of Marketing",
        team: "Growth Hub",
        email: "elena@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/women/62.jpg",
        invitationStatus: "active" as const
    },
    {
        id: "7",
        name: "David Kim",
        role: "HR Director",
        team: "Core Ops",
        email: "david.kim@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/men/12.jpg",
        invitationStatus: "active" as const
    },
    {
        id: "8",
        name: "Sophie Bennett",
        role: "UX Researcher",
        team: "Product Squad",
        email: "sophie.b@quixhr.com",
        avatarUrl: "https://randomuser.me/api/portraits/women/33.jpg",
        invitationStatus: "active" as const
    }
];

export default function MembersPage() {
    const [members, setMembers] = useState(initialMembers);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "groups">("groups");
    const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const filteredMembers = members.filter(member => {
        const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTeam = !selectedTeam || member.team === selectedTeam;
        return matchesSearch && matchesTeam;
    });

    const groupedMembers = filteredMembers.reduce((acc, member) => {
        const team = member.team || "Unassigned";
        if (!acc[team]) acc[team] = [];
        acc[team].push(member);
        return acc;
    }, {} as Record<string, typeof members>);

    const resetFilters = () => {
        setSearchQuery("");
        setSelectedTeam(null);
    };

    const handleAddMember = (newMember: { name: string; email: string; team: string; role: string }) => {
        const member = {
            id: Math.random().toString(36).substr(2, 9),
            ...newMember,
            invitationStatus: "pending" as const
        };
        setMembers([member, ...members]);
    };

    return (
        <main className="flex flex-col min-h-screen bg-white">
            <Header />

            <PageContainer>
                <div className="space-y-10">
                    <MembersFilter
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        viewMode={viewMode}
                        onViewModeChange={setViewMode}
                        onAddMember={() => setIsAddModalOpen(true)}
                    />

                    {/* Page Header */}
                    <div className="flex items-center justify-between mb-10 px-2">
                        <div className="flex items-center gap-4">
                            {selectedTeam && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setSelectedTeam(null)}
                                    className="h-10 w-10 rounded-xl hover:bg-orange-50 hover:text-orange-600 transition-colors"
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </Button>
                            )}
                            <div>
                                <h2 className="text-2xl font-bold text-foreground tracking-tight">
                                    {selectedTeam ? selectedTeam : (viewMode === "grid" ? "Members Directory" : "Teams & Groups")}
                                </h2>
                                <p className="text-muted-foreground text-sm font-medium mt-1">
                                    {selectedTeam
                                        ? `Viewing all members assigned to the ${selectedTeam}`
                                        : (viewMode === "grid"
                                            ? "Manage and connect with your team members"
                                            : "Browse members by their collaborative groups")}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="text-right border-r pr-6 border-muted-foreground/10">
                                <span className="text-3xl font-bold text-orange-600">{filteredMembers.length}</span>
                                <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest ml-2">Members</span>
                            </div>
                            {!selectedTeam && (
                                <div className="text-right">
                                    <span className="text-3xl font-bold text-foreground">{Object.keys(groupedMembers).length}</span>
                                    <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest ml-2">Teams</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {filteredMembers.length > 0 ? (
                        (viewMode === "grid" || selectedTeam) ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredMembers.map((member) => (
                                    <MemberCard key={member.id} {...member} />
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-12">
                                {Object.entries(groupedMembers).map(([team, members]) => (
                                    <div key={team} className="space-y-6">
                                        <div className="flex items-center gap-3 px-2 border-l-4 border-orange-500 pl-4 py-1">
                                            <h3 className="text-xl font-bold text-foreground tracking-tight">{team}</h3>
                                            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30 mr-1" />
                                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{members.length} Members</span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setSelectedTeam(team)}
                                                className="ml-auto text-xs font-bold text-orange-600 hover:text-orange-700 hover:bg-orange-50 gap-1 rounded-xl"
                                            >
                                                Team View <ChevronRight className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                            {members.map((member) => (
                                                <MemberCard key={member.id} {...member} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    ) : (
                        <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-muted-foreground/10 rounded-[32px] bg-muted/5">
                            <div className="h-16 w-16 bg-muted/20 rounded-2xl flex items-center justify-center mb-4">
                                <UsersIcon className="h-8 w-8 text-muted-foreground/40" />
                            </div>
                            <h3 className="text-xl font-bold text-foreground">No matches found</h3>
                            <p className="text-muted-foreground text-sm font-medium mt-1 text-center max-w-xs">
                                We couldn't find any results for your current search.
                            </p>
                            <Button
                                variant="outline"
                                className="mt-8 rounded-xl px-8"
                                onClick={resetFilters}
                            >
                                Reset search
                            </Button>
                        </div>
                    )}
                </div>
            </PageContainer>

            <AddMemberModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddMember}
            />
        </main>
    );
}
