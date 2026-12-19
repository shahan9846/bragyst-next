import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { blogPostSchema, formatZodErrors, getCategoryLabel } from "@/lib/validation";

export async function GET(request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = (searchParams.get("status") || "").trim();
  const category = (searchParams.get("category") || "").trim();
  const search = (searchParams.get("q") || "").trim();

  let sql = `SELECT id, slug, title, category, category_label, excerpt, cover_image, author, read_time, featured, status, published_at, created_at, updated_at
             FROM blog_posts WHERE 1=1`;
  const params = [];

  if (status && status !== "all") {
    sql += " AND status = ?";
    params.push(status);
  }
  if (category && category !== "all") {
    sql += " AND category = ?";
    params.push(category);
  }
  if (search) {
    const like = `%${search}%`;
    sql += " AND (title LIKE ? OR slug LIKE ? OR excerpt LIKE ?)";
    params.push(like, like, like);
  }

  sql += " ORDER BY COALESCE(published_at, DATE(created_at)) DESC, id DESC";

  try {
    const rows = await query(sql, params);
    return NextResponse.json({ ok: true, posts: rows });
  } catch (err) {
    console.error("[api/admin/blog GET] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

export async function POST(request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = blogPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please fix the highlighted fields.", errors: formatZodErrors(parsed.error) },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const categoryLabel = getCategoryLabel(data.category);
  const publishedAt =
    data.published_at || (data.status === "published" ? new Date().toISOString().slice(0, 10) : null);

  try {
    if (data.featured) {
      await query("UPDATE blog_posts SET featured = 0");
    }

    const result = await query(
      `INSERT INTO blog_posts
       (slug, title, category, category_label, excerpt, content, cover_image, cover_alt, author, read_time, featured, status, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.slug,
        data.title,
        data.category,
        categoryLabel,
        data.excerpt,
        data.content,
        data.cover_image || null,
        data.cover_alt || null,
        data.author || "Bragyst team",
        data.read_time || "5 min read",
        data.featured ? 1 : 0,
        data.status,
        publishedAt,
      ]
    );

    const [created] = await query("SELECT * FROM blog_posts WHERE id = ? LIMIT 1", [result.insertId]);
    revalidatePath("/blog");
    revalidatePath(`/blog/${data.slug}`);
    return NextResponse.json({ ok: true, post: created }, { status: 201 });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { ok: false, message: "A post with this slug already exists.", errors: { slug: "Slug already in use." } },
        { status: 409 }
      );
    }
    console.error("[api/admin/blog POST] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

