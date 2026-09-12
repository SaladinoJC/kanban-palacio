-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_RecurringTask" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "boardId" INTEGER NOT NULL,
    "columnId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "assigneeUserId" INTEGER,
    "assigneeFreeText" TEXT,
    "dayOfMonth" INTEGER NOT NULL,
    "dueOffsetDays" INTEGER NOT NULL DEFAULT 0,
    "intervalMonths" INTEGER NOT NULL DEFAULT 1,
    "startMonth" INTEGER NOT NULL DEFAULT 1,
    "lastRunYearMonth" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" DATETIME,
    "deletedByUserId" INTEGER,
    CONSTRAINT "RecurringTask_deletedByUserId_fkey" FOREIGN KEY ("deletedByUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "RecurringTask_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "Board" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RecurringTask_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES "Column" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RecurringTask_assigneeUserId_fkey" FOREIGN KEY ("assigneeUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_RecurringTask" ("assigneeFreeText", "assigneeUserId", "boardId", "columnId", "createdAt", "dayOfMonth", "deletedAt", "deletedByUserId", "description", "dueOffsetDays", "id", "lastRunYearMonth", "name") SELECT "assigneeFreeText", "assigneeUserId", "boardId", "columnId", "createdAt", "dayOfMonth", "deletedAt", "deletedByUserId", "description", "dueOffsetDays", "id", "lastRunYearMonth", "name" FROM "RecurringTask";
DROP TABLE "RecurringTask";
ALTER TABLE "new_RecurringTask" RENAME TO "RecurringTask";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
