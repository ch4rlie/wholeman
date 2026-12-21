import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { publishedPillars } from "@/lib/content/registry";
import { humanize } from "@/lib/content/interlinks";

export function Footer() {
  const pillars = publishedPillars();
  return (
    <footer className="bg-ink2 px-6 py-12 text-center md:px-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/wholeman-icon.svg" alt="WholeMan" className="mx-auto mb-4 h-14 w-auto opacity-90 invert" />
      {pillars.length > 0 && (
        <nav
          aria-label="Reading by pillar"
          className="mb-5 flex flex-wrap justify-center gap-x-5 gap-y-2 font-sans text-xs uppercase tracking-[0.15em] text-muted"
        >
          {pillars.map((pillar) => (
            <Link key={pillar} href={`/${pillar}`} className="transition hover:text-bone">
              {humanize(pillar)}
            </Link>
          ))}
        </nav>
      )}
      <div className="mb-3 flex flex-wrap justify-center gap-4 font-sans text-xs uppercase tracking-[0.15em] text-faint">
        {siteConfig.social.map((s) => (
          <a key={s.label} href={s.href} className="transition hover:text-bone">{s.label}</a>
        ))}
        <Link href="/code-of-conduct" className="transition hover:text-bone">
          Code of Conduct
        </Link>
      </div>
      <p className="mx-auto mb-4 max-w-2xl font-sans text-xs leading-relaxed text-faint">
        {siteConfig.disclaimer}
      </p>
      <p className="font-sans text-xs text-faint">© WholeMan {new Date().getFullYear()} · You were never meant to carry it alone.</p>
    </footer>
  );
}
