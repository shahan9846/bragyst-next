import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || "").trim();

  try {
    let sql = `SELECT id, slug, title, category, category_label, excerpt, cover_image, cover_alt, author, read_time, featured, published_at, created_at
               FROM blog_posts
               WHERE status = 'published'`;
    const params = [];

    if (category && category !== "all") {
      sql += " AND category = ?";
      params.push(category);
    }

    sql += " ORDER BY featured DESC, COALESCE(published_at, DATE(created_at)) DESC, id DESC";
    const rows = await query(sql, params);
    return NextResponse.json({ ok: true, posts: rows });
  } catch (err) {
    console.error("[api/blog] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database unavailable." }, { status: 500 });
  }
}

