/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/services.html", destination: "/services", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true },
      { source: "/careers.html", destination: "/careers", permanent: true },
      { source: "/blog.html", destination: "/blog", permanent: true },
      { source: "/blog-post.html", destination: "/blog", permanent: true },
      { source: "/team.html", destination: "/about#our-team", permanent: true },
      { source: "/performance-marketing.html", destination: "/performance-marketing", permanent: true },
      { source: "/social-media-marketing.html", destination: "/social-media-marketing", permanent: true },
      { source: "/seo.html", destination: "/seo", permanent: true },
      { source: "/personal-branding.html", destination: "/personal-branding", permanent: true },
      { source: "/web-design-development.html", destination: "/web-design-development", permanent: true },
      { source: "/ecommerce-marketing.html", destination: "/ecommerce-marketing", permanent: true },
    ];
  },
};

export default nextConfig;

