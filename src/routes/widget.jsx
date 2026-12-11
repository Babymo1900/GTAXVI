import { createFileRoute } from "@tanstack/react-router";
import { GtaWidget } from "@/components/gta/GtaXvi";

const links = {
  home: "/",
  standby: "/standby",
  widget: "/widget",
  login: "/login?returnTo=%2Flibrary",
};

export const Route = createFileRoute("/widget")({
  head: () => ({ meta: [{ title: "GTA XVI — Live widget" }] }),
  component: WidgetPage,
});

function WidgetPage() {
  return <GtaWidget links={links} />;
}