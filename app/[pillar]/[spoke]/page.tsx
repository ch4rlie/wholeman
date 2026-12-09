import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Container } from "@/components/ui/Container";
import { CrisisNote } from "@/components/content/CrisisNote";
import { Interlinks } from "@/components/content/Interlinks";
import { spokeInterlinks } from "@/lib/content/interlinks";
import { hasPillarHub, loadSpoke, spokeSlugs } from "@/lib/content/registry";
import { PILLAR_SLUGS, isPillarSlug } from "@/lib/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return PILLAR_SLUGS.filter(hasPillarHub).flatMap((pillar) =>
    spokeSlugs(pillar).map((spoke) => ({ pillar, spoke })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pillar: string; spoke: string }>;
}): Promise<Metadata> {
  const { pillar, spoke } = await params;
  if (!isPillarSlug(pillar) || !spokeSlugs(pillar).includes(spoke)) return {};
  const { meta } = await loadSpoke(pillar, spoke);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${pillar}/${spoke}` },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `/${pillar}/${spoke}`,
      type: "article",
    },
  };
}

export default async function SpokePage({
  params,
}: {
  params: Promise<{ pillar: string; spoke: string }>;
}) {
  const { pillar, spoke } = await params;
  if (!isPillarSlug(pillar) || !spokeSlugs(pillar).includes(spoke)) notFound();

  const { meta, Content } = await loadSpoke(pillar, spoke);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.title,
    description: meta.description,
    datePublished: meta.published,
    publisher: { "@type": "Organization", name: "WholeMan", url: "https://wholeman.org" },
    mainEntityOfPage: `https://wholeman.org/${pillar}/${spoke}`,
  };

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
            <Interlinks links={spokeInterlinks(pillar, spoke, spokeSlugs(pillar))} />
            <CrisisNote />
          </Container>
        </article>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
