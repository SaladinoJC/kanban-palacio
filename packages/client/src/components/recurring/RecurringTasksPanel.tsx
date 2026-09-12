import { useEffect, useState } from "react";
import { Column, RecurringTask, UserSummary } from "../../api/types";
import { recurringTasksApi } from "../../api/endpoints";
import { Button } from "../ui/Button";
import { RecurringTaskModal } from "./RecurringTaskModal";

interface RecurringTasksPanelProps {
  boardId: number;
  columns: Column[];
  users: UserSummary[];
}

const MONTH_NAMES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function frequencyLabel(rt: RecurringTask): string {
  if (rt.intervalMonths === 1) return "todos los meses";
  const monthName = MONTH_NAMES[rt.startMonth - 1] ?? "";
  return `cada ${rt.intervalMonths} meses arrancando en ${monthName}`;
}

export function RecurringTasksPanel({ boardId, columns, users }: RecurringTasksPanelProps) {
  const [recurringTasks, setRecurringTasks] = useState<RecurringTask[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringTask | null>(null);

  async function load() {
    const res = await recurringTasksApi.list(boardId);
    setRecurringTasks(res.recurringTasks);
  }

  useEffect(() => {
    load();
  }, [boardId]);

  function openNew() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(rt: RecurringTask) {
    setEditing(rt);
    setModalOpen(true);
  }

  async function handleSave(data: Parameters<typeof recurringTasksApi.create>[1]) {
    if (editing) {
      await recurringTasksApi.update(editing.id, data);
    } else {
      await recurringTasksApi.create(boardId, data);
    }
    await load();
  }

  async function handleDelete() {
    if (!editing) return;
    await recurringTasksApi.remove(editing.id);
    setModalOpen(false);
    await load();
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display font-medium text-slate-800">Tareas recurrentes</h3>
        <Button variant="secondary" onClick={openNew}>
          + Nueva
        </Button>
      </div>

      {recurringTasks.length === 0 ? (
        <p className="text-sm text-slate-500">No hay tareas recurrentes configuradas.</p>
      ) : (
        <ul className="space-y-2">
          {recurringTasks.map((rt) => (
            <li key={rt.id}>
              <button
                onClick={() => openEdit(rt)}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-left text-sm hover:border-slate-400"
              >
                <span className="font-medium">{rt.name}</span> — día {rt.dayOfMonth}, {frequencyLabel(rt)},
                vence a los {rt.dueOffsetDays} días, en "{rt.column.name}"
              </button>
            </li>
          ))}
        </ul>
      )}

      <RecurringTaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        columns={columns}
        users={users}
        recurringTask={editing}
        onSave={handleSave}
        onDelete={editing ? handleDelete : undefined}
      />
    </div>
  );
}
