import { prisma } from "../db";
import { logActivity } from "./activityLog.service";
import { getSystemUserId } from "./systemUser.service";

function yearMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function lastDayOfMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function effectiveDayForMonth(dayOfMonth: number, year: number, monthIndex: number): number {
  return Math.min(dayOfMonth, lastDayOfMonth(year, monthIndex));
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Los intervalos usados (1, 2, 3, 4, 6, 12) dividen justo a 12, así que
 * alcanza con comparar el mes calendario (1-12) contra el mes de arranque,
 * sin necesitar el año, para que el ciclo se repita igual todos los años.
 */
function isDueMonth(currentMonthIndex: number, startMonth: number, intervalMonths: number): boolean {
  const currentMonth = currentMonthIndex + 1;
  const offset = ((currentMonth - startMonth) % intervalMonths + intervalMonths) % intervalMonths;
  return offset === 0;
}

/**
 * Crea las tareas de las recurrentes cuyo día efectivo del mes ya pasó y que
 * todavía no corrieron este mes. Se llama al arrancar el servidor (recupera
 * días perdidos si la PC estuvo apagada), diariamente por cron, y justo
 * después de crear/editar una recurrente puntual (pasando `recurringTaskId`)
 * para que si el día ya llegó, la tarea aparezca al instante.
 */
export async function runDueRecurringTasks(
  now: Date = new Date(),
  recurringTaskId?: number
): Promise<number> {
  const currentYearMonth = yearMonthKey(now);
  const today = now.getDate();

  const recurringTasks = await prisma.recurringTask.findMany({
    where: { deletedAt: null, ...(recurringTaskId ? { id: recurringTaskId } : {}) },
    include: { column: true },
  });

  let createdCount = 0;
  const systemUserId = await getSystemUserId();

  for (const recurringTask of recurringTasks) {
    if (recurringTask.lastRunYearMonth === currentYearMonth) {
      continue;
    }

    if (!isDueMonth(now.getMonth(), recurringTask.startMonth, recurringTask.intervalMonths)) {
      continue;
    }

    const effectiveDay = effectiveDayForMonth(
      recurringTask.dayOfMonth,
      now.getFullYear(),
      now.getMonth()
    );

    if (today < effectiveDay) {
      continue;
    }

    if (recurringTask.column.deletedAt) {
      // La columna destino fue borrada; se salta este mes en vez de fallar.
      await prisma.recurringTask.update({
        where: { id: recurringTask.id },
        data: { lastRunYearMonth: currentYearMonth },
      });
      continue;
    }

    const lastTask = await prisma.task.findFirst({
      where: { columnId: recurringTask.columnId, deletedAt: null },
      orderBy: { order: "desc" },
    });
    const order = (lastTask?.order ?? -1) + 1;

    const createdAt = new Date(now.getFullYear(), now.getMonth(), effectiveDay);
    const dueDate = addDays(createdAt, recurringTask.dueOffsetDays);

    const task = await prisma.task.create({
      data: {
        boardId: recurringTask.boardId,
        columnId: recurringTask.columnId,
        name: recurringTask.name,
        description: recurringTask.description,
        assigneeUserId: recurringTask.assigneeUserId,
        assigneeFreeText: recurringTask.assigneeFreeText,
        createdAt,
        dueDate,
        order,
      },
    });

    await prisma.recurringTask.update({
      where: { id: recurringTask.id },
      data: { lastRunYearMonth: currentYearMonth },
    });

    await logActivity({
      userId: systemUserId,
      action: "CREATE",
      entityType: "TASK",
      entityId: task.id,
      entityName: task.name,
      boardId: task.boardId,
      metadata: { source: "recurring", recurringTaskId: recurringTask.id },
    });

    createdCount += 1;
  }

  return createdCount;
}
