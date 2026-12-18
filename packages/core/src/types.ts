// Shared types for The Manual's two forks (the Next.js/Prisma PC app in
// app/, and the Capacitor/local-SQLite Android app in mobile/). Deliberately
// framework- and storage-agnostic — no Prisma types, no Next.js types, no
// Capacitor types. Each fork maps its own storage shape onto these.

// `body` is optional because mobile/'s metadata-only lesson index (used for
// dashboard/track/review list views, to keep the full ~5MB of lesson text
// out of the initial client bundle) omits it entirely — see
// mobile/src/lib/content.ts's getLessonBody(). app/ always populates it.
export type Lesson = {
  trackId: string
  tier: number
  title: string
  order: number
  estimatedHours: number
  slug: string
  body?: string
  moduleId: string
}

export type ProgressRow = {
  moduleId: string
  status: string
  masteryScore: number | null
}

export type QuizQuestion =
  | { id: string; type: 'multiple_choice'; prompt: string; choices: string[]; correctIndex: number }
  | { id: string; type: 'short_answer'; prompt: string; acceptedAnswers: string[] }
  | { id: string; type: 'explain_back'; prompt: string }

// Supplementary Foundations (optional math/science/history context per
// lesson, pilot-scoped to CS Foundations — see MASTERFILE.md §3.9). Pure
// data shapes shared by both forks; each fork reads them from its own
// source (app/ off disk per-request, mobile/ from a build-time bundle).
export type SupplementaryResource = {
  title: string
  url: string
  source: string
}

export type SupplementaryConcept = {
  id: string
  title: string
  domain: 'math' | 'science' | 'history'
  explainer: string
  resources: SupplementaryResource[]
}

export type SupplementaryLessonGroup = {
  tier: number
  slug: string
  lessonTitle: string
  concepts: SupplementaryConcept[]
}
