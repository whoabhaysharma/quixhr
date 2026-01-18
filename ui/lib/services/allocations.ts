import api from '../api';
import { ApiResponse, ApiError } from '@/types/api';

export interface LeaveAllocation {
    id: string;
    employeeId: string;
    year: number;
    leaveType: 'ANNUAL' | 'SICK' | 'CASUAL' | 'MATERNITY' | 'PATERNITY' | 'UNPAID' | 'OTHER';
    allocated: number;
    used: number;
    employee?: {
        firstName: string;
        lastName: string;
        code?: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface CreateAllocationDto {
    year: number;
    leaveType: string;
    allocated: number;
}

export interface BulkAllocateDto {
    year: number;
    leaveGradeId?: string;
    employeeIds?: string[];
}

export interface GetAllocationsQuery {
    page?: number;
    limit?: number;
    year?: number;
    employeeId?: string;
    leaveType?: string;
}

export const allocationsService = {
    // Get all allocations (or filter by query)
    getAllocations: async (query?: GetAllocationsQuery): Promise<ApiResponse<LeaveAllocation[]>> => {
        try {
            const response = await api.get<ApiResponse<LeaveAllocation[]>>('/allocations', { params: query });
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to fetch allocations',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Get allocations for a specific employee
    getEmployeeAllocations: async (employeeId: string, query?: GetAllocationsQuery): Promise<ApiResponse<LeaveAllocation[]>> => {
        try {
            const response = await api.get<ApiResponse<LeaveAllocation[]>>(`/users/${employeeId}/allocations`, { params: query });
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to fetch employee allocations',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Create allocation for an employee
    createAllocation: async (employeeId: string, data: CreateAllocationDto): Promise<ApiResponse<LeaveAllocation>> => {
        try {
            const response = await api.post<ApiResponse<LeaveAllocation>>(`/users/${employeeId}/allocations`, data);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to create allocation',
                error.response?.data?.status,
                error.response?.status
            );
        }
    },

    // Bulk allocate
    bulkAllocate: async (data: BulkAllocateDto): Promise<ApiResponse<any>> => {
        try {
            const response = await api.post<ApiResponse<any>>('/allocations/bulk', data);
            return response.data;
        } catch (error: any) {
            throw new ApiError(
                error.response?.data?.message || 'Failed to bulk allocate',
                error.response?.data?.status,
                error.response?.status
            );
        }
    }
};
