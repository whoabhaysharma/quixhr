import api, { ApiResponse } from '../api';

export interface Announcement {
    id: string;
    organizationId: string;
    title: string;
    content: string;
    authorId: string;
    isPinned: boolean;
    createdAt: string;
    updatedAt: string;
    author: {
        firstName: string;
        lastName: string;
        user?: {
            role: string;
        }
    };
}

export const AnnouncementService = {
    getAll: async () => {
        const response = await api.get<ApiResponse<Announcement[]>>('/api/v1/announcements');
        return response.data.data;
    },

    create: async (data: { title: string; content: string }) => {
        const response = await api.post<ApiResponse<Announcement>>('/api/v1/announcements', data);
        return response.data.data;
    },

    delete: async (id: string) => {
        await api.delete(`/api/v1/announcements/${id}`);
    },

    pin: async (id: string, isPinned: boolean) => {
        const response = await api.patch<ApiResponse<Announcement>>(`/api/v1/announcements/${id}/pin`, { isPinned });
        return response.data.data;
    }
};
