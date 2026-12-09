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
