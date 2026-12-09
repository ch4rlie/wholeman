# Content Pillar Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the content infrastructure for wholeman.org — a build-enforced claims guardrail, technical SEO primitives, and an MDX content pipeline serving four pillar hubs and their spokes — proven end to end with one real hub and one real spoke.

**Architecture:** Content is data, not routes. MDX files under `content/<pillar>/` export typed metadata; a single registry module discovers them and is the one source for `generateStaticParams`, interlinks, the sitemap, and the guardrails scan. Dynamic routes `app/[pillar]/page.tsx` and `app/[pillar]/[spoke]/page.tsx` render them. A Vitest suite fails the build on any claim implying clinical training.

**Tech Stack:** Next.js 16.2.9 (App Router, Turbopack), TypeScript strict, Vitest + Testing Library, Tailwind, `@next/mdx`.

---

## Critical environment notes

Read these before running anything. They have cost time in this repo before.

**Node is not on PATH by default.** Every command below assumes this first:

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH"
```

**This worktree's `node_modules` is nearly empty.** Packages resolve upward from `/home/charlie/wholeman/node_modules`. Call binaries by absolute path:

- Tests: `/home/charlie/wholeman/node_modules/.bin/vitest`
- Typecheck: `/home/charlie/wholeman/node_modules/.bin/tsc`
- Lint: `/home/charlie/wholeman/node_modules/.bin/eslint`

Do **not** use `npx` — it resolves to a Windows Node that fails with `exec: node: not found`.

**New dependencies must be installed at `/home/charlie/wholeman`,** not in the worktree, or they will not resolve.

**If `next build` fails with a `next/font/google` Turbopack error,** it is a stale cache, not your change. Run `rm -rf .next` and rebuild.

---

## File structure

**Create:**

| File | Responsibility |
|---|---|
| `lib/guardrails/phrases.ts` | The three phrase lists and the approved-referral allowlist, derived from `siteConfig` |
| `lib/guardrails/scan.ts` | Pure scanner: text in, violations out. No file I/O |
| `lib/guardrails/targets.ts` | Which files get scanned. The one place the glob grows |
| `lib/content/types.ts` | `PillarMeta`, `SpokeMeta`, `PillarSlug` |
| `lib/content/registry.ts` | Discovers the content tree; loads a page's metadata and component |
| `lib/content/interlinks.ts` | Derives hub/sibling/hub-CTA links from the registry |
| `components/content/CrisisNote.tsx` | The crisis-resources + not-therapy block required on every content page |
| `components/content/Interlinks.tsx` | Renders generated links |
| `components/content/ContentPage.tsx` | Shared shell: Nav, prose, CrisisNote, Interlinks, Footer |
| `mdx-components.tsx` | Global MDX component mapping (project root) |
| `app/robots.ts` | Allow all, point at sitemap |
| `app/sitemap.ts` | Static routes plus the content tree |
| `app/[pillar]/page.tsx` | Pillar hub route |
| `app/[pillar]/[spoke]/page.tsx` | Spoke route |
| `content/nice-guy/index.mdx` | Proof pillar hub |
| `content/nice-guy/the-nice-guy.mdx` | Proof spoke |
| `.claude/skills/` | The adapted skill pack |
| `docs/seo-plan.md`, `docs/seo-log.md` | Living documents |

**Modify:** `package.json` (typecheck script, MDX deps), `next.config.ts` (MDX plugin), `lib/site.ts:108` (the unsupportable claim).

**Scanner is split from its targets deliberately.** The scanner is pure and trivially testable; the target list is the thing that changes every time content is added. Keeping them in one file would mean rewriting tested logic to add a glob.

---

### Task 1: Typecheck script

No npm script runs the type checker, which is how a type error reached `main` earlier. Everything else depends on this existing.

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Add the script**

In `package.json`, inside `"scripts"`, after the `"lint"` line:

```json
    "typecheck": "tsc --noEmit",
```

- [ ] **Step 2: Run it**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/tsc --noEmit && echo "TYPECHECK OK"
```

Expected: `TYPECHECK OK` with no output above it.

- [ ] **Step 3: Commit**

```bash
git add package.json && git commit -m "chore: add typecheck script"
```

---

### Task 2: Guardrails phrase lists

The allowlist is derived from `siteConfig` rather than retyped. Retyped copies drift from the real text, and a drifted allowlist silently stops protecting anything.

**Files:**
- Create: `lib/guardrails/phrases.ts`
- Test: `lib/guardrails/phrases.test.ts`

- [ ] **Step 1: Write the failing test**

Create `lib/guardrails/phrases.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { APPROVED_REFERRALS, CLINICAL_VOCAB, HARD_BANNED, REPEL_PATTERNS } from "./phrases";

describe("guardrail phrase lists", () => {
  it("hard-bans clinical self-description", () => {
    expect(HARD_BANNED).toContain("trained facilitator");
    expect(HARD_BANNED).toContain("certified facilitator");
    expect(HARD_BANNED).toContain("evidence-based");
  });

  it("treats referral vocabulary as context-sensitive, not banned outright", () => {
    expect(CLINICAL_VOCAB).toContain("licensed");
    expect(CLINICAL_VOCAB).toContain("therapy");
    expect(HARD_BANNED).not.toContain("licensed");
  });

  it("derives every approved referral from siteConfig, never a retyped copy", () => {
    expect(APPROVED_REFERRALS).toHaveLength(5);
    for (const sentence of APPROVED_REFERRALS) {
      expect(sentence.length).toBeGreaterThan(20);
    }
  });

  it("repels the lead types the business does not serve", () => {
    const joined = REPEL_PATTERNS.map((r) => r.source).join(" ");
    expect(joined).toMatch(/suicid/);
    expect(joined).toMatch(/anger.management/);
    expect(joined).toMatch(/couples/);
  });
});
```

