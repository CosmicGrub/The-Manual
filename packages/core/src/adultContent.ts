// Flags where the curriculum crosses into genuinely adult-only subject
// matter — confirmed adult-only BY SUBJECT (contracts, business formation,
// taxes, employment law), not by tone or explicitness. See MASTERFILE.md's
// four-angle audit entry: Capstones & Career Launch's Tier 4-5 covers Legal
// & IP Literacy, Career & Professional Soft Skills, and Business &
// Monetization — real legal/financial actions a minor can't actually take,
// unlike every other track's purely technical material. This is a content
// signal (an informational notice), not an access gate — the same
// self-study posture as the rest of the app (no accounts, no ages on
// file) extends here too: it tells the learner what they're looking at
// rather than blocking them from it.
const ADULT_CONTENT_TRACK_ID = 'capstones-career'
const ADULT_CONTENT_MIN_TIER = 4

export function isAdultContentTier(trackId: string, tier: number): boolean {
  return trackId === ADULT_CONTENT_TRACK_ID && tier >= ADULT_CONTENT_MIN_TIER
}

export const ADULT_CONTENT_NOTICE =
  "This tier covers legal, financial, and employment subject matter (contracts, business formation, taxes) intended for adults. If you're a minor, work through it with a parent, guardian, or another trusted adult before acting on anything here."
