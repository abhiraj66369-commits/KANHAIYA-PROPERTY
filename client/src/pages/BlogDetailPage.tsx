import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Calendar, Eye, Tag } from "lucide-react";
import { blogApi } from "../services/api/blogApi";

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useQuery({
    queryKey: ["blog", slug],
    queryFn: () => blogApi.get(slug!),
    enabled: Boolean(slug),
  });

  useEffect(() => {
    if (post?.title) {
      document.title = `${post.title} — KANHAIYA Blog`;
    }
  }, [post?.title]);

  if (isLoading) return <div className="container py-16 text-center text-sm text-slate-600">Loading article…</div>;
  if (!post) return <div className="container py-16 text-center text-sm text-slate-600">Article not found.</div>;

  return (
    <div className="min-h-screen bg-slate-50/70 py-8">
      <div className="container max-w-3xl">
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Blog
        </Link>

        <article className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {post.coverImageUrl && (
            <div className="h-60 w-full overflow-hidden bg-slate-100 sm:h-72">
              <img src={post.coverImageUrl} alt={post.title} className="h-full w-full object-cover" />
            </div>
          )}

          <div className="p-6 sm:p-10">
            {post.category && (
              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-primary-700">
                {post.category}
              </span>
            )}
            <h1 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">{post.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span>By <strong className="text-slate-700">{post.author.fullName}</strong></span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {post.views} views
              </span>
            </div>

            <div className="mt-6 whitespace-pre-wrap text-[15px] leading-relaxed text-slate-700">
              {post.content}
            </div>

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
                <Tag className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
