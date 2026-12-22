import { navigate } from '../router'
import type { Profile } from '../db/repository'

// Mirrors app/'s ProfileBar — shows the active profile and a way to switch,
// no sign-out concept (same reasoning as app/, just doubly true here: there
// is no session of any kind to end, not even a local one).
export function Nav({ profile }: { profile: Profile | null }) {
  return (
    // flex-wrap: on the Galaxy Z Fold 5's cover screen (23.1:9, ~344 CSS px
    // wide — see MASTERFILE.md §3.6.5's device-compatibility pass), "The
    // Manual" plus every link on one unwrapped row ran past the viewport
    // edge and forced horizontal scroll across every page. Wrapping lets
    // the links drop to a second line instead — found via Playwright at
    // that exact viewport, confirmed fixed the same way.
    <header className="flex flex-wrap items-center justify-between gap-y-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
      <button onClick={() => navigate('/')} className="font-semibold text-lg min-h-11 flex items-center">
        The Manual
      </button>
      {/* min-h-11 (44px) on every link below: plain underlined text at
          text-sm has only a ~20px tap height, under both Apple HIG's 44pt
          and Material's 48dp minimum — easy to mis-tap on a phone. Matches
          the min-h-11 convention already used in ProfilesPage/App.tsx. */}
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {profile ? (
          <>
            <button onClick={() => navigate('/review')} className="text-neutral-500 hover:underline min-h-11 flex items-center">
              Review
            </button>
            <button onClick={() => navigate('/resources')} className="text-neutral-500 hover:underline min-h-11 flex items-center">
              Resources
            </button>
            <span className="flex items-center">{profile.name}</span>
            <button onClick={() => navigate('/profiles')} className="text-neutral-500 underline min-h-11 flex items-center">
              Switch profile
            </button>
          </>
        ) : (
          <button onClick={() => navigate('/profiles')} className="text-neutral-500 underline min-h-11 flex items-center">
            Choose a profile
          </button>
        )}
      </div>
    </header>
  )
}
