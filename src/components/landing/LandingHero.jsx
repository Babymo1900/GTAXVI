import { Link } from "@tanstack/react-router";
import { ArrowDown, Check, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const FACTS = [
  { label: "Stages", value: "6" },
  { label: "Spend cap", value: "1" },
  { label: "Buying fee", value: "15%" },
];

export default function LandingHero({ signedIn }) {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="board-grain pointer-events-none absolute inset-0" />
      <div className="board-scan pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -left-40 -top-40 h-[26rem] w-[26rem] rounded-full bg-primary/20 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 top-24 h-[20rem] w-[20rem] rounded-full bg-signal/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
        <div className="rise-in">
          <p className="label-xs flex items-center gap-2">
            <span className="board-pulse h-1.5 w-1.5 rounded-full bg-primary" />
            Campaign desk · physical media
          </p>

          <h1 className="mt-5 font-display text-[44px] leading-[0.94] tracking-tight sm:text-[62px] lg:text-[68px]">
            Plan media where
            <span className="chrome-text block">the buyer already is.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Ground Truth turns buyer intent into real venues, buyable placements and a bid sheet you can defend. Six stages, one spend cap, and no
            invented foot traffic.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="sunset-bleed rounded-full px-6 text-[13px] font-semibold text-primary-foreground hover:opacity-90">
              <Link to={signedIn ? "/library" : "/login"} search={signedIn ? undefined : { returnTo: "/library" }}>
                {signedIn ? "Open the campaign desk" : "Sign in to the desk"}
              </Link>
            </Button>
            <a
              href="#stages"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              Walk the six stages <ArrowDown className="h-3 w-3" />
            </a>
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-border/70 pt-6">
            {FACTS.map((fact) => (
              <div key={fact.label}>
                <dt className="label-xs">{fact.label}</dt>
                <dd className="num mt-1 text-[20px] leading-none text-foreground">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rise-in relative">
          <div className="pointer-events-none absolute -inset-3 rounded-[22px] border border-border/40 bg-card/20" />
          <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Campaign board</p>
              <span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
                planned
              </span>
            </div>

            <div className="space-y-3 p-4">
              <div className="rounded-lg border border-border/70 bg-background/60 p-3.5">
                <p className="label-xs">Buyer intent</p>
                <p className="mt-1.5 text-[14px] leading-snug text-foreground">Home-office heater: no-Wi-Fi voice control</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-primary">
                    comparing
                  </span>
                  <span className="rounded-full border border-heat/40 bg-heat/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-heat">
                    visibility low
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-border/70 bg-background/60 p-3.5">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3 text-signal" />
                  <p className="text-[13px] text-foreground">Coworking space · Bushwick</p>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  Buyer moment: eight hours under a desk that never heats evenly.
                </p>
                <div className="mt-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-success">
                  <Check className="h-3 w-3" /> inventory verified
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-signal/30 bg-signal/5 px-3.5 py-3">
                <div>
                  <p className="text-[13px] text-foreground">In-store screen · 3 weeks</p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">incl. 15% buying fee</p>
                </div>
                <p className="num text-[15px] text-signal">$1,380</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}