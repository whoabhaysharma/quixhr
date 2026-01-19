"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/context/auth-context"
import { termsService, TermsAndConditions } from "@/services/terms"
import MDEditor from "@uiw/react-md-editor"
import { Loader2, Save, Plus, History } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { format } from "date-fns"
import { toast } from "sonner"

export default function TermsPage() {
    const { user } = useAuth()
    const organizationId = user?.organization?.id || user?.employee?.organizationId

    const [terms, setTerms] = useState<TermsAndConditions[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [content, setContent] = useState("**Terms and Conditions**\n\nEnter your terms here...")
    const [version, setVersion] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (organizationId) {
            loadTerms()
        }
    }, [organizationId])

    const loadTerms = async () => {
        try {
            const data = await termsService.getHistory(organizationId!)
            setTerms(data)
        } catch (err) {
            toast.error("Failed to load terms history")
        } finally {
            setIsLoading(false)
        }
    }

    const handleSave = async () => {
        if (!content || !version) {
            toast.error("Please provide content and version")
            return
        }

        setIsSaving(true)
        try {
            await termsService.createTerms(organizationId!, { content, version })
            toast.success("Terms published successfully")
            setVersion("")
            loadTerms()
        } catch (err) {
            toast.error("Failed to publish terms")
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
         return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="container py-6 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Terms & Conditions</h1>
                    <p className="text-muted-foreground">Manage organization policies and employee acceptance.</p>
                </div>
            </div>

            <Tabs defaultValue="create" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="create" className="flex items-center gap-2"><Plus className="w-4 h-4"/> New Version</TabsTrigger>
                    <TabsTrigger value="history" className="flex items-center gap-2"><History className="w-4 h-4"/> Version History</TabsTrigger>
                </TabsList>

                <TabsContent value="create">
                    <Card>
                        <CardHeader>
                            <CardTitle>Create New Version</CardTitle>
                            <CardDescription>
                                Publishing a new version will require all employees to re-accept the terms.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Version Name (e.g. v1.0)</label>
                                <Input
                                    placeholder="v1.0"
                                    value={version}
                                    onChange={e => setVersion(e.target.value)}
                                    className="max-w-xs"
                                />
                            </div>

                            <div className="space-y-2" data-color-mode="light">
                                <label className="text-sm font-medium">Content (Markdown)</label>
                                <MDEditor
                                    value={content}
                                    onChange={(val) => setContent(val || "")}
                                    height={400}
                                    className="border rounded-md overflow-hidden"
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button onClick={handleSave} disabled={isSaving}>
                                    {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2"/>}
                                    Publish
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="history">
                    <Card>
                        <CardHeader>
                            <CardTitle>Version History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {terms.map((term) => (
                                    <div key={term.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div>
                                            <h3 className="font-semibold text-lg">{term.version}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Published on {format(new Date(term.createdAt), "PPP")}
                                            </p>
                                        </div>
                                        <Button variant="outline" onClick={() => {
                                            setContent(term.content);
                                            toast.info("Content copied to editor");
                                        }}>
                                            Load into Editor
                                        </Button>
                                    </div>
                                ))}
                                {terms.length === 0 && <p className="text-muted-foreground text-center py-4">No terms found.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
