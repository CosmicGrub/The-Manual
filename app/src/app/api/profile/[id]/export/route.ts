import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  type BackupCheckpointSubmission,
  type BackupProgressRow,
  type BackupQuizAttempt,
  type BackupReviewState,
  type ProfileBackup,
} from '@the-manual/core'

// GET /api/profile/:id/export — serialize everything this profile owns into
// the shared, portable backup format (@the-manual/core/backup.ts) — the
// same shape mobile/'s exportProfileData() produces, so a backup from
// either fork imports cleanly into the other.
export async function GET(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params

  const profile = await db.profile.findUnique({ where: { id } })
  if (!profile) return NextResponse.json({ error: 'unknown profile' }, { status: 404 })

  const [progressRows, quizAttemptRows, reviewStateRows, checkpointRows] = await Promise.all([
    db.progress.findMany({ where: { userId: id } }),
    db.quizAttempt.findMany({ where: { userId: id } }),
    db.reviewState.findMany({ where: { userId: id } }),
    db.checkpointSubmission.findMany({ where: { userId: id } }),
  ])

  const progress: BackupProgressRow[] = progressRows.map((r) => ({
    moduleId: r.moduleId,
    status: r.status,
    masteryScore: r.masteryScore,
    updatedAt: r.updatedAt.toISOString(),
  }))
  const quizAttempts: BackupQuizAttempt[] = quizAttemptRows.map((r) => ({
    moduleId: r.moduleId,
    score: r.score,
    answers: JSON.parse(r.answers),
    createdAt: r.createdAt.toISOString(),
  }))
  const reviewStates: BackupReviewState[] = reviewStateRows.map((r) => ({
    itemId: r.itemId,
    itemType: r.itemType,
    easeFactor: r.easeFactor,
    intervalDays: r.intervalDays,
    repetitions: r.repetitions,
    dueAt: r.dueAt.toISOString(),
  }))
  const checkpointSubmissions: BackupCheckpointSubmission[] = checkpointRows.map((r) => ({
    checkpointId: r.checkpointId,
    artifactUrl: r.artifactUrl,
    selfRubric: JSON.parse(r.selfRubric),
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }))

  const backup: ProfileBackup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    profile: { name: profile.name, avatar: profile.avatar },
    progress,
    quizAttempts,
    reviewStates,
    checkpointSubmissions,
  }

  const filename = `the-manual-backup-${profile.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
