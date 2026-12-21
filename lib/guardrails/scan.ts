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

/**
 * Whitespace, hyphens and underscores are all the same thing to this scanner.
 * Prose here is hard-wrapped at ~80 columns, so a banned phrase's internal
 * space is as likely to be a line break as a space; treating them as distinct
 * made every multi-word rule defeatable by reflowing a paragraph.
 */
const SEPARATOR_CLASS = "[\\s\\u00A0\\u2010-\\u2015_-]+";
const SEPARATORS = new RegExp(SEPARATOR_CLASS, "g");

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * A phrase's source for a regex that matches it however its separators are
 * written: `trained facilitator` also matches `trained-facilitator`, a double
 * space and a line break. Because every separator in the class is a non-word
 * character, a word boundary is implied around each INTERNAL gap — the phrase's
 * own words cannot run together with each other. Nothing is implied at the
 * phrase's outer edges: a caller that needs `our therapist` to miss `your
 * therapist` has to add the leading `\b` itself.
 */
function separatorFlexible(phrase: string): string {
  return phrase
    .split(SEPARATORS)
    .filter((part) => part.length > 0)
    .map(escapeRegExp)
    .join(SEPARATOR_CLASS);
}

/** The matcher key for a phrase: two phrases differing only in separators are one rule. */
function normalizeSeparators(phrase: string): string {
  return phrase.replace(SEPARATORS, " ").trim().toLowerCase();
}

/** Phrases that share a matcher are matched once, and reported as first written. */
function distinctPhrases(phrases: readonly string[]): string[] {
  const seen = new Set<string>();
  return phrases.filter((phrase) => {
    const key = normalizeSeparators(phrase);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Characters that frame a quoted or marked-up fragment rather than continue a
 * sentence. An approved fragment is approved as a whole unit of copy — a
 * heading, or an FAQ question in `siteConfig` — not as a prefix that launders
 * whatever prose follows it.
 */
const FRAGMENT_FRAME = /["'`<>{}[\]()*#|,;:]/;

function isFramed(text: string, start: number, end: number): boolean {
  const before = text.slice(0, start).replace(/[ \t]+$/, "");
  const after = text.slice(end).replace(/^[ \t]+/, "");
  const openerOk = before === "" || /[\r\n]$/.test(before) || FRAGMENT_FRAME.test(before.slice(-1));
  const closerOk = after === "" || /^[\r\n]/.test(after) || FRAGMENT_FRAME.test(after[0]!);
  return openerOk && closerOk;
}

/**
 * Remove approved copy so its vocabulary is invisible to the context-sensitive
 * scan: the long referral sentences wherever they appear, and each short
 * fragment at most once, in a framed position.
 *
 * This scanner checks vocabulary, not semantics. It cannot catch a wrong answer
 * to a right question — "Is this therapy?" followed by "in every way that
 * matters, yes" is a claim no phrase list can see. Bounding the stripping only
 * stops an approved fragment being repeated or extended to hide the words
 * around it; a human still has to read the answers.
 */
function stripApproved(text: string): string {
  let out = text;

  for (const approved of APPROVED_REFERRALS) {
    out = out.replace(new RegExp(separatorFlexible(approved), "gi"), " ");
  }

  for (const fragment of APPROVED_FRAGMENTS) {
    const matcher = new RegExp(separatorFlexible(fragment), "gi");
    let match: RegExpExecArray | null;
    while ((match = matcher.exec(out)) !== null) {
      if (!isFramed(out, match.index, match.index + match[0].length)) continue;
      out = `${out.slice(0, match.index)} ${out.slice(match.index + match[0].length)}`;
      break; // At most one occurrence per file.
    }
  }

  return out;
}

/** Collapse separator runs so a repel pattern cannot be split by a line break. */
function flatten(text: string): string {
  return text.replace(/\s+/g, " ");
}

export function scanText(file: string, text: string, options: ScanOptions = {}): Violation[] {
  const violations: Violation[] = [];

  // Hard-banned phrases are checked against the raw text: no allowlist escape.
  //
  // A LEADING word boundary only, and deliberately so. Without it the match is a
  // bare substring, so `our therapist` fires on `your therapist` and blocks
  // ordinary referral copy. A trailing boundary would cost real protection: the
  // list is suffix-greedy on purpose, so `we treat` must keep catching
  // `we treated` and `certified` must keep catching `certifications`.
  for (const phrase of distinctPhrases(HARD_BANNED)) {
    if (new RegExp(`\\b${separatorFlexible(phrase)}`, "i").test(text)) {
      violations.push({ file, phrase, rule: "hard" });
    }
  }

  const stripped = stripApproved(text);
  for (const phrase of distinctPhrases(CLINICAL_VOCAB)) {
    if (new RegExp(`\\b${separatorFlexible(phrase)}\\b`, "i").test(stripped)) {
      violations.push({ file, phrase, rule: "clinical" });
    }
  }

  if (options.metadata) {
    const flat = flatten(text);
    for (const pattern of REPEL_PATTERNS) {
      if (pattern.test(flat)) {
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