- [ ] **Step 2: Run it to confirm it fails**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/guardrails/phrases.test.ts
```

Expected: FAIL — `Failed to resolve import "./phrases"`.

- [ ] **Step 3: Write the implementation**

Create `lib/guardrails/phrases.ts`:

```ts
import { siteConfig } from "@/lib/site";

/**
 * Banned everywhere, with no allowlist escape. Each of these asserts clinical
 * competence the business does not have: its authority basis is lived
 * experience only.
 */
export const HARD_BANNED = [
  "trained facilitator",
  "certified facilitator",
  "professionally trained",
  "clinically proven",
  "evidence-based",
  "we diagnose",
  "we treat",
  "our therapists",
] as const;

/**
 * Legitimate when referring someone out, forbidden as self-description.
 * Enforced by stripping APPROVED_REFERRALS before scanning.
 */
export const CLINICAL_VOCAB = [
  "licensed",
  "therapy",
  "therapist",
  "counseling",
  "counselling",
  "treatment",
  "clinical",
  "diagnosis",
] as const;

function faqAnswer(question: string): string {
  const entry = siteConfig.circlesFaq.find((f) => f.q === question);
  if (!entry) throw new Error(`Guardrails allowlist references a missing FAQ: "${question}"`);
  return entry.a;
}

/**
 * Exact approved sentences, stripped from the text before the context-sensitive
 * scan. Sourced from siteConfig so they cannot drift from what the site shows.
 * Adding to this list is a deliberate act and should be rare.
 */
export const APPROVED_REFERRALS: readonly string[] = [
  siteConfig.disclaimer,
  faqAnswer("Is this therapy?"),
  faqAnswer("What if I'm really struggling right now?"),
  siteConfig.whoFor.notItems[0],
  siteConfig.survival.recognize,
];

/**
 * Searches the business deliberately does not compete for. Checked against
 * titles and descriptions only — body prose legitimately discusses hard things.
 */
export const REPEL_PATTERNS = [
  /suicid/i,
  /kill myself/i,
  /want to die/i,
  /self[- ]harm/i,
  /court[- ]mandated/i,
  /anger.management/i,
  /couples? (counsel|therap)/i,
  /marriage (counsel|therap)/i,
] as const;
```

- [ ] **Step 4: Run the test**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/guardrails/phrases.test.ts
```

Expected: PASS, 4 tests.

If `APPROVED_REFERRALS` throws on a missing FAQ, the question text in `lib/site.ts` has changed — fix the string in `phrases.ts` to match, do not delete the entry.

- [ ] **Step 5: Commit**

```bash
git add lib/guardrails/ && git commit -m "feat: add guardrail phrase lists derived from site config"
```

---

### Task 3: The scanner

Pure function. No file I/O, so it is fast and exhaustively testable.

**Files:**
- Create: `lib/guardrails/scan.ts`
- Test: `lib/guardrails/scan.test.ts`

- [ ] **Step 1: Write the failing test**

Create `lib/guardrails/scan.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/lib/site";
import { scanText } from "./scan";

describe("scanText", () => {
  it("passes clean copy", () => {
    expect(scanText("a.mdx", "Men meet weekly and tell the truth.")).toEqual([]);
  });

  it("flags hard-banned self-description", () => {
    const found = scanText("a.mdx", "We have a trained facilitator in every circle.");
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ rule: "hard", phrase: "trained facilitator" });
  });

  it("gives hard-banned phrases no allowlist escape", () => {
    const text = `${siteConfig.disclaimer} Our evidence-based method works.`;
    expect(scanText("a.mdx", text).some((v) => v.phrase === "evidence-based")).toBe(true);
  });

  it("flags clinical vocabulary used as self-description", () => {
    const found = scanText("a.mdx", "Our licensed team offers treatment.");
    expect(found.map((v) => v.phrase).sort()).toEqual(["licensed", "treatment"]);
  });

  it("allows the site's own crisis copy", () => {
    expect(scanText("lib/site.ts", siteConfig.disclaimer)).toEqual([]);
    expect(scanText("lib/site.ts", siteConfig.whoFor.notItems[0])).toEqual([]);
    expect(scanText("lib/site.ts", siteConfig.survival.recognize)).toEqual([]);
  });

  it("matches whole words only, so 'therapist' does not fire on 'therapeutic'", () => {
    expect(scanText("a.mdx", "A therapeutic silence fell.")).toEqual([]);
  });

  it("flags repel phrasing in metadata but not in body prose", () => {
    expect(scanText("a.mdx", "anger management class", { metadata: true })).toHaveLength(1);
    expect(scanText("a.mdx", "anger management class")).toEqual([]);
  });
});
```

- [ ] **Step 2: Run it to confirm it fails**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/guardrails/scan.test.ts
```

Expected: FAIL — `Failed to resolve import "./scan"`.

- [ ] **Step 3: Write the implementation**

Create `lib/guardrails/scan.ts`:

```ts
import { APPROVED_REFERRALS, CLINICAL_VOCAB, HARD_BANNED, REPEL_PATTERNS } from "./phrases";

export type GuardrailRule = "hard" | "clinical" | "repel";

export type Violation = {
  file: string;
  phrase: string;
  rule: GuardrailRule;
};

export type ScanOptions = {
  /** Titles and descriptions also get the repel check. */
  metadata?: boolean;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Remove approved referral sentences so their vocabulary is invisible to the scan. */
function stripApproved(text: string): string {
  let out = text;
  for (const approved of APPROVED_REFERRALS) {
    out = out.split(approved).join(" ");
  }
  return out;
}

export function scanText(file: string, text: string, options: ScanOptions = {}): Violation[] {
  const violations: Violation[] = [];

  // Hard-banned phrases are checked against the raw text: no allowlist escape.
  for (const phrase of HARD_BANNED) {
    if (new RegExp(escapeRegExp(phrase), "i").test(text)) {
      violations.push({ file, phrase, rule: "hard" });
    }
  }

  const stripped = stripApproved(text);
  for (const phrase of CLINICAL_VOCAB) {
    if (new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "i").test(stripped)) {
      violations.push({ file, phrase, rule: "clinical" });
    }
  }

  if (options.metadata) {
    for (const pattern of REPEL_PATTERNS) {
      if (pattern.test(text)) {
        violations.push({ file, phrase: pattern.source, rule: "repel" });
      }
    }
  }

  return violations;
}

