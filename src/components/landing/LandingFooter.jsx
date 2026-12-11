import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingFooter({ signedIn }) {
  return (
    <footer className="relative overflow-hidden">
      <div className="board-grain pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[18rem] w-[34rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[130px]" />

      <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="rounded-xl border border-border bg-card px-6 py-10 text-center sm:px-10 sm:py-14">
          <p className="label-xs">Start here</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-[34px] leading-[1.02] tracking-tight sm:text-[46px]">
            Bring the intent you already have
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[14px] leading-relaxed text-muted-foreground">
            Sign in, paste the export, and the desk takes it from a prompt to a booked screen.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="sunset-bleed rounded-full px-6 text-[13px] font-semibold text-primary-foreground hover:opacity-90">
              <Link to={signedIn ? "/library" : "/login"} search={signedIn ? undefined : { returnTo: "/library" }}>
                {signedIn ? "Open the campaign desk" : "Sign in to the desk"}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            {signedIn ? null : (
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              >
                Create an account
              </Link>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-6 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="sunset-bleed flex h-5 w-5 items-center justify-center rounded-full">
              <span className="h-1 w-1 rounded-full bg-primary-foreground/70" />
            </span>
            <span className="font-display text-[14px] leading-none tracking-tight">Ground Truth</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">campaign desk</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <Link to="/login" search={{ returnTo: "/library" }} className="transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Link to="/register" className="transition-colors hover:text-foreground">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}