"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.message || "Sign in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="adm-auth-wrap">
      <div className="adm-auth-card">
        <div className="adm-auth-brand">
          <img src="/assets/logos/bragyst-logo-orange.png" alt="Bragyst" />
          <span className="adm-auth-badge">Admin Panel</span>
        </div>

        <h1 className="adm-auth-title">Sign in</h1>
        <p className="adm-auth-sub">Manage enquiries, job applications and blog posts.</p>

        {error && <div className="adm-alert adm-alert--error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="adm-field">
            <label htmlFor="adm-email">Email</label>
            <input
              id="adm-email"
              type="email"
              className="adm-input adm-input--full"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bragyst.com"
            />
          </div>

          <div className="adm-field">
            <label htmlFor="adm-password">Password</label>
            <input
              id="adm-password"
              type="password"
              className="adm-input adm-input--full"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn--primary"
            style={{ width: "100%", marginTop: 8 }}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

