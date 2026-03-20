// ============================================================
// CORE DOMAIN TYPES
// ============================================================

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskCategory =
  | 'Work'
  | 'Personal'
  | 'Health'
  | 'Finance'
  | 'Learning'
  | 'Other';

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  category?: TaskCategory;
  dueDate?: string; // ISO date string YYYY-MM-DD
  createdAt: string; // ISO datetime string
  updatedAt: string;
  userId: number;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

// ============================================================
// API REQUEST / RESPONSE TYPES
// ============================================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface TaskListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  category?: TaskCategory | '';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  category?: TaskCategory | '';
  dueDate?: string;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {}

// ============================================================
// FORM TYPES
// ============================================================

export interface TaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  category: TaskCategory | '';
  dueDate: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// ============================================================
// API ERROR TYPE
// ============================================================

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

// ============================================================
// CONSTANTS
// ============================================================

export const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];
export const TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];
export const TASK_CATEGORIES: TaskCategory[] = [
  'Work',
  'Personal',
  'Health',
  'Finance',
  'Learning',
  'Other',
];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};
