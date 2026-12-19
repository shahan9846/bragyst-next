"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BLOG_CATEGORIES } from "@/lib/validation";
import { formatDate } from "@/lib/format";

export default function BlogAdminPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (catFilter !== "all") params.set("category", catFilter);
    if (search.trim()) params.set("q", search.trim());
    try {
      const res = await fetch(`/api/admin/blog?${params.toString()}`);
      const json = await res.json();
      if (!json.ok) setError(json.message || "Failed to load posts.");
      else setPosts(json.posts);
    } catch {
      setError("Network error while loading posts.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, catFilter, search]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  async function toggleStatus(post) {
    const next = post.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/blog/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    const json = await res.json();
    if (json.ok) {
      setPosts((prev) => prev.map((p) => (p.id === post.id ? json.post : p)));
    } else {
      setError(json.message || "Could not update status.");
    }
  }

  async function toggleFeatured(post) {
    const next = !post.featured;
    const res = await fetch(`/api/admin/blog/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: next }),
    });
    const json = await res.json();
    if (json.ok) load();
    else setError(json.message || "Could not update featured post.");
  }

  async function deletePost(post) {
    if (!confirm(`Delete "${post.title}" permanently?`)) return;
    const res = await fetch(`/api/admin/blog/${post.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.ok) setPosts((prev) => prev.filter((p) => p.id !== post.id));
    else setError(json.message || "Could not delete post.");
  }

  return (
    <>
      <div className="adm-topbar">
        <div>
          <h1 className="adm-title">Blog posts</h1>
          <p className="adm-subtitle">Create, edit, publish and feature articles shown on /blog.</p>
        </div>
        <Link href="/admin/blog/new" className="adm-btn adm-btn--primary">
          + New post
        </Link>
      </div>

      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-filters">
        <input
          className="adm-input"
          style={{ minWidth: 240, flex: 1 }}
          placeholder="Search title, slug or excerpt..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="adm-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <select className="adm-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="all">All categories</option>
          {BLOG_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="adm-card">
        {loading ? (
          <p className="adm-empty">Loading posts...</p>
        ) : posts.length === 0 ? (
          <p className="adm-empty">No blog posts found.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Published</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <strong>{post.title}</strong>
                      {Boolean(post.featured) && (
                        <span
                          className="adm-badge adm-badge--new"
                          style={{ marginLeft: 8 }}
                        >
                          Featured
                        </span>
                      )}
                      <div className="adm-muted">/blog/{post.slug}</div>
                    </td>
                    <td>{post.category_label}</td>
                    <td>
                      <span className={`adm-badge adm-badge--${post.status}`}>{post.status}</span>
                    </td>
                    <td className="adm-muted">{formatDate(post.published_at || post.created_at)}</td>
                    <td>
                      <div className="adm-actions">
                        <Link href={`/admin/blog/${post.id}`} className="adm-btn adm-btn--ghost adm-btn--sm">
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => toggleStatus(post)}
                        >
                          {post.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => toggleFeatured(post)}
                        >
                          {post.featured ? "Unfeature" : "Feature"}
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--danger adm-btn--sm"
                          onClick={() => deletePost(post)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

