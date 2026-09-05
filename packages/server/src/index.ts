import path from "path";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import usersRoutes from "./routes/users.routes";
import boardsRoutes from "./routes/boards.routes";
import columnsRoutes from "./routes/columns.routes";
import tasksRoutes from "./routes/tasks.routes";
import recurringTasksRoutes from "./routes/recurringTasks.routes";
import activityLogRoutes from "./routes/activityLog.routes";
import { startRecurringTasksJob } from "./cron/recurringTasksJob";

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const isProduction = process.env.NODE_ENV === "production";

app.use(express.json());
app.use(cookieParser());

if (!isProduction) {
  // En desarrollo el cliente corre en otro puerto (Vite), habilitamos CORS con credenciales.
  app.use(
    cors({
      origin: (origin, callback) => callback(null, origin ?? true),
      credentials: true,
    })
  );
}

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/boards", boardsRoutes);
app.use("/api", columnsRoutes);
app.use("/api", tasksRoutes);
app.use("/api", recurringTasksRoutes);
app.use("/api", activityLogRoutes);

if (isProduction) {
  const clientDist = path.join(__dirname, "../../client/dist");
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

startRecurringTasksJob();

app.listen(PORT, () => {
  console.log(`Kanban Palacio server escuchando en el puerto ${PORT}`);
});
