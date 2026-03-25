import { NavLink, Outlet } from "react-router-dom";
import { Home, PlusSquare } from "lucide-react";
import { Toaster } from "../components/ui/sonner";

export default function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <NavLink to="/" className="text-xl font-bold text-primary">
            InstaClone
          </NavLink>
          <nav className="hidden md:flex items-center gap-6">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `transition-colors ${isActive ? "text-primary" : "text-muted-foreground hover:text-primary"}`
              }
            >
              <Home className="h-6 w-6" />
            </NavLink>
            <NavLink
              to="/uploads"
              className={({ isActive }) =>
                `transition-colors ${isActive ? "text-primary" : "text-muted-foreground hover:text-primary"}`
              }
            >
              <PlusSquare className="h-6 w-6" />
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur md:hidden">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-around px-4">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`
            }
          >
            <Home className="h-6 w-6" />
          </NavLink>
          <NavLink
            to="/uploads"
            className={({ isActive }) =>
              `transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`
            }
          >
            <PlusSquare className="h-6 w-6" />
          </NavLink>
        </div>
      </nav>

      <Toaster position="top-center" />
    </div>
  );
}
