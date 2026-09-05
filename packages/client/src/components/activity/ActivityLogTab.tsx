import { useEffect, useState } from "react";
import { activityLogApi } from "../../api/endpoints";
import { ActivityLogEntry } from "../../api/types";

const ACTION_LABELS: Record<ActivityLogEntry["action"], string> = {
  CREATE: "creó",
  UPDATE: "editó",
  MOVE: "movió",
  DELETE: "borró",
};

const ENTITY_LABELS: Record<ActivityLogEntry["entityType"], string> = {
  BOARD: "el tablero",
  COLUMN: "la columna",
  TASK: "la tarea",
  RECURRING_TASK: "la tarea recurrente",
};

function describe(entry: ActivityLogEntry): string {
  const base = `${entry.user.displayName} ${ACTION_LABELS[entry.action]} ${ENTITY_LABELS[entry.entityType]} "${entry.entityName}"`;
  if (entry.action === "MOVE" && entry.metadata) {
    try {
      const meta = JSON.parse(entry.metadata);
      if (meta.fromColumn && meta.toColumn) {
        return `${base} de "${meta.fromColumn}" a "${meta.toColumn}"`;
      }
    } catch {
      // ignore
    }
  }
  return base;
}

export function ActivityLogTab({ boardId }: { boardId: number }) {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    activityLogApi
      .list(boardId)
      .then((res) => setEntries(res.entries))
      .finally(() => setLoading(false));
  }, [boardId]);

  if (loading) return <p className="text-sm text-slate-500">Cargando...</p>;

  if (entries.length === 0) {
    return <p className="text-sm text-slate-500">Todavía no hay actividad registrada.</p>;
  }

  return (
    <ul className="space-y-2 text-sm">
      {entries.map((entry) => (
        <li key={entry.id} className="border-b border-slate-100 pb-2 text-slate-600">
          <span>{describe(entry)}</span>
          <span className="ml-2 text-xs text-slate-400">
            {new Date(entry.createdAt).toLocaleString("es-AR")}
          </span>
        </li>
      ))}
    </ul>
  );
}
