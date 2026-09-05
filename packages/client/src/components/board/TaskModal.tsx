import { FormEvent, useEffect, useState } from "react";
import { Task, UserSummary } from "../../api/types";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input, Label, Textarea } from "../ui/Input";
import { AssigneeField } from "./AssigneeField";

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  users: UserSummary[];
  task: Task | null;
  onSave: (data: {
    name: string;
    description: string;
    assigneeUserId: number | null;
    assigneeFreeText: string | null;
    dueDate: string;
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function TaskModal({ open, onClose, users, task, onSave, onDelete }: TaskModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assigneeUserId, setAssigneeUserId] = useState<number | null>(null);
  const [assigneeFreeText, setAssigneeFreeText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(task?.name ?? "");
      setDescription(task?.description ?? "");
      setDueDate(toDateInputValue(task?.dueDate ?? null));
      setAssigneeUserId(task?.assigneeUserId ?? null);
      setAssigneeFreeText(task?.assigneeFreeText ?? null);
    }
  }, [open, task]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !dueDate) return;
    setSaving(true);
    try {
      await onSave({ name, description, assigneeUserId, assigneeFreeText, dueDate });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={task ? "Editar tarea" : "Nueva tarea"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="task-name">Nombre</Label>
          <Input id="task-name" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </div>

        <AssigneeField
          users={users}
          assigneeUserId={assigneeUserId}
          assigneeFreeText={assigneeFreeText}
          onChange={({ assigneeUserId, assigneeFreeText }) => {
            setAssigneeUserId(assigneeUserId);
            setAssigneeFreeText(assigneeFreeText);
          }}
        />

        <div>
          <Label htmlFor="task-due">Fecha de vencimiento</Label>
          <Input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="task-desc">Descripción (opcional)</Label>
          <Textarea
            id="task-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {task && onDelete ? (
            <Button type="button" variant="danger" onClick={onDelete}>
              Borrar
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
