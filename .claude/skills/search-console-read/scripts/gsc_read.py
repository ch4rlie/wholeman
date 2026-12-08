#!/usr/bin/env python3
"""Read a Google Search Console export and print a markdown report.

usage: python3 gsc_read.py --site https://www.example.com [--gsc DIR] [--new NAME] [--prev NAME]
                           [--plan PATH] [--exclude /what-is-x/]

Exports live in <gsc>/<YYYY-MM-DD>_<window>/ (unzipped GSC
"Performance on Search" export: Chart.csv, Pages.csv, Queries.csv, Devices.csv, ...).
Defaults: newest *_3mo export vs the *_3mo export before it.
"""
import argparse, csv, datetime as dt, glob, os, re, sys
from collections import defaultdict

SITE = ""            # set by --site
DEFINITIONAL = ""    # set by --exclude: a definitional page whose impressions distort site CTR
NOISE_IMPR = 150                          # below this, CTR/clicks are noise (master plan §6)


def load_table(path):
    out = {}
    if not os.path.exists(path):
        return out
    for r in csv.reader(open(path, encoding="utf-8-sig")):
        if not r or r[0].startswith(("Top ", "Device", "Country", "Search Appearance")):
            continue
        key = r[0].replace(SITE, "") or "/"
        out[key] = (int(r[1]), int(r[2]), float(r[4]))
    return out


def load_chart(dirs):
    days = {}
    for d in sorted(dirs):                # later exports overwrite earlier ones per date
        p = os.path.join(d, "Chart.csv")
        if os.path.exists(p):
            rd = csv.DictReader(open(p, encoding="utf-8-sig"))
            if "Date" not in (rd.fieldnames or []):   # weekly "Date Range" exports: skip
                continue
            for r in rd:
                days[r["Date"]] = (int(r["Clicks"]), int(r["Impressions"]), float(r["Position"]))
    return days


def pct(c, i):
    return f"{100*c/i:.2f}%" if i else "-"


