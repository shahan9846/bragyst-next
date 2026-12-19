import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://bragyst.com").replace(/\/$/, "");
  const staticRoutes = [
    "",
    "/about",
    "/contact",
    "/careers",
    "/blog",
    "/performance-marketing",
    "/social-media-marketing",
    "/seo",
    "/personal-branding",
    "/web-design-development",
    "/ecommerce-marketing",
  ];

  const entries = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const posts = await getPublishedPosts();
    for (const post of posts) {
      entries.push({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: post.published_at ? new Date(post.published_at) : new Date(),
      });
    }
  } catch {}

  return entries;
}

