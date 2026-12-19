import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { applicationSchema, formatZodErrors, getPositionLabel } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`careers:${ip}`, { limit: 8, windowMs: 60 * 1000 });
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many submissions. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = applicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the highlighted fields and try again.",
        errors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.website) {
    return NextResponse.json({ ok: true, message: "Thank you! Your application has been received." });
  }

  try {
    const positionLabel = getPositionLabel(data.service);
    const result = await query(
      `INSERT INTO job_applications (name, email, phone, position, position_label, portfolio_url, message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.email,
        data.phone || null,
        data.service,
        positionLabel,
        data.portfolio,
        data.message,
      ]
    );

    return NextResponse.json(
      {
        ok: true,
        id: result.insertId,
        message: "Thank you for applying! Our team will review your profile and reach out if there's a fit.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/careers] DB error:", err.code || err.message);
    return NextResponse.json(
      { ok: false, message: "We couldn't save your application right now. Please try email or WhatsApp below." },
      { status: 500 }
    );
  }
}

