import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth/middleware";

const router = Router();

router.get("/boards/:boardId/activity-log", requireAuth, async (req, res) => {
  const boardId = Number(req.params.boardId);
  const take = Math.min(Number(req.query.limit) || 50, 200);
  const cursor = req.query.cursor ? Number(req.query.cursor) : undefined;

  const entries = await prisma.activityLog.findMany({
    where: { boardId },
    orderBy: { id: "desc" },
    take,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    include: { user: { select: { id: true, displayName: true } } },
  });

  res.json({
    entries,
    nextCursor: entries.length === take ? entries[entries.length - 1].id : null,
  });
});

export default router;
