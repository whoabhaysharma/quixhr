import { Search, Filter, Plus, LayoutGrid, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MembersFilterProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    viewMode: "grid" | "groups";
    onViewModeChange: (mode: "grid" | "groups") => void;
    onAddMember: () => void;
}

export default function MembersFilter({ searchQuery, onSearchChange, viewMode, onViewModeChange, onAddMember }: MembersFilterProps) {
    return (
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-6 px-6 py-5 bg-background border-b border-muted-foreground/10">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-6">
                {/* Search Bar */}
                <div className="relative group min-w-[350px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-orange-500 transition-colors z-10 pointer-events-none" />
                    <Input
                        type="text"
                        placeholder="Search members by name, role, team or email..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full pl-11 pr-4 h-12 bg-muted/20 border-muted-foreground/5 rounded-xl text-[13px] font-bold text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-orange-500/5 focus-visible:border-orange-200 transition-all"
                    />
                </div>
            </div>

            <div className="flex items-center gap-3">
                {/* View Mode Switcher using Shadcn Tabs */}
                <Tabs
                    value={viewMode}
                    onValueChange={(value) => onViewModeChange(value as "grid" | "groups")}
                    className="mr-2"
                >
                    <TabsList className="bg-muted/20 rounded-xl border border-muted-foreground/5 h-11 p-1 p-1">
                        <TabsTrigger
                            value="grid"
                            className="rounded-xl h-full px-4 gap-2 text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm"
                        >
                            <LayoutGrid className="h-3.5 w-3.5" />
                            Grid
                        </TabsTrigger>
                        <TabsTrigger
                            value="groups"
                            className="rounded-xl h-full px-4 gap-2 text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm"
                        >
                            <Users className="h-3.5 w-3.5" />
                            Groups
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <Button variant="outline" className="h-11 px-5 rounded-xl border-muted-foreground/10 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 font-bold text-sm transition-all shadow-sm hidden md:flex">
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                </Button>
                <Button
                    onClick={onAddMember}
                    className="h-11 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg shadow-orange-500/20 active:scale-95 transition-all"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Member
                </Button>
            </div>
        </div>
    );
}
