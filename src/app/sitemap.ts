import type { MetadataRoute } from "next";
import projects from "../data/projects.json";
import { siteUrl } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/work", "/method", "/build", "/commission", ...projects.map((p) => `/work/${p.slug}`)]
    .map((path) => ({ url: new URL(path, siteUrl).toString(), changeFrequency: "monthly", priority: path === "/" ? 1 : 0.7 }));
}
