import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatViolations, scanText, type Violation } from "@/lib/guardrails/scan";
import { PILLAR_SLUGS } from "./types";
import { spokeSlugs, hasPillarHub } from "./registry";

const CONTENT_ROOT = path.join(process.cwd(), "content");

/** Every MDX file that exists, as [relative path, source text]. */
function contentFiles(): [string, string][] {
  const files: [string, string][] = [];
  for (const pillar of PILLAR_SLUGS) {
    if (!hasPillarHub(pillar)) continue;
    files.push([`content/${pillar}/index.mdx`, fs.readFileSync(path.join(CONTENT_ROOT, pillar, "index.mdx"), "utf8")]);
    for (const spoke of spokeSlugs(pillar)) {
      files.push([
        `content/${pillar}/${spoke}.mdx`,
        fs.readFileSync(path.join(CONTENT_ROOT, pillar, `${spoke}.mdx`), "utf8"),
      ]);
    }
  }
  return files;
}

/** The `export const meta = { ... }` block, which holds the title and description. */
function metaBlock(source: string): string {
  const match = source.match(/export const meta\s*=\s*\{[\s\S]*?\n\};/);
  return match ? match[0] : "";
}

describe("content metadata", () => {
  it("there is content to check, so this cannot pass vacuously", () => {
    expect(contentFiles().length).toBeGreaterThan(0);
  });

  it("every content file exports a meta block with a title and description", () => {
    for (const [file, source] of contentFiles()) {
      const meta = metaBlock(source);
      expect(meta, `${file} has no parseable meta export`).not.toBe("");
      expect(meta, `${file} meta has no title`).toMatch(/title:/);
      expect(meta, `${file} meta has no description`).toMatch(/description:/);
    }
  });

  it("no title or description chases a search the business does not serve", () => {
    const violations: Violation[] = [];
    for (const [file, source] of contentFiles()) {
      violations.push(...scanText(file, metaBlock(source), { metadata: true }));
    }
    expect(violations, `\n${formatViolations(violations)}\n`).toEqual([]);
  });
});
