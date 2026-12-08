import { siteConfig } from "@/lib/site";

export function CrisisNote() {
  return (
    <aside className="mt-12 rounded-md border border-copper/30 bg-copper/5 p-5 font-sans text-[13px] leading-relaxed text-muted">
      <p>{siteConfig.disclaimer}</p>
    </aside>
  );
}
