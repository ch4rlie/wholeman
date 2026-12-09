import fs from "node:fs";
import path from "node:path";
import type { ComponentType } from "react";
import { PILLAR_SLUGS, type PageMeta, type PillarSlug } from "./types";

const CONTENT_ROOT = path.join(process.cwd(), "content");

/** Spoke slugs for a pillar, sorted. Empty if the pillar has no directory. */
export function spokeSlugs(pillar: PillarSlug): string[] {
  const dir = path.join(CONTENT_ROOT, pillar);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx") && f !== "index.mdx")
    .map((f) => f.replace(/\.mdx$/, ""))
    .sort();
}

/** True when the pillar has an index.mdx and can therefore be served. */
export function hasPillarHub(pillar: PillarSlug): boolean {
  return fs.existsSync(path.join(CONTENT_ROOT, pillar, "index.mdx"));
}

/**
 * Every content route. The single source for generateStaticParams and the
 * sitemap, so neither can drift from what is on disk.
 */
export function allContentRoutes(): string[] {
  const routes: string[] = [];
  for (const pillar of PILLAR_SLUGS) {
    if (!hasPillarHub(pillar)) continue;
    routes.push(`/${pillar}`);
    for (const spoke of spokeSlugs(pillar)) routes.push(`/${pillar}/${spoke}`);
  }
  return routes;
}

type LoadedPage = {
  meta: PageMeta;
  Content: ComponentType;
};

/**
 * Loads a content file's exported metadata and component. The import paths
 * keep a static prefix so the bundler can resolve the whole content directory.
 */
export async function loadPillar(pillar: PillarSlug): Promise<LoadedPage> {
  const mod = await import(`../../content/${pillar}/index.mdx`);
  return { meta: mod.meta as PageMeta, Content: mod.default };
}

export async function loadSpoke(pillar: PillarSlug, spoke: string): Promise<LoadedPage> {
  const mod = await import(`../../content/${pillar}/${spoke}.mdx`);
  return { meta: mod.meta as PageMeta, Content: mod.default };
}

/**
 * The pillars that actually have a hub, in declared order. The footer links
 * these and nothing else, because a pillar without a hub is not a route and
 * would 404 under `dynamicParams = false`.
 */
export function publishedPillars(): PillarSlug[] {
  return PILLAR_SLUGS.filter(hasPillarHub);
}

/** The `archetype` value from a content file's meta export. */
function readArchetype(file: string): string | null {
  const source = fs.readFileSync(file, "utf8");
  const match = source.match(/archetype:\s*(null|"((?:[^"\\]|\\.)*)")/);
  if (!match) {
    // Not a missing archetype — a file that does not match PageMeta at all.
    // Failing loudly beats silently dropping a link the page should have.
    throw new Error(`${file}: no parseable 'archetype' in its meta export`);
  }
  return match[1] === "null" ? null : match[2].replace(/\\(.)/g, "$1");
}

/**
 * Maps each published spoke's archetype to its route, so the homepage's
 * archetype accordion can link to the page about that archetype. Derived, so
 * links appear as spokes ship and no component holds a hand-written list.
 *
 * Reads the meta export as text rather than importing it, because the MDX is
 * only compiled by the bundler and this has to run under plain Node too.
 * An archetype with no published spoke is simply absent.
 */
export function archetypeRoutes(): Record<string, string> {
  const routes: Record<string, string> = {};
  for (const pillar of publishedPillars()) {
    for (const spoke of spokeSlugs(pillar)) {
      const archetype = readArchetype(path.join(CONTENT_ROOT, pillar, `${spoke}.mdx`));
      if (!archetype) continue;
      routes[archetype] = `/${pillar}/${spoke}`;
    }
  }
  return routes;
}
