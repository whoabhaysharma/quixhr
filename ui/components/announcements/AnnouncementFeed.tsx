"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/context/auth-context"
import { Announcement, AnnouncementService } from "@/lib/services/announcements"
import { CreateAnnouncementDialog } from "./CreateAnnouncementDialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import { Pin, Trash2, Megaphone } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function AnnouncementFeed() {
    const { user } = useAuth()
    const [announcements, setAnnouncements] = useState<Announcement[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchAnnouncements = async () => {
        try {
            const data = await AnnouncementService.getAll()
            setAnnouncements(data)
        } catch (error) {
            console.error("Failed to fetch announcements", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchAnnouncements()
    }, [])

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this announcement?")) return
        try {
            await AnnouncementService.delete(id)
            toast.success("Announcement deleted")
            fetchAnnouncements()
        } catch (error) {
            toast.error("Failed to delete announcement")
        }
    }

    const handlePin = async (id: string, currentPinStatus: boolean) => {
        try {
            await AnnouncementService.pin(id, !currentPinStatus)
            toast.success(currentPinStatus ? "Unpinned" : "Pinned")
            fetchAnnouncements()
        } catch (error) {
            toast.error("Failed to update pin status")
        }
    }

    const isAdmin = user?.user?.role && ['SUPER_ADMIN', 'ORG_ADMIN', 'HR_ADMIN'].includes(user.user.role)

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Announcements</h2>
                    <p className="text-slate-500 mt-1">Updates, news, and memes for the team.</p>
                </div>
                <CreateAnnouncementDialog onSuccess={fetchAnnouncements} />
            </div>

            {isLoading ? (
                <div className="grid gap-4">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="animate-pulse">
                            <CardHeader className="h-20 bg-slate-100" />
                            <CardContent className="h-32 bg-slate-50" />
                        </Card>
                    ))}
                </div>
            ) : announcements.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-xl">
                    <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900">It's quiet in here</h3>
                    <p className="text-slate-500">Be the first to announce something!</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {announcements.map((announcement) => {
                        const isMyPost = user?.employee?.id === announcement.authorId;

                        return (
                        <Card
                            key={announcement.id}
                            className={`
                                transition-all duration-200 hover:shadow-md border-slate-200
                                ${announcement.isPinned ? 'border-l-4 border-l-indigo-600 bg-indigo-50/30' : ''}
                            `}
                        >
                            <CardHeader className="flex flex-row items-start justify-between pb-2">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        {announcement.isPinned && (
                                            <Badge className="bg-indigo-600 hover:bg-indigo-700">
                                                <Pin className="w-3 h-3 mr-1" /> Pinned
                                            </Badge>
                                        )}
                                        <span className="text-xs font-medium text-slate-500">
                                            {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                                        </span>
                                    </div>
                                    <CardTitle className="text-xl font-bold text-slate-900">
                                        {announcement.title}
                                    </CardTitle>
                                </div>
                                {(isAdmin || isMyPost) && (
                                    <div className="flex items-center gap-2">
                                        {isAdmin && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-slate-400 hover:text-indigo-600"
                                                onClick={() => handlePin(announcement.id, announcement.isPinned)}
                                                title={announcement.isPinned ? "Unpin" : "Pin"}
                                            >
                                                <Pin className={`w-4 h-4 ${announcement.isPinned ? "fill-current" : ""}`} />
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-slate-400 hover:text-rose-600"
                                            onClick={() => handleDelete(announcement.id)}
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                )}
                            </CardHeader>
                            <CardContent>
                                <div className="prose prose-slate max-w-none text-slate-700 whitespace-pre-wrap leading-relaxed">
                                    {announcement.content}
                                </div>
                                <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-100">
                                    <Avatar className="h-8 w-8 border border-slate-200">
                                        <AvatarFallback className="text-xs bg-slate-100 text-slate-600 font-bold">
                                            {announcement.author.firstName[0]}{announcement.author.lastName[0]}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="text-sm">
                                        <p className="font-semibold text-slate-900">
                                            {announcement.author.firstName} {announcement.author.lastName}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )})}
                </div>
            )}
        </div>
    )
}
