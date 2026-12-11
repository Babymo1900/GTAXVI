import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { importIntents } from "@/lib/server-fns";
import { SAMPLE_INTENTS } from "@/lib/sampleIntents";

const areaClass =
  "w-full rounded-2xl border border-input bg-black/40 px-4 py-3 font-mono text-[12px] leading-relaxed text-foreground placeholder:text-foreground/40 focus:border-signal/70 focus:outline-none focus:ring-2 focus:ring-signal/15";

export default function IntentImport({ onDone }) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState("idle");
  const [error, setError] = useState("");

  async function organize() {
    if (text.trim().length < 20 || phase !== "idle") return;
    setPhase("importing");
    setError("");
    try {
      await importIntents({ data: { text: text.trim() } });
      setText("");
      await onDone();
      setPhase("idle");
    } catch (err) {
      setError(err?.message || "That export could not be organized. Check the text and try again.");
      setPhase("idle");
    }
  }

  async function loadSamples() {
    setPhase("samples");
    setError("");
    try {
      await base44.entities.Intent.bulkCreate(SAMPLE_INTENTS);
      await onDone();
      setPhase("idle");
    } catch (err) {
      setError(err?.message || "The examples could not be loaded.");
      setPhase("idle");
    }
  }

  const busy = phase !== "idle";

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] tracking-tight">Import the intent library</h2>
          <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-muted-foreground">
            Paste the Buyer Intent Library export — prompts, personas, buyer stages, visibility and suggested messaging. Each intent becomes a card
            named for the buyer and their need.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSamples}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full border border-foreground/25 px-4 py-2 text-[12px] font-medium text-foreground transition-colors hover:border-signal hover:text-signal disabled:opacity-40"
        >
          {phase === "samples" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Load the three examples
        </button>
      </div>

      <textarea
        rows={5}
        className={`mt-4 resize-none ${areaClass}`}
        placeholder={"prompt, persona, buyer stage, visibility, suggested messaging\n\"heater I can control by voice without wifi\", remote workers, comparing, medium, …"}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">Visibility stays prompt-level. Never averaged into one number.</p>
        <button
          type="button"
          onClick={organize}
          disabled={busy || text.trim().length < 20}
          className="sunset-bleed inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {phase === "importing" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {phase === "importing" ? "Organizing the intents" : "Organize intents"}
        </button>
      </div>

      {error ? <p className="mt-3 text-[11px] font-medium text-destructive">{error}</p> : null}
    </div>
  );
}