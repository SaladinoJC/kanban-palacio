import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db";
import { signAuthToken } from "../auth/jwt";
import { AUTH_COOKIE_NAME, requireAuth } from "../auth/middleware";

const router = Router();

const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

router.post("/login", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
  }

  const token = signAuthToken({
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
  });

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: COOKIE_SECURE,
    maxAge: COOKIE_MAX_AGE_MS,
  });

  res.json({
    user: { id: user.id, username: user.username, displayName: user.displayName },
  });
});

router.post("/logout", (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME);
  res.json({ ok: true });
});

router.get("/me", requireAuth, (req, res) => {
  const { userId, username, displayName } = req.user!;
  res.json({ user: { id: userId, username, displayName } });
});

export default router;
