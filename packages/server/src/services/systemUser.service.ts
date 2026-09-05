import { prisma } from "../db";

const SYSTEM_USERNAME = "sistema";

// Contraseña imposible de cumplir: nadie puede loguearse con este usuario,
// solo se usa para atribuir acciones automáticas (cron) en el log de actividad.
const UNUSABLE_PASSWORD_HASH = "!disabled!";

let cachedSystemUserId: number | null = null;

export async function getSystemUserId(): Promise<number> {
  if (cachedSystemUserId !== null) {
    return cachedSystemUserId;
  }

  const systemUser = await prisma.user.upsert({
    where: { username: SYSTEM_USERNAME },
    update: {},
    create: {
      username: SYSTEM_USERNAME,
      passwordHash: UNUSABLE_PASSWORD_HASH,
      displayName: "Sistema (automático)",
    },
  });

  cachedSystemUserId = systemUser.id;
  return systemUser.id;
}
