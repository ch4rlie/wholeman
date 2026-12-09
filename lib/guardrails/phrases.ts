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
  "evidence based",
  "we diagnose",
  "we treat",
  "our therapists",
  "our therapist",
  "our counselors",
  "our counsellors",
  // Bare credential words, deliberately broad: the business makes no
  // certification claim of any kind, so there is no legitimate use of these.
  "certified",
  "accredited",
  "credentialed",
  "staff psychologist",
  "mental health professional",
] as const;

/**
 * Legitimate when referring someone out, forbidden as self-description.
 * Enforced by stripping APPROVED_REFERRALS before scanning.
 */
export const CLINICAL_VOCAB = [
  "licensed",
  "licenced",
  "licence",
  "therapy",
  "therapies",
  "therapist",
  "therapists",
  "psychotherapy",
  "psychotherapist",
  "counseling",
  "counselling",
  "counselor",
  "counselors",
  "counsellor",
  "counsellors",
  "treatment",
  "treatments",
  "clinical",
  "diagnosis",
  "diagnose",
  "diagnosed",
  "diagnosing",
  "psychologist",
  "psychiatrist",
] as const;

function faqAnswer(question: string): string {
  const entry = siteConfig.circlesFaq.find((f) => f.q === question);
  if (!entry) throw new Error(`Guardrails allowlist references a missing FAQ: "${question}"`);
  return entry.a;
}

function faqQuestion(question: string): string {
  const entry = siteConfig.circlesFaq.find((f) => f.q === question);
  if (!entry) throw new Error(`Guardrails allowlist references a missing FAQ: "${question}"`);
  return entry.q;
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
 * Short approved phrases — headings and questions the site legitimately uses,
 * too short to carry the sentence list's length guard. Sourced from siteConfig
 * so they cannot drift. Stripped before the context-sensitive scan, exactly
 * like APPROVED_REFERRALS.
 */
export const APPROVED_FRAGMENTS: readonly string[] = [
  faqQuestion("Is this therapy?"),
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
