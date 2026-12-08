// Brotherhood call: every other Thursday at 7pm PT.
//
// Luma creates each occurrence as an INDEPENDENT event with its own URL, and the
// host's calendar has no public page, so there is no single link that advances on
// its own. This list is therefore the source of truth for both the date and the
// RSVP link, and it has to be refilled from the host's Luma calendar as sessions
// are used up. Entries already in the past are kept only as a record of cadence.
//
// When nothing upcoming is left, callCta() deliberately stops advertising a date
// and sends people to the contact form — never to a finished or cancelled event.
export type CallSession = { start: string; url: string };

export const CALL_SESSIONS: CallSession[] = [
  { start: "2026-10-02T02:00:00Z", url: "https://luma.com/ukej4fhh" },
  { start: "2026-10-16T02:00:00Z", url: "https://luma.com/fdx8zavt" },
  { start: "2026-10-30T02:00:00Z", url: "https://luma.com/41p1c3xw" },
  { start: "2026-11-13T03:00:00Z", url: "https://luma.com/z859mluz" },
  // Nov 26 (ohqsvok8) was cancelled for Thanksgiving, hence the 28-day gap.
  { start: "2026-12-11T03:00:00Z", url: "https://luma.com/sdftf2eq" },
];

// Keep advertising a session until it is over, then roll to the next one.
const CALL_LENGTH_MS = 2 * 60 * 60 * 1000;

export function nextCall(now: Date = new Date()): CallSession | null {
  const t = now.getTime();
  return CALL_SESSIONS.find((s) => Date.parse(s.start) + CALL_LENGTH_MS > t) ?? null;
}

// Formatted in Pacific time so the calendar date matches the advertised 7pm PT.
export function formatCallDate(session: CallSession): string {
  return new Date(session.start).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "America/Los_Angeles",
  });
}

// Where every "join the call" button points. `date` is null when no session is
// scheduled, which is the signal for callers to drop date-specific wording.
export type CallCta = { href: string; external: boolean; date: string | null };

export function callCta(now: Date = new Date()): CallCta {
  const session = nextCall(now);
  if (!session) return { href: "/apply", external: false, date: null };
  return { href: session.url, external: true, date: formatCallDate(session) };
}
