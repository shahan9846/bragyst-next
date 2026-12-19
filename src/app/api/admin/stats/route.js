import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  try {
    const [enqStats] = await query(
      `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count FROM enquiries`
    );
    const [appStats] = await query(
      `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count FROM job_applications`
    );
    const [blogStats] = await query(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published_count,
              SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_count
       FROM blog_posts`
    );

    const recentEnquiries = await query(
      `SELECT id, source, name, email, service_label, status, created_at
       FROM enquiries ORDER BY created_at DESC LIMIT 5`
    );
    const recentApplications = await query(
      `SELECT id, name, email, position_label, status, created_at
       FROM job_applications ORDER BY created_at DESC LIMIT 5`
    );

    return NextResponse.json({
      ok: true,
      stats: {
        enquiriesTotal: Number(enqStats?.total || 0),
        enquiriesNew: Number(enqStats?.new_count || 0),
        applicationsTotal: Number(appStats?.total || 0),
        applicationsNew: Number(appStats?.new_count || 0),
        blogTotal: Number(blogStats?.total || 0),
        blogPublished: Number(blogStats?.published_count || 0),
        blogDrafts: Number(blogStats?.draft_count || 0),
      },
      recentEnquiries,
      recentApplications,
    });
  } catch (err) {
    console.error("[api/admin/stats] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

