import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import BriefSection from "@/components/campaign/BriefSection";
import PlanBuilding from "@/components/campaign/PlanBuilding";
import { buildPlan, createCampaign } from "@/lib/server-fns";

const GOALS = [
  { value: "awareness", label: "Awareness — get known in the neighborhood" },
  { value: "consideration", label: "Consideration — get on the shortlist" },
  { value: "conversions", label: "Conversions — drive first purchase" },
  { value: "retention", label: "Retention — bring people back" },
];

const EMPTY = {
  brand: "",
  name: "",
  offer: "",
  goal: "consideration",
  budget: "",
  start_date: "",
  end_date: "",
  markets: "",
  audience: "",
  competitors: "",
};

const fieldBase =
  "w-full border border-input bg-black/40 px-4 py-2.5 text-[14px] text-foreground placeholder:text-foreground/40 focus:border-signal/70 focus:outline-none focus:ring-2 focus:ring-signal/15";
const inputClass = `${fieldBase} rounded-full`;
const areaClass = `${fieldBase} rounded-2xl`;

export default function NewCampaignForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [phase, setPhase] = useState("idle");
  const [error, setError] = useState("");
  const set = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const budget = Number(form.budget.replace(/[^0-9.]/g, "")) || 0;
  const ready = Boolean(form.brand.trim() && form.name.trim() && form.offer.trim() && form.markets.trim() && budget > 0);

  async function submit(event) {
    event.preventDefault();
    if (!ready || phase !== "idle") return;
    setError("");
    setPhase("creating");
    try {
      const campaign = await createCampaign({
        data: {
          brand: form.brand.trim(),
          name: form.name.trim(),
          offer: form.offer.trim(),
          goal: form.goal,
          budget_total: budget,
          start_date: form.start_date,
          end_date: form.end_date,
          markets: form.markets.trim(),
          audience_notes: form.audience.trim(),
          competitors: form.competitors.trim(),
        },
      });
      setPhase("planning");
      await buildPlan({ data: { campaign_id: campaign.id } });
      navigate({ to: "/campaigns/$campaignId", params: { campaignId: campaign.id } });
    } catch (err) {
      setError(err?.message || "The plan didn't build. Try again in a moment.");
      setPhase("idle");
    }
  }

  return (
    <>
      {phase !== "idle" ? <PlanBuilding /> : null}
      <form className="space-y-8" onSubmit={submit}>
        <BriefSection index="01" title="The campaign" hint="Who is paying and what it's called.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label-xs">Brand</span>
              <input className={`mt-1.5 ${inputClass}`} placeholder="Fernwell Athletic" value={form.brand} onChange={set("brand")} />
            </label>
            <label className="block">
              <span className="label-xs">Campaign name</span>
              <input className={`mt-1.5 ${inputClass}`} placeholder="Spring Reset" value={form.name} onChange={set("name")} />
            </label>
          </div>
          <label className="block">
            <span className="label-xs">What are you selling</span>
            <textarea
              rows={3}
              className={`mt-1.5 ${areaClass} resize-none`}
              placeholder="Founding membership at a new strength studio: $99 for the first three months, no contract."
              value={form.offer}
              onChange={set("offer")}
            />
          </label>
          <label className="block">
            <span className="label-xs">Primary goal</span>
            <select className={`mt-1.5 ${inputClass}`} value={form.goal} onChange={set("goal")}>
              {GOALS.map((goal) => (
                <option key={goal.value} value={goal.value}>
                  {goal.label}
                </option>
              ))}
            </select>
          </label>
        </BriefSection>

        <BriefSection index="02" title="Money and timing" hint="Total working media budget in USD.">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="label-xs">Budget (USD)</span>
              <input className={`mt-1.5 ${inputClass} num`} inputMode="numeric" placeholder="60000" value={form.budget} onChange={set("budget")} />
            </label>
            <label className="block">
              <span className="label-xs">Start</span>
              <input type="date" className={`mt-1.5 ${inputClass}`} value={form.start_date} onChange={set("start_date")} />
            </label>
            <label className="block">
              <span className="label-xs">End</span>
              <input type="date" className={`mt-1.5 ${inputClass}`} value={form.end_date} onChange={set("end_date")} />
            </label>
          </div>
        </BriefSection>

        <BriefSection index="03" title="Where they live" hint="Cities, boroughs or neighborhoods — as specific as you can be.">
          <label className="block">
            <span className="label-xs">Markets</span>
            <input className={`mt-1.5 ${inputClass}`} placeholder="Bushwick and Ridgewood, Brooklyn" value={form.markets} onChange={set("markets")} />
          </label>
          <label className="block">
            <span className="label-xs">Who do you think they are</span>
            <textarea
              rows={3}
              className={`mt-1.5 ${areaClass} resize-none`}
              placeholder="Late-20s renters who already pay for one fitness thing and walk everywhere."
              value={form.audience}
              onChange={set("audience")}
            />
          </label>
          <label className="block">
            <span className="label-xs">Competitors</span>
            <input
              className={`mt-1.5 ${inputClass}`}
              placeholder="Blink, Crunch, the two boutique studios on Wyckoff"
              value={form.competitors}
              onChange={set("competitors")}
            />
          </label>
        </BriefSection>

        <div className="flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-sm">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              You'll see the persona, the real-world places they show up in, the channel mix and a priced bid sheet before anything is sent.
            </p>
            {error ? <p className="mt-2 text-[11px] font-medium text-destructive">{error}</p> : null}
          </div>
          <button
            type="submit"
            disabled={!ready || phase !== "idle"}
            className="sunset-bleed inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Build the plan
          </button>
        </div>
      </form>
    </>
  );
}