import type { PillarSlug } from "./types";

export type Interlink = { href: string; label: string };

/** The next two spokes in order, wrapping. Never includes the current one. */
export function siblingSpokes(all: readonly string[], current: string): string[] {
  const index = all.indexOf(current);
  if (index === -1) return all.slice(0, 2).filter((s) => s !== current);
  const rotated = [...all.slice(index + 1), ...all.slice(0, index)];
  return rotated.slice(0, 2);
}

function humanize(slug: string): string {
  return slug.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export function spokeInterlinks(
  pillar: PillarSlug,
  spoke: string,
  allSpokes: readonly string[],
): Interlink[] {
  return [
    { href: `/${pillar}`, label: humanize(pillar) },
    ...siblingSpokes(allSpokes, spoke).map((s) => ({
      href: `/${pillar}/${s}`,
      label: humanize(s),
    })),
    { href: "/circles", label: "Join a men's circle" },
  ];
}

export function pillarInterlinks(): Interlink[] {
  return [
    { href: "/circles", label: "Join a men's circle" },
    { href: "/apply", label: "Talk to us first" },
  ];
}
