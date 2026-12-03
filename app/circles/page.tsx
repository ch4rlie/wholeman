import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Container } from "@/components/ui/Container";
import { BrotherhoodCall } from "@/components/circles/BrotherhoodCall";
import { CircleOffer } from "@/components/circles/CircleOffer";
import { Agreements } from "@/components/circles/Agreements";
import { WhoFor } from "@/components/circles/WhoFor";
import { CirclesFaq } from "@/components/circles/CirclesFaq";
import { EmberBackground } from "@/components/ui/EmberBackground";
import { siteConfig } from "@/lib/site";
import { callCta } from "@/lib/call-schedule";

export const metadata: Metadata = {
  title: "Circles",
  description:
    "WholeMan circles — small, consistent groups of men who tell the truth, own their lives, and have each other's backs. Start with the free brotherhood call, every other Thursday.",
};

// The next call date is computed at render time; refresh hourly so it rolls over.
export const revalidate = 3600;

export default function CirclesPage() {
  const cta = callCta();
  return (
    <>
      <Nav />
      <main>
        <section className="relative isolate overflow-hidden py-16 md:py-24">
          <EmberBackground />
          <Container className="relative z-10">
            <p className="mb-4 font-sans text-[11px] uppercase tracking-label text-copper">Men&apos;s circles</p>
            <h1 className="max-w-3xl font-display text-4xl font-normal md:text-5xl">
              <span className="italic text-copperlight">{siteConfig.circles.headline}</span>
            </h1>
            <p className="mt-4 max-w-2xl font-sans text-[15px] leading-relaxed text-muted">
              {siteConfig.circles.intro}
            </p>
          </Container>
        </section>
        <BrotherhoodCall />
        <CircleOffer />
        <Agreements />
        <WhoFor />
        <CirclesFaq />
        <section className="border-t border-white/5 bg-gradient-to-b from-[#15120d] to-ink2 py-16 text-center md:py-24">
          <Container>
            <h2 className="font-display text-3xl font-normal md:text-4xl">
              <span className="italic text-copperlight">{siteConfig.finalCta.header}</span>
            </h2>
            <p className="mt-4 font-sans text-[15px] text-muted">{siteConfig.finalCta.subhead}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {cta.date && (
                <a
                  href={cta.href}
                  target="_blank"
                  rel="noopener"
                  className="rounded-md bg-copper px-7 py-3 font-sans text-sm font-semibold tracking-wide text-ink transition hover:brightness-110"
                >
                  Save my seat — free
                </a>
              )}
              <Link
                href="/apply"
                className="rounded-md border border-copper/60 px-7 py-3 font-sans text-sm font-semibold tracking-wide text-copperlight transition hover:bg-copper/10"
              >
                Apply for a circle →
              </Link>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
