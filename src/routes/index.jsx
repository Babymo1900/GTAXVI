import { createFileRoute } from "@tanstack/react-router";
import { GtaLanding } from "@/components/gta/GtaXvi";

const links = {
  home: "/",
  standby: "/standby",
  widget: "/widget",
  login: "/login?returnTo=%2Flibrary",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GTA XVI — Agentic OOH network" },
      {
        name: "description",
        content:
          "GTA XVI — Gear To AdTECH x Velocity Infinity. Autonomous out-of-home campaign funnels at street speed.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return <GtaLanding links={links} />;
}