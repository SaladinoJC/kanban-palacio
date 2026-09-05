import { FormEvent, useEffect, useState } from "react";
import { Column } from "../../api/types";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input, Label } from "../ui/Input";

interface ColumnModalProps {
  open: boolean;
  onClose: () => void;
  column: Column | null;
  onSave: (data: { name: string; isDoneColumn: boolean }) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function ColumnModal({ open, onClose, column, onSave, onDelete }: ColumnModalProps) {
  const [name, setName] = useState("");
  const [isDoneColumn, setIsDoneColumn] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(column?.name ?? "");
      setIsDoneColumn(column?.isDoneColumn ?? false);
    }
  }, [open, column]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({ name, isDoneColumn });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={column ? "Editar columna" : "Nueva columna"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="column-name">Nombre</Label>
          <Input
            id="column-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={isDoneColumn}
            onChange={(e) => setIsDoneColumn(e.target.checked)}
          />
          Marcar como columna de completado (las tareas acá no se avisan como vencidas)
        </label>

        <div className="flex items-center justify-between pt-2">
          {column && onDelete ? (
            <Button type="button" variant="danger" onClick={onDelete}>
              Borrar columna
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
