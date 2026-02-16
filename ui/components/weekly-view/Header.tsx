import { Search, Bell, Grid, ChevronRight, ChevronLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default function Header() {
    return (
        <div className="flex flex-col border-b bg-background">
            {/* Top Bar */}
            <div className="flex h-16 items-center justify-between px-6">
                <div className="flex items-center gap-2">
                    <div className="grid grid-cols-2 gap-0.5 p-0.5">
                        <div className="h-2.5 w-2.5 bg-orange-500"></div>
                        <div className="h-2.5 w-2.5 bg-orange-500"></div>
                        <div className="h-2.5 w-2.5 bg-orange-500"></div>
                        <div className="h-2.5 w-2.5 bg-orange-500"></div>
                    </div>
                    <span className="text-xl font-bold tracking-tight">QuixHR</span>
                </div>

                <div className="flex items-center gap-8">
                    <nav className="flex items-center gap-6">
                        <a
                            href="/"
                            className="font-semibold text-orange-500 hover:text-orange-600 transition-colors py-5 border-b-2 border-orange-500"
                        >
                            Weekly View
                        </a>
                        <a
                            href="/members"
                            className="text-muted-foreground hover:text-foreground transition-colors font-medium py-5"
                        >
                            Members
                        </a>
                        <a href="#" className="text-muted-foreground hover:text-foreground transition-colors font-medium py-5">Teams</a>
                        <a href="#" className="text-muted-foreground hover:text-foreground transition-colors font-medium py-5">Analytics</a>
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search teammates..."
                            className="w-full rounded-md bg-muted px-9 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
                        />
                    </div>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-muted">
                        <Bell className="h-5 w-5" />
                    </Button>
                    <Avatar className="h-9 w-9 border cursor-pointer">
                        <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                        <AvatarFallback>CN</AvatarFallback>
                    </Avatar>
                </div>
            </div>
        </div>
    );
}
