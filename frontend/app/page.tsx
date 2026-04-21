export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-10">
      <div className="max-w-2xl text-center bg-white rounded-2xl shadow-sm p-10 border">
        <h1 className="text-4xl font-bold mb-4">AI-Powered CMS</h1>
        <p className="text-lg text-gray-600 mb-8">
          Create, manage, rewrite, summarize, and publish content with built-in AI assistance.
        </p>
        <div className="flex gap-4 justify-center">
          <a href="/login" className="rounded-xl bg-black text-white px-5 py-3 inline-block">Login</a>
          <a href="/register" className="rounded-xl border px-5 py-3 inline-block">Register</a>
        </div>
      </div>
    </main>
  )
}
