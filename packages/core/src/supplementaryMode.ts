// Client-only localStorage helpers for the opt-in "Supplementary
// Foundations" mode (see MASTERFILE.md §3.9) — a plain browser flag, never
// read/synced server-side, so it's pure `localStorage` + a custom event for
// same-tab sync (the native `storage` event only fires across tabs). Zero
// framework dependency (no React, no Next, no Capacitor), so both forks'
// UI components read/write the exact same module.
export const SUPPLEMENTARY_CHANGE_EVENT = 'the-manual:supplementary-change'

const MODE_KEY = 'the-manual:supplementary-mode'
const VIEWED_KEY = 'the-manual:supplementary-viewed'

export function isSupplementaryModeEnabled(): boolean {
  try {
    return localStorage.getItem(MODE_KEY) === 'on'
  } catch {
    return false
  }
}

export function setSupplementaryModeEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(MODE_KEY, enabled ? 'on' : 'off')
    window.dispatchEvent(new Event(SUPPLEMENTARY_CHANGE_EVENT))
  } catch {
    // localStorage unavailable (private browsing, etc.) — the toggle just won't persist.
  }
}

function readViewedSet(): Set<string> {
  try {
    const raw = localStorage.getItem(VIEWED_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

export function getViewedSupplementaryIds(): Set<string> {
  return readViewedSet()
}

export function markSupplementaryViewed(id: string): void {
  try {
    const viewed = readViewedSet()
    viewed.add(id)
    localStorage.setItem(VIEWED_KEY, JSON.stringify([...viewed]))
    window.dispatchEvent(new Event(SUPPLEMENTARY_CHANGE_EVENT))
  } catch {
    // localStorage unavailable — viewed state just won't persist this session.
  }
}
