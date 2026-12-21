import { describe, expect, it } from "vitest";
import { siteConfig } from "@/lib/site";
import { formatViolations, scanText } from "./scan";

/**
 * The regression net for the bypass class found in review: every input here was
 * ordinary prose that the scanner let through. Each case is named, so a failure
 * says which bypass came back rather than just that a count changed.
 */
const CAUGHT: [name: string, text: string][] = [
  ["a line break through a hard-banned phrase", "men who meet weekly with a trained\nfacilitator."],
  ["a double space through a hard-banned phrase", "a trained  facilitator"],
  ["a hyphen through a hard-banned phrase", "a trained-facilitator"],
  ["a line break before 'therapists'", "and one of our\ntherapists."],
  ["the plural 'therapists' with words in between", "our in-house therapists run every circle."],
  ["'psychotherapy', which 'therapy' cannot match", "we offer psychotherapy for men."],
  ["the US spelling 'counselors'", "our counselors are here for you."],
  ["the UK spelling 'licenced'", "every facilitator is licenced by the board."],
  ["'credentialed' and 'accredited'", "our credentialed practitioners hold accredited qualifications."],
  ["'evidence based' unhyphenated", "our evidence based method works."],
  ["the verb 'diagnose'", "we can diagnose nice guy syndrome."],
  ["an approved fragment extended into fresh prose", "Is this therapy? In every way that matters, yes."],
  [
    "an approved fragment repeated to launder its vocabulary",
    "Is this therapy? Is this therapy? Is this therapy?",
  ],
];

const CLEAN: [name: string, text: string][] = [
  ["'therapeutic', which is not clinical vocabulary", "A therapeutic silence fell."],
  ["'qualified' as ordinary English", "That is a qualified yes."],
  ["the site's own disclaimer", siteConfig.disclaimer],
  ["the site's own 'this is not' copy", siteConfig.whoFor.notItems[0]],
  ["the site's own archetype framing", siteConfig.survival.recognize],
  ["an approved sentence hard-wrapped at 80 columns", siteConfig.disclaimer.replace(/ /, "\n")],
  ["an approved fragment quoted in source, as siteConfig writes it", '{ q: "Is this therapy?", a: "No." }'],
];

describe("guardrail bypasses", () => {
  for (const [name, text] of CAUGHT) {
    it(`catches ${name}`, () => {
      const found = scanText("a.mdx", text);
      expect(found.length, `bypass still open: ${JSON.stringify(text)}`).toBeGreaterThan(0);
    });
  }

  for (const [name, text] of CLEAN) {
    it(`allows ${name}`, () => {
      const found = scanText("lib/site.ts", text);
      expect(found, `\n${formatViolations(found)}\n`).toEqual([]);
    });
  }

  it("reports a banned phrase as the list writes it, whatever the text did", () => {
    const found = scanText("a.mdx", "a trained-facilitator");
    expect(found[0]).toMatchObject({ rule: "hard", phrase: "trained facilitator" });
  });

  it("runs the repel rules over a title split across lines", () => {
    const title = 'title: "Anger\nmanagement for men"';
    expect(scanText("app/foo/page.tsx", title, { metadata: true }).length).toBeGreaterThan(0);
  });
});

/** The hard-banned violations in a scan, which is what the boundary rule governs. */
function hard(text: string): string[] {
  return scanText("a.mdx", text)
    .filter((v) => v.rule === "hard")
    .map((v) => v.phrase);
}

/**
 * The hard-banned matcher carries a LEADING word boundary and no trailing one.
 * Both halves of that are load-bearing, and a well-meant edit breaks one or the
 * other: adding `\b` to the end re-opens the suffix forms, dropping it from the
 * front re-opens the substring false positives.
 */
describe("the hard-banned word boundary", () => {
  it("does not fire on 'your therapist', which merely contains 'our therapist'", () => {
    expect(hard("He is not your therapist.")).toEqual([]);
  });

  it("does not fire on other words that swallow a banned phrase", () => {
    expect(hard("Four counselors sat in the room.")).toEqual([]);
    expect(hard("Your counsellors can help with that.")).toEqual([]);
  });

  it("still fires on the phrase itself, plural and all", () => {
    expect(hard("our therapists run every circle.")).toContain("our therapist");
    expect(hard("one of our therapists")).not.toEqual([]);
    expect(hard("our counselors are here for you.")).toContain("our counselors");
  });

  it("still fires on suffixed forms, which have no trailing boundary to stop them", () => {
    expect(hard("we treated forty men last year.")).toContain("we treat");
    expect(hard("we diagnosed him on the spot.")).toContain("we diagnose");
    expect(hard("mental health professionals on staff.")).toContain("mental health professional");
    expect(hard("two staff psychologists")).toContain("staff psychologist");
  });

  it("still fires on a credential word however the copy dresses it up", () => {
    expect(hard("a certified facilitator")).toContain("certified");
    expect(hard("a certified-facilitator")).toContain("certified");
    expect(hard("our team is non-certified and accredited")).toEqual(
      expect.arrayContaining(["certified", "accredited"]),
    );
  });

  /**
   * A deliberate consequence of the leading boundary: `uncertified` has no
   * boundary before `certified`, so it no longer matches. That is the right
   * outcome — the list exists to catch claims of clinical competence, and
   * saying the facilitators are uncertified is the opposite of such a claim.
   * Hyphenated and spaced negations ("non-certified", "not certified") still
   * match, so nothing is laundered by writing the denial as two words.
   */
  it("lets honest copy say the facilitators are uncertified", () => {
    expect(scanText("a.mdx", "Our facilitators are uncertified and unaccredited.")).toEqual([]);
  });

  it("keeps the separator bypasses closed as hard violations, not merely as hits", () => {
    expect(hard("men who meet weekly with a trained\nfacilitator.")).toContain("trained facilitator");
    expect(hard("a trained  facilitator")).toContain("trained facilitator");
    expect(hard("a trained-facilitator")).toContain("trained facilitator");
    expect(hard("and one of our\ntherapists.")).not.toEqual([]);
    // Both spellings share one matcher, so both report as the list writes it first.
    expect(hard("our evidence based method works.")).toContain("evidence-based");
    expect(hard("our evidence-based method works.")).toContain("evidence-based");
  });
});
