import Link from "next/link";
import type { Interlink } from "@/lib/content/interlinks";

export function Interlinks({
  links,
  label = "Related",
}: {
  links: readonly Interlink[];
  /** The navigation landmark's accessible name. Distinct per block on a page
   * that renders more than one, so screen-reader users can tell them apart. */
  label?: string;
}) {
  if (links.length === 0) return null;
  return (
    <nav aria-label={label} className="mt-12 border-t border-white/5 pt-6">
      <ul className="flex flex-wrap gap-4 font-sans text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-copperlight transition hover:text-bone">
              {link.label}
              <span aria-hidden="true"> →</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
