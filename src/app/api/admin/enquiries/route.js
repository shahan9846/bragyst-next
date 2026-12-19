import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = (searchParams.get("status") || "").trim();
  const source = (searchParams.get("source") || "").trim();
  const search = (searchParams.get("q") || "").trim();

  let sql = `SELECT id, source, name, email, phone, company, service, service_label, message, status, notes, created_at, updated_at
             FROM enquiries WHERE 1=1`;
  const params = [];

  if (status && status !== "all") {
    sql += " AND status = ?";
    params.push(status);
  }
  if (source && source !== "all") {
    sql += " AND source = ?";
    params.push(source);
  }
  if (search) {
    const like = `%${search}%`;
    sql += " AND (name LIKE ? OR email LIKE ? OR company LIKE ? OR service_label LIKE ? OR message LIKE ?)";
    params.push(like, like, like, like, like);
  }

  sql += " ORDER BY created_at DESC LIMIT 200";

  try {
    const rows = await query(sql, params);
    return NextResponse.json({ ok: true, enquiries: rows });
  } catch (err) {
    console.error("[api/admin/enquiries] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

