import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { applicationUpdateSchema, formatZodErrors } from "@/lib/validation";

export async function PATCH(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ ok: false, message: "Invalid application ID." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = applicationUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: formatZodErrors(parsed.error) }, { status: 400 });
  }

  const fields = [];
  const values = [];
  if (parsed.data.status !== undefined) {
    fields.push("status = ?");
    values.push(parsed.data.status);
  }
  if (parsed.data.notes !== undefined) {
    fields.push("notes = ?");
    values.push(parsed.data.notes || null);
  }
  if (!fields.length) {
    return NextResponse.json({ ok: false, message: "Nothing to update." }, { status: 400 });
  }

  try {
    values.push(numId);
    const res = await query(`UPDATE job_applications SET ${fields.join(", ")} WHERE id = ?`, values);
    if (res.affectedRows === 0) {
      return NextResponse.json({ ok: false, message: "Application not found." }, { status: 404 });
    }
    const [row] = await query("SELECT * FROM job_applications WHERE id = ? LIMIT 1", [numId]);
    return NextResponse.json({ ok: true, application: row });
  } catch (err) {
    console.error("[api/admin/applications/[id] PATCH] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ ok: false, message: "Invalid application ID." }, { status: 400 });
  }

  try {
    const res = await query("DELETE FROM job_applications WHERE id = ?", [numId]);
    if (res.affectedRows === 0) {
      return NextResponse.json({ ok: false, message: "Application not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/applications/[id] DELETE] DB error:", err.code || err.message);
    return NextResponse.json({ ok: false, message: "Database error." }, { status: 500 });
  }
}

