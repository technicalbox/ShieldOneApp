import { createFileRoute } from "@tanstack/react-router";
import { OrganismStage } from "@/components/three/organism-stage";
import { NavPill } from "@/components/chrome/nav-pill";
import { Hero } from "@/components/landing/hero";
import { Threat } from "@/components/landing/threat";
import { Guardian } from "@/components/landing/guardian";
import { Reasoning } from "@/components/landing/reasoning";
import { ScannerTeaser } from "@/components/landing/scanner-teaser";
import { Intelligence } from "@/components/landing/intelligence";
import { Platform } from "@/components/landing/platform";
import { People } from "@/components/landing/people";
import { FinalCta } from "@/components/landing/cta";
import { SiteFooter } from "@/components/landing/site-footer";
import { useSmoothScroll } from "@/lib/motion/use-smooth-scroll";
import { usePostSignInRedirect } from "@/lib/auth/use-post-sign-in-redirect";

const TITLE = "ShieldOne — Know what to trust before you tap";
const DESCRIPTION =
  "ShieldOne is an AI companion that detects phishing, UPI fraud, QR scams and fake offers — and explains the exact signals behind every verdict.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  useSmoothScroll();
  usePostSignInRedirect();


  return (
    <main className="relative min-h-screen overflow-x-clip bg-deep">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-primary focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <OrganismStage />
      <div id="main-content" className="relative z-10">
        <Hero />
        <Threat />
        <Guardian />
        <Reasoning />
        <ScannerTeaser />
        <Platform />
        <Intelligence />
        <People />
        <FinalCta />
        <SiteFooter />
      </div>
      <NavPill />
    </main>
  );
}
