import { useDroppable } from "@dnd-kit/core";
import { Column, Task } from "../../api/types";
import { TaskCard } from "./TaskCard";
import { Button } from "../ui/Button";

interface ColumnViewProps {
  column: Column;
  onAddTask: () => void;
  onEditColumn: () => void;
  onTaskClick: (task: Task) => void;
}

export function ColumnView({ column, onAddTask, onEditColumn, onTaskClick }: ColumnViewProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { column } });

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col rounded-lg bg-slate-200/60 p-3 ${
        isOver ? "ring-2 ring-brand" : ""
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-medium text-slate-800">
          {column.name}
          {column.isDoneColumn && <span className="ml-1 text-xs text-slate-500">✓</span>}
        </h3>
        <button
          onClick={onEditColumn}
          className="text-xs text-slate-500 hover:text-slate-800"
          aria-label="Editar columna"
        >
          ⚙
        </button>
      </div>

      <div className="flex-1 space-y-2">
        {column.tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isDoneColumn={column.isDoneColumn}
            onClick={() => onTaskClick(task)}
          />
        ))}
      </div>

      <Button variant="ghost" className="mt-3 justify-start" onClick={onAddTask}>
        + Agregar tarea
      </Button>
    </div>
  );
}
