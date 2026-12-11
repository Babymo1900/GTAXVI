import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import IntentCard from "@/components/intents/IntentCard";
import IntentImport from "@/components/intents/IntentImport";
import StatStrip from "@/components/dashboard/StatStrip";
import { useIntents } from "@/hooks/useCampaignData";

export const Route = createFileRoute("/_authed/library")({
  head: () => ({ meta: [{ title: "Buyer intent library — Ground Truth" }] }),
  component: IntentLibrary,
});

function IntentLibrary() {
  const { data: intents = [], isLoading } = useIntents();
  const queryClient = useQueryClient();

  async function remove(intent) {
    await base44.entities.Intent.delete(intent.id);
    await queryClient.invalidateQueries({ queryKey: ["intents"] });
  }

  const comparing = intents.filter((intent) => intent.buyer_stage === "comparing").length;
  const used = intents.filter((intent) => intent.status === "used").length;
  const prompts = intents.reduce(
    (total, intent) => total + (intent.prompts || "").split("\n").filter((line) => line.trim()).length,
    0,
  );

  return (
    <div className="space-y-10">
      <header>
        <p className="label-xs">Stage 01 · Buyer intent</p>
        <h1 className="mt-3 font-display text-[38px] leading-[1.05] tracking-tight sm:text-[46px]">Import and organize buyer intents</h1>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
          Turn the library into campaign opportunities named for the buyer and their need. Persona, buyer stage, visibility and product features stay
          in separate fields.
        </p>
      </header>

      <StatStrip
        items={[
          { label: "Intents in library", value: String(intents.length), note: intents.length ? "ready to brief" : "import to begin" },
          { label: "Comparing buyers", value: String(comparing), note: "shortlisting products" },
          { label: "Prompts captured", value: String(prompts), note: "verbatim from the export" },
          { label: "Used in campaigns", value: String(used), note: "already briefed" },
        ]}
      />

      <IntentImport onDone={() => queryClient.invalidateQueries({ queryKey: ["intents"] })} />

      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-[22px] tracking-tight">Intent cards</h2>
          {isLoading ? (
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading
            </span>
          ) : null}
        </div>

        {isLoading ? null : intents.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {intents.map((intent) => (
              <IntentCard key={intent.id} intent={intent} onDelete={remove} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <p className="font-display text-[24px] tracking-tight">No intents yet</p>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
              Paste the Buyer Intent Library export above, or load the three examples to see how a prompt becomes a campaign opportunity.
            </p>
          </div>
        )}
      </section>

      <div className="rounded-xl border border-border bg-card px-5 py-4">
        <p className="label-xs">Watch-outs for this stage</p>
        <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-muted-foreground">
          <li>“Offline” is a product fact, not a media preference.</li>
          <li>Visibility is read prompt by prompt — never as an intent average.</li>
          <li>Search volume is not local demand.</li>
        </ul>
      </div>
    </div>
  );
}