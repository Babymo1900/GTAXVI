import { useEffect, useState } from "react";

const STAGES = [
  "Reading the brief",
  "Finding where the need happens",
  "Checking reachable venues",
  "Matching formats and creative",
  "Ranking the buy list",
];

export default function PlanBuilding({ title = "Mapping the market" }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((previous) => Math.min(previous + 1, STAGES.length - 1)), 1500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/92 px-6 backdrop-blur-sm">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2">
          <span className="board-pulse h-1.5 w-1.5 rounded-full bg-primary" />
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">Working</p>
        </div>
        <h2 className="mt-4 font-display text-[28px] leading-none tracking-tight">{title}</h2>

        <ul className="mt-6 space-y-2.5">
          {STAGES.map((stage, stageIndex) => {
            const state = stageIndex < index ? "done" : stageIndex === index ? "active" : "pending";
            return (
              <li key={stage} className="flex items-center gap-3">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    state === "done" ? "bg-primary" : state === "active" ? "bg-primary board-pulse" : "bg-border"
                  }`}
                />
                <span className={`text-[12px] ${state === "pending" ? "text-muted-foreground/50" : "text-foreground/85"}`}>{stage}</span>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-[11px] leading-relaxed text-muted-foreground">
          Personas are not proof of where people go, and foot traffic is not audience fit. Every venue keeps its evidence and its assumption.
        </p>
      </div>
    </div>
  );
}