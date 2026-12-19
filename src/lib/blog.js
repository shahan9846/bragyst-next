import { query } from "./db";
import { SEED_POSTS } from "@/data/seed-posts";

/**
 * Fetch published blog posts from MySQL.
 * Falls back to an empty array (or seed posts when DB isn't configured yet in dev)
 * so production builds never crash if MySQL isn't reachable at build time.
 */
export async function getPublishedPosts() {
  try {
    const rows = await query(
      `SELECT id, slug, title, category, category_label, excerpt, cover_image, cover_alt, author, read_time, featured, status, published_at, created_at
       FROM blog_posts
       WHERE status = 'published'
       ORDER BY featured DESC, COALESCE(published_at, DATE(created_at)) DESC, id DESC`
    );
    return rows;
  } catch (err) {
    console.warn("[blog] Falling back to seed posts (DB unavailable):", err.code || err.message);
    return SEED_POSTS.filter((p) => p.status === "published");
  }
}

export async function getPublishedPostBySlug(slug) {
  try {
    const rows = await query(
      `SELECT id, slug, title, category, category_label, excerpt, content, cover_image, cover_alt, author, read_time, featured, status, published_at, created_at
       FROM blog_posts
       WHERE slug = ? AND status = 'published'
       LIMIT 1`,
      [slug]
    );
    return rows[0] || null;
  } catch (err) {
    console.warn("[blog] Falling back to seed post (DB unavailable):", err.code || err.message);
    return SEED_POSTS.find((p) => p.slug === slug && p.status === "published") || null;
  }
}

