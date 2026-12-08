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