export function formatViolations(violations: readonly Violation[]): string {
  return violations
    .map((v) => `  ${v.file}: [${v.rule}] ${v.phrase}`)
    .join("\n");
}
```

- [ ] **Step 4: Run the test**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/guardrails/scan.test.ts
```

Expected: PASS, 7 tests.

- [ ] **Step 5: Commit**

```bash
git add lib/guardrails/scan.ts lib/guardrails/scan.test.ts && git commit -m "feat: add guardrail text scanner"
```

---

### Task 4: Scan the real repo, and fix the violation it finds

This task will fail until `lib/site.ts:108` is corrected. That is the point.

**Files:**
- Create: `lib/guardrails/targets.ts`
- Create: `lib/guardrails/repo.test.ts`
- Modify: `lib/site.ts:108`

- [ ] **Step 1: Write the target list**

Create `lib/guardrails/targets.ts`:

```ts
import fs from "node:fs";
import path from "node:path";

/** Directories walked for scannable source, relative to the repo root. */
const SCAN_DIRS = ["lib", "app", "components", "content"] as const;
const SCAN_EXTENSIONS = [".ts", ".tsx", ".mdx"] as const;

/**
 * Directories holding the rules themselves rather than published copy.
 * `lib/guardrails` defines every banned phrase as a string literal, so scanning
 * it would flag its own rulebook.
 */
const SCAN_EXCLUDE_DIRS = ["lib/guardrails"] as const;

function isExcluded(root: string, full: string): boolean {
  const rel = path.relative(root, full).split(path.sep).join("/");
  return SCAN_EXCLUDE_DIRS.some((dir) => rel === dir || rel.startsWith(`${dir}/`));
}

function walk(root: string, dir: string, found: string[]): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (isExcluded(root, full)) continue;
    if (entry.isDirectory()) {
      walk(root, full, found);
    } else if (
      SCAN_EXTENSIONS.some((ext) => entry.name.endsWith(ext)) &&
      !entry.name.includes(".test.")
    ) {
      found.push(full);
    }
  }
}

/** Every file the guardrails apply to. Absolute paths. */
export function scanTargets(root: string = process.cwd()): string[] {
  const found: string[] = [];
  for (const dir of SCAN_DIRS) walk(root, path.join(root, dir), found);
  return found.sort();
}
```

Two exclusions, both deliberate:

- **Test files** deliberately contain banned phrases as fixtures.
- **`lib/guardrails/`** is the rulebook. `phrases.ts` lists every banned phrase as
  a string literal, so scanning it would report a violation for each rule it
  defines.

- [ ] **Step 2: Write the failing test**

Create `lib/guardrails/repo.test.ts`:

```ts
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
```

The second test matters: a scanner pointed at an empty file list passes every check. Without it, a path bug would look like success.

- [ ] **Step 3: Run it to confirm it fails on the real violation**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/guardrails/repo.test.ts
```

Expected: FAIL, reporting `lib/site.ts: [hard] trained facilitator`. If it also
reports `lib/guardrails/phrases.ts`, the exclusion is not working — fix the
exclusion, do not add phrases to the allowlist.

- [ ] **Step 4: Fix the claim**

In `lib/site.ts:108`, replace:

```
      "A circle is a small group of men (6 to 8) who meet regularly with a trained facilitator. Same men, every session. That's where the real trust and accountability get built. This is where the work goes from \"a good call\" to a brotherhood that has your back week after week.",
```

with:

```
      "A circle is a small group of men (6 to 8) who meet regularly with a facilitator who has done the work himself. Same men, every session. That's where the real trust and accountability get built. This is where the work goes from \"a good call\" to a brotherhood that has your back week after week.",
```

- [ ] **Step 5: Run the full suite**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run && /home/charlie/wholeman/node_modules/.bin/tsc --noEmit && echo "ALL OK"
```

Expected: all tests pass (73 + the new ones), `ALL OK`.

If `app/circles/page.test.tsx` asserts the old sentence, update the assertion to the new wording.

- [ ] **Step 6: Commit**

```bash
git add lib/guardrails/ lib/site.ts app/circles/page.test.tsx && git commit -m "fix: stop claiming a trained facilitator

The authority basis is lived experience, so a trained-facilitator claim is
unsupportable. Adds a build-enforced scan so it cannot come back."
```

---

### Task 5: robots.ts and sitemap.ts

Both are missing, and nothing downstream gets crawled properly without them.

**Files:**
- Create: `app/robots.ts`, `app/sitemap.ts`
- Test: `app/sitemap.test.ts`

- [ ] **Step 1: Write the failing test**

Create `app/sitemap.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";
import robots from "./robots";

describe("sitemap", () => {
  it("lists every public route exactly once", () => {
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const route of ["", "/circles", "/coaching", "/podcast", "/about", "/apply"]) {
      expect(urls).toContain(`https://wholeman.org${route}`);
    }
  });

  it("omits /thanks, which has no search value", () => {
    expect(sitemap().map((e) => e.url)).not.toContain("https://wholeman.org/thanks");
  });

  it("gives the commercial hub the highest priority after the home page", () => {
    const entries = sitemap();
    const home = entries.find((e) => e.url === "https://wholeman.org")!;
    const circles = entries.find((e) => e.url === "https://wholeman.org/circles")!;
    expect(home.priority).toBeGreaterThanOrEqual(circles.priority!);
    expect(circles.priority).toBeGreaterThan(0.5);
  });
});

