import type { MetadataRoute } from "next";
import { site } from "~/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: site.brand.url,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...site.bakes.items.map((b) => ({
      url: `${site.brand.url}/bakes/${b.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
