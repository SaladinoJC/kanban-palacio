import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth/middleware";
import { logActivity } from "../services/activityLog.service";

const router = Router();

const DEFAULT_COLUMNS = [
  { name: "Por hacer", order: 0, isDoneColumn: false },
  { name: "En progreso", order: 1, isDoneColumn: false },
  { name: "Hecho", order: 2, isDoneColumn: true },
];

router.get("/", requireAuth, async (_req, res) => {
  const boards = await prisma.board.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "asc" },
  });
  res.json({ boards });
});

router.post("/", requireAuth, async (req, res) => {
  const { name } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "El nombre del tablero es requerido" });
  }

  const board = await prisma.board.create({
    data: {
      name: name.trim(),
      columns: { create: DEFAULT_COLUMNS },
    },
    include: { columns: true },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "CREATE",
    entityType: "BOARD",
    entityId: board.id,
    entityName: board.name,
    boardId: board.id,
  });

  res.status(201).json({ board });
});

router.get("/:id", requireAuth, async (req, res) => {
  const boardId = Number(req.params.id);
  const board = await prisma.board.findFirst({
    where: { id: boardId, deletedAt: null },
    include: {
      columns: {
        where: { deletedAt: null },
        orderBy: { order: "asc" },
        include: {
          tasks: {
            where: { deletedAt: null },
            orderBy: { order: "asc" },
            include: { assigneeUser: { select: { id: true, displayName: true } } },
          },
        },
      },
    },
  });

  if (!board) {
    return res.status(404).json({ error: "Tablero no encontrado" });
  }

  res.json({ board });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const boardId = Number(req.params.id);
  const board = await prisma.board.findFirst({ where: { id: boardId, deletedAt: null } });
  if (!board) {
    return res.status(404).json({ error: "Tablero no encontrado" });
  }

  await prisma.board.update({
    where: { id: boardId },
    data: { deletedAt: new Date(), deletedByUserId: req.user!.userId },
  });

  await logActivity({
    userId: req.user!.userId,
    action: "DELETE",
    entityType: "BOARD",
    entityId: board.id,
    entityName: board.name,
    boardId: board.id,
  });

  res.json({ ok: true });
});

export default router;
