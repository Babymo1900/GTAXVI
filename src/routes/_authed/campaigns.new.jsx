import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import NewCampaignForm from "@/components/campaign/NewCampaignForm";

export const Route = createFileRoute("/_authed/campaigns/new")({
  head: () => ({ meta: [{ title: "New campaign — Ground Truth" }] }),
  component: NewCampaign,
});

function NewCampaign() {
  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-9">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Campaign desk
        </Link>
        <h1 className="mt-4 font-display text-[38px] leading-[1.05] tracking-tight">New campaign brief</h1>
        <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-muted-foreground">
          The more specific the brief, the sharper the persona and the bids. Nothing is placed until you approve it.
        </p>
      </header>
      <NewCampaignForm />
    </div>
  );
}