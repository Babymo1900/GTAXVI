import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import LandingNav from "@/components/landing/LandingNav";
import LandingHero from "@/components/landing/LandingHero";
import LandingStages from "@/components/landing/LandingStages";
import LandingRules from "@/components/landing/LandingRules";
import LandingFooter from "@/components/landing/LandingFooter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ground Truth — plan physical media where the buyer already is" },
      {
        name: "description",
        content:
          "Ground Truth turns buyer intent into real venues, buyable placements and a bid sheet you can defend — six stages from prompt to booked screen.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const signedIn = !isLoadingAuth && isAuthenticated;

  return (
    <div className="min-h-screen bg-background">
      <LandingNav />
      <main>
        <LandingHero signedIn={signedIn} />
        <LandingStages />
        <LandingRules />
      </main>
      <LandingFooter signedIn={signedIn} />
    </div>
  );
}