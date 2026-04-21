'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { logout } from '@/lib/auth';

export default function DashboardPage() {
  const router = useRouter();
  const [articles, setArticles] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticles() {
      try {
        const data = await apiFetch('/articles');
        setArticles(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadArticles();
  }, []);

  async function handleDelete(id: number) {
    if (!confirm('Delete this article?')) return;
    try {
      await apiFetch(`/articles/${id}`, { method: 'DELETE' });
      setArticles((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handlePublish(id: number) {
    try {
      const updated = await apiFetch(`/articles/${id}/publish`, { method: 'POST' });
      setArticles((prev) => prev.map((a) => (a.id === id ? updated : a)));
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="p-10 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage drafts and published content.</p>
        </div>
        <div className="flex gap-3">
          <a href="/articles/new" className="rounded-xl bg-black text-white px-4 py-2">New Article</a>
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="rounded-xl border px-4 py-2"
          >
            Logout
          </button>
        </div>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}
      {loading ? <p>Loading articles...</p> : null}

      <div className="space-y-4">
        {articles.map((article) => (
          <div key={article.id} className="border rounded-2xl p-5 bg-white shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{article.title}</h2>
                <p className="text-sm text-gray-500 mb-2">Status: {article.status}</p>
                <p className="text-gray-700 whitespace-pre-wrap line-clamp-4">{article.content}</p>
              </div>
              <div className="flex flex-col gap-2 min-w-32">
                <a href={`/articles/${article.id}/edit`} className="border px-3 py-2 rounded-xl text-center">Edit</a>
                <button onClick={() => handlePublish(article.id)} className="border px-3 py-2 rounded-xl">
                  Publish
                </button>
                <button onClick={() => handleDelete(article.id)} className="border px-3 py-2 rounded-xl text-red-600">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {!loading && articles.length === 0 ? (
          <div className="border rounded-2xl p-10 text-center bg-white">No articles yet. Create your first one.</div>
        ) : null}
      </div>
    </main>
  );
}
