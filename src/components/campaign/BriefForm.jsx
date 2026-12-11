import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Loader2 } from "lucide-react";
import BriefSection from "@/components/campaign/BriefSection";
import BriefUpload from "@/components/campaign/BriefUpload";
import { createCampaign, sendBriefToAgent, updateCampaign } from "@/lib/server-fns";
import { composeBrief } from "@/lib/brief";
import { STAGE_LABEL, STAGE_TONE } from "@/lib/labels";

const OBJECTIVES = [
  { value: "awareness", label: "Awareness — get the benefit known" },
  { value: "consideration", label: "Consideration — get on the shortlist" },
  { value: "conversion", label: "Conversion — drive the first purchase" },
];

const fieldBase =
  "w-full border border-input bg-black/40 px-4 py-2.5 text-[14px] text-foreground placeholder:text-foreground/40 focus:border-signal/70 focus:outline-none focus:ring-2 focus:ring-signal/15";
const inputClass = `${fieldBase} rounded-full`;
const areaClass = `${fieldBase} rounded-2xl`;

function initialForm(campaign, intent) {
  const cap = Number(campaign?.spend_cap) || 0;
  const budget = Number(campaign?.budget_total) || 0;
  return {
    brand: campaign?.brand || "SmartVoice",
    name: campaign?.name || (intent ? intent.title.split(":")[0] : ""),
    audience: campaign?.audience || intent?.persona || "",
    benefit: campaign?.benefit || intent?.product_features || "",
    claims: campaign?.claims || intent?.suggested_messaging || "",
    objective: campaign?.objective || "consideration",
    market: campaign?.market || "",
    start_date: campaign?.start_date || "",
    end_date: campaign?.end_date || "",
    budget: budget ? String(budget) : "",
    spend_cap: cap && cap !== budget ? String(cap) : "",
    destination_page: campaign?.destination_page || "",
    brief_file_uri: campaign?.brief_file_uri || "",
    brief_file_name: campaign?.brief_file_name || "",
  };
}

