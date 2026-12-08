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

STATUS=$(curl -s -o /dev/null -w '%{http_code}' "$URL")
[ "$STATUS" = "200" ] && check pass "HTTP 200" || check fail "HTTP $STATUS"

BODY=$(curl -s "$URL")

printf '%s' "$BODY" | grep -qiE '<title>[^<]+</title>' \
  && check pass "title present" || check fail "title missing or empty"

printf '%s' "$BODY" | grep -qiE '<meta name="description" content="[^"]+"' \
  && check pass "meta description present" || check fail "meta description missing"

printf '%s' "$BODY" | grep -qiE '<link rel="canonical" href="[^"]+"' \
  && check pass "canonical present" || check fail "canonical missing"

# JSON-LD is optional on hubs, but must parse when present.
JSONLD=$(printf '%s' "$BODY" | sed -n 's/.*application\/ld+json[^>]*>\(.*\)<\/script.*/\1/p' | head -1)
if [ -n "$JSONLD" ]; then
  printf '%s' "$JSONLD" | python3 -c 'import json,sys; json.load(sys.stdin)' 2>/dev/null \
    && check pass "JSON-LD parses" || check fail "JSON-LD is present but invalid"
else
  printf '  skip  no JSON-LD on this page\n'
fi

printf '%s' "$BODY" | grep -q 'href="/circles"' \
  && check pass "links to /circles" || check fail "no link to /circles"

printf '%s' "$BODY" | grep -q '988' \
  && check pass "crisis resources present" || check fail "crisis resources missing"

curl -s "${BASE}/sitemap.xml" | grep -q "${PATH_ARG}<" \
  && check pass "listed in sitemap.xml" || check fail "not in sitemap.xml"

[ "$FAILED" = "0" ] && printf 'PASS\n' || printf 'FAILED\n'
exit "$FAILED"
