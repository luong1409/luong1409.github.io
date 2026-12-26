import type { MetadataRoute } from "next";
import { posts, projects } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/projects/", "/demo/", "/posts/", "/about/", "/contact/", ...projects().map((p) => `/projects/${p.slug}/`), ...posts().map((p) => `/posts/${p.slug}/`)];
  return pages.map((page) => ({ url: site.url + page }));
}
