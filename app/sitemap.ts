import type { MetadataRoute } from "next";
import { allContentRoutes } from "@/lib/content/registry";

const SITE_URL = "https://wholeman.org";

/** Hand-maintained routes. Content routes are appended from the registry. */
const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "", priority: 1.0 },
  { path: "/circles", priority: 0.9 },
  { path: "/coaching", priority: 0.7 },
  { path: "/podcast", priority: 0.6 },
  { path: "/about", priority: 0.5 },
  { path: "/apply", priority: 0.6 },
  { path: "/code-of-conduct", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const staticEntries = STATIC_ROUTES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority,
  }));
  const contentEntries = allContentRoutes().map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: route.split("/").length > 2 ? 0.5 : 0.8,
  }));
  return [...staticEntries, ...contentEntries];
}
