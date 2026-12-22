import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isAdultContentTier } from '@the-manual/core'
import { getAllLessonParams, getLesson } from '@/lib/content'
import { getQuizQuestions } from '@/lib/quizzes'
import { getSupplementaryConcepts } from '@/lib/supplementary'
import { getTrackName } from '@/lib/tracks'
import { QuizRunner } from '@/components/QuizRunner'
import { SupplementaryPanel } from '@/components/SupplementaryPanel'
import { SupplementaryGate } from '@/components/SupplementaryGate'
import { RequireProfile } from '@/components/RequireProfile'
import { AdultContentNotice } from '@/components/AdultContentNotice'

// One statically generated page per lesson (all content baked in at build
// time, quiz questions included) — this is what lets a lesson be fully
// readable and quizzable with zero network connection once the service
// worker has it cached. See MASTERFILE.md §3.8.
export function generateStaticParams() {
  return getAllLessonParams()
}

export default async function LessonPage(
  props: { params: Promise<{ trackId: string; tier: string; slug: string }> }
) {
  const params = await props.params;
  const tier = Number(params.tier)
  const lesson = getLesson(params.trackId, tier, params.slug)
  if (!lesson) notFound()

  const questions = getQuizQuestions(params.trackId, tier, params.slug)
  const supplementaryConcepts = getSupplementaryConcepts(params.trackId, tier, params.slug)

  return (
    <main className="space-y-8">
      <header>
        <Link href={`/tracks/${params.trackId}`} className="inline-block py-2 text-sm text-neutral-500 hover:underline">
          ← {getTrackName(params.trackId)}
        </Link>
        <h1 className="text-2xl font-semibold mt-1">{lesson.title}</h1>
        <p className="text-sm text-neutral-500">
          Tier {tier} · ~{lesson.estimatedHours}h
        </p>
      </header>

      {isAdultContentTier(params.trackId, tier) && <AdultContentNotice />}

      {/* prose-pre:text-neutral-800: Tailwind Typography's default `pre` text
          color is a light shade (theme('colors.neutral.200'), ~#e5e5e5),
          meant to pair with its own default dark `pre` background — but the
          light-mode override above replaces that background with
          neutral-100 (~#f5f5f5) without a matching text-color override,
          leaving near-invisible light-gray-on-light-gray code blocks (1.15:1
          contrast, WCAG AA requires 4.5:1). Found via Lighthouse's
          color-contrast audit (MASTERFILE.md §3.6.5's device-compatibility
          pass); dark:prose-pre:text-neutral-200 restates Typography's own
          default explicitly rather than relying on it silently continuing
          to apply once light mode has its own override. */}
      <article
        className="prose prose-neutral dark:prose-invert max-w-none prose-pre:bg-neutral-100 dark:prose-pre:bg-neutral-900 prose-pre:text-neutral-800 dark:prose-pre:text-neutral-200"
        dangerouslySetInnerHTML={{ __html: lesson.body ?? '' }}
      />

      <RequireProfile>
        <SupplementaryGate moduleId={lesson.moduleId} concepts={supplementaryConcepts} />
      </RequireProfile>

      {(questions.length > 0 || supplementaryConcepts.length > 0) && (
        <section className="space-y-4 border-t border-neutral-200 dark:border-neutral-800 pt-6">
          <h2 className="text-lg font-medium">Check your understanding</h2>
          <SupplementaryPanel concepts={supplementaryConcepts} />
          {questions.length > 0 && (
            <RequireProfile>
              <QuizRunner moduleId={lesson.moduleId} questions={questions} />
            </RequireProfile>
          )}
        </section>
      )}
    </main>
  )
}
