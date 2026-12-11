import { createFileRoute } from "@tanstack/react-router";
import { GtaStandby } from "@/components/gta/GtaXvi";

const links = {
  home: "/",
  standby: "/standby",
  widget: "/widget",
  login: "/login?returnTo=%2Flibrary",
};

export const Route = createFileRoute("/standby")({
  head: () => ({ meta: [{ title: "GTA XVI — Standby" }] }),
  component: StandbyPage,
});

function StandbyPage() {
  return <GtaStandby links={links} />;
}