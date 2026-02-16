"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Mail, Users, Briefcase, Plus, ChevronDown, X, List } from "lucide-react";

interface AddMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (member: { name: string; email: string; team: string; role: string }) => void;
}

const teamOptions = [
    "Product Squad",
    "Platform Ops",
    "Growth Hub",
    "Core Ops",
    "Unassigned"
];

const roleOptions = [
    "Software Engineer",
    "Product Manager",
    "Product Designer",
    "QA Engineer",
    "Data Scientist",
    "Operations Lead"
];

export default function AddMemberModal({ isOpen, onClose, onAdd }: AddMemberModalProps) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        team: "Product Squad",
        role: "Software Engineer"
    });
    const [isCreatingNewTeam, setIsCreatingNewTeam] = useState(false);
    const [isCreatingNewRole, setIsCreatingNewRole] = useState(false);
    const [customTeam, setCustomTeam] = useState("");
    const [customRole, setCustomRole] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const submissionData = {
            ...formData,
            team: isCreatingNewTeam ? customTeam : formData.team,
            role: isCreatingNewRole ? customRole : formData.role
        };

        // Simulate a slight delay for "sending invitation"
        setTimeout(() => {
            onAdd(submissionData);
            setFormData({ name: "", email: "", team: "Product Squad", role: "Software Engineer" });
            setCustomTeam("");
            setCustomRole("");
            setIsCreatingNewTeam(false);
            setIsCreatingNewRole(false);
            setIsSubmitting(false);
            onClose();
        }, 800);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] rounded-2xl border-muted-foreground/10 bg-white shadow-2xl">
                <DialogHeader>
                    <div className="h-12 w-12 bg-orange-50 rounded-2xl flex items-center justify-center mb-4">
                        <Plus className="h-6 w-6 text-orange-600" />
                    </div>
                    <DialogTitle className="text-2xl font-bold tracking-tight">Invite Member</DialogTitle>
                    <DialogDescription className="text-muted-foreground font-medium">
                        Send an invitation to join your workspace. They will show as "Pending" until they accept.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">Full Name</Label>
                            <div className="relative group">
                                <Users className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-orange-500 transition-colors pointer-events-none z-10" />
                                <Input
                                    id="name"
                                    placeholder="John Doe"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="pl-11 h-12 bg-muted/20 border-muted-foreground/5 rounded-xl focus-visible:ring-orange-500/5 focus-visible:border-orange-200"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">Email Address</Label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-orange-500 transition-colors pointer-events-none z-10" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="john@example.com"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="pl-11 h-12 bg-muted/20 border-muted-foreground/5 rounded-xl focus-visible:ring-orange-500/5 focus-visible:border-orange-200"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="role" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">Role</Label>
                                {isCreatingNewRole ? (
                                    <div className="relative group">
                                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-orange-500 transition-colors pointer-events-none z-10" />
                                        <Input
                                            id="role"
                                            placeholder="Enter new role..."
                                            autoFocus
                                            required
                                            value={customRole}
                                            onChange={(e) => setCustomRole(e.target.value)}
                                            className="pl-11 pr-10 h-12 bg-muted/20 border-muted-foreground/5 rounded-xl focus-visible:ring-orange-500/5 focus-visible:border-orange-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setIsCreatingNewRole(false)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 h-6 w-6 flex items-center justify-center text-muted-foreground hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all"
                                        >
                                            <List className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ) : (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="h-12 bg-muted/20 border-muted-foreground/5 rounded-xl flex items-center justify-between px-4 font-bold text-sm hover:bg-muted/30 focus:ring-4 focus:ring-orange-500/5 focus:border-orange-200 transition-all w-full"
                                            >
                                                <div className="flex items-center gap-2 truncate">
                                                    <Briefcase className="h-4 w-4 opacity-50" />
                                                    <span className="truncate">{formData.role}</span>
                                                </div>
                                                <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-[180px] rounded-xl border-muted-foreground/10" align="start">
                                            {roleOptions.map((option) => (
                                                <DropdownMenuItem
                                                    key={option}
                                                    className="rounded-lg font-medium cursor-pointer"
                                                    onClick={() => setFormData({ ...formData, role: option })}
                                                >
                                                    {option}
                                                </DropdownMenuItem>
                                            ))}
                                            <div className="h-[1px] bg-muted-foreground/5 my-1" />
                                            <DropdownMenuItem
                                                className="rounded-lg font-bold text-orange-600 focus:text-orange-600 focus:bg-orange-50 cursor-pointer"
                                                onClick={() => setIsCreatingNewRole(true)}
                                            >
                                                <Plus className="h-3.5 w-3.5 mr-2" />
                                                Create New...
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                )}
                            </div>
                            <div className="space-y-2 flex flex-col">
                                <Label htmlFor="team" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70 mb-2">Team</Label>
                                {isCreatingNewTeam ? (
                                    <div className="relative group">
                                        <Input
                                            id="team"
                                            placeholder="Enter new team..."
                                            autoFocus
                                            required
                                            value={customTeam}
                                            onChange={(e) => setCustomTeam(e.target.value)}
                                            className="pr-10 h-12 bg-muted/20 border-muted-foreground/5 rounded-xl focus-visible:ring-orange-500/5 focus-visible:border-orange-200 font-bold"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setIsCreatingNewTeam(false)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 h-6 w-6 flex items-center justify-center text-muted-foreground hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all"
                                        >
                                            <List className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ) : (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="h-12 bg-muted/20 border-muted-foreground/5 rounded-xl flex items-center justify-between px-4 font-bold text-sm hover:bg-muted/30 focus:ring-4 focus:ring-orange-500/5 focus:border-orange-200 transition-all w-full"
                                            >
                                                <span className="truncate">{formData.team}</span>
                                                <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-[180px] rounded-xl border-muted-foreground/10" align="start">
                                            {teamOptions.map((option) => (
                                                <DropdownMenuItem
                                                    key={option}
                                                    className="rounded-lg font-medium cursor-pointer"
                                                    onClick={() => setFormData({ ...formData, team: option })}
                                                >
                                                    {option}
                                                </DropdownMenuItem>
                                            ))}
                                            <div className="h-[1px] bg-muted-foreground/5 my-1" />
                                            <DropdownMenuItem
                                                className="rounded-lg font-bold text-orange-600 focus:text-orange-600 focus:bg-orange-50 cursor-pointer"
                                                onClick={() => setIsCreatingNewTeam(true)}
                                            >
                                                <Plus className="h-3.5 w-3.5 mr-2" />
                                                Create New...
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                )}
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            className="rounded-xl font-bold text-muted-foreground hover:text-foreground"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-8 font-bold shadow-lg shadow-orange-500/20 active:scale-95 transition-all"
                        >
                            {isSubmitting ? "Sending..." : "Send Invitation"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
