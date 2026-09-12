export interface UserSummary {
  id: number;
  username: string;
  displayName: string;
}

export interface Board {
  id: number;
  name: string;
  createdAt: string;
}

export interface Column {
  id: number;
  boardId: number;
  name: string;
  order: number;
  isDoneColumn: boolean;
  tasks: Task[];
}

export interface Task {
  id: number;
  boardId: number;
  columnId: number;
  name: string;
  description: string | null;
  assigneeUserId: number | null;
  assigneeFreeText: string | null;
  assigneeUser: { id: number; displayName: string } | null;
  createdAt: string;
  dueDate: string;
  order: number;
}

export interface BoardDetail extends Board {
  columns: Column[];
}

export interface RecurringTask {
  id: number;
  boardId: number;
  columnId: number;
  column: { id: number; name: string };
  name: string;
  description: string | null;
  assigneeUserId: number | null;
  assigneeFreeText: string | null;
  assigneeUser: { id: number; displayName: string } | null;
  dayOfMonth: number;
  dueOffsetDays: number;
  intervalMonths: number;
  startMonth: number;
}

export interface ActivityLogEntry {
  id: number;
  userId: number;
  user: { id: number; displayName: string };
  action: "CREATE" | "UPDATE" | "MOVE" | "DELETE";
  entityType: "BOARD" | "COLUMN" | "TASK" | "RECURRING_TASK";
  entityId: number;
  entityName: string;
  boardId: number | null;
  metadata: string | null;
  createdAt: string;
}
