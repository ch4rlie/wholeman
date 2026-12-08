import Link from "next/link";
import type { Interlink } from "@/lib/content/interlinks";

export function Interlinks({ links }: { links: readonly Interlink[] }) {
  if (links.length === 0) return null;
  return (
    <nav aria-label="Related" className="mt-12 border-t border-white/5 pt-6">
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
