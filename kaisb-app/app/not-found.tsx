import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-start px-6 py-16">
      <h1 className="mb-4 text-2xl font-bold">Page not found.</h1>
      <Link href="/scope" className="text-blue-400 hover:underline">
        Back to Scope Builder
      </Link>
    </main>
  )
}
