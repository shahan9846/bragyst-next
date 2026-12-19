import { getPublishedPosts } from "@/lib/blog";
import BlogListClient from "@/components/BlogListClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog | Bragyst, Digital Marketing Agency in Doha, Qatar",
  description: "Practical notes on social media, SEO, paid ads and websites from the Bragyst team in Doha, Qatar.",
};

export default async function BlogPage() {
  const allPosts = await getPublishedPosts();
  const featuredPost = allPosts.find((p) => Number(p.featured) === 1) || allPosts[0] || null;
  const restPosts = featuredPost ? allPosts.filter((p) => p.slug !== featuredPost.slug) : [];

  const categoryMap = new Map();
  for (const post of allPosts) {
    if (!categoryMap.has(post.category)) {
      categoryMap.set(post.category, post.category_label || post.category);
    }
  }
  const categories = Array.from(categoryMap.entries()).map(([value, label]) => ({ value, label }));

  return (
    <section className="section page-top on-white" aria-labelledby="posts-title">
      <div className="container">
        <h1 className="visually-hidden" id="posts-title">
          Bragyst blog: marketing notes from Doha
        </h1>
        <BlogListClient featuredPost={featuredPost} posts={restPosts} categories={categories} />
      </div>
    </section>
  );
}

