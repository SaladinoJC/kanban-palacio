import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { boardsApi } from "../api/endpoints";
import { Board } from "../api/types";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { AppHeader } from "../components/layout/AppHeader";

export default function BoardsListPage() {
  const navigate = useNavigate();
  const [boards, setBoards] = useState<Board[]>([]);
  const [newBoardName, setNewBoardName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    boardsApi
      .list()
      .then((res) => setBoards(res.boards))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    const res = await boardsApi.create(newBoardName.trim());
    setNewBoardName("");
    navigate(`/boards/${res.board.id}`);
  }

  return (
    <div>
      <AppHeader />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-8 font-display text-2xl font-semibold text-slate-900">Tableros</h1>

        <form onSubmit={handleCreate} className="mb-8 flex gap-2">
          <Input
            className="flex-1"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            placeholder="Nombre del nuevo tablero"
          />
          <Button type="submit" className="whitespace-nowrap">
            Crear tablero
          </Button>
        </form>

        {loading ? (
          <p className="text-slate-500">Cargando...</p>
        ) : boards.length === 0 ? (
          <p className="text-slate-500">Todavía no hay tableros. Creá el primero arriba.</p>
        ) : (
          <ul className="space-y-2">
            {boards.map((board) => (
              <li key={board.id}>
                <Link
                  to={`/boards/${board.id}`}
                  className="block rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm hover:border-slate-400"
                >
                  {board.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
