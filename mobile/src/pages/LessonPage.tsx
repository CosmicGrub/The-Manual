import { useEffect, useState } from 'react'
import { getTrackName, isAdultContentTier } from '@the-manual/core'
import { getLesson, getLessonBody } from '../lib/content'
import { getQuizQuestions } from '../lib/quizzes'
import { getSupplementaryConcepts } from '../lib/supplementary'
import { QuizRunner } from '../components/QuizRunner'
import { SupplementaryGate } from '../components/SupplementaryGate'
import { SupplementaryPanel } from '../components/SupplementaryPanel'
import { AdultContentNotice } from '../components/AdultContentNotice'
import { navigate } from '../router'
import type { Profile } from '../db/repository'

export function LessonPage({ profile, trackId, tier, slug }: { profile: Profile; trackId: string; tier: number; slug: string }) {
  const lesson = getLesson(trackId, tier, slug)
  const [body, setBody] = useState<string | null>(null)

  useEffect(() => {
    setBody(null)
    if (lesson) getLessonBody(lesson.moduleId).then(setBody)
  }, [lesson?.moduleId])

  if (!lesson) {
    return (
      <main className="px-4 pb-10 pt-6">
        <p>Lesson not found.</p>
      </main>
    )
  }

  const questions = getQuizQuestions(lesson.moduleId)
  const supplementaryConcepts = getSupplementaryConcepts(lesson.moduleId)

  return (
    <main className="space-y-8 px-4 pb-10">
      <header className="pt-6">
        <button onClick={() => navigate(`/tracks/${trackId}`)} className="inline-block py-2 text-sm text-neutral-500 hover:underline">
          ← {getTrackName(trackId)}
        </button>
        <h1 className="text-2xl font-semibold mt-1">{lesson.title}</h1>
        <p className="text-sm text-neutral-500">
          Tier {tier} · ~{lesson.estimatedHours}h
        </p>
      </header>

      {isAdultContentTier(trackId, tier) && <AdultContentNotice />}

      {body === null ? (
        <p className="text-sm text-neutral-500">Loading lesson…</p>
      ) : (
        // prose-pre:text-neutral-800: matches app/'s identical fix — Tailwind
        // Typography's default light `pre` text color pairs with its own
        // default dark `pre` background, but the light-mode bg override above
        // had no matching text-color override, leaving 1.15:1-contrast code
        // blocks (WCAG AA needs 4.5:1). Found via Lighthouse on app/; the
        // same unstyled HTML renders here too. See MASTERFILE.md §3.6.5.
        <article
          className="prose prose-neutral dark:prose-invert max-w-none prose-pre:bg-neutral-100 dark:prose-pre:bg-neutral-900 prose-pre:text-neutral-800 dark:prose-pre:text-neutral-200"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      )}

      <SupplementaryGate profileId={profile.id} moduleId={lesson.moduleId} concepts={supplementaryConcepts} />

      {(questions.length > 0 || supplementaryConcepts.length > 0) && (
        <section className="space-y-4 border-t border-neutral-200 dark:border-neutral-800 pt-6">
          <h2 className="text-lg font-medium">Check your understanding</h2>
          <SupplementaryPanel concepts={supplementaryConcepts} />
          {questions.length > 0 && <QuizRunner profileId={profile.id} moduleId={lesson.moduleId} questions={questions} />}
        </section>
      )}
    </main>
  )
}
