import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { blogPostSchema, formatZodErrors, getCategoryLabel } from "@/lib/validation";

export async function GET(_request, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ ok: false, message: "Invalid post ID." }, { status: 400 });
  }

  try {
    const rows = await query("SELECT * FROM blog_posts WHERE id = ? LIMIT 1", [numId]);
    if (!rows.length) {
      return NextResponse.json({ ok: false, message: "Post not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, post: rows[0] });
  } catch (err) {
    console.error("[api/admin/blog/[id] GET] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ ok: false, message: "Invalid post ID." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const existingRows = await query("SELECT * FROM blog_posts WHERE id = ? LIMIT 1", [numId]);
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json({ ok: false, message: "Post not found." }, { status: 404 });
    }

    // Quick partial toggle support (status/featured only)
    const keys = Object.keys(body);
    if (keys.every((k) => k === "status" || k === "featured")) {
      const updates = [];
      const values = [];
      if (body.featured !== undefined) {
        if (body.featured) await query("UPDATE blog_posts SET featured = 0");
        updates.push("featured = ?");
        values.push(body.featured ? 1 : 0);
      }
      if (body.status === "draft" || body.status === "published") {
        updates.push("status = ?");
        values.push(body.status);
        if (body.status === "published" && !existing.published_at) {
          updates.push("published_at = ?");
          values.push(new Date().toISOString().slice(0, 10));
        }
      }
      if (!updates.length) {
        return NextResponse.json({ ok: false, message: "Nothing to update." }, { status: 400 });
      }
      values.push(numId);
      await query(`UPDATE blog_posts SET ${updates.join(", ")} WHERE id = ?`, values);
      const [updated] = await query("SELECT * FROM blog_posts WHERE id = ? LIMIT 1", [numId]);
      revalidatePath("/blog");
      revalidatePath(`/blog/${existing.slug}`);
      return NextResponse.json({ ok: true, post: updated });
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
      data.published_at ||
      (data.status === "published"
        ? existing.published_at
          ? new Date(existing.published_at).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10)
        : null);

    if (data.featured) {
      await query("UPDATE blog_posts SET featured = 0 WHERE id != ?", [numId]);
    }

    await query(
      `UPDATE blog_posts
       SET slug = ?, title = ?, category = ?, category_label = ?, excerpt = ?, content = ?,
           cover_image = ?, cover_alt = ?, author = ?, read_time = ?, featured = ?, status = ?, published_at = ?
       WHERE id = ?`,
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
        numId,
      ]
    );

    const [updated] = await query("SELECT * FROM blog_posts WHERE id = ? LIMIT 1", [numId]);
    revalidatePath("/blog");
    revalidatePath(`/blog/${existing.slug}`);
    revalidatePath(`/blog/${data.slug}`);
    return NextResponse.json({ ok: true, post: updated });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { ok: false, message: "A post with this slug already exists.", errors: { slug: "Slug already in use." } },
        { status: 409 }
      );
    }
    console.error("[api/admin/blog/[id] PATCH] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ ok: false, message: "Invalid post ID." }, { status: 400 });
  }

  try {
    const existingRows = await query("SELECT slug FROM blog_posts WHERE id = ? LIMIT 1", [numId]);
    const res = await query("DELETE FROM blog_posts WHERE id = ?", [numId]);
    if (res.affectedRows === 0) {
      return NextResponse.json({ ok: false, message: "Post not found." }, { status: 404 });
    }
    revalidatePath("/blog");
    if (existingRows[0]?.slug) revalidatePath(`/blog/${existingRows[0].slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/blog/[id] DELETE] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

