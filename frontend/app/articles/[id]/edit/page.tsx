'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const articleId = params.id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [summary, setSummary] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [tags, setTags] = useState('');
  const [versions, setVersions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const article = await apiFetch(`/articles/${articleId}`);
        setTitle(article.title || '');
        setContent(article.content || '');
        setSummary(article.summary || '');
        setMetaDescription(article.meta_description || '');
        setTags(article.tags || '');
        const versionData = await apiFetch(`/articles/${articleId}/versions`);
        setVersions(versionData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (articleId) load();
  }, [articleId]);

  async function handleRewrite() {
    setSaving(true);
    setError('');
    try {
      const data = await apiFetch('/ai/rewrite', {
        method: 'POST',
        body: JSON.stringify({ content, tone: 'professional', article_id: Number(articleId) }),
      });
      setContent(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSummarize() {
    setSaving(true);
    setError('');
    try {
      const data = await apiFetch('/ai/summarize', {
        method: 'POST',
        body: JSON.stringify({ content, article_id: Number(articleId) }),
      });
      setSummary(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      await apiFetch(`/articles/${articleId}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content, summary, meta_description: metaDescription, tags }),
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="p-10">Loading article...</main>;

  return (
    <main className="max-w-6xl mx-auto p-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <section className="lg:col-span-2 bg-white border rounded-2xl p-6 shadow-sm space-y-4">
        <h1 className="text-3xl font-bold">Edit Article</h1>
        {error && <p className="text-red-600">{error}</p>}
        <input className="w-full border rounded-xl p-3" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea className="w-full border rounded-xl p-3 min-h-[320px]" value={content} onChange={(e) => setContent(e.target.value)} />
        <textarea className="w-full border rounded-xl p-3 min-h-24" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Summary" />
        <input className="w-full border rounded-xl p-3" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} placeholder="Meta description" />
        <input className="w-full border rounded-xl p-3" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags" />
        <div className="flex gap-3 flex-wrap">
          <button onClick={handleRewrite} className="border px-4 py-2 rounded-xl" disabled={saving}>Rewrite</button>
          <button onClick={handleSummarize} className="border px-4 py-2 rounded-xl" disabled={saving}>Summarize</button>
          <button onClick={handleSave} className="bg-black text-white px-4 py-2 rounded-xl" disabled={saving}>Save Changes</button>
          <a href="/dashboard" className="border px-4 py-2 rounded-xl">Back</a>
        </div>
      </section>

      <aside className="bg-white border rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Version History</h2>
        <div className="space-y-3 max-h-[700px] overflow-auto">
          {versions.map((version) => (
            <div key={version.id} className="border rounded-xl p-3">
              <p className="font-medium">Version {version.version_number}</p>
              <p className="text-sm text-gray-500">{new Date(version.created_at).toLocaleString()}</p>
              <p className="text-sm mt-2 line-clamp-3 whitespace-pre-wrap">{version.content}</p>
            </div>
          ))}
          {versions.length === 0 ? <p className="text-gray-500">No saved versions yet.</p> : null}
        </div>
      </aside>
    </main>
  );
}