describe("robots", () => {
  it("allows crawling and points at the sitemap", () => {
    const r = robots();
    expect(r.sitemap).toBe("https://wholeman.org/sitemap.xml");
    expect(r.rules).toMatchObject({ userAgent: "*", allow: "/" });
  });
});
```

- [ ] **Step 2: Run it to confirm it fails**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run app/sitemap.test.ts
```

Expected: FAIL — cannot resolve `./sitemap`.

- [ ] **Step 3: Write robots.ts**

Create `app/robots.ts`:

```ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://wholeman.org/sitemap.xml",
  };
}
```

- [ ] **Step 4: Write sitemap.ts**

Create `app/sitemap.ts`:

```ts
import type { MetadataRoute } from "next";

const SITE_URL = "https://wholeman.org";

/** Hand-maintained routes. Content routes are appended in Task 10. */
const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "", priority: 1.0 },
  { path: "/circles", priority: 0.9 },
  { path: "/coaching", priority: 0.7 },
  { path: "/podcast", priority: 0.6 },
  { path: "/about", priority: 0.5 },
  { path: "/apply", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return STATIC_ROUTES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority,
  }));
}
```

- [ ] **Step 5: Run the test**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run app/sitemap.test.ts
```

Expected: PASS, 4 tests.

- [ ] **Step 6: Commit**

```bash
git add app/robots.ts app/sitemap.ts app/sitemap.test.ts && git commit -m "feat: add robots and sitemap routes"
```

---

### Task 6: Content types and registry

**Files:**
- Create: `lib/content/types.ts`, `lib/content/registry.ts`
- Test: `lib/content/registry.test.ts`

- [ ] **Step 1: Write the types**

Create `lib/content/types.ts`:

```ts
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
```

- [ ] **Step 2: Write the failing test**

Create `lib/content/registry.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { PILLAR_SLUGS, isPillarSlug } from "./types";
import { allContentRoutes, spokeSlugs } from "./registry";

describe("pillar slugs", () => {
  it("locks exactly four pillars", () => {
    expect(PILLAR_SLUGS).toHaveLength(4);
    expect(isPillarSlug("nice-guy")).toBe(true);
    expect(isPillarSlug("mens-circles")).toBe(false);
  });
});

describe("registry", () => {
  it("returns no spokes for a pillar with no content directory yet", () => {
    expect(spokeSlugs("empty-after-success")).toEqual([]);
  });

  it("never treats index.mdx as a spoke", () => {
    expect(spokeSlugs("nice-guy")).not.toContain("index");
  });

  it("lists a hub route for every pillar that has content", () => {
    const routes = allContentRoutes();
    for (const route of routes) {
      expect(route.startsWith("/")).toBe(true);
    }
    expect(new Set(routes).size).toBe(routes.length);
  });
});
```

`empty-after-success` has no directory at this point, which is what makes the first assertion meaningful. Once content is added there, change that test to a pillar that is still empty, or delete it.

- [ ] **Step 3: Run it to confirm it fails**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/content/registry.test.ts
```

Expected: FAIL — cannot resolve `./registry`.

- [ ] **Step 4: Write the registry**

Create `lib/content/registry.ts`:

```ts
import fs from "node:fs";
import path from "node:path";
import { PILLAR_SLUGS, type PillarSlug } from "./types";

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
```

- [ ] **Step 5: Run the test**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/content/registry.test.ts
```

Expected: PASS, 4 tests.

- [ ] **Step 6: Commit**

```bash
git add lib/content/ && git commit -m "feat: add content registry over the pillar tree"
```

---

### Task 7: Interlinks

**Files:**
- Create: `lib/content/interlinks.ts`
- Test: `lib/content/interlinks.test.ts`

- [ ] **Step 1: Write the failing test**

Create `lib/content/interlinks.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { siblingSpokes, spokeInterlinks, pillarInterlinks } from "./interlinks";

describe("siblingSpokes", () => {
  const all = ["a", "b", "c", "d"];

  it("picks the next two in order", () => {
    expect(siblingSpokes(all, "a")).toEqual(["b", "c"]);
  });

  it("wraps around the end", () => {
    expect(siblingSpokes(all, "d")).toEqual(["a", "b"]);
  });

  it("returns what exists when there are fewer than three spokes", () => {
    expect(siblingSpokes(["a", "b"], "a")).toEqual(["b"]);
    expect(siblingSpokes(["a"], "a")).toEqual([]);
  });
});

describe("spokeInterlinks", () => {
  it("always links up to the pillar and across to the circles hub", () => {
    const links = spokeInterlinks("nice-guy", "x", ["x", "y", "z"]);
    const hrefs = links.map((l) => l.href);
    expect(hrefs).toContain("/nice-guy");
    expect(hrefs).toContain("/circles");
    expect(hrefs).toContain("/nice-guy/y");
    expect(hrefs).not.toContain("/nice-guy/x");
  });
});

describe("pillarInterlinks", () => {
  it("links to circles and apply", () => {
    const hrefs = pillarInterlinks().map((l) => l.href);
    expect(hrefs).toEqual(["/circles", "/apply"]);
  });
});
```

- [ ] **Step 2: Run it to confirm it fails**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/content/interlinks.test.ts
```

Expected: FAIL — cannot resolve `./interlinks`.

- [ ] **Step 3: Write the implementation**

Create `lib/content/interlinks.ts`:

```ts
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
```

- [ ] **Step 4: Run the test**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/content/interlinks.test.ts
```

Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add lib/content/interlinks.ts lib/content/interlinks.test.ts && git commit -m "feat: derive interlinks from the content tree"
```

---

### Task 8: Content page components

**Files:**
- Create: `components/content/CrisisNote.tsx`, `components/content/Interlinks.tsx`
- Test: `components/content/CrisisNote.test.tsx`, `components/content/Interlinks.test.tsx`

