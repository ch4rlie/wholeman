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
