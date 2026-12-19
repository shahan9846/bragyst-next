"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate } from "@/lib/format";

export default function BlogListClient({ featuredPost, posts, categories }) {
  const [filter, setFilter] = useState("all");
  const visible = filter === "all" ? posts : posts.filter((p) => p.category === filter);

  return (
    <>
      {featuredPost && (
        <article className="post-feature" data-reveal>
          <Link
            className="post-feature__media"
            href={`/blog/${featuredPost.slug}`}
            tabIndex={-1}
            aria-hidden="true"
          >
            <img
              src={featuredPost.cover_image || "/assets/images/services/social-media-marketing.jpg"}
              alt={featuredPost.cover_alt || ""}
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
            />
            <span className="post-feature__badge">Featured</span>
          </Link>
          <div className="post-feature__body">
            <p className="post-card__meta">
              <span className="post-card__cat">{featuredPost.category_label}</span>
              <span>{formatDate(featuredPost.published_at || featuredPost.created_at)}</span>
              <span>{featuredPost.read_time}</span>
            </p>
            <h3 className="post-card__title">
              <Link href={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link>
            </h3>
            <p className="post-card__excerpt" style={{ marginTop: 0 }}>
              {featuredPost.excerpt}
            </p>
            <Link
              className="btn btn--primary"
              href={`/blog/${featuredPost.slug}`}
              style={{ marginTop: "var(--sp-5)" }}
            >
              Read article{" "}
              <span className="btn__icon">
                <svg className="icon" aria-hidden="true">
                  <use href="#i-arrow-up-right" />
                </svg>
              </span>
            </Link>
          </div>
        </article>
      )}

      <div className="blog-filters" role="group" aria-label="Filter articles">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.value}
            type="button"
            aria-pressed={filter === cat.value}
            onClick={() => setFilter(cat.value)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p style={{ textAlign: "center", padding: "3rem 0", opacity: 0.75 }}>
          No published articles in this category yet.
        </p>
      ) : (
        <div className="blog-grid">
          {visible.map((post) => (
            <article className="post-card" key={post.slug} data-cat={post.category} data-reveal>
              <Link className="post-card__media" href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
                <img
                  src={post.cover_image || "/assets/images/services/seo.jpg"}
                  alt={post.cover_alt || ""}
                  width={800}
                  height={520}
                  loading="lazy"
                  decoding="async"
                />
              </Link>
              <div className="post-card__body">
                <p className="post-card__meta">
                  <span className="post-card__cat">{post.category_label}</span>
                  <span>{formatDate(post.published_at || post.created_at)}</span>
                  <span>{post.read_time}</span>
                </p>
                <h3 className="post-card__title">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="post-card__excerpt">{post.excerpt}</p>
                <Link className="link-arrow" href={`/blog/${post.slug}`}>
                  Read article{" "}
                  <svg className="icon" aria-hidden="true">
                    <use href="#i-arrow-right" />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