- [ ] **Step 1: Write the failing tests**

Create `components/content/CrisisNote.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CrisisNote } from "./CrisisNote";

describe("CrisisNote", () => {
  it("shows the crisis number without making the reader scroll to the footer", () => {
    render(<CrisisNote />);
    expect(screen.getByText(/988/)).toBeInTheDocument();
  });

  it("states plainly that this is not therapy", () => {
    render(<CrisisNote />);
    expect(screen.getByText(/not therapy/i)).toBeInTheDocument();
  });
});
```

Create `components/content/Interlinks.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Interlinks } from "./Interlinks";

describe("Interlinks", () => {
  it("renders each generated link", () => {
    render(
      <Interlinks
        links={[
          { href: "/nice-guy", label: "Nice guy" },
          { href: "/circles", label: "Join a men's circle" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Nice guy" })).toHaveAttribute("href", "/nice-guy");
    expect(screen.getByRole("link", { name: "Join a men's circle" })).toHaveAttribute("href", "/circles");
  });

  it("renders nothing when there are no links", () => {
    const { container } = render(<Interlinks links={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
```

- [ ] **Step 2: Run them to confirm they fail**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run components/content/
```

Expected: FAIL — cannot resolve `./CrisisNote`.

- [ ] **Step 3: Write CrisisNote**

Create `components/content/CrisisNote.tsx`. **It renders `siteConfig.disclaimer` rather than its own copy.**

That is not a shortcut, it is the only version that works. `siteConfig.disclaimer` already contains both required lines — "It is not therapy, counseling, or a substitute for professional mental health treatment" and the 988 line — and it is already one of the five `APPROVED_REFERRALS`. Hard-coding fresh copy here would use the word `therapy` outside an allowlisted sentence, so the guardrail would flag the very component built to satisfy guardrail rule 4. Deriving it also means the site has one canonical crisis sentence instead of two that can drift apart.

```tsx
import { siteConfig } from "@/lib/site";

export function CrisisNote() {
  return (
    <aside className="mt-12 rounded-md border border-copper/30 bg-copper/5 p-5 font-sans text-[13px] leading-relaxed text-muted">
      <p>{siteConfig.disclaimer}</p>
    </aside>
  );
}
```

The component's own source therefore contains no clinical vocabulary at all, and the guardrail stays green with no allowlist change and no test change.

- [ ] **Step 4: Write Interlinks**

Create `components/content/Interlinks.tsx`:

```tsx
import Link from "next/link";
import type { Interlink } from "@/lib/content/interlinks";

