import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth/middleware";
import { logActivity } from "../services/activityLog.service";
import { runDueRecurringTasks } from "../services/recurringTasks.service";

const router = Router();

router.get("/boards/:boardId/recurring-tasks", requireAuth, async (req, res) => {
  const boardId = Number(req.params.boardId);
  const recurringTasks = await prisma.recurringTask.findMany({
    where: { boardId, deletedAt: null },
    orderBy: { dayOfMonth: "asc" },
    include: {
      column: { select: { id: true, name: true } },
      assigneeUser: { select: { id: true, displayName: true } },
    },
  });
  res.json({ recurringTasks });
});

const VALID_INTERVALS = [1, 2, 3, 4, 6, 12];

router.post("/boards/:boardId/recurring-tasks", requireAuth, async (req, res) => {
  const boardId = Number(req.params.boardId);
  const {
    name,
    description,
    columnId,
    assigneeUserId,
    assigneeFreeText,
    dayOfMonth,
    dueOffsetDays,
    intervalMonths,
    startMonth,
  } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "El nombre es requerido" });
  }
  if (!Number.isInteger(columnId)) {
    return res.status(400).json({ error: "La columna destino es requerida" });
  }
  if (!Number.isInteger(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) {
    return res.status(400).json({ error: "El día del mes debe estar entre 1 y 31" });
  }
  if (intervalMonths !== undefined && !VALID_INTERVALS.includes(intervalMonths)) {
    return res.status(400).json({ error: "El intervalo debe ser 1, 2, 3, 4, 6 o 12 meses" });
  }
  if (startMonth !== undefined && (!Number.isInteger(startMonth) || startMonth < 1 || startMonth > 12)) {
    return res.status(400).json({ error: "El mes de arranque debe estar entre 1 y 12" });
  }

  const column = await prisma.column.findFirst({ where: { id: columnId, boardId, deletedAt: null } });
  if (!column) {
    return res.status(404).json({ error: "Columna destino no encontrada" });
  }

  const recurringTask = await prisma.recurringTask.create({
    data: {
      boardId,
      columnId,
      name: name.trim(),
      description: description?.trim() || null,
      assigneeUserId: assigneeUserId ?? null,
      assigneeFreeText: assigneeFreeText?.trim() || null,
      dayOfMonth,
      dueOffsetDays: Number.isInteger(dueOffsetDays) ? dueOffsetDays : 0,
      intervalMonths: VALID_INTERVALS.includes(intervalMonths) ? intervalMonths : 1,
      startMonth: Number.isInteger(startMonth) ? startMonth : new Date().getMonth() + 1,
    },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "CREATE",
    entityType: "RECURRING_TASK",
    entityId: recurringTask.id,
    entityName: recurringTask.name,
    boardId,
  });

  // Si el día configurado ya llegó este mes, generar la tarea real ahora
  // mismo en vez de esperar al próximo reinicio o al cron de las 00:05.
  await runDueRecurringTasks(new Date(), recurringTask.id);

  res.status(201).json({ recurringTask });
});

router.patch("/recurring-tasks/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const {
    name,
    description,
    columnId,
    assigneeUserId,
    assigneeFreeText,
    dayOfMonth,
    dueOffsetDays,
    intervalMonths,
    startMonth,
  } = req.body ?? {};

  const existing = await prisma.recurringTask.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    return res.status(404).json({ error: "Tarea recurrente no encontrada" });
  }

  if (dayOfMonth !== undefined && (!Number.isInteger(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31)) {
    return res.status(400).json({ error: "El día del mes debe estar entre 1 y 31" });
  }
  if (intervalMonths !== undefined && !VALID_INTERVALS.includes(intervalMonths)) {
    return res.status(400).json({ error: "El intervalo debe ser 1, 2, 3, 4, 6 o 12 meses" });
  }
  if (startMonth !== undefined && (!Number.isInteger(startMonth) || startMonth < 1 || startMonth > 12)) {
    return res.status(400).json({ error: "El mes de arranque debe estar entre 1 y 12" });
  }

  const recurringTask = await prisma.recurringTask.update({
    where: { id },
    data: {
      ...(typeof name === "string" && name.trim() ? { name: name.trim() } : {}),
      ...(description !== undefined ? { description: description?.trim() || null } : {}),
      ...(Number.isInteger(columnId) ? { columnId } : {}),
      ...(assigneeUserId !== undefined ? { assigneeUserId: assigneeUserId ?? null } : {}),
      ...(assigneeFreeText !== undefined
        ? { assigneeFreeText: assigneeFreeText?.trim() || null }
        : {}),
      ...(Number.isInteger(dayOfMonth) ? { dayOfMonth } : {}),
      ...(Number.isInteger(dueOffsetDays) ? { dueOffsetDays } : {}),
      ...(VALID_INTERVALS.includes(intervalMonths) ? { intervalMonths } : {}),
      ...(Number.isInteger(startMonth) ? { startMonth } : {}),
    },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "UPDATE",
    entityType: "RECURRING_TASK",
    entityId: recurringTask.id,
    entityName: recurringTask.name,
    boardId: recurringTask.boardId,
  });

  await runDueRecurringTasks(new Date(), recurringTask.id);

  res.json({ recurringTask });
});

router.delete("/recurring-tasks/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const recurringTask = await prisma.recurringTask.findFirst({ where: { id, deletedAt: null } });
  if (!recurringTask) {
    return res.status(404).json({ error: "Tarea recurrente no encontrada" });
  }

  await prisma.recurringTask.update({
    where: { id },
    data: { deletedAt: new Date(), deletedByUserId: req.user!.userId },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "DELETE",
    entityType: "RECURRING_TASK",
    entityId: recurringTask.id,
    entityName: recurringTask.name,
    boardId: recurringTask.boardId,
  });

  res.json({ ok: true });
});

export default router;
