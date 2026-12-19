export default function robots() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://bragyst.com").replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/admin"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

