import { APPROVED_FRAGMENTS, APPROVED_REFERRALS, CLINICAL_VOCAB, HARD_BANNED, REPEL_PATTERNS } from "./phrases";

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
  for (const approved of [...APPROVED_REFERRALS, ...APPROVED_FRAGMENTS]) {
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
