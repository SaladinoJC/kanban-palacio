export type DueStatus = "overdue" | "soon" | "ok";

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getDueStatus(dueDate: string, isDoneColumn: boolean): DueStatus {
  if (isDoneColumn) return "ok";

  const today = startOfDay(new Date());
  const due = startOfDay(new Date(dueDate));
  const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "overdue";
  if (diffDays <= 1) return "soon";
  return "ok";
}

export const dueStatusClasses: Record<DueStatus, string> = {
  overdue: "border-red-400 bg-red-50",
  soon: "border-amber-400 bg-amber-50",
  ok: "border-slate-200 bg-white",
};

export function isDueTodayOrOverdue(dueDate: string, isDoneColumn: boolean): boolean {
  if (isDoneColumn) return false;

  const today = startOfDay(new Date());
  const due = startOfDay(new Date(dueDate));
  return due.getTime() <= today.getTime();
}
