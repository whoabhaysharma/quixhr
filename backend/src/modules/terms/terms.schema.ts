import { z } from 'zod';

export const createTermsSchema = {
    body: z.object({
        content: z.string().min(1, "Content is required"),
        version: z.string().min(1, "Version is required"),
    }),
};

export const acceptTermsSchema = {
    params: z.object({
        organizationId: z.string().uuid(),
        termId: z.string().uuid(),
    }),
};

export const getTermsSchema = {
    params: z.object({
        organizationId: z.string().uuid(),
    }),
};
