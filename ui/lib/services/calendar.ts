import api from '../api';
import { ApiResponse, ApiError } from '@/types/api';

export interface Calendar {
    id: string;
    companyId: string;
    name: string;
    year: number;
    dayStartTime: string;
    midDayCutoff: string;
    dayEndTime: string;
    weeklyRules: WeeklyRule[];
    holidays: Holiday[];
    assignedEmployees?: {
        id: string;
        name: string;
        role: string;
        email: string;
    }[];
    createdAt: string;
}

export interface WeeklyRule {
    dayOfWeek: number; // 0 = Sunday, 6 = Saturday
    rule: 'WORKING' | 'OFF' | 'ALTERNATE';
}

export interface Holiday {
    id?: string;
    startDate: string;
    endDate: string;
    name: string;
}

export interface CreateCalendarDto {
    companyId: string;
    name: string;
    year: number;
    dayStartTime: string;
    midDayCutoff: string;
    dayEndTime: string;
    weeklyRules?: WeeklyRule[];
    holidays?: Holiday[];
}

export interface UpdateCalendarDto {
    name?: string;
    dayStartTime?: string;
    midDayCutoff?: string;
    dayEndTime?: string;
}

// Helper to convert "HH:mm" to minutes (e.g., "09:00" -> 540)
const timeToMinutes = (time: string): number => {
    if (!time) return 0;
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

// Helper to convert minutes to "HH:mm" (e.g., 540 -> "09:00")
const minutesToTime = (minutes: number): string => {
    if (minutes === undefined || minutes === null) return "00:00";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

export const calendarService = {
    // Get all calendars
    getCalendars: async (): Promise<ApiResponse<Calendar[]>> => {
        try {
            const response = await api.get<ApiResponse<Calendar[]>>('/calendars');
            // Transform minutes back to HH:mm for UI
            const calendars = response.data.data.map((cal: any) => ({
                ...cal,
                dayStartTime: minutesToTime(cal.dayStartTime),
                midDayCutoff: minutesToTime(cal.midDayCutoff || cal.dayStartTime + 240), // Fallback if missing
                dayEndTime: minutesToTime(cal.dayEndTime),
            }));
            return { ...response.data, data: calendars };
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to fetch calendars',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Get single calendar by ID
    getCalendar: async (id: string): Promise<ApiResponse<Calendar>> => {
        try {
            const response = await api.get<ApiResponse<Calendar>>(`/calendars/${id}`);
            const cal = response.data.data as any;
            const transformed = {
                ...cal,
                dayStartTime: minutesToTime(cal.dayStartTime),
                midDayCutoff: minutesToTime(cal.midDayCutoff || cal.dayStartTime + 240),
                dayEndTime: minutesToTime(cal.dayEndTime),
            };
            return { ...response.data, data: transformed };
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to fetch calendar details',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Create new calendar
    createCalendar: async (data: CreateCalendarDto): Promise<ApiResponse<Calendar>> => {
        try {
            // Transform HH:mm to minutes for API
            const apiData = {
                ...data,
                dayStartTime: timeToMinutes(data.dayStartTime),
                midDayCutoff: timeToMinutes(data.midDayCutoff),
                dayEndTime: timeToMinutes(data.dayEndTime),
            };
            const response = await api.post<ApiResponse<Calendar>>('/calendars', apiData);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to create calendar',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Update calendar
    updateCalendar: async (id: string, data: UpdateCalendarDto): Promise<ApiResponse<Calendar>> => {
        try {
            const apiData: any = { ...data };
            if (data.dayStartTime) apiData.dayStartTime = timeToMinutes(data.dayStartTime);
            if (data.midDayCutoff) apiData.midDayCutoff = timeToMinutes(data.midDayCutoff);
            if (data.dayEndTime) apiData.dayEndTime = timeToMinutes(data.dayEndTime);

            const response = await api.patch<ApiResponse<Calendar>>(`/calendars/${id}`, apiData);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to update calendar',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Delete calendar
    deleteCalendar: async (id: string): Promise<ApiResponse<{ message: string }>> => {
        try {
            const response = await api.delete<ApiResponse<{ message: string }>>(`/calendars/${id}`);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to delete calendar',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Update weekly rule
    updateWeeklyRule: async (id: string, rule: WeeklyRule): Promise<ApiResponse<Calendar>> => {
        try {
            // Note: Check if backend expects full rule updates or specific endpoint structure
            // Provided backend routes show /:calendarId/weekly-rules (POST) or /weekly-rules/:ruleId (PATCH)
            // This method might need adjustment if it was intended to update ONE rule via generic put.
            // For now, retaining existing call but it might fail if backend route differs.
            // Backend has: POST /:calendarId/weekly-rules
            const response = await api.post<ApiResponse<Calendar>>(`/calendars/${id}/weekly-rules`, rule);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to update weekly rule',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Get holidays for a calendar
    getHolidays: async (id: string): Promise<ApiResponse<Holiday[]>> => {
        try {
            const response = await api.get<ApiResponse<Holiday[]>>(`/calendars/${id}/holidays`);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to fetch holidays',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Add holiday to calendar
    addHoliday: async (id: string, holiday: Omit<Holiday, 'id'>): Promise<ApiResponse<Holiday>> => {
        try {
            const response = await api.post<ApiResponse<Holiday>>(`/calendars/${id}/holidays`, holiday);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to add holiday',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Delete holiday from calendar
    deleteHoliday: async (calendarId: string, holidayId: string): Promise<ApiResponse<{ message: string }>> => {
        try {
            const response = await api.delete<ApiResponse<{ message: string }>>(`/calendars/${calendarId}/holidays/${holidayId}`);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to delete holiday',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },
};
