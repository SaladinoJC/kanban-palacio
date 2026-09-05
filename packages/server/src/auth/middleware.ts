import { Request, Response, NextFunction } from "express";
import { AuthTokenPayload, verifyAuthToken } from "./jwt";

const COOKIE_NAME = "kp_token";

declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: "No autenticado" });
  }
  try {
    req.user = verifyAuthToken(token);
    next();
  } catch {
    return res.status(401).json({ error: "Sesión inválida o expirada" });
  }
}

export const AUTH_COOKIE_NAME = COOKIE_NAME;
