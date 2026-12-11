import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

export default function LandingNav() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const signedIn = !isLoadingAuth && isAuthenticated;

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="sunset-bleed relative flex h-6 w-6 items-center justify-center rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground/70" />
          </span>
          <span className="font-display text-[17px] leading-none tracking-tight">Ground Truth</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <a
            href="#stages"
            className="hidden px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            Stages
          </a>
          <a
            href="#rules"
            className="hidden px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            How it works
          </a>

          {signedIn ? (
            <Button asChild size="sm" className="rounded-full font-mono text-[10px] uppercase tracking-[0.18em]">
              <Link to="/library">Open the desk</Link>
            </Button>
          ) : (
            <>
              <Link
                to="/login"
                search={{ returnTo: "/library" }}
                className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <Button asChild size="sm" className="rounded-full font-mono text-[10px] uppercase tracking-[0.18em]">
                <Link to="/login" search={{ returnTo: "/library" }}>
                  Get started
                </Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}