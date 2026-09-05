import { FormEvent, useEffect, useState } from "react";
import { Column, RecurringTask, UserSummary } from "../../api/types";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input, Label, Select, Textarea } from "../ui/Input";
import { AssigneeField } from "../board/AssigneeField";

interface RecurringTaskModalProps {
  open: boolean;
  onClose: () => void;
  columns: Column[];
  users: UserSummary[];
  recurringTask: RecurringTask | null;
  onSave: (data: {
    name: string;
    description: string;
    columnId: number;
    assigneeUserId: number | null;
    assigneeFreeText: string | null;
    dayOfMonth: number;
    dueOffsetDays: number;
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function RecurringTaskModal({
  open,
  onClose,
  columns,
  users,
  recurringTask,
  onSave,
  onDelete,
}: RecurringTaskModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [columnId, setColumnId] = useState<number | "">("");
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [dueOffsetDays, setDueOffsetDays] = useState(0);
  const [assigneeUserId, setAssigneeUserId] = useState<number | null>(null);
  const [assigneeFreeText, setAssigneeFreeText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(recurringTask?.name ?? "");
      setDescription(recurringTask?.description ?? "");
      setColumnId(recurringTask?.columnId ?? columns[0]?.id ?? "");
      setDayOfMonth(recurringTask?.dayOfMonth ?? 1);
      setDueOffsetDays(recurringTask?.dueOffsetDays ?? 0);
      setAssigneeUserId(recurringTask?.assigneeUserId ?? null);
      setAssigneeFreeText(recurringTask?.assigneeFreeText ?? null);
    }
    // Solo debe reinicializar el formulario cuando el modal se abre o cambia
    // qué recurrente se está editando — no en cada cambio de referencia de
    // `columns` (el tablero hace polling y genera un array nuevo cada vez,
    // lo que pisaba lo que el usuario estaba tipeando).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, recurringTask?.id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || columnId === "") return;
    setSaving(true);
    try {
      await onSave({
        name,
        description,
        columnId: Number(columnId),
        assigneeUserId,
        assigneeFreeText,
        dayOfMonth,
        dueOffsetDays,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={recurringTask ? "Editar tarea recurrente" : "Nueva tarea recurrente"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="rt-name">Nombre</Label>
          <Input id="rt-name" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </div>

        <div>
          <Label htmlFor="rt-column">Columna destino</Label>
          <Select
            id="rt-column"
            value={columnId}
            onChange={(e) => setColumnId(Number(e.target.value))}
            required
          >
            {columns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rt-day">Día del mes</Label>
            <Input
              id="rt-day"
              type="number"
              min={1}
              max={31}
              value={dayOfMonth}
              onChange={(e) => setDayOfMonth(Number(e.target.value))}
              required
            />
          </div>
          <div>
            <Label htmlFor="rt-offset">Vence a los (días)</Label>
            <Input
              id="rt-offset"
              type="number"
              min={0}
              value={dueOffsetDays}
              onChange={(e) => setDueOffsetDays(Number(e.target.value))}
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="rt-desc">Descripción (opcional)</Label>
          <Textarea
            id="rt-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {recurringTask && onDelete ? (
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
