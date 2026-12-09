/** The four locked pillars. A fifth requires evidence from docs/seo-log.md. */
export const PILLAR_SLUGS = [
  "nice-guy",
  "marriage-crisis",
  "no-close-friends",
  "empty-after-success",
] as const;

export type PillarSlug = (typeof PILLAR_SLUGS)[number];

export function isPillarSlug(value: string): value is PillarSlug {
  return (PILLAR_SLUGS as readonly string[]).includes(value);
}

/** Metadata every content file exports. Type-checked by tsc, unlike YAML. */
export type PageMeta = {
  /** Used as the <h1> and the <title>. */
  title: string;
  /** Meta description. One sentence. */
  description: string;
  /** The archetype from siteConfig.survival this page speaks to, if any. */
  archetype: string | null;
  /** ISO date, e.g. "2026-12-08". */
  published: string;
};
