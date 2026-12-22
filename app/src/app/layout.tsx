import './globals.css'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { RegisterServiceWorker } from '@/components/RegisterServiceWorker'
import { OfflineOutboxFlusher } from '@/components/OfflineOutboxFlusher'
import { ProfileBar } from '@/components/ProfileBar'

export const metadata: Metadata = {
  title: 'The Manual',
  description: 'A self-taught, multi-tier coding, hardware, and AI curriculum.',
  manifest: '/manifest.json',
  // iOS Safari ignores manifest.json's icons entirely for "Add to Home
  // Screen" — it only ever reads an `apple-touch-icon` link, and only as a
  // raster PNG (the SVGs in manifest.json work for Android/desktop Chrome,
  // not here). Without this, iOS falls back to an ugly auto-generated
  // screenshot thumbnail instead of a real icon. 180x180 is the single
  // modern size Apple recommends (iOS scales it down for older devices).
  icons: {
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'The Manual',
  },
  // Next 16's `appleWebApp.capable` only emits the modern unprefixed
  // `mobile-web-app-capable` tag — correct for current iOS (Apple's own docs
  // say the classic prefixed tag has been optional since iOS 11.3, and
  // unnecessary at all since iOS 26, since `display: standalone` in
  // manifest.json already covers it), but older iOS releases only ever
  // recognized the `apple-` prefixed form. Adding it directly costs nothing
  // and protects anyone not on the newest iOS.
  other: {
    'apple-mobile-web-app-capable': 'yes',
  },
}

// Separate from `metadata` per Next.js App Router convention (themeColor/viewport
// warn if left inside `metadata`). `viewportFit: 'cover'` plus the inline
// `env(safe-area-inset-*)` padding below is what keeps content clear of a
// foldable's hinge/notch and a phone's system bars — see
// docs/running-on-your-devices.md for the devices this targets.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        {/* Left/right insets guard a landscape notch/camera cutout; top/bottom
            guard a Dynamic Island or status bar (standalone PWA mode draws
            full-screen under both, per viewportFit: 'cover' above) and a
            home indicator / gesture bar at the bottom. All four fall back
            to the existing p-4/sm:p-6 padding when env() reports 0, i.e.
            every non-installed, non-notched case — nothing changes there. */}
        <div
          className="max-w-5xl mx-auto p-4 sm:p-6"
          style={{
            paddingLeft: 'max(1rem, env(safe-area-inset-left))',
            paddingRight: 'max(1rem, env(safe-area-inset-right))',
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
          }}
        >
          <ProfileBar />
          {children}
        </div>
        <RegisterServiceWorker />
        <OfflineOutboxFlusher />
      </body>
    </html>
  )
}
