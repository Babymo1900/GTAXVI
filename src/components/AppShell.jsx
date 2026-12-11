import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { to: "/library", label: "Intent library" },
  { to: "/campaigns", label: "Campaigns" },
];

export function AppShell({ children }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[236px_1fr]">
      <aside className="border-b border-border bg-sidebar lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 px-5 py-4 lg:flex-col lg:items-stretch lg:gap-10 lg:px-6 lg:py-8">
          <Link to="/library" className="group flex items-center gap-2.5">
            <span className="sunset-bleed relative flex h-6 w-6 items-center justify-center rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground/70" />
            </span>
            <span className="font-display text-[17px] leading-none tracking-tight">Ground Truth</span>
          </Link>

          <nav className="flex items-center gap-1 lg:flex-col lg:items-stretch lg:gap-0.5">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/library" }}
                className="rounded-full px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
                activeProps={{ className: "rounded-full px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] bg-sidebar-accent text-primary" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:mt-auto lg:block">
            <p className="label-xs">Signed in</p>
            <p className="mt-1 truncate text-[13px] text-foreground">{user?.full_name || user?.email || "—"}</p>
          </div>
        </div>
      </aside>

      <main className="min-w-0 px-5 pb-20 pt-8 sm:px-8 lg:px-12 lg:pb-24 lg:pt-12">
        <div className="mx-auto w-full max-w-[1080px]">{children}</div>
      </main>
    </div>
  );
}