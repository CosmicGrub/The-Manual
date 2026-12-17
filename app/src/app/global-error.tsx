'use client'

import { useEffect } from 'react'

// Covers an error thrown by the root layout itself (error.tsx can't catch
// that — it's rendered *inside* the layout). Must render its own <html>/
// <body> since the real root layout didn't get a chance to.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Root layout crashed:', error)
  }, [error])

  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <main className="max-w-lg mx-auto mt-12 text-center space-y-4 p-4">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-neutral-500">The app hit an unexpected error while loading. Your progress is saved as you go.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={reset} className="px-4 py-2 rounded-md bg-neutral-900 text-white text-sm">
              Try again
            </button>
            <a href="/profiles" className="px-4 py-2 rounded-md border text-sm">
              Switch profile
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
