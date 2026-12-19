import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { enquirySchema, formatZodErrors, getServiceLabel } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, { limit: 10, windowMs: 60 * 1000 });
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

  const parsed = enquirySchema.safeParse(body);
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
  // Silently accept honeypot hits from bots without storing junk
  if (data.website) {
    return NextResponse.json({ ok: true, message: "Thank you! Your enquiry has been received." });
  }

  try {
    const serviceLabel = getServiceLabel(data.service);
    const result = await query(
      `INSERT INTO enquiries (source, name, email, phone, company, service, service_label, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.source,
        data.name,
        data.email,
        data.phone || null,
        data.company || null,
        data.service,
        serviceLabel,
        data.message,
      ]
    );

    return NextResponse.json(
      {
        ok: true,
        id: result.insertId,
        message: "Thank you! We received your enquiry and will get back to you soon.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/contact] DB error:", err.code || err.message);
    return NextResponse.json(
      { ok: false, message: "We couldn't save your enquiry right now. Please try email or WhatsApp below." },
      { status: 500 }
    );
  }
}

