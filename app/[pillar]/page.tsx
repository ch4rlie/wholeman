import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Container } from "@/components/ui/Container";
import { CrisisNote } from "@/components/content/CrisisNote";
import { Interlinks } from "@/components/content/Interlinks";
import { pillarInterlinks } from "@/lib/content/interlinks";
import { hasPillarHub, loadPillar, spokeSlugs } from "@/lib/content/registry";
import { PILLAR_SLUGS, isPillarSlug } from "@/lib/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return PILLAR_SLUGS.filter(hasPillarHub).map((pillar) => ({ pillar }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pillar: string }>;
}): Promise<Metadata> {
  const { pillar } = await params;
  if (!isPillarSlug(pillar) || !hasPillarHub(pillar)) return {};
  const { meta } = await loadPillar(pillar);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${pillar}` },
  };
}

export default async function PillarPage({ params }: { params: Promise<{ pillar: string }> }) {
  const { pillar } = await params;
  if (!isPillarSlug(pillar) || !hasPillarHub(pillar)) notFound();

  const { meta, Content } = await loadPillar(pillar);
  const spokes = spokeSlugs(pillar);

  return (
    <>
      <Nav />
      <main>
        <article className="py-16 md:py-24">
          <Container>
            <h1 className="max-w-3xl font-display text-4xl font-normal md:text-5xl">
              <span className="italic text-copperlight">{meta.title}</span>
            </h1>
            <div className="mt-6 max-w-2xl">
              <Content />
            </div>
            {spokes.length > 0 && (
              <Interlinks
                links={spokes.map((s) => ({
                  href: `/${pillar}/${s}`,
                  label: s.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase()),
                }))}
              />
            )}
            <Interlinks links={pillarInterlinks()} />
            <CrisisNote />
          </Container>
        </article>
      </main>
      <Footer />
    </>
  );
}
