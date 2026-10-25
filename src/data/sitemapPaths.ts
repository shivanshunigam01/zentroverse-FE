import { SEO_LANDING_SLUGS } from "@/data/seoLandingPages";
import { ALL_GEO_SLUGS } from "@/data/geoContent";
import { GROWTH_TOOLS } from "@/data/growthHubContent";
import { BLOG_POSTS } from "@/data/blogPosts";
import { CANONICAL_SITE_URL } from "@/config/site";

/** All indexable marketing paths (no admin, HR, auth, or client portals). */
export function getIndexablePaths(): string[] {
  const paths = new Set<string>([
    "/",
    "/about",
    "/works",
    "/contact",
    "/industries",
    "/resources",
    "/pricing",
    "/products",
    "/services",
    "/locations",
    "/blogs",
    "/growth-hub",
    "/growth-hub/ask-ai",
    "/automation",
    "/privacy-policy",
    "/terms-and-conditions",
    "/lp/digital-marketing",
  ]);

  for (const slug of ALL_GEO_SLUGS.products) paths.add(`/products/${slug}`);
  for (const slug of ALL_GEO_SLUGS.services) paths.add(`/services/${slug}`);
  for (const slug of ALL_GEO_SLUGS.locations) paths.add(`/locations/${slug}`);
  for (const slug of SEO_LANDING_SLUGS) paths.add(`/${slug}`);
  for (const tool of GROWTH_TOOLS) paths.add(`/growth-hub/tools/${tool.id}`);
  for (const post of BLOG_POSTS) paths.add(`/blogs/${post.slug}`);

  return [...paths].sort();
}

export function buildSitemapXml(): string {
  const urls = getIndexablePaths()
    .map((path) => {
      const loc = `${CANONICAL_SITE_URL}${path === "/" ? "/" : path}`;
      const priority =
        path === "/"
          ? "1.0"
          : path.startsWith("/lp/")
            ? "0.95"
            : path.startsWith("/growth-hub")
              ? "0.85"
              : path.startsWith("/blogs/")
                ? "0.7"
                : "0.8";
      const changefreq = path.startsWith("/blogs/") ? "monthly" : path === "/" ? "weekly" : "weekly";
      return `  <url><loc>${loc}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
