import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth/middleware";
import { logActivity } from "../services/activityLog.service";

const router = Router();

async function unsetOtherDoneColumns(boardId: number, exceptColumnId?: number) {
  await prisma.column.updateMany({
    where: { boardId, isDoneColumn: true, id: { not: exceptColumnId ?? -1 } },
    data: { isDoneColumn: false },
  });
}

router.post("/boards/:boardId/columns", requireAuth, async (req, res) => {
  const boardId = Number(req.params.boardId);
  const { name, isDoneColumn } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "El nombre de la columna es requerido" });
  }

  const board = await prisma.board.findFirst({ where: { id: boardId, deletedAt: null } });
  if (!board) {
    return res.status(404).json({ error: "Tablero no encontrado" });
  }

  const lastColumn = await prisma.column.findFirst({
    where: { boardId, deletedAt: null },
    orderBy: { order: "desc" },
  });
  const order = (lastColumn?.order ?? -1) + 1;

  const column = await prisma.column.create({
    data: { boardId, name: name.trim(), order, isDoneColumn: Boolean(isDoneColumn) },
  });

  if (column.isDoneColumn) {
    await unsetOtherDoneColumns(boardId, column.id);
  }

  await logActivity({
    userId: req.user!.userId,
    action: "CREATE",
    entityType: "COLUMN",
    entityId: column.id,
    entityName: column.name,
    boardId,
  });

  res.status(201).json({ column });
});

router.patch("/columns/:id", requireAuth, async (req, res) => {
  const columnId = Number(req.params.id);
  const { name, order, isDoneColumn } = req.body ?? {};

  const existing = await prisma.column.findFirst({ where: { id: columnId, deletedAt: null } });
  if (!existing) {
    return res.status(404).json({ error: "Columna no encontrada" });
  }

  const column = await prisma.column.update({
    where: { id: columnId },
    data: {
      ...(typeof name === "string" && name.trim() ? { name: name.trim() } : {}),
      ...(typeof order === "number" ? { order } : {}),
      ...(typeof isDoneColumn === "boolean" ? { isDoneColumn } : {}),
    },
  });

  if (column.isDoneColumn) {
    await unsetOtherDoneColumns(column.boardId, column.id);
  }

  await logActivity({
    userId: req.user!.userId,
    action: "UPDATE",
    entityType: "COLUMN",
    entityId: column.id,
    entityName: column.name,
    boardId: column.boardId,
  });

  res.json({ column });
});

router.delete("/columns/:id", requireAuth, async (req, res) => {
  const columnId = Number(req.params.id);
  const column = await prisma.column.findFirst({ where: { id: columnId, deletedAt: null } });
  if (!column) {
    return res.status(404).json({ error: "Columna no encontrada" });
  }

  await prisma.column.update({
    where: { id: columnId },
    data: { deletedAt: new Date() },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "DELETE",
    entityType: "COLUMN",
    entityId: column.id,
    entityName: column.name,
    boardId: column.boardId,
  });

  res.json({ ok: true });
});

export default router;
