import type { Metadata } from "next";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { CONDUCT_INTRO, CONDUCT_REPORTING, CONDUCT_SECTIONS } from "@/lib/code-of-conduct";
import { siteConfig } from "@/lib/site";

const TITLE = "The WholeMan Code of Conduct";
const DESCRIPTION =
  "How WholeMan men behave in every space: the six agreements, what confidentiality covers and where it stops, and how to raise a concern.";
const URL = "https://wholeman.org/code-of-conduct";

export const metadata: Metadata = {
  title: "Code of Conduct",
  description: DESCRIPTION,
};

/**
 * `WebPage` rather than anything more specific: schema.org has no code-of-conduct
 * type, and claiming a richer one to please a validator would be a lie about what
 * this is. `publisher` keeps the WholeMan entity consistent across pages.
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: TITLE,
  description: DESCRIPTION,
  url: URL,
  publisher: { "@type": "Organization", name: "WholeMan", url: "https://wholeman.org" },
};

// Nav links to the next brotherhood call, so refresh hourly as the schedule rolls over.
export const revalidate = 3600;

export default function CodeOfConductPage() {
  return (
    <>
      <Nav />
      <main>
        <section className="bg-ink py-16 md:py-24">
          <Container>
            <Reveal>
              <p className="mb-4 font-sans text-[11px] uppercase tracking-label text-copper">
                The container
              </p>
              <h1 className="max-w-3xl font-display text-4xl font-normal md:text-5xl">
                <span className="italic text-copperlight">{TITLE}</span>
              </h1>
              {CONDUCT_INTRO.map((text) => (
                <p key={text} className="mt-6 max-w-3xl font-sans text-[15px] leading-relaxed text-muted">
                  {text}
                </p>
              ))}
            </Reveal>
          </Container>
        </section>

        {CONDUCT_SECTIONS.map((section, i) => (
          <section
            key={section.id}
            id={section.id}
            className={`scroll-mt-24 border-t border-white/5 py-14 md:py-16 ${
              i % 2 === 0 ? "bg-ink2/40" : "bg-ink"
            }`}
          >
            <Container>
              <Reveal>
                <h2 className="max-w-3xl font-display text-2xl font-normal md:text-3xl">
                  <span className="italic text-copperlight">{section.heading}</span>
                </h2>

                {section.paragraphs.map((text) => (
                  <p
                    key={text}
                    className="mt-5 max-w-3xl font-sans text-[15px] leading-relaxed text-muted"
                  >
                    {text}
                  </p>
                ))}

                {section.definitions && (
                  <dl className="mt-6 max-w-3xl space-y-4">
                    {section.definitions.map(([term, explanation]) => (
                      <div key={term}>
                        <dt className="font-display text-lg text-copperlight">{term}</dt>
                        <dd className="mt-1 font-sans text-[15px] leading-relaxed text-muted">
                          {explanation}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {section.bullets && (
                  <ul className="mt-6 max-w-3xl space-y-2">
                    {section.bullets.map((item) => (
                      <li key={item} className="relative pl-6 font-sans text-[15px] leading-relaxed text-muted">
                        <span className="absolute left-0 text-copper" aria-hidden>
                          ✦
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {section.closing?.map((text) => (
                  <p
                    key={text}
                    className="mt-5 max-w-3xl font-sans text-[15px] leading-relaxed text-muted"
                  >
                    {text}
                  </p>
                ))}
              </Reveal>
            </Container>
          </section>
        ))}

        <section id="concerns" className="scroll-mt-24 border-t border-white/5 bg-ink py-14 md:py-16">
          <Container>
            <Reveal>
              <SectionLabel icon={<span aria-hidden>✉</span>}>Raising a concern</SectionLabel>
              <h2 className="max-w-3xl font-display text-2xl font-normal md:text-3xl">
                <span className="italic text-copperlight">{CONDUCT_REPORTING.heading}</span>
              </h2>
              <p className="mt-5 max-w-3xl font-sans text-[15px] leading-relaxed text-muted">
                {CONDUCT_REPORTING.lead}
              </p>

              <ul className="mt-6 max-w-3xl space-y-2">
                {siteConfig.founders.people.map((person) => (
                  <li key={person.email} className="font-sans text-[15px] text-muted">
                    {person.name} —{" "}
                    <a
                      href={`mailto:${person.email}?subject=WholeMan — raising a concern`}
                      className="text-copperlight underline decoration-copper/40 underline-offset-4 transition hover:text-bone"
                    >
                      {person.email}
                    </a>
                  </li>
                ))}
              </ul>

              <p className="mt-6 max-w-3xl font-display text-xl italic text-copperlight">
                {CONDUCT_REPORTING.rule}
              </p>
              <p className="mt-5 max-w-3xl font-sans text-[15px] leading-relaxed text-muted">
                {CONDUCT_REPORTING.honesty}
              </p>
              <p className="mt-5 max-w-3xl font-sans text-[15px] leading-relaxed text-muted">
                {CONDUCT_REPORTING.promise}
              </p>
            </Reveal>
          </Container>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