export function Interlinks({ links }: { links: readonly Interlink[] }) {
  if (links.length === 0) return null;
  return (
    <nav aria-label="Related" className="mt-12 border-t border-white/5 pt-6">
      <ul className="flex flex-wrap gap-4 font-sans text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-copperlight transition hover:text-bone">
              {link.label} →
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 5: Run the tests**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run components/content/ lib/guardrails/repo.test.ts
```

Expected: PASS, 4 component tests, and the repo guardrail test still passes — the new copy must not trip it.

If `repo.test.ts` flags `CrisisNote.tsx`, the component is hard-coding copy instead of rendering `siteConfig.disclaimer`. Fix the component. Do not add anything to `APPROVED_REFERRALS` — that list has an exact-count guard precisely so it cannot grow casually.

- [ ] **Step 6: Commit**

```bash
git add components/content/ && git commit -m "feat: add crisis note and interlink components"
```

---

### Task 9: MDX toolchain

**Files:**
- Modify: `package.json`, `next.config.ts`
- Create: `mdx-components.tsx`

- [ ] **Step 1: Read the installed guide first**

```bash
sed -n '1,140p' /home/charlie/wholeman/node_modules/next/dist/docs/01-app/02-guides/mdx.md
```

This repo's `AGENTS.md` states that this Next.js version has breaking changes versus training data. Read before writing.

- [ ] **Step 2: Install the dependencies in the main checkout**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && cd /home/charlie/wholeman && npm install @next/mdx @mdx-js/loader @mdx-js/react @types/mdx
```

Expected: four packages added. They must be installed here, not in the worktree, or they will not resolve.

- [ ] **Step 3: Configure next.config.ts**

Replace the contents of `next.config.ts`:

```ts
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // MDX files are imported as data by the content registry, never routed
  // directly, so pageExtensions is deliberately left alone.
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
```

- [ ] **Step 4: Add mdx-components.tsx at the repo root**

Note the signature: in this Next.js version the installed docs state that
`useMDXComponents` **takes no arguments** (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/mdx-components.md`).
The components object is defined at module level and returned.

```tsx
import type { MDXComponents } from "mdx/types";

const components: MDXComponents = {
    h2: ({ children }) => (
      <h2 className="mt-10 font-display text-2xl font-normal text-copperlight md:text-3xl">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-8 font-sans text-lg font-semibold text-bone">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="mt-4 font-sans text-[15px] leading-relaxed text-muted">{children}</p>
    ),
    ul: ({ children }) => (
      <ul className="mt-4 list-disc space-y-2 pl-5 font-sans text-[15px] text-muted">{children}</ul>
    ),
  strong: ({ children }) => <strong className="text-bone">{children}</strong>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
```

- [ ] **Step 5: Verify the build still works**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && cd /home/charlie/wholeman/.claude/worktrees/website-sept-3-event-7faaa4 && rm -rf .next && /home/charlie/wholeman/node_modules/.bin/next build 2>&1 | tail -20
```

Expected: build succeeds. No routes have changed yet; this confirms the MDX plugin did not break the existing build.

- [ ] **Step 6: Commit**

```bash
git add package.json next.config.ts mdx-components.tsx && git commit -m "build: wire up the MDX toolchain"
```

Note: `package-lock.json` lives in `/home/charlie/wholeman`, outside this worktree, and is committed from there if that repo tracks it.

---

### Task 10: Pillar and spoke routes

**Files:**
- Create: `app/[pillar]/page.tsx`, `app/[pillar]/[spoke]/page.tsx`
- Modify: `lib/content/registry.ts` (add the loader), `app/sitemap.ts`
- Test: `app/sitemap.test.ts` (extend)

Routes are proven by `next build`, not by Vitest: rendering them in jsdom would need the MDX transform wired into the Vitest config, which buys nothing over a real build that compiles every page.

- [ ] **Step 1: Add the page loader to the registry**

First extend the imports at the **top** of `lib/content/registry.ts` — ES module
imports must be top-level, and `React.ComponentType` is not available as a global
in a `.ts` file, so it is imported explicitly:

```ts
import type { ComponentType } from "react";
import { PILLAR_SLUGS, type PageMeta, type PillarSlug } from "./types";
```

(That replaces the existing `./types` import line.) Then append to the same file:

```ts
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
```

- [ ] **Step 2: Write the pillar route**

Create `app/[pillar]/page.tsx`:

```tsx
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
```

- [ ] **Step 3: Write the spoke route**

Create `app/[pillar]/[spoke]/page.tsx`:

```tsx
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
```

- [ ] **Step 4: Extend the sitemap to include content**

In `app/sitemap.ts`, add the import:

```ts
import { allContentRoutes } from "@/lib/content/registry";
```

and replace the `return` in `sitemap()`:

```ts
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const staticEntries = STATIC_ROUTES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority,
  }));
  const contentEntries = allContentRoutes().map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: route.split("/").length > 2 ? 0.5 : 0.8,
  }));
  return [...staticEntries, ...contentEntries];
}
```

- [ ] **Step 5: Add the sitemap coverage test**

Append to `app/sitemap.test.ts`:

```ts
import { allContentRoutes } from "@/lib/content/registry";

describe("sitemap content coverage", () => {
  it("includes every content route, so no page is left uncrawled", () => {
    const urls = sitemap().map((e) => e.url);
    for (const route of allContentRoutes()) {
      expect(urls).toContain(`https://wholeman.org${route}`);
    }
  });

  it("still has no duplicates once content is added", () => {
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});
```

- [ ] **Step 6: Enforce the required elements on every content route**

Guardrail rule 4 in the spec requires the crisis note on every content page. The
routes are not unit-rendered, so assert it at the source level — crude, but it
fails loudly the moment someone adds a third route and forgets.

Create `app/content-routes.test.ts`:

```ts
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const ROUTES = ["app/[pillar]/page.tsx", "app/[pillar]/[spoke]/page.tsx"];

describe("content routes", () => {
  it.each(ROUTES)("%s renders the crisis note", (route) => {
    expect(fs.readFileSync(route, "utf8")).toContain("<CrisisNote />");
  });

  it.each(ROUTES)("%s renders generated interlinks", (route) => {
    expect(fs.readFileSync(route, "utf8")).toContain("<Interlinks");
  });

  it.each(ROUTES)("%s sets a canonical URL", (route) => {
    expect(fs.readFileSync(route, "utf8")).toContain("canonical");
  });
});
```

Run it:

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run app/content-routes.test.ts
```

Expected: PASS, 6 assertions.

- [ ] **Step 7: Verify the routes compile**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/tsc --noEmit && /home/charlie/wholeman/node_modules/.bin/vitest run && echo "OK"
```

Expected: typecheck clean, all tests pass. The build is exercised in Task 11, once content exists for the routes to render.

- [ ] **Step 8: Commit**

```bash
git add app/\[pillar\] app/content-routes.test.ts lib/content/registry.ts app/sitemap.ts app/sitemap.test.ts && git commit -m "feat: add pillar and spoke routes"
```

---

### Task 11: Proof content — one hub, one spoke

This is where the dynamic MDX import is proven. If `next build` cannot resolve `../../content/${pillar}/index.mdx`, stop and apply the fallback in Step 5 rather than working around it in the routes.

**Files:**
- Create: `content/nice-guy/index.mdx`, `content/nice-guy/the-nice-guy.mdx`

- [ ] **Step 1: Write the pillar hub**

Create `content/nice-guy/index.mdx`. `siteConfig.survival.strategies[0].belief` is "If everyone is happy with me, I'll finally be loved" — the page is built from the site's own language.

```mdx
export const meta = {
  title: "The nice guy's problem isn't niceness",
  description:
    "Why being the agreeable one leaves men resentful, unseen and exhausted — and what actually changes it.",
  archetype: "The Nice Guy",
  published: "2026-12-08",
};

You are the one everyone relies on. You do not start fights. You say yes.

And somewhere underneath it, you are keeping score — of the things you gave up,
the times nobody asked, the credit that never came. The score is the tell. Nice
men do not keep score. Men who have abandoned themselves do.

## The belief underneath it

If everyone is happy with me, I'll finally be loved.

It is not stupid. For most men it was true once, as a boy, in a house where
agreeableness bought safety. The strategy worked. That is exactly why it is so
hard to put down.

## What it costs

- You avoid conflict, so nothing gets resolved.
- You say yes when you mean no, so your word stops meaning anything.
- You cannot ask for what you want, so nobody knows how to love you well.
- You become resentful, and resentment leaks out sideways.

## What changes it

Not becoming harder. Becoming honest.

Kindness without honesty is not kindness — it is management. The work is
practising disappointing people and finding out that you survive it, and that
the relationships worth keeping survive it too.

That work is almost impossible to do alone, because the whole strategy is built
out of other people's reactions. It needs a room of men who will not flatter you.
```

- [ ] **Step 2: Write the spoke**

Create `content/nice-guy/the-nice-guy.mdx`:

```mdx
export const meta = {
  title: "Nice guy syndrome in men: the resentment underneath",
  description:
    "The signs of nice guy syndrome, why the strategy was rational once, and the first honest step out of it.",
  archetype: "The Nice Guy",
  published: "2026-12-08",
};

Nice guy syndrome is not a medical term and nobody can hand you the label. It is
a name for a pattern men recognise instantly in themselves: agreeable on the
outside, keeping score on the inside.

## How it shows up

- You avoid conflict, even when something matters.
- You say yes when you mean no.
- You struggle to ask for what you want.
- You secretly hope people notice your sacrifices.
- You become resentful because nobody seems to appreciate what you do.

If you read that list and felt caught, that is the pattern, not a flaw in you.

## Why it is so persistent

The strategy was adaptive. Agreeableness kept a boy safe in a house where having
needs was expensive. Nothing about it was irrational — it is just that the house
is gone and the strategy is still running.

## The first honest step

Say one true thing you would normally soften, to one person, this week. Notice
what you expected to happen, and what actually happened.

Then find men who will ask you what you said.
```

- [ ] **Step 3: Confirm the guardrails pass on real content**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/guardrails/repo.test.ts
```

Expected: PASS. Note that both `diagnosis` and `clinical` are in `CLINICAL_VOCAB`, so neither "not a diagnosis" nor "not a clinical label" is available — hence "not a medical term". If the scan flags anything, reword the prose. Do **not** add content sentences to the allowlist; it is for the site's own safety copy only.

- [ ] **Step 4: Enforce the repel rules on content metadata**

`REPEL_PATTERNS` currently fire nowhere: `lib/guardrails/repo.test.ts` scans whole
files without `{ metadata: true }`, so guardrail rule 3 ships doing nothing. Close
that now, while the first content metadata exists to test it against.

Create `lib/content/content-meta.test.ts`:

```ts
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
```

The first test is the important one: without it, a regex that stops matching would
make the whole suite pass while checking nothing.

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/content/content-meta.test.ts
```

Expected: PASS, 3 tests.

- [ ] **Step 5: Run the full suite and typecheck**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run && /home/charlie/wholeman/node_modules/.bin/tsc --noEmit && echo "ALL OK"
```

Expected: all tests pass. `registry.test.ts`'s `spokeSlugs("nice-guy")` assertions now exercise real files.

- [ ] **Step 6: Build, and confirm both routes are generated**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && rm -rf .next && /home/charlie/wholeman/node_modules/.bin/next build 2>&1 | tail -30
```

Expected: build succeeds and the route list includes `/nice-guy` and `/nice-guy/the-nice-guy` as static.

**If the build fails on the dynamic MDX import**, replace the two loader functions in `lib/content/registry.ts` with an explicit static map, and add a registry test asserting every file on disk appears in it so an omission fails loudly:

```ts
const PAGES: Record<string, () => Promise<{ meta: PageMeta; default: ComponentType }>> = {
  "nice-guy/index": () => import("../../content/nice-guy/index.mdx"),
  "nice-guy/the-nice-guy": () => import("../../content/nice-guy/the-nice-guy.mdx"),
};

export async function loadPillar(pillar: PillarSlug): Promise<LoadedPage> {
  const mod = await PAGES[`${pillar}/index`]();
  return { meta: mod.meta, Content: mod.default };
}

export async function loadSpoke(pillar: PillarSlug, spoke: string): Promise<LoadedPage> {
  const mod = await PAGES[`${pillar}/${spoke}`]();
  return { meta: mod.meta, Content: mod.default };
}
```

- [ ] **Step 7: Check the rendered page in a browser**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/next dev
```

Open `http://localhost:3000/nice-guy/the-nice-guy`. Confirm: the h1 renders, prose is styled, the interlink block lists two siblings plus the circles link, the crisis note is visible without scrolling to the footer, and `/sitemap.xml` lists both new routes.

- [ ] **Step 8: Commit**

```bash
git add content/ lib/content/content-meta.test.ts && git commit -m "feat: add the nice-guy pillar hub and first spoke"
```

---

### Task 12: Install and adapt the skill pack

**Files:**
- Create: `.claude/skills/` (five skills), `docs/seo-plan.md`, `docs/seo-log.md`

- [ ] **Step 1: Copy the pack**

```bash
mkdir -p .claude/skills && cp -r /home/charlie/socalprerunner/docs/seo-aeo-skill-pack/{seo-foundation,ship-page,content-guardrails,ai-visibility,search-console-read} .claude/skills/ && ls .claude/skills/
```

Expected: five directories.

- [ ] **Step 2: Drop the scripts that do not apply**

```bash
rm -f .claude/skills/ship-page/scripts/shopify_catalog.py .claude/skills/ship-page/scripts/pdf_text.py && ls .claude/skills/ship-page/scripts/
```

Expected: only `verify_live.sh` remains. There is no catalog and no spec sheets here.

- [ ] **Step 3: Rewrite verify_live.sh for this stack**

Replace `.claude/skills/ship-page/scripts/verify_live.sh` entirely. The shipped version checks WordPress and Yoast output.

```bash
#!/usr/bin/env bash
# Verify a published wholeman.org page. Usage: verify_live.sh <path>
#   e.g. verify_live.sh /nice-guy/the-nice-guy
set -uo pipefail

BASE="${BASE_URL:-https://wholeman.org}"
PATH_ARG="${1:?usage: verify_live.sh <path>, e.g. /nice-guy/the-nice-guy}"
URL="${BASE}${PATH_ARG}"
FAILED=0

check() {
  if [ "$1" = "pass" ]; then
    printf '  ok    %s\n' "$2"
  else
    printf '  FAIL  %s\n' "$2"
    FAILED=1
  fi
}

printf 'Verifying %s\n' "$URL"

STATUS=$(curl -s -o /dev/null -w '%{http_code}' "$URL")
[ "$STATUS" = "200" ] && check pass "HTTP 200" || check fail "HTTP $STATUS"

BODY=$(curl -s "$URL")

printf '%s' "$BODY" | grep -qiE '<title>[^<]+</title>' \
  && check pass "title present" || check fail "title missing or empty"

printf '%s' "$BODY" | grep -qiE '<meta name="description" content="[^"]+"' \
  && check pass "meta description present" || check fail "meta description missing"

printf '%s' "$BODY" | grep -qiE '<link rel="canonical" href="[^"]+"' \
  && check pass "canonical present" || check fail "canonical missing"

# JSON-LD is optional on hubs, but must parse when present.
JSONLD=$(printf '%s' "$BODY" | sed -n 's/.*application\/ld+json[^>]*>\(.*\)<\/script.*/\1/p' | head -1)
if [ -n "$JSONLD" ]; then
  printf '%s' "$JSONLD" | python3 -c 'import json,sys; json.load(sys.stdin)' 2>/dev/null \
    && check pass "JSON-LD parses" || check fail "JSON-LD is present but invalid"
else
  printf '  skip  no JSON-LD on this page\n'
fi

printf '%s' "$BODY" | grep -q 'href="/circles"' \
  && check pass "links to /circles" || check fail "no link to /circles"

printf '%s' "$BODY" | grep -q '988' \
  && check pass "crisis resources present" || check fail "crisis resources missing"

curl -s "${BASE}/sitemap.xml" | grep -q "${PATH_ARG}<" \
  && check pass "listed in sitemap.xml" || check fail "not in sitemap.xml"

[ "$FAILED" = "0" ] && printf 'PASS\n' || printf 'FAILED\n'
exit "$FAILED"
```

```bash
chmod +x .claude/skills/ship-page/scripts/verify_live.sh
```

- [ ] **Step 4: Note the stack in the ship-page skill**

In `.claude/skills/ship-page/SKILL.md`, under the publishing gate, add:

```markdown
**Publishing on this project:** pages are MDX files under `content/<pillar>/`,
published by committing and pushing to `main`, which Vercel deploys. There is no
CMS. Adding a file is the whole authoring step: routes, interlinks and the
sitemap are all derived from the content tree by `lib/content/registry.ts`.
Verify with `scripts/verify_live.sh /<pillar>/<spoke>` after the deploy
completes.
```

- [ ] **Step 5: Create the living documents**

Create `docs/seo-plan.md` from the pack template, filled in from the spec. It must contain, at minimum, the decisions table, the attract/repel lists, the gated-claims policy, the architecture, an empty ledger with column headers, and an ops section recording: Search Console domain property created 2026-12-08 (TXT verification), Bing Webmaster Tools pending, `gsc_read.py` needs a service account, first data read due Q1 2027.

```bash
cp .claude/skills/seo-foundation/templates/master-plan-template.md docs/seo-plan.md
cp .claude/skills/seo-foundation/templates/technical-review-queue-template.md docs/seo-review-queue.md
```

Then fill in every placeholder in `docs/seo-plan.md` from the spec at
`docs/superpowers/specs/2026-12-08-content-pillar-foundation-design.md`. Leave no
`TBD` behind — a plan with placeholders is the failure mode the skill exists to
prevent.

Create `docs/seo-log.md`:

```markdown
# SEO log

Append-only. Newest last. Include self-caught errors.

## 2026-12-08 — foundation

- Four pain pillars locked: `nice-guy`, `marriage-crisis`, `no-close-friends`,
  `empty-after-success`. `/circles` is the commercial hub; no second
  men's-circles page will be created.
- All twelve `siteConfig.survival` archetypes mapped to exactly one pillar,
  giving the starting spoke inventory.
- Guardrails test added. It caught one live violation: `lib/site.ts` claimed a
  "trained facilitator", which is unsupportable on a lived-experience-only
  authority basis. Reworded.
- Search Console domain property created and verified by DNS TXT. No historical
  data exists, so early work is judged on indexing and crawl coverage, not
  clicks. First meaningful read: Q1 2027.
- Published: `/nice-guy`, `/nice-guy/the-nice-guy`.
```

- [ ] **Step 6: Confirm the guardrails do not scan the skill pack**

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && /home/charlie/wholeman/node_modules/.bin/vitest run lib/guardrails/repo.test.ts
```

Expected: PASS. `SCAN_DIRS` covers `lib`, `app`, `components` and `content` only, so skill documentation discussing clinical vocabulary does not trip the scan. If this fails naming a `.claude/` path, `SCAN_DIRS` has been widened — revert that.

- [ ] **Step 7: Commit**

```bash
git add .claude/skills docs/seo-plan.md docs/seo-log.md docs/seo-review-queue.md && git commit -m "docs: install and adapt the SEO/AEO skill pack"
```

---

## Verification before done

Run all of it, and read the output rather than assuming:

```bash
export PATH="/home/charlie/.nvm/versions/node/v24.15.0/bin:$PATH" && cd /home/charlie/wholeman/.claude/worktrees/website-sept-3-event-7faaa4 && /home/charlie/wholeman/node_modules/.bin/tsc --noEmit && /home/charlie/wholeman/node_modules/.bin/vitest run && /home/charlie/wholeman/node_modules/.bin/eslint && rm -rf .next && /home/charlie/wholeman/node_modules/.bin/next build 2>&1 | tail -30
```

All four must pass. Then, after merging to `main` and letting Vercel deploy:

```bash
.claude/skills/ship-page/scripts/verify_live.sh /nice-guy/the-nice-guy
```

## What this plan does not do

- **The remaining 14 pages.** Three more pillar hubs and eleven more archetype
  spokes go through `ship-page`, one page at a time, with its SERP check,
  fact-check and verify-live gates. Prose does not belong in a plan document.
- **Measurement.** Nothing to read until the Search Console property accumulates
  data in Q1 2027.
- **A fifth pillar.** Requires evidence in `docs/seo-log.md`.
