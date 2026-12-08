import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { blogApi } from "../services/api/blogApi";

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useQuery({
    queryKey: ["blog", slug],
    queryFn: () => blogApi.get(slug!),
    enabled: Boolean(slug),
  });

  if (isLoading) return <div className="container py-16 text-center text-sm text-ink-600">Loading…</div>;
  if (!post) return <div className="container py-16 text-center text-sm text-ink-600">Post not found.</div>;

  return (
    <div className="container max-w-3xl py-8">
      <Link to="/blog" className="text-sm font-medium text-primary-600 hover:underline">← Back to Blog</Link>
      {post.category && <span className="badge-review mt-4 inline-flex">{post.category}</span>}
      <h1 className="mt-3 text-3xl font-bold text-ink-900">{post.title}</h1>
      <p className="mt-2 text-sm text-ink-600">
        By {post.author.fullName} • {new Date(post.publishedAt).toLocaleDateString("en-IN")} • {post.views} views
      </p>
      <div className="prose mt-6 whitespace-pre-wrap text-ink-700">{post.content}</div>
    </div>
  );
}
