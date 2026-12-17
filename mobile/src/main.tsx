import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { App } from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import './index.css'

// jeep-sqlite stands in for native SQLite only on the `web` platform (a
// plain browser — `vite dev`, or this repo's own test checks). The real
// Android target never touches this; @capacitor-community/sqlite talks to
// native SQLite directly there. See db/db.ts's getDb().
async function mountWebSqliteShimIfNeeded() {
  if (Capacitor.getPlatform() !== 'web') return
  const { defineCustomElements } = await import('jeep-sqlite/loader')
  defineCustomElements(window)
  const el = document.createElement('jeep-sqlite')
  document.body.appendChild(el)
  await customElements.whenDefined('jeep-sqlite')
}

mountWebSqliteShimIfNeeded().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  )
})
