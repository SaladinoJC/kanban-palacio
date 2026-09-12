import { useEffect, useRef, useState } from "react";
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Link, useParams } from "react-router-dom";
import { useBoard } from "../hooks/useBoard";
import { usersApi, columnsApi, tasksApi } from "../api/endpoints";
import { Column, Task, UserSummary } from "../api/types";
import { ColumnView } from "../components/board/ColumnView";
import { TaskModal } from "../components/board/TaskModal";
import { ColumnModal } from "../components/board/ColumnModal";
import { DueTasksAlert } from "../components/board/DueTasksAlert";
import { RecurringTasksPanel } from "../components/recurring/RecurringTasksPanel";
import { ActivityLogTab } from "../components/activity/ActivityLogTab";
import { Button } from "../components/ui/Button";
import { AppHeader } from "../components/layout/AppHeader";
import { isDueTodayOrOverdue } from "../lib/dueDate";

type Tab = "board" | "recurring" | "activity";

export default function BoardPage() {
  const { boardId: boardIdParam } = useParams();
  const boardId = Number(boardIdParam);
  const { board, refresh } = useBoard(boardId);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [tab, setTab] = useState<Tab>("board");

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskModalColumnId, setTaskModalColumnId] = useState<number | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<Column | null>(null);

  const [dueAlertOpen, setDueAlertOpen] = useState(false);
  const [dueTasks, setDueTasks] = useState<(Task & { columnName: string })[]>([]);
  const dueAlertShownRef = useRef(false);

  // Requiere mover el mouse 8px antes de considerar que empezó un drag, así
  // un click simple sobre la tarjeta (sin arrastrar) sigue abriendo el modal.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    usersApi.list().then((res) => setUsers(res.users));
  }, []);

  useEffect(() => {
    if (!board || dueAlertShownRef.current) return;
    dueAlertShownRef.current = true;

    const overdueOrDueToday = board.columns.flatMap((column) =>
      column.tasks
        .filter((task) => isDueTodayOrOverdue(task.dueDate, column.isDoneColumn))
        .map((task) => ({ ...task, columnName: column.name }))
    );

    if (overdueOrDueToday.length > 0) {
      setDueTasks(overdueOrDueToday);
      setDueAlertOpen(true);
    }
  }, [board]);

  function openNewTask(columnId: number) {
    setEditingTask(null);
    setTaskModalColumnId(columnId);
    setTaskModalOpen(true);
  }

  function openEditTask(task: Task) {
    setEditingTask(task);
    setTaskModalColumnId(task.columnId);
    setTaskModalOpen(true);
  }

  async function handleSaveTask(data: {
    name: string;
    description: string;
    assigneeUserId: number | null;
    assigneeFreeText: string | null;
    dueDate: string;
  }) {
    if (editingTask) {
      await tasksApi.update(editingTask.id, data);
    } else if (taskModalColumnId) {
      await tasksApi.create(taskModalColumnId, data);
    }
    await refresh();
  }

  async function handleDeleteTask() {
    if (!editingTask) return;
    await tasksApi.remove(editingTask.id);
    setTaskModalOpen(false);
    await refresh();
  }

  function openNewColumn() {
    setEditingColumn(null);
    setColumnModalOpen(true);
  }

  function openEditColumn(column: Column) {
    setEditingColumn(column);
    setColumnModalOpen(true);
  }

  async function handleSaveColumn(data: { name: string; isDoneColumn: boolean }) {
    if (editingColumn) {
      await columnsApi.update(editingColumn.id, data);
    } else if (board) {
      await columnsApi.create(board.id, data.name, data.isDoneColumn);
    }
    await refresh();
  }

  async function handleDeleteColumn() {
    if (!editingColumn) return;
    await columnsApi.remove(editingColumn.id);
    setColumnModalOpen(false);
    await refresh();
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const taskId = Number(active.id);
    const targetColumnId = Number(over.id);
    const task = active.data.current?.task as Task | undefined;
    if (task && task.columnId !== targetColumnId) {
      await tasksApi.update(taskId, { columnId: targetColumnId });
      await refresh();
    }
  }

  if (!board) {
    return (
      <div>
        <AppHeader />
        <div className="p-8 text-slate-500">Cargando tablero...</div>
      </div>
    );
  }

  return (
    <div>
      <AppHeader />
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/boards" className="text-sm text-slate-500 hover:text-slate-800">
              ← Tableros
            </Link>
            <h1 className="font-display text-xl font-semibold text-slate-900">{board.name}</h1>
          </div>
          <nav className="flex gap-1 text-sm">
            <button
              className={`rounded-md px-3 py-1 ${tab === "board" ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-200"}`}
              onClick={() => setTab("board")}
            >
              Tablero
            </button>
            <button
              className={`rounded-md px-3 py-1 ${tab === "recurring" ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-200"}`}
              onClick={() => setTab("recurring")}
            >
              Tareas recurrentes
            </button>
            <button
              className={`rounded-md px-2 py-1 text-xs ${tab === "activity" ? "bg-brand text-white" : "text-slate-400 hover:bg-slate-200"}`}
              onClick={() => setTab("activity")}
            >
              Actividad
            </button>
          </nav>
        </div>

        {tab === "board" && (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {board.columns.map((column) => (
              <ColumnView
                key={column.id}
                column={column}
                onAddTask={() => openNewTask(column.id)}
                onEditColumn={() => openEditColumn(column)}
                onTaskClick={openEditTask}
              />
            ))}
            <div className="shrink-0">
              <Button variant="ghost" onClick={openNewColumn}>
                + Agregar columna
              </Button>
            </div>
          </div>
        </DndContext>
      )}

      {tab === "recurring" && (
        <RecurringTasksPanel boardId={board.id} columns={board.columns} users={users} />
      )}

      {tab === "activity" && (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <ActivityLogTab boardId={board.id} />
        </div>
      )}

      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        users={users}
        task={editingTask}
        onSave={handleSaveTask}
        onDelete={editingTask ? handleDeleteTask : undefined}
      />

        <ColumnModal
          open={columnModalOpen}
          onClose={() => setColumnModalOpen(false)}
          column={editingColumn}
          onSave={handleSaveColumn}
          onDelete={editingColumn ? handleDeleteColumn : undefined}
        />

        <DueTasksAlert
          open={dueAlertOpen}
          onClose={() => setDueAlertOpen(false)}
          tasks={dueTasks}
        />
      </div>
    </div>
  );
}
