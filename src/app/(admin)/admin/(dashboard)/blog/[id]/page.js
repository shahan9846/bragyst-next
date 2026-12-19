"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import BlogEditor from "@/components/admin/BlogEditor";

export default function EditBlogPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/blog/${id}`)
      .then((r) => r.json())
      .then((json) => {
        if (!json.ok) setError(json.message || "Post not found.");
        else setPost(json.post);
      })
      .catch(() => setError("Failed to load blog post."));
  }, [id]);

  if (error) return <div className="adm-alert adm-alert--error">{error}</div>;
  if (!post) return <p className="adm-muted">Loading post...</p>;

  return <BlogEditor initialPost={post} />;
}

