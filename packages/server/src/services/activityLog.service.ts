import { prisma } from "../db";

export type ActivityAction = "CREATE" | "UPDATE" | "MOVE" | "DELETE";
export type ActivityEntityType = "BOARD" | "COLUMN" | "TASK" | "RECURRING_TASK";

interface LogParams {
  userId: number;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: number;
  entityName: string;
  boardId?: number | null;
  metadata?: Record<string, unknown>;
}

export async function logActivity(params: LogParams) {
  await prisma.activityLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      entityName: params.entityName,
      boardId: params.boardId ?? null,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
    },
  });
}
