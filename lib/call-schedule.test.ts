import { describe, it, expect } from "vitest";
import { CALL_SESSIONS, nextCall, formatCallDate, callCta } from "@/lib/call-schedule";

const AFTER_LAST = "2027-06-01T12:00:00Z"; // past everything in the list

describe("call schedule", () => {
  it("is every other Thursday, in ascending order, all on luma.com", () => {
    const starts = CALL_SESSIONS.map((s) => Date.parse(s.start));
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    const HOUR = 3600_000;
    const FORTNIGHT = 14 * 24 * HOUR;
    starts.slice(1).forEach((t, i) => {
      // A whole number of fortnights apart, so a cancelled session (Thanksgiving)
      // leaves a 28-day gap without looking like a broken cadence. The tolerance
      // absorbs the hour daylight saving shifts the UTC time by.
      const gap = t - starts[i];
      const fortnights = Math.round(gap / FORTNIGHT);
      expect(fortnights).toBeGreaterThanOrEqual(1);
      expect(Math.abs(gap - fortnights * FORTNIGHT)).toBeLessThanOrEqual(HOUR);
    });
    CALL_SESSIONS.forEach((s) => {
      expect(s.url).toMatch(/^https:\/\/luma\.com\/[a-z0-9]+$/);
      expect(formatCallDate(s)).toMatch(/^Thu, /);
    });
  });

  it("never lists the cancelled Thanksgiving session", () => {
    expect(CALL_SESSIONS.map((s) => s.url)).not.toContain("https://luma.com/ohqsvok8");
  });

  it("keeps showing a session while it is running, then rolls over", () => {
    expect(formatCallDate(nextCall(new Date("2026-10-02T03:30:00Z"))!)).toBe("Thu, Oct 1");
    expect(formatCallDate(nextCall(new Date("2026-10-02T04:01:00Z"))!)).toBe("Thu, Oct 15");
  });

  it("reports no session once the schedule is used up", () => {
    expect(nextCall(new Date(AFTER_LAST))).toBeNull();
  });
});

describe("callCta", () => {
  it("points at the next session's own Luma event", () => {
    expect(callCta(new Date("2026-10-01T12:00:00Z"))).toEqual({
      href: "https://luma.com/ukej4fhh",
      external: true,
      date: "Thu, Oct 1",
    });
  });

  it("falls back to the contact form rather than a finished event", () => {
    expect(callCta(new Date(AFTER_LAST))).toEqual({
      href: "/apply",
      external: false,
      date: null,
    });
  });

  it("never links to a session that has already happened", () => {
    const cta = callCta(new Date(AFTER_LAST));
    CALL_SESSIONS.forEach((s) => expect(cta.href).not.toBe(s.url));
  });
});
