import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth/middleware";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { username: { not: "sistema" } },
    select: { id: true, username: true, displayName: true },
    orderBy: { displayName: "asc" },
  });
  res.json({ users });
});

export default router;