export default function BriefForm({ intent, campaign }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const editing = Boolean(campaign);
  const draftKey = `brief-draft:${campaign?.id || intent?.id || "none"}`;
  const [phase, setPhase] = useState("idle");
  const [error, setError] = useState("");
  const [restored, setRestored] = useState(editing);
  const [form, setForm] = useState(() => initialForm(campaign, intent));

  // A half-written brief survives leaving the screen and coming back.
  useEffect(() => {
    if (editing) return;
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (raw) setForm((current) => ({ ...current, ...JSON.parse(raw) }));
    } catch {
      /* a broken draft is simply ignored */
    }
    setRestored(true);
  }, [draftKey, editing]);

  useEffect(() => {
    if (editing || !restored) return;
    try {
      window.localStorage.setItem(draftKey, JSON.stringify(form));
    } catch {
      /* storage may be unavailable */
    }
  }, [draftKey, editing, restored, form]);

  const set = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const budget = Number(String(form.budget).replace(/[^0-9.]/g, "")) || 0;
  const ready = Boolean(form.brand.trim() && form.name.trim() && form.audience.trim() && form.benefit.trim() && form.market.trim() && budget > 0);
  const preview = composeBrief({
    audience: form.audience || "…",
    benefit: form.benefit || "…",
    market: form.market || "…",
    objective: form.objective,
    destination_page: form.destination_page,
  });

  const chosen = intent || (campaign?.intent_title ? { title: campaign.intent_title, persona: campaign.audience } : null);

  async function submit(event) {
    event.preventDefault();
    if (!ready || phase !== "idle") return;
    setPhase("saving");
    setError("");

    const payload = {
      brand: form.brand.trim(),
      name: form.name.trim(),
      audience: form.audience.trim(),
      benefit: form.benefit.trim(),
      claims: form.claims.trim(),
      objective: form.objective,
      market: form.market.trim(),
      start_date: form.start_date,
      end_date: form.end_date,
      budget_total: budget,
      spend_cap: Number(String(form.spend_cap).replace(/[^0-9.]/g, "")) || budget,
      destination_page: form.destination_page.trim(),
      brief_file_uri: form.brief_file_uri || undefined,
      brief_file_name: form.brief_file_name || undefined,
    };

    try {
      let campaignId = campaign?.id;

      if (editing) {
        await updateCampaign({ data: { campaign_id: campaign.id, ...payload } });
        await queryClient.invalidateQueries({ queryKey: ["campaign", campaign.id] });
      } else {
        const created = await createCampaign({ data: { intent_id: intent?.id, intent_title: intent?.title, ...payload } });
        campaignId = created.id;
        try {
          window.localStorage.removeItem(draftKey);
        } catch {
          /* nothing to clear */
        }
        await queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      }

      // The webhook fires as the brief is saved: the brief and the .md pack go to the
      // agent, and its read lands on the campaign without holding up the next stage.
      sendBriefToAgent({ data: { campaign_id: campaignId } });
      navigate({ to: "/campaigns/$campaignId/map", params: { campaignId } });
    } catch (err) {
      setError(err?.message || "The brief could not be saved. Try again in a moment.");
      setPhase("idle");
    }
  }

  return (
    <form className="space-y-8" onSubmit={submit}>
      {chosen ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="label-xs">Chosen intent</p>
              <p className="mt-1 font-display text-[20px] leading-tight">{chosen.title}</p>
            </div>
            {intent?.buyer_stage ? (
              <span
                className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${STAGE_TONE[intent.buyer_stage] || STAGE_TONE.comparing}`}
              >
                {STAGE_LABEL[intent.buyer_stage] || "Comparing"}
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{chosen.persona}</p>
          {intent?.suggested_messaging ? (
            <p className="mt-2 border-l-2 border-primary/40 pl-3 text-[12px] leading-relaxed text-muted-foreground">{intent.suggested_messaging}</p>
          ) : null}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border px-5 py-4 text-[12px] text-muted-foreground">
          No intent selected.{" "}
          <Link to="/" className="inline-flex items-center gap-1 font-medium text-primary hover:gap-1.5">
            Pick one from the library <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      )}

      <BriefUpload file={form} onChange={(patch) => setForm((previous) => ({ ...previous, ...patch }))} />

      <BriefSection title="Who and what" hint="The audience and the one benefit this campaign pushes.">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label-xs">Brand</span>
            <input className={`mt-1.5 ${inputClass}`} placeholder="SmartVoice" value={form.brand} onChange={set("brand")} />
          </label>
          <label className="block">
            <span className="label-xs">Campaign name</span>
            <input className={`mt-1.5 ${inputClass}`} placeholder="Home-office heater" value={form.name} onChange={set("name")} />
          </label>
        </div>
        <label className="block">
          <span className="label-xs">Audience</span>
          <input className={`mt-1.5 ${inputClass}`} placeholder="Remote workers comparing home-office heaters" value={form.audience} onChange={set("audience")} />
        </label>
        <label className="block">
          <span className="label-xs">Benefit to push</span>
          <input className={`mt-1.5 ${inputClass}`} placeholder="Voice control without Wi-Fi" value={form.benefit} onChange={set("benefit")} />
        </label>
        <label className="block">
          <span className="label-xs">Verified product claims</span>
          <textarea
            rows={3}
            className={`mt-1.5 ${areaClass} resize-none`}
            placeholder="Voice control works without Wi-Fi. No hub and no cloud account required. Works with Alexa and Google, but does not need either."
            value={form.claims}
            onChange={set("claims")}
          />
        </label>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          “No Wi-Fi”, “no cloud” and “no Alexa” are separate claims. Only the ones you list here may appear in the creative.
        </p>
      </BriefSection>

      <BriefSection title="Where and when" hint="The market, the flight and what the buyer should do next.">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block sm:col-span-1">
            <span className="label-xs">Objective</span>
            <select className={`mt-1.5 ${inputClass}`} value={form.objective} onChange={set("objective")}>
              {OBJECTIVES.map((objective) => (
                <option key={objective.value} value={objective.value}>
                  {objective.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="label-xs">Market</span>
            <input className={`mt-1.5 ${inputClass}`} placeholder="Portland, Oregon" value={form.market} onChange={set("market")} />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label-xs">Start</span>
            <input type="date" className={`mt-1.5 ${inputClass}`} value={form.start_date} onChange={set("start_date")} />
          </label>
          <label className="block">
            <span className="label-xs">End</span>
            <input type="date" className={`mt-1.5 ${inputClass}`} value={form.end_date} onChange={set("end_date")} />
          </label>
        </div>
        <label className="block">
          <span className="label-xs">Destination page</span>
          <input
            className={`mt-1.5 ${inputClass}`}
            placeholder="smartvoice.com/heaters/compare"
            value={form.destination_page}
            onChange={set("destination_page")}
          />
        </label>
      </BriefSection>

      <BriefSection title="Money" hint="Working media budget, and the cap the agent may commit.">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label-xs">Budget (USD)</span>
            <input className={`mt-1.5 ${inputClass} num`} inputMode="numeric" placeholder="24000" value={form.budget} onChange={set("budget")} />
          </label>
          <label className="block">
            <span className="label-xs">Spend cap (optional)</span>
            <input
              className={`mt-1.5 ${inputClass} num`}
              inputMode="numeric"
              placeholder="Defaults to the budget"
              value={form.spend_cap}
              onChange={set("spend_cap")}
            />
          </label>
        </div>
      </BriefSection>

      <div className="rounded-xl border border-primary/25 bg-primary/5 px-5 py-4">
        <p className="label-xs text-primary">The brief</p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-foreground">{preview}</p>
      </div>

      <div className="flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-sm">
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            One screen, one brief: it is saved on the campaign, so you can step out and come back to it.
          </p>
          {error ? <p className="mt-2 text-[11px] font-medium text-destructive">{error}</p> : null}
        </div>
        <button
          type="submit"
          disabled={!ready || phase !== "idle"}
          className="sunset-bleed inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {phase !== "idle" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          {phase === "saving" ? "Saving the brief" : "Next: Map"}
        </button>
      </div>
    </form>
  );
}