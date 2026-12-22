import { siteConfig } from "./site";

/**
 * A section of the Code of Conduct.
 *
 * The six agreements and the "what this is" disclaimer are NOT duplicated here:
 * they come from `siteConfig`, because /circles already shows them and a trust
 * page that contradicts the sales page is worse than no trust page. Reusing
 * `siteConfig.disclaimer` verbatim also keeps the guardrail happy — that exact
 * sentence is the one wording APPROVED_REFERRALS allows.
 */
export type ConductSection = {
  /** Anchor id, so a facilitator can link a man straight to one section. */
  id: string;
  heading: string;
  /** Lead paragraphs, rendered before any list. */
  paragraphs: readonly string[];
  /** Rendered as a definition list of [term, explanation]. */
  definitions?: readonly (readonly [string, string])[];
  /** Plain bullets. */
  bullets?: readonly string[];
  /** Paragraphs rendered after the lists. */
  closing?: readonly string[];
};

export const CONDUCT_INTRO = [
  "This applies to every WholeMan space: the brotherhood calls, the circles, and the group threads in between.",
  "It is short on purpose. Read it once, properly.",
] as const;

export const CONDUCT_SECTIONS: readonly ConductSection[] = [
  {
    id: "what-this-is",
    heading: "What this is",
    paragraphs: [
      siteConfig.disclaimer,
      "That is not a disclaimer we hide at the bottom. It is the first thing we want you to know, because knowing what a room is for is what makes it safe. This is a room of men who will listen to you and tell you the truth. It is not a clinic, and no one here is pretending to be your doctor.",
      "Circles are led by a facilitator who has done this work himself. He is not a professional and does not present himself as one. He is a man further down the same road.",
    ],
  },
  {
    id: "the-agreements",
    heading: "The six agreements",
    paragraphs: ["Every man commits to these. They are the whole container."],
    definitions: siteConfig.agreements.items,
    closing: [
      "Consent before feedback means the question comes first, every time: \"Can I offer you something?\" before the offering. No rescuing means sitting with a man is the work — sitting with someone is harder than solving him, and worth more.",
    ],
  },
  {
    id: "confidentiality",
    heading: "Confidentiality, and its limits",
    paragraphs: [
      "What you say in a circle is yours. Take it home. If your wife asks what you talked about, tell her — what you said, what it stirred up, what you are trying to change. A room you cannot mention at home is the kind of compartment most of us came here to stop keeping, and we are not going to ask you to build another one.",
      "What another man says is his. That is the whole of the rule, and it is narrower than it sounds: you don't carry his story out of the room. Not to your wife, not to a friend, not as an anonymous example. Not because it is a secret, but because it isn't yours to tell — the same reason you wouldn't pass on what a friend told you about his marriage.",
      "In practice the line is easy. You can say that another man's share wrecked you, or that you heard something that made you want to go home and do better. You can say all of that without the details of his situation, and he does not need those details travelling through other households to get back to his wife.",
      "There are two limits on all of this, and we would rather you hear them now than discover them later:",
    ],
    definitions: [
      [
        "Risk of serious harm.",
        "If a man appears to be in danger of taking his own life or harming someone else, we will break confidence to get help to him or to the person at risk. We will tell him we are doing it.",
      ],
      [
        "Harm to a child or a vulnerable person.",
        "Disclosure of ongoing abuse of a child or a vulnerable adult will be reported. This is not negotiable.",
      ],
    ],
    closing: [
      "A promise of total secrecy would be a promise we could not keep. These are the only two things that override it.",
    ],
  },
  {
    id: "whats-welcome",
    heading: "What's welcome here",
    paragraphs: ["More than most men expect."],
    bullets: [
      "Disagreement, and hard truths plainly said",
      "Anger, tears, and long silences",
      "Saying the thing you have never said out loud",
      "Saying \"I don't want to talk tonight\"",
      "Not knowing what you feel yet",
    ],
  },
  {
    id: "whats-not",
    heading: "What isn't",
    paragraphs: [],
    bullets: [
      "Contempt, mockery, or humiliation of any man in the room",
      "Advice no one asked for, after being told no",
      "Speaking for another man's wife, ex, or children as though they were here to answer",
      "Racism, homophobia, and the rest of it — we don't debate this",
      "Recruiting: no selling, pitching, or prospecting the men in your circle",
      "Bringing a woman's private information into the room as evidence against her",
    ],
    closing: [
      "We are not a red-pill or pickup space. We are not here to blame anyone or to win at anything. Men who come to build a case against the women in their lives are in the wrong room, and we will say so plainly.",
    ],
  },
  {
    id: "what-ends-it",
    heading: "What ends a membership",
    paragraphs: ["Most problems are a conversation. These are not:"],
    bullets: [
      "Breaking confidentiality",
      "Any threat or act of violence, or intimidation of a man in the circle",
      "Showing up intoxicated to the point that you cannot be present",
      "A pattern of contempt that does not change after it has been named",
    ],
    closing: ["If a man is asked to leave, he is told why, by a person, not by silence."],
  },
] as const;

/**
 * The reporting path, kept separate because it renders addresses rather than
 * prose. A single shared inbox is worse than useless for a concern about a
 * founder — there is no way to reach one without the other reading it — so
 * both are named and the routing rule is stated outright.
 */
export const CONDUCT_REPORTING = {
  heading: "If something goes wrong",
  lead: "Tell your facilitator. If the facilitator is the problem, or you would rather not go through him, write to a founder directly.",
  rule: "If your concern is about one of us, write to the other.",
  honesty:
    "We are a small organisation and we are not going to pretend there is an independent complaints department. What we can promise is that you will never have to raise a concern about a man with that same man.",
  promise:
    "You will get a reply. You will not be managed, and you will not be told you misunderstood what happened to you.",
} as const;
