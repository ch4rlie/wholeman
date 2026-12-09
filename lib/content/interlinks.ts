import type { PillarSlug } from "./types";

export type Interlink = { href: string; label: string };

/** The next two spokes in order, wrapping. Never includes the current one. */
export function siblingSpokes(all: readonly string[], current: string): string[] {
  const index = all.indexOf(current);
  // A slug absent from the list has no position to rotate from, so the first two
  // are as good an answer as any. Both routes 404 before they get here, so this
  // only serves direct callers and tests.
  if (index === -1) return all.slice(0, 2);
  const rotated = [...all.slice(index + 1), ...all.slice(0, index)];
  return rotated.slice(0, 2);
}

/** A slug as a reader-facing label: `people-pleasing` becomes `People pleasing`. */
export function humanize(slug: string): string {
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
    // A man who has just read a spoke should be able to act without hunting for
    // the way in, so every spoke carries the enquiry link too.
    { href: "/apply", label: "Talk to us first" },
  ];
}

export function pillarInterlinks(): Interlink[] {
  return [
    { href: "/circles", label: "Join a men's circle" },
    { href: "/apply", label: "Talk to us first" },
  ];
}
