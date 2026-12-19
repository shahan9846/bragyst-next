import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedPostBySlug, getPublishedPosts } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import MarkdownContent from "@/components/MarkdownContent";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return { title: "Article not found | Bragyst" };
  return {
    title: `${post.title} | Bragyst Blog`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();

  const allPosts = await getPublishedPosts();
  const sidebarPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 5);
  const displayDate = formatDate(post.published_at || post.created_at);

  return (
    <section className="section page-top blog-detail on-white" aria-labelledby="page-title">
      <div className="container">
        <div className="blog-layout">
          <article className="article article--split">
            <nav aria-label="Breadcrumb">
              <ol className="breadcrumb">
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/blog">Blog</Link>
                </li>
                <li>
                  <span aria-current="page">Article</span>
                </li>
              </ol>
            </nav>

            <p className="blog-detail__date">
              {displayDate} &middot; <span>{post.category_label}</span> &middot; {post.read_time}
            </p>
            <h1 className="blog-detail__title" id="page-title">
              {post.title}
            </h1>

            {post.cover_image && (
              <figure className="article__figure">
                <img
                  src={post.cover_image}
                  alt={post.cover_alt || post.title}
                  width={1400}
                  height={780}
                  fetchPriority="high"
                  decoding="async"
                />
              </figure>
            )}

            <div className="article__meta">
              <span className="article__avatar">
                <img src="/assets/icons/favicon.png" alt="" width={67} height={66} />
              </span>
              <span>
                <strong>{post.author || "Bragyst team"}</strong>
                <small>
                  {displayDate} &middot; {post.read_time}
                </small>
              </span>
              <span className="post-card__cat">{post.category_label}</span>
            </div>

            <p className="article__lead">{post.excerpt}</p>
            <MarkdownContent content={post.content} />

            <Link className="link-arrow article__back" href="/blog">
              Back to all articles{" "}
              <svg className="icon" aria-hidden="true">
                <use href="#i-arrow-right" />
              </svg>
            </Link>
          </article>

          <aside className="blog-sidebar" aria-labelledby="sidebar-blogs-title">
            <h2 className="blog-sidebar__heading" id="sidebar-blogs-title">
              Blogs
            </h2>
            <ul className="blog-sidebar__list">
              {sidebarPosts.map((item) => (
                <li key={item.slug}>
                  <Link className="blog-sidebar__item" href={`/blog/${item.slug}`}>
                    <span className="blog-sidebar__thumb">
                      <img
                        src={item.cover_image || "/assets/images/services/seo.jpg"}
                        alt=""
                        width={400}
                        height={260}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="blog-sidebar__body">
                      <time className="blog-sidebar__date" dateTime={item.published_at || ""}>
                        {formatDate(item.published_at || item.created_at)}
                      </time>
                      <strong className="blog-sidebar__title">{item.title}</strong>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

