import api from '../lib/api';

export interface TermsAndConditions {
    id: string;
    organizationId: string;
    content: string;
    version: string;
    createdAt: string;
}

export interface TermsStatus {
    mustAccept: boolean;
    terms: TermsAndConditions | null;
}

export const termsService = {
    createTerms: async (orgId: string, data: { content: string; version: string }) => {
        const response = await api.post(`/org/${orgId}/terms`, data);
        return response.data;
    },

    getHistory: async (orgId: string) => {
        const response = await api.get<{ status: string; data: TermsAndConditions[] }>(`/org/${orgId}/terms`);
        return response.data.data;
    },

    getLatest: async (orgId: string) => {
        const response = await api.get<{ status: string; data: TermsAndConditions }>(`/org/${orgId}/terms/latest`);
        return response.data.data;
    },

    getStatus: async (orgId: string) => {
        const response = await api.get<{ status: string; data: TermsStatus }>(`/org/${orgId}/terms/status`);
        return response.data.data;
    },

    acceptTerms: async (orgId: string, termsId: string) => {
        const response = await api.post(`/org/${orgId}/terms/${termsId}/accept`);
        return response.data;
    }
};
