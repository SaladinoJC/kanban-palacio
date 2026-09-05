import { useNavigate } from "react-router-dom";
import { useAuth } from "../../lib/auth-context";
import { Button } from "../ui/Button";

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="bg-brand text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
        <img src="/logo-blanco.png" alt="Palacio de la Limpieza" className="h-8 w-auto" />
        {user && (
          <div className="flex items-center gap-3 text-sm">
            <span className="text-white/85">{user.displayName}</span>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-white/85 hover:bg-white/10 hover:text-white"
            >
              Salir
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
