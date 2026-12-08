import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { adminContentApi } from "../../services/api/adminContentApi";
import { blogApi } from "../../services/api/blogApi";

const inputClass = "w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600";
const labelClass = "mb-1 block text-sm font-medium text-ink-700";

export function AdminBlogPage() {
  const queryClient = useQueryClient();
  const { data: posts } = useQuery({ queryKey: ["blog"], queryFn: blogApi.list });

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent, publish: boolean) {
    e.preventDefault();
    setResult(null);
    setSubmitting(true);
    try {
      await adminContentApi.createBlogPost({
        title,
        content,
        category: category || undefined,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        coverImageUrl: coverImageUrl || undefined,
        publish,
      });
      setResult({ type: "ok", text: publish ? "Post published" : "Post saved as draft" });
      setTitle("");
      setCategory("");
      setTags("");
      setCoverImageUrl("");
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["blog"] });
    } catch (err) {
      const text = err instanceof AxiosError ? err.response?.data?.message ?? "Could not save post" : "Could not save post";
      setResult({ type: "err", text });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <AdminTopbar title="Blog Management" />
      <div className="grid gap-6 p-8 lg:grid-cols-[1fr_360px]">
        <form className="card space-y-4 p-6">
          <h2 className="font-semibold text-ink-900">New Post</h2>
          {result && (
            <div className={`rounded-lg px-4 py-3 text-sm ${result.type === "ok" ? "bg-success-50 text-success-600" : "bg-danger-50 text-danger-600"}`}>
              {result.text}
            </div>
          )}
          <div>
            <label className={labelClass}>Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required className={inputClass} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Category</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Guides" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Tags (comma separated)</label>
              <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="stamp-duty, guide" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Cover Image URL</label>
            <input value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} placeholder="https://..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Content *</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={10} className={inputClass} />
          </div>
          <div className="flex gap-3">
            <button
              onClick={(e) => handleSubmit(e, false)}
              disabled={submitting}
              className="rounded-lg border border-border-200 px-6 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-50 disabled:opacity-60"
            >
              Save Draft
            </button>
            <button
              onClick={(e) => handleSubmit(e, true)}
              disabled={submitting}
              className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting ? "Saving…" : "Publish"}
            </button>
          </div>
        </form>

        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-ink-900">Published Posts</h2>
          <ul className="space-y-3">
            {posts?.map((p) => (
              <li key={p.id} className="rounded-lg border border-border-200 p-3">
                <p className="text-sm font-medium text-ink-900">{p.title}</p>
                <p className="text-xs text-ink-600">{p.views} views • {p.likes} likes</p>
              </li>
            ))}
            {posts?.length === 0 && <p className="text-sm text-ink-600">No posts published yet.</p>}
          </ul>
        </div>
      </div>
    </div>
  );
}
