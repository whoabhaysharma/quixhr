"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { TermsAndConditions, termsService } from "@/services/terms"
import ReactMarkdown from "react-markdown"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

interface TermsModalProps {
    terms: TermsAndConditions
    open: boolean
    onAccept: () => void
}

export function TermsModal({ terms, open, onAccept }: TermsModalProps) {
    const [isAccepting, setIsAccepting] = useState(false)

    const handleAccept = async () => {
        setIsAccepting(true)
        try {
            await termsService.acceptTerms(terms.organizationId, terms.id)
            toast.success("Terms accepted")
            onAccept()
        } catch (err) {
            toast.error("Failed to accept terms")
        } finally {
            setIsAccepting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={() => {}}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col" onPointerDownOutside={e => e.preventDefault()} onEscapeKeyDown={e => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle>Terms and Conditions Update</DialogTitle>
                    <DialogDescription>
                        Please read and accept the updated terms and conditions (Version {terms.version}) to continue using the application.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto border p-4 rounded-md my-4 prose dark:prose-invert max-w-none">
                    <ReactMarkdown>{terms.content}</ReactMarkdown>
                </div>

                <DialogFooter>
                    <Button onClick={handleAccept} disabled={isAccepting} className="w-full sm:w-auto">
                        {isAccepting ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : null}
                        I Accept
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
