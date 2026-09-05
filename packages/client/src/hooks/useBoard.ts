import { useCallback, useEffect, useState } from "react";
import { boardsApi } from "../api/endpoints";
import { BoardDetail } from "../api/types";

const POLL_INTERVAL_MS = 7000;

export function useBoard(boardId: number) {
  const [board, setBoard] = useState<BoardDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await boardsApi.get(boardId);
    setBoard(res.board);
  }, [boardId]);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));

    const interval = setInterval(() => {
      refresh().catch(() => {});
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [refresh]);

  // Actualización optimista: aplica un cambio local inmediato mientras la
  // próxima llamada a refresh() (manual o de polling) confirma el estado real.
  function applyOptimisticUpdate(updater: (board: BoardDetail) => BoardDetail) {
    setBoard((current) => (current ? updater(current) : current));
  }

  return { board, loading, refresh, applyOptimisticUpdate };
}
