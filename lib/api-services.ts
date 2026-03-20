/**
 * API Services
 *
 * All API calls are centralized here. Components and hooks
 * never call apiClient directly — always through these functions.
 */

import { apiClient } from './api-client';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Task,
  TaskListParams,
  PaginatedResponse,
  CreateTaskRequest,
  UpdateTaskRequest,
} from '@/types';

// ── Auth ──────────────────────────────────────────────────────

export const authApi = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/register', data);
    return res.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Always proceed with client-side logout even if server call fails
    }
  },

  async getMe(): Promise<AuthResponse['user']> {
    const res = await apiClient.get<AuthResponse['user']>('/auth/me');
    return res.data;
  },
};

// ── Tasks ─────────────────────────────────────────────────────

export const tasksApi = {
  async list(params: TaskListParams = {}): Promise<PaginatedResponse<Task>> {
    // Clean up empty params to avoid sending empty query strings
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined),
    );
    const res = await apiClient.get<PaginatedResponse<Task>>('/tasks', {
      params: cleanParams,
    });
    return res.data;
  },

  async create(data: CreateTaskRequest): Promise<Task> {
    const res = await apiClient.post<Task>('/tasks', data);
    return res.data;
  },

  async update(id: number, data: UpdateTaskRequest): Promise<Task> {
    const res = await apiClient.patch<Task>(`/tasks/${id}`, data);
    return res.data;
  },

  async toggle(id: number): Promise<Task> {
    const res = await apiClient.patch<Task>(`/tasks/${id}/toggle`);
    return res.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/tasks/${id}`);
  },
};
