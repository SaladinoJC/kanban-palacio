import { Task } from "../../api/types";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

interface DueTasksAlertProps {
  open: boolean;
  onClose: () => void;
  tasks: (Task & { columnName: string })[];
}

function formatDueDate(dueDate: string): string {
  return new Date(dueDate).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function DueTasksAlert({ open, onClose, tasks }: DueTasksAlertProps) {
  return (
    <Modal open={open} onClose={onClose} title="⚠️ Tareas vencidas o que vencen hoy">
      <div className="max-h-80 space-y-2 overflow-y-auto">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm"
          >
            <div className="font-medium text-slate-900">{task.name}</div>
            <div className="text-xs text-slate-500">
              {task.columnName} · vence {formatDueDate(task.dueDate)}
              {task.assigneeUser ? ` · ${task.assigneeUser.displayName}` : ""}
              {!task.assigneeUser && task.assigneeFreeText ? ` · ${task.assigneeFreeText}` : ""}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <Button onClick={onClose}>Entendido</Button>
      </div>
    </Modal>
  );
}
