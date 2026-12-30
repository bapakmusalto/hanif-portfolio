import type { MetadataRoute } from "next";
import { getWork } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const work = getWork();

  const staticRoutes = ["", "/work", "/about"].map((route) => ({
    url: `${site.url}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const contentRoutes = work.map((item) => ({
    url: `${site.url}/work/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...contentRoutes];
}