def ledger_slugs(plan):
    """Pending (⏳) rows of the master plan §4 ledger -> list of (slug, shipped)."""
    if not plan or not os.path.exists(plan):
        return []
    rows, in4 = [], False
    for line in open(plan, encoding="utf-8"):
        if line.startswith("## 4."):
            in4 = True
            continue
        if in4 and line.startswith("## "):
            break
        if in4 and line.startswith("|") and "⏳" in line:
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            for slug in re.findall(r"`(/[a-z0-9/-]+/)`", cells[1] if len(cells) > 1 else ""):
                rows.append((slug, cells[0]))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", required=True, help="https://www.example.com (no trailing slash)")
    ap.add_argument("--exclude", default="", help="page path to exclude from CTR, e.g. /what-is-x/")
    ap.add_argument("--gsc", default="gsc")
    ap.add_argument("--new")
    ap.add_argument("--prev")
    ap.add_argument("--plan", default="docs/seo-growth-master-plan.md")
    a = ap.parse_args()
    global SITE, DEFINITIONAL
    SITE, DEFINITIONAL = a.site.rstrip("/"), a.exclude or "/__none__/"

    three = sorted(d for d in glob.glob(os.path.join(a.gsc, "*_3mo")) if os.path.isdir(d))
    if not three:
        sys.exit(f"no *_3mo exports under {a.gsc}")
    new = os.path.join(a.gsc, a.new) if a.new else three[-1]
    older = [d for d in three if d < new]
    prev = os.path.join(a.gsc, a.prev) if a.prev else (older[-1] if older else None)
    print(f"# GSC read: {os.path.basename(new)}" + (f" vs {os.path.basename(prev)}" if prev else ""))

    # ---- trend from every export's daily chart
    days = load_chart(glob.glob(os.path.join(a.gsc, "*")))
    ds = sorted(days)
    print(f"\nDaily data {ds[0]} → {ds[-1]} ({len(ds)} days, merged from all exports).")
    print("\n## Weekly (Mon-start; last row may be partial)\n")
    print("| Week | Days | Clicks | Impr | CTR | Pos |\n|---|---|---|---|---|---|")
    wk = defaultdict(lambda: [0, 0, 0.0, 0])
    for d in ds:
        k = dt.date.fromisoformat(d)
        k -= dt.timedelta(days=k.weekday())
        c, i, p = days[d]
        w = wk[k]; w[0] += c; w[1] += i; w[2] += p * i; w[3] += 1
    for k in sorted(wk)[-12:]:
        c, i, p, n = wk[k]
        print(f"| {k} | {n}{' (partial)' if n < 7 else ''} | {c} | {i:,} | {pct(c, i)} | {p/i:.1f} |")
    print("\n## Trailing 28-day clicks\n")
    ends = ds[27::7][-8:] + ([ds[-1]] if ds[-1] not in ds[27::7] else [])
    for e in ends:
        j = ds.index(e)
        w = ds[j - 27:j + 1]
        print(f"- to {e}: **{sum(days[x][0] for x in w):,}** clicks, {sum(days[x][1] for x in w):,} impr")

    # ---- pages
    P = load_table(os.path.join(new, "Pages.csv"))
    Pp = load_table(os.path.join(prev, "Pages.csv")) if prev else {}
    tc, ti = sum(v[0] for v in P.values()), sum(v[1] for v in P.values())
    xc = tc - P.get(DEFINITIONAL, (0, 0, 0))[0]
    xi = ti - P.get(DEFINITIONAL, (0, 0, 0))[1]
    print(f"\n## Window totals ({os.path.basename(new)})\n")
    print(f"- Clicks {tc:,} · impr {ti:,} · CTR {pct(tc, ti)} · **CTR ex-{DEFINITIONAL}: {pct(xc, xi)}**")
    if Pp:
        pc, pi_ = sum(v[0] for v in Pp.values()), sum(v[1] for v in Pp.values())
        pxc = pc - Pp.get(DEFINITIONAL, (0, 0, 0))[0]
        pxi = pi_ - Pp.get(DEFINITIONAL, (0, 0, 0))[1]
        print(f"- Previous window: clicks {pc:,} · CTR ex-definitional {pct(pxc, pxi)}")
    D, Dp = load_table(os.path.join(new, "Devices.csv")), load_table(os.path.join(prev, "Devices.csv")) if prev else {}
    for k, (c, i, p) in D.items():
        was = f" (was {Dp[k][2]:.1f})" if k in Dp else ""
        print(f"- {k}: {c:,} clicks, CTR {pct(c, i)}, pos {p:.1f}{was}")

    print("\n> 3-month windows overlap, so deltas below compare windows, not months. Directional only.\n")
    print("## Top pages\n\n| Clicks (prev) | Impr | CTR | Pos (prev) | Page |\n|---|---|---|---|---|")
    for k, (c, i, p) in sorted(P.items(), key=lambda kv: -kv[1][0])[:25]:
        pc_, _, pp = Pp.get(k, (0, 0, 0))
        print(f"| {c} ({pc_}) | {i:,} | {pct(c, i)} | {p:.1f} ({pp or '-'}) | `{k}` |")
    if Pp:
        delta = sorted(((P.get(k, (0,))[0] - Pp.get(k, (0,))[0], k) for k in set(P) | set(Pp)))
        print("\n**Biggest gainers:** " + " · ".join(f"`{k}` {d:+d}" for d, k in delta[::-1][:10] if d > 0))
        print("\n**Decliners:** " + (" · ".join(f"`{k}` {d:+d}" for d, k in delta[:8] if d < 0) or "none"))

    # ---- ledger early checks
    led = ledger_slugs(a.plan)
    if led:
        print(f"\n## Ledger early checks (⏳ rows in {a.plan} §4)\n")
        print("| Page | Shipped | Impr | Clicks | CTR | Pos | Read |\n|---|---|---|---|---|---|---|")
        seen = set()
        for slug, shipped in led:
            if slug in seen:
                continue
            seen.add(slug)
            if slug not in P:
                print(f"| `{slug}` | {shipped} | 0 | 0 | - | - | **not in export: check indexing** |")
                continue
            c, i, p = P[slug]
            verdict = "noise: position/indexing only" if i < NOISE_IMPR else "readable"
            print(f"| `{slug}` | {shipped} | {i:,} | {c} | {pct(c, i)} | {p:.1f} | {verdict} |")

    # ---- queries
    Q = load_table(os.path.join(new, "Queries.csv"))
    Qp = load_table(os.path.join(prev, "Queries.csv")) if prev else {}
    print("\n## Top queries\n\n| Clicks (prev) | Impr | CTR | Pos (prev) | Query |\n|---|---|---|---|---|")
    for k, (c, i, p) in sorted(Q.items(), key=lambda kv: -kv[1][0])[:25]:
        pc_, _, pp = Qp.get(k, (0, 0, 0))
        print(f"| {c} ({pc_}) | {i:,} | {pct(c, i)} | {p:.1f} ({pp or '-'}) | {k} |")
    zc = sorted(((i, k, p) for k, (c, i, p) in Q.items() if c == 0 and i >= 40 and p <= 10), reverse=True)[:20]
    if zc:
        print("\n## Zero-click queries on page one (≥40 impr)\n")
        print("Candidates only. Before recommending ANY change, read the ranking page off the server. "
              "It may already answer the query (a ceiling, not a gap), or the query may be definitional (§3).\n")
        defn = re.compile(r"\b(what|mean|meaning|define|definition|are|is a)\b")
        for i, k, p in zc:
            tag = " — *definitional: AI Overview territory, skip (§3)*" if defn.search(k) else ""
            print(f"- {k}: {i} impr, pos {p:.1f}{tag}")
    print(f"\n_Query export covers {sum(v[0] for v in Q.values()):,} of {tc:,} clicks._")


if __name__ == "__main__":
    main()
