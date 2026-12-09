import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatViolations, scanText, type Violation } from "./scan";
import { scanTargets } from "./targets";

describe("the published site", () => {
  it("makes no claim implying clinical training", () => {
    const root = process.cwd();
    const violations: Violation[] = [];
    for (const file of scanTargets(root)) {
      const text = fs.readFileSync(file, "utf8");
      violations.push(...scanText(path.relative(root, file), text));
    }
    expect(violations, `\n${formatViolations(violations)}\n`).toEqual([]);
  });

  it("scans something, so a broken glob cannot pass silently", () => {
    expect(scanTargets().length).toBeGreaterThan(20);
  });

  it("never scans its own rulebook", () => {
    const scanned = scanTargets().map((f) => path.relative(process.cwd(), f));
    expect(scanned.some((f) => f.startsWith("lib/guardrails"))).toBe(false);
  });

  it("does scan the site copy and the content directory", () => {
    const scanned = scanTargets().map((f) => path.relative(process.cwd(), f));
    expect(scanned).toContain("lib/site.ts");
  });
});

/** The `export const metadata = { ... }` / `export const meta = { ... }` block, if any. */
function metadataBlock(source: string): string {
  const match = source.match(/export const (?:metadata|meta)\b[^=]*=\s*\{[\s\S]*?\};/);
  return match ? match[0] : "";
}

/** Every declared title and description on the site, as [relative path, block]. */
function metadataBlocks(): [string, string][] {
  const root = process.cwd();
  const blocks: [string, string][] = [];
  for (const file of scanTargets(root)) {
    const rel = path.relative(root, file).split(path.sep).join("/");
    const isPage = rel.startsWith("app/") && rel.endsWith("/page.tsx");
    const isContent = rel.startsWith("content/") && rel.endsWith(".mdx");
    if (!isPage && !isContent) continue;
    const block = metadataBlock(fs.readFileSync(file, "utf8"));
    if (block !== "") blocks.push([rel, block]);
  }
  return blocks;
}

describe("the site's titles and descriptions", () => {
  it("finds metadata to check, so a stale regex cannot pass silently", () => {
    const blocks = metadataBlocks();
    expect(blocks.length).toBeGreaterThan(4);
    expect(blocks.some(([file]) => file.startsWith("app/"))).toBe(true);
    expect(blocks.some(([file]) => file.startsWith("content/"))).toBe(true);
    for (const [file, block] of blocks) {
      expect(block, `${file} metadata block has no title`).toMatch(/title:/);
    }
  });

  it("chases no search the business does not serve", () => {
    const violations: Violation[] = [];
    for (const [file, block] of metadataBlocks()) {
      violations.push(...scanText(file, block, { metadata: true }));
    }
    expect(violations, `\n${formatViolations(violations)}\n`).toEqual([]);
  });
});
