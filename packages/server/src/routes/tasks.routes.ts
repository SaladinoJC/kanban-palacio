import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth/middleware";
import { logActivity } from "../services/activityLog.service";

const router = Router();

router.post("/columns/:columnId/tasks", requireAuth, async (req, res) => {
  const columnId = Number(req.params.columnId);
  const { name, description, assigneeUserId, assigneeFreeText, dueDate } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "El nombre de la tarea es requerido" });
  }
  if (!dueDate) {
    return res.status(400).json({ error: "La fecha de vencimiento es requerida" });
  }

  const column = await prisma.column.findFirst({ where: { id: columnId, deletedAt: null } });
  if (!column) {
    return res.status(404).json({ error: "Columna no encontrada" });
  }

  const lastTask = await prisma.task.findFirst({
    where: { columnId, deletedAt: null },
    orderBy: { order: "desc" },
  });
  const order = (lastTask?.order ?? -1) + 1;

  const task = await prisma.task.create({
    data: {
      boardId: column.boardId,
      columnId,
      name: name.trim(),
      description: description?.trim() || null,
      assigneeUserId: assigneeUserId ?? null,
      assigneeFreeText: assigneeFreeText?.trim() || null,
      dueDate: new Date(dueDate),
      order,
    },
    include: { assigneeUser: { select: { id: true, displayName: true } } },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "CREATE",
    entityType: "TASK",
    entityId: task.id,
    entityName: task.name,
    boardId: task.boardId,
  });

  res.status(201).json({ task });
});

router.patch("/tasks/:id", requireAuth, async (req, res) => {
  const taskId = Number(req.params.id);
  const { name, description, assigneeUserId, assigneeFreeText, dueDate, columnId, order } =
    req.body ?? {};

  const existing = await prisma.task.findFirst({
    where: { id: taskId, deletedAt: null },
    include: { column: true },
  });
  if (!existing) {
    return res.status(404).json({ error: "Tarea no encontrada" });
  }

  const isMove = typeof columnId === "number" && columnId !== existing.columnId;
  let targetColumn = existing.column;
  if (isMove) {
    const found = await prisma.column.findFirst({ where: { id: columnId, deletedAt: null } });
    if (!found) {
      return res.status(404).json({ error: "Columna destino no encontrada" });
    }
    targetColumn = found;
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(typeof name === "string" && name.trim() ? { name: name.trim() } : {}),
      ...(description !== undefined ? { description: description?.trim() || null } : {}),
      ...(assigneeUserId !== undefined ? { assigneeUserId: assigneeUserId ?? null } : {}),
      ...(assigneeFreeText !== undefined
        ? { assigneeFreeText: assigneeFreeText?.trim() || null }
        : {}),
      ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
      ...(isMove ? { columnId: targetColumn.id, boardId: targetColumn.boardId } : {}),
      ...(typeof order === "number" ? { order } : {}),
    },
    include: { assigneeUser: { select: { id: true, displayName: true } } },
  });

  if (isMove) {
    await logActivity({
      userId: req.user!.userId,
      action: "MOVE",
      entityType: "TASK",
      entityId: task.id,
      entityName: task.name,
      boardId: task.boardId,
      metadata: { fromColumn: existing.column.name, toColumn: targetColumn.name },
    });
  } else {
    await logActivity({
      userId: req.user!.userId,
      action: "UPDATE",
      entityType: "TASK",
      entityId: task.id,
      entityName: task.name,
      boardId: task.boardId,
    });
  }

  res.json({ task });
});

router.delete("/tasks/:id", requireAuth, async (req, res) => {
  const taskId = Number(req.params.id);
  const task = await prisma.task.findFirst({ where: { id: taskId, deletedAt: null } });
  if (!task) {
    return res.status(404).json({ error: "Tarea no encontrada" });
  }

  await prisma.task.update({
    where: { id: taskId },
    data: { deletedAt: new Date(), deletedByUserId: req.user!.userId },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "DELETE",
    entityType: "TASK",
    entityId: task.id,
    entityName: task.name,
    boardId: task.boardId,
  });

  res.json({ ok: true });
});

export default router;
