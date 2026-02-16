"use client";

import { usePathname } from "next/navigation";
import { Search, Bell } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Header() {
    const pathname = usePathname();

    const navLinks = [
        { name: "Roster", href: "/" },
        { name: "Members", href: "/members" },
        { name: "Leaves", href: "/leaves" }
    ];

    return (
        <div className="flex flex-col border-b bg-card">
            {/* Top Bar */}
            <div className="flex h-16 items-center justify-between px-6 overflow-hidden">
                <div className="flex items-center gap-4 md:gap-8 h-full overflow-x-auto scrollbar-hide">
                    {/* Logo Section */}
                    <div className="flex items-center gap-2 pr-4 border-r border-muted/20 h-8 shrink-0">
                        <div className="grid grid-cols-2 gap-0.5 p-0.5">
                            <div className="h-2 w-2 bg-orange-500 rounded-[1px]"></div>
                            <div className="h-2 w-2 bg-orange-500/40 rounded-[1px]"></div>
                            <div className="h-2 w-2 bg-orange-500/60 rounded-[1px]"></div>
                            <div className="h-2 w-2 bg-orange-500 rounded-[1px]"></div>
                        </div>
                        <span className="text-lg font-bold tracking-tighter">QuixHR</span>
                    </div>

                    {/* Navigation */}
                    <nav className="flex items-center gap-2 h-full">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className={cn(
                                        "px-4 h-full flex items-center text-sm font-bold transition-all relative",
                                        isActive
                                            ? "text-orange-600"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {link.name}
                                    {isActive && (
                                        <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-orange-500 rounded-full" />
                                    )}
                                </a>
                            );
                        })}
                    </nav>
                </div>

                {/* Right Section: Search & Profile */}
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40 transition-colors group-focus-within:text-orange-500" />
                        <input
                            type="text"
                            placeholder="Search anything..."
                            className="w-56 h-9 rounded-xl bg-muted/40 px-9 text-xs font-medium outline-none border border-transparent focus:border-orange-200 focus:bg-white focus:ring-4 focus:ring-orange-500/5 transition-all"
                        />
                    </div>

                    <div className="h-6 w-px bg-muted/20 mx-1" />

                    <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-all">
                        <Bell className="h-4.5 w-4.5" />
                    </Button>

                    <Avatar className="h-9 w-9 border border-muted-foreground/10 cursor-pointer shadow-sm transition-transform hover:scale-105">
                        <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                        <AvatarFallback>CN</AvatarFallback>
                    </Avatar>
                </div>
            </div>
        </div>
    );
}
