import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(_request, { params }) {
  const { slug } = await params;
  try {
    const rows = await query(
      `SELECT id, slug, title, category, category_label, excerpt, content, cover_image, cover_alt, author, read_time, featured, published_at, created_at
       FROM blog_posts
       WHERE slug = ? AND status = 'published'
       LIMIT 1`,
      [slug]
    );
    if (!rows.length) {
      return NextResponse.json({ ok: false, message: "Post not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, post: rows[0] });
  } catch (err) {
    console.error("[api/blog/[slug]] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database unavailable." }, { status: 500 });
  }
}

