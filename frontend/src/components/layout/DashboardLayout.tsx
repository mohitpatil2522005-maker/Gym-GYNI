import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { BottomNav } from "./BottomNav";
import { Avatar } from "./Avatar";

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getInitials = (name: string = "") => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-surface-muted">
      <header className="sticky top-0 z-40 border-b border-surface-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/dashboard" className="text-lg font-bold tracking-tight text-ink">
            Gym GYNI
          </Link>
          
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-muted sm:block">
              {user?.name?.split(" ")[0]}
            </span>
            <Avatar 
              src={user?.healthProfile?.avatarUrl} 
              alt={user?.name} 
              initials={getInitials(user?.name)}
              size="sm"
              status="online"
            />
            <button
              type="button"
              onClick={handleLogout}
              className="btn-ghost"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 pb-24">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
}

