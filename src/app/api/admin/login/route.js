import { NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`, { limit: 10, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many login attempts. Please try again later." },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Please enter a valid email and password." }, { status: 400 });
  }

  try {
    const rows = await query(
      "SELECT id, name, email, password_hash, role FROM admin_users WHERE email = ? LIMIT 1",
      [parsed.data.email.toLowerCase()]
    );
    const user = rows[0];
    if (!user) {
      return NextResponse.json({ ok: false, message: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ ok: false, message: "Invalid email or password." }, { status: 401 });
    }

    const token = createSessionToken(user);
    const res = NextResponse.json({
      ok: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    console.error("[api/admin/login] DB error:", err.code || err.message);
    return NextResponse.json(
      { ok: false, message: "Database connection failed. Check your .env.local MySQL settings." },
      { status: 500 }
    );
  }
}

