"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BLOG_CATEGORIES, slugify } from "@/lib/validation";
import { toInputDate } from "@/lib/format";
import MarkdownContent from "@/components/MarkdownContent";

export default function BlogEditor({ initialPost = null }) {
  const router = useRouter();
  const isEdit = Boolean(initialPost);

  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [category, setCategory] = useState(initialPost?.category || "social");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [content, setContent] = useState(initialPost?.content || "");
  const [coverImage, setCoverImage] = useState(initialPost?.cover_image || "");
  const [coverAlt, setCoverAlt] = useState(initialPost?.cover_alt || "");
  const [author, setAuthor] = useState(initialPost?.author || "Bragyst team");
  const [readTime, setReadTime] = useState(initialPost?.read_time || "5 min read");
  const [featured, setFeatured] = useState(Boolean(initialPost?.featured));
  const [status, setStatus] = useState(initialPost?.status || "draft");
  const [publishedAt, setPublishedAt] = useState(
    toInputDate(initialPost?.published_at) || new Date().toISOString().slice(0, 10)
  );
  const [showPreview, setShowPreview] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");

  function handleTitleChange(val) {
    setTitle(val);
    if (!slugTouched) setSlug(slugify(val));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFieldErrors({});
    setSuccess("");

    try {
      const payload = {
        title,
        slug,
        category,
        excerpt,
        content,
        cover_image: coverImage,
        cover_alt: coverAlt,
        author,
        read_time: readTime,
        featured,
        status,
        published_at: publishedAt,
      };
      const url = isEdit ? `/api/admin/blog/${initialPost.id}` : "/api/admin/blog";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        setError(json.message || "Could not save blog post.");
        if (json.errors) setFieldErrors(json.errors);
        return;
      }

      if (isEdit) {
        setSuccess("Post updated successfully.");
        router.refresh();
      } else {
        router.push("/admin/blog");
        router.refresh();
      }
    } catch {
      setError("Network error while saving post.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="adm-topbar">
        <div>
          <h1 className="adm-title">{isEdit ? "Edit blog post" : "New blog post"}</h1>
          <p className="adm-subtitle">
            Supports simple Markdown: <code>## Heading</code>, <code>- List item</code>, <code>&gt; Quote</code>,{" "}
            <code>**bold**</code>
          </p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/blog" className="adm-btn adm-btn--ghost">
            Back to Blog
          </Link>
          <button
            type="button"
            className="adm-btn adm-btn--ghost"
            onClick={() => setShowPreview((p) => !p)}
          >
            {showPreview ? "Hide preview" : "Preview"}
          </button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create post"}
          </button>
        </div>
      </div>

      {error && <div className="adm-alert adm-alert--error">{error}</div>}
      {success && <div className="adm-alert adm-alert--success">{success}</div>}

      <div className="adm-editor-layout">
        <div className="adm-card">
          <div className="adm-field">
            <label htmlFor="post-title">Title *</label>
            <input
              id="post-title"
              className="adm-input adm-input--full"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Getting your business into Google AI Overviews"
              required
            />
            {fieldErrors.title && <span className="adm-field-error">{fieldErrors.title}</span>}
          </div>

          <div className="adm-field">
            <label htmlFor="post-slug">URL slug *</label>
            <input
              id="post-slug"
              className="adm-input adm-input--full"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="getting-your-business-into-google-ai-overviews"
              required
            />
            <span className="adm-muted">Live URL: /blog/{slug || "your-post-slug"}</span>
            {fieldErrors.slug && <span className="adm-field-error">{fieldErrors.slug}</span>}
          </div>

          <div className="adm-field">
            <label htmlFor="post-excerpt">Short excerpt *</label>
            <textarea
              id="post-excerpt"
              className="adm-textarea adm-textarea--full"
              style={{ minHeight: 80 }}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="One or two sentences shown on the blog listing page."
              required
            />
            {fieldErrors.excerpt && <span className="adm-field-error">{fieldErrors.excerpt}</span>}
          </div>

          <div className="adm-field">
            <label htmlFor="post-content">Article content *</label>
            {showPreview ? (
              <div className="adm-preview">
                <MarkdownContent content={content || "Nothing to preview yet."} />
              </div>
            ) : (
              <textarea
                id="post-content"
                className="adm-textarea adm-textarea--full adm-textarea--editor"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Intro paragraph...\n\n## Section heading\n\nWrite your details here.\n\n- Bullet one\n- Bullet two\n\n> Highlighted takeaway`}
                required
              />
            )}
            {fieldErrors.content && <span className="adm-field-error">{fieldErrors.content}</span>}
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-field">
            <label htmlFor="post-status">Status</label>
            <select
              id="post-status"
              className="adm-select adm-select--full"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="adm-field">
            <label htmlFor="post-category">Category</label>
            <select
              id="post-category"
              className="adm-select adm-select--full"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {BLOG_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="adm-field">
            <label htmlFor="post-date">Publish date</label>
            <input
              id="post-date"
              type="date"
              className="adm-input adm-input--full"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
            />
          </div>

          <div className="adm-field">
            <label htmlFor="post-author">Author</label>
            <input
              id="post-author"
              className="adm-input adm-input--full"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>

          <div className="adm-field">
            <label htmlFor="post-readtime">Read time</label>
            <input
              id="post-readtime"
              className="adm-input adm-input--full"
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              placeholder="5 min read"
            />
          </div>

          <div className="adm-field">
            <label htmlFor="post-cover">Cover image URL</label>
            <input
              id="post-cover"
              className="adm-input adm-input--full"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://... or /assets/images/..."
            />
            {fieldErrors.cover_image && <span className="adm-field-error">{fieldErrors.cover_image}</span>}
          </div>

          <div className="adm-field">
            <label htmlFor="post-cover-alt">Cover image alt text</label>
            <input
              id="post-cover-alt"
              className="adm-input adm-input--full"
              value={coverAlt}
              onChange={(e) => setCoverAlt(e.target.value)}
              placeholder="Short description of the image"
            />
          </div>

          <label className="adm-checkbox">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            <span>Feature this post at the top of /blog</span>
          </label>
        </div>
      </div>
    </form>
  );
}

