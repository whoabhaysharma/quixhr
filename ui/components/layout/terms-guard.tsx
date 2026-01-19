"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/context/auth-context"
import { termsService, TermsAndConditions } from "@/services/terms"
import { TermsModal } from "@/components/terms/terms-modal"

export function TermsGuard() {
    const { user } = useAuth()
    const [mustAccept, setMustAccept] = useState(false)
    const [terms, setTerms] = useState<TermsAndConditions | null>(null)

    useEffect(() => {
        const checkStatus = async () => {
            if (!user) return
            const orgId = user.organization?.id || user.employee?.organizationId

            // Only proceed if we have an orgId and are potentially an employee
            if (orgId && user.employee) {
                try {
                    const status = await termsService.getStatus(orgId)
                    if (status.mustAccept && status.terms) {
                        setTerms(status.terms)
                        setMustAccept(true)
                    } else {
                        setMustAccept(false)
                    }
                } catch (err) {
                    console.error("Failed to check terms status", err)
                }
            }
        }

        checkStatus()
    }, [user, user?.employee, user?.organization])

    if (!mustAccept || !terms) return null

    return (
        <TermsModal
            terms={terms}
            open={mustAccept}
            onAccept={() => setMustAccept(false)}
        />
    )
}
