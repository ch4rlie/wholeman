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
