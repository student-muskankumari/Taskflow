'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { tasksApi } from '@/lib/api-services';
import { useToast } from './use-toast';
import type {
  Task,
  TaskListParams,
  CreateTaskRequest,
  UpdateTaskRequest,
  PaginatedResponse,
} from '@/types';

export const TASKS_QUERY_KEY = 'tasks';
const DEFAULT_PAGE_SIZE = 8;

export function useTasks(initialParams: TaskListParams = {}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // ── Filter / pagination state ──────────────────────────────
  const [params, setParamsState] = useState<Required<TaskListParams>>({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    search: '',
    status: '',
    priority: '',
    category: '',
    ...initialParams,
  });

  const queryKey = [TASKS_QUERY_KEY, params] as const;

  // ── Fetch tasks ───────────────────────────────────────────
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<PaginatedResponse<Task>, Error>({
    queryKey,
    queryFn: () => tasksApi.list(params),
    placeholderData: keepPreviousData, // smooth pagination
    staleTime: 30_000,
  });

  // ── Helpers ───────────────────────────────────────────────
  const setParams = useCallback(
    (updates: Partial<TaskListParams>) => {
      setParamsState((prev) => ({
        ...prev,
        ...updates,
        // Reset page on filter/search change (but not when page itself changes)
        page:
          'page' in updates
            ? (updates.page ?? 1)
            : 1,
      }));
    },
    [],
  );

  const setPage = useCallback(
    (page: number) => setParamsState((prev) => ({ ...prev, page })),
    [],
  );

  // ── Optimistic helpers ────────────────────────────────────
  function getCachedData(): PaginatedResponse<Task> | undefined {
    return queryClient.getQueryData<PaginatedResponse<Task>>(queryKey);
  }

  function updateCachedData(
    updater: (prev: PaginatedResponse<Task>) => PaginatedResponse<Task>,
  ) {
    queryClient.setQueryData<PaginatedResponse<Task>>(queryKey, (prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
  }

  // ── Create task ───────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (body: CreateTaskRequest) => tasksApi.create(body),

    onMutate: async (newTask) => {
      await queryClient.cancelQueries({ queryKey });
      const snapshot = getCachedData();

      // Optimistic insert
      updateCachedData((prev) => ({
        ...prev,
        total: prev.total + 1,
        data: [
          {
            ...newTask,
            id: -Date.now(), // Temp ID (negative avoids collisions)
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            userId: -1,
          } as Task,
          ...prev.data,
        ],
      }));

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot) {
        queryClient.setQueryData(queryKey, context.snapshot);
      }
      toast.error('Failed to create task. Please try again.');
    },

    onSuccess: () => {
      toast.success('Task created!');
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });

  // ── Update task ───────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateTaskRequest }) =>
      tasksApi.update(id, data),

    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey });
      const snapshot = getCachedData();

      updateCachedData((prev) => ({
        ...prev,
        data: prev.data.map((t) =>
          t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t,
        ),
      }));

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot) {
        queryClient.setQueryData(queryKey, context.snapshot);
      }
      toast.error('Failed to update task. Changes reverted.');
    },

    onSuccess: () => {
      toast.success('Task updated!');
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });

  // ── Toggle task ───────────────────────────────────────────
  const toggleMutation = useMutation({
    mutationFn: (id: number) => tasksApi.toggle(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const snapshot = getCachedData();

      updateCachedData((prev) => ({
        ...prev,
        data: prev.data.map((t) =>
          t.id === id
            ? {
                ...t,
                status: t.status === 'done' ? 'todo' : 'done',
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      }));

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot) {
        queryClient.setQueryData(queryKey, context.snapshot);
      }
      toast.error('Failed to update task status.');
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });

  // ── Delete task ───────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: (id: number) => tasksApi.delete(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const snapshot = getCachedData();

      updateCachedData((prev) => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
        data: prev.data.filter((t) => t.id !== id),
      }));

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot) {
        queryClient.setQueryData(queryKey, context.snapshot);
      }
      toast.error('Failed to delete task. Please try again.');
    },

    onSuccess: () => {
      toast.success('Task deleted.');
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });

  return {
    // Data
    tasks: data?.data ?? [],
    total: data?.total ?? 0,
    totalPages: data?.totalPages ?? 1,
    currentPage: params.page,

    // State
    isLoading,
    isFetching,
    isError,
    error: error?.message ?? null,
    params,

    // Actions
    setParams,
    setPage,
    refetch,

    createTask: createMutation.mutate,
    updateTask: (id: number, data: UpdateTaskRequest) =>
      updateMutation.mutate({ id, data }),
    toggleTask: toggleMutation.mutate,
    deleteTask: deleteMutation.mutate,

    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isToggling: toggleMutation.isPending,
  };
}
