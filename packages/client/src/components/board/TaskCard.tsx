import { useDraggable } from "@dnd-kit/core";
import { Task } from "../../api/types";
import { cn } from "../../lib/utils";
import { dueStatusClasses, getDueStatus } from "../../lib/dueDate";

interface TaskCardProps {
  task: Task;
  isDoneColumn: boolean;
  onClick: () => void;
}

export function TaskCard({ task, isDoneColumn, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const status = getDueStatus(task.dueDate, isDoneColumn);
  const assigneeLabel = task.assigneeUser?.displayName ?? task.assigneeFreeText;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      style={
        transform
          ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 10 }
          : undefined
      }
      className={cn(
        "cursor-grab select-none rounded-md border p-3 text-sm shadow-sm active:cursor-grabbing",
        dueStatusClasses[status],
        isDragging && "opacity-50"
      )}
    >
      <p className="font-medium text-slate-900">{task.name}</p>
      {assigneeLabel && <p className="mt-1 text-xs text-slate-600">{assigneeLabel}</p>}
      <p className="mt-1 text-xs text-slate-500">
        Vence: {new Date(task.dueDate).toLocaleDateString("es-AR")}
      </p>
    </div>
  );
}
