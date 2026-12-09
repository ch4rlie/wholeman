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

STATUS=$(curl -sL -o /dev/null -w '%{http_code}' "$URL")
[ "$STATUS" = "200" ] && check pass "HTTP 200" || check fail "HTTP $STATUS"

BODY=$(curl -sL "$URL")

printf '%s' "$BODY" | grep -qiE '<title>[^<]+</title>' \
  && check pass "title present" || check fail "title missing or empty"

printf '%s' "$BODY" | grep -qiE '<meta name="description" content="[^"]+"' \
  && check pass "meta description present" || check fail "meta description missing"

printf '%s' "$BODY" | grep -qiE '<link rel="canonical" href="[^"]+"' \
  && check pass "canonical present" || check fail "canonical missing"

# JSON-LD is required: hubs carry CollectionPage, spokes carry Article.
#
# The capture must stay non-greedy. Next.js serves the whole document on a
# handful of very long lines, with the React flight payload carrying its own
# escaped copy of this script tag and twenty-odd other `</script` closers, so a
# `.*>(.*)</script.*` extraction swallows kilobytes of flight data instead.
# `[^<]*` stops at the real closing tag, and the escaped flight copy writes
# `ld+json\",` rather than `ld+json">`, so the pattern never matches it.
JSONLD=$(printf '%s' "$BODY" | grep -o 'type="application/ld+json">[^<]*' | head -1 | sed 's/^[^>]*>//')
if [ -n "$JSONLD" ]; then
  printf '%s' "$JSONLD" | python3 -c 'import json,sys; json.load(sys.stdin)' 2>/dev/null \
    && check pass "JSON-LD parses" || check fail "JSON-LD is present but invalid"
else
  check fail "no JSON-LD on this page"
fi

printf '%s' "$BODY" | grep -q 'href="/circles"' \
  && check pass "links to /circles" || check fail "no link to /circles"

printf '%s' "$BODY" | grep -q 'href="/apply"' \
  && check pass "links to /apply" || check fail "no link to /apply"

printf '%s' "$BODY" | grep -q '988' \
  && check pass "crisis resources present" || check fail "crisis resources missing"

# -F, because a path is a literal here: `.` and `-` in a slug are not regex.
curl -sL "${BASE}/sitemap.xml" | grep -qF "${PATH_ARG}<" \
  && check pass "listed in sitemap.xml" || check fail "not in sitemap.xml"

[ "$FAILED" = "0" ] && printf 'PASS\n' || printf 'FAILED\n'
exit "$FAILED"
