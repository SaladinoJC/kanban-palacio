import bcrypt from "bcryptjs";
import { prisma } from "../src/db";

async function main() {
  const [username, password, ...displayNameParts] = process.argv.slice(2);
  const displayName = displayNameParts.join(" ");

  if (!username || !password || !displayName) {
    console.error("Uso: npm run add-user -- <usuario> <contraseña> <nombre a mostrar>");
    console.error('Ejemplo: npm run add-user -- jperez "miPassword123" "Juan Pérez"');
    process.exit(1);
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    console.error(`Ya existe un usuario con username "${username}".`);
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, passwordHash, displayName },
  });

  console.log(`Usuario creado: ${user.displayName} (${user.username})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
