import { api } from "./client";
import {
  ActivityLogEntry,
  Board,
  BoardDetail,
  Column,
  RecurringTask,
  Task,
  UserSummary,
} from "./types";

export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ user: UserSummary }>("/auth/login", { username, password }),
  logout: () => api.post<{ ok: true }>("/auth/logout"),
  me: () => api.get<{ user: UserSummary }>("/auth/me"),
};

export const usersApi = {
  list: () => api.get<{ users: UserSummary[] }>("/users"),
};

export const boardsApi = {
  list: () => api.get<{ boards: Board[] }>("/boards"),
  create: (name: string) => api.post<{ board: BoardDetail }>("/boards", { name }),
  get: (id: number) => api.get<{ board: BoardDetail }>(`/boards/${id}`),
  remove: (id: number) => api.delete<{ ok: true }>(`/boards/${id}`),
};

export const columnsApi = {
  create: (boardId: number, name: string, isDoneColumn = false) =>
    api.post<{ column: Column }>(`/boards/${boardId}/columns`, { name, isDoneColumn }),
  update: (
    id: number,
    data: Partial<{ name: string; order: number; isDoneColumn: boolean }>
  ) => api.patch<{ column: Column }>(`/columns/${id}`, data),
  remove: (id: number) => api.delete<{ ok: true }>(`/columns/${id}`),
};

export interface TaskInput {
  name: string;
  description?: string;
  assigneeUserId?: number | null;
  assigneeFreeText?: string | null;
  dueDate: string;
}

export const tasksApi = {
  create: (columnId: number, data: TaskInput) =>
    api.post<{ task: Task }>(`/columns/${columnId}/tasks`, data),
  update: (
    id: number,
    data: Partial<TaskInput & { columnId: number; order: number }>
  ) => api.patch<{ task: Task }>(`/tasks/${id}`, data),
  remove: (id: number) => api.delete<{ ok: true }>(`/tasks/${id}`),
};

export interface RecurringTaskInput {
  name: string;
  description?: string;
  columnId: number;
  assigneeUserId?: number | null;
  assigneeFreeText?: string | null;
  dayOfMonth: number;
  dueOffsetDays: number;
  intervalMonths: number;
  startMonth: number;
}

export const recurringTasksApi = {
  list: (boardId: number) =>
    api.get<{ recurringTasks: RecurringTask[] }>(`/boards/${boardId}/recurring-tasks`),
  create: (boardId: number, data: RecurringTaskInput) =>
    api.post<{ recurringTask: RecurringTask }>(`/boards/${boardId}/recurring-tasks`, data),
  update: (id: number, data: Partial<RecurringTaskInput>) =>
    api.patch<{ recurringTask: RecurringTask }>(`/recurring-tasks/${id}`, data),
  remove: (id: number) => api.delete<{ ok: true }>(`/recurring-tasks/${id}`),
};

export const activityLogApi = {
  list: (boardId: number, cursor?: number) =>
    api.get<{ entries: ActivityLogEntry[]; nextCursor: number | null }>(
      `/boards/${boardId}/activity-log${cursor ? `?cursor=${cursor}` : ""}`
    ),
};
