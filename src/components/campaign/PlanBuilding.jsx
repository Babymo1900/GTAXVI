import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

const STEPS = [
  "Reading the brief",
  "Building the persona",
  "Mapping where they actually are",
  "Deciding the channel mix",
  "Pricing every bid",
];

export default function PlanBuilding() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep((current) => Math.min(current + 1, STEPS.length - 1)), 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/92 px-5 backdrop-blur-sm">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
          <Loader2 className="h-3 w-3 animate-spin" />
          Building the plan
        </div>
        <h2 className="mt-4 font-display text-[30px] leading-tight tracking-tight">Working the market.</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          This takes about twenty seconds. You'll see every decision and every price before anything is sent.
        </p>
        <ul className="mt-7 space-y-3">
          {STEPS.map((label, index) => {
            const done = index < step;
            const active = index === step;
            return (
              <li key={label} className="flex items-center gap-3">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    done ? "border-primary bg-primary text-primary-foreground" : active ? "border-primary" : "border-border"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : active ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" /> : null}
                </span>
                <span className={`text-[13px] transition-colors ${active ? "text-foreground" : done ? "text-muted-foreground" : "text-muted-foreground/60"}`}>
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}