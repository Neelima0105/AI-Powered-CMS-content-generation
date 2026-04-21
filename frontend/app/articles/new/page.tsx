'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export default function NewArticlePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [summary, setSummary] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [tags, setTags] = useState('');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/ai/generate', {
        method: 'POST',
        body: JSON.stringify({ prompt }),
      });
      setContent(data.result);
      if (!title) setTitle(prompt.slice(0, 80));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSummarize() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/ai/summarize', {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setSummary(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRewrite() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/ai/rewrite', {
        method: 'POST',
        body: JSON.stringify({ content, tone: 'professional' }),
      });
      setContent(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleMetadata() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/ai/metadata', {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setTitle(data.title || title);
      setMetaDescription(data.meta_description || '');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleTags() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/ai/tags', {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setTags(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setLoading(true);
    setError('');
    try {
      await apiFetch('/articles', {
        method: 'POST',
        body: JSON.stringify({ title, content, tags }),
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-10">
      <h1 className="text-3xl font-bold mb-6">Create Article</h1>
      <div className="space-y-4 bg-white border rounded-2xl p-6 shadow-sm">
        <input className="w-full border rounded-xl p-3" placeholder="Article title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea className="w-full border rounded-xl p-3 min-h-24" placeholder="Prompt for AI generation" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <div className="flex gap-3 flex-wrap">
          <button onClick={handleGenerate} className="bg-black text-white px-4 py-2 rounded-xl" disabled={loading}>Generate Draft</button>
          <button onClick={handleRewrite} className="border px-4 py-2 rounded-xl" disabled={loading}>Rewrite Professional</button>
          <button onClick={handleSummarize} className="border px-4 py-2 rounded-xl" disabled={loading}>Generate Summary</button>
          <button onClick={handleMetadata} className="border px-4 py-2 rounded-xl" disabled={loading}>Generate Metadata</button>
          <button onClick={handleTags} className="border px-4 py-2 rounded-xl" disabled={loading}>Generate Tags</button>
        </div>
        {error && <p className="text-red-600">{error}</p>}
        <textarea className="w-full border rounded-xl p-3 min-h-[320px]" placeholder="Article content" value={content} onChange={(e) => setContent(e.target.value)} />
        <textarea className="w-full border rounded-xl p-3 min-h-24" placeholder="Summary" value={summary} onChange={(e) => setSummary(e.target.value)} />
        <input className="w-full border rounded-xl p-3" placeholder="Meta description" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
        <input className="w-full border rounded-xl p-3" placeholder="Comma-separated tags" value={tags} onChange={(e) => setTags(e.target.value)} />
        <div className="flex gap-3">
          <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded-xl" disabled={loading}>Save Article</button>
          <a href="/dashboard" className="border px-4 py-2 rounded-xl">Back</a>
        </div>
      </div>
    </main>
  );
}
