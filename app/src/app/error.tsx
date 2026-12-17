'use client'

import { useEffect } from 'react'

// Next.js App Router convention: catches a thrown error anywhere in the
// route tree below the root layout (ProfileBar/RegisterServiceWorker keep
// rendering — only the crashed segment is replaced). Pairs with
// global-error.tsx, which covers the rarer case of the root layout itself
// throwing. See MASTERFILE.md §3.6.5 ("crash resilience").
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Route crashed:', error)
  }, [error])

  return (
    <main className="max-w-lg mx-auto mt-12 text-center space-y-4">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-neutral-500">
        This page hit an unexpected error. Your progress is saved as you go, so trying again or switching profiles is safe.
      </p>
      <div className="flex gap-3 justify-center">
        <button onClick={reset} className="px-4 py-2 rounded-md bg-neutral-900 text-white text-sm">
          Try again
        </button>
        <a href="/profiles" className="px-4 py-2 rounded-md border text-sm">
          Switch profile
        </a>
      </div>
    </main>
  )
}
