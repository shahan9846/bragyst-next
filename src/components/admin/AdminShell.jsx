"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/blog", label: "Blog" },
];

export default function AdminShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-logo">
          <img src="/assets/logos/bragyst-logo-orange.png" alt="Bragyst" />
          <span>Admin</span>
        </div>

        <nav className="adm-nav" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`adm-nav-link${active ? " is-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/" className="adm-nav-link" target="_blank" style={{ marginTop: 12 }}>
            View live site ↗
          </Link>
        </nav>

        <div className="adm-sidebar-foot">
          {user && (
            <div className="adm-user">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          )}
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="adm-main">{children}</main>
    </div>
  );
}

