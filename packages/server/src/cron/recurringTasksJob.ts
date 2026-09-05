import cron from "node-cron";
import { runDueRecurringTasks } from "../services/recurringTasks.service";

export function startRecurringTasksJob() {
  // Al arrancar: recupera tareas recurrentes que debieron crearse mientras
  // la PC estuvo apagada.
  runDueRecurringTasks().catch((err) => {
    console.error("Error corriendo tareas recurrentes al arrancar:", err);
  });

  // Todos los días a las 00:05.
  cron.schedule("5 0 * * *", () => {
    runDueRecurringTasks().catch((err) => {
      console.error("Error corriendo tareas recurrentes (cron diario):", err);
    });
  });
}
