import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAvatarToken } from '@/lib/profileAvatars'
import { validateBackup } from '@the-manual/core'

// POST /api/profile/import — { backup: ProfileBackup } — restore a
// validated backup (mobile export, or another PC instance's export) as a
// brand-new profile. Fresh id always, matching mobile's importProfileData —
// never reuses an id from the file, which could collide with a row already
// on this device.
//
// Unlike mobile (no Module/Checkpoint tables at all — module_id/
// checkpoint_id are free-text columns there), Progress/QuizAttempt and
// CheckpointSubmission here carry a real foreign key into Module/Checkpoint.
// A backup can reference a moduleId/checkpointId this instance hasn't
// seeded yet (content changed between export and import) — those rows are
// dropped rather than failing the whole import, same "don't crash on
// unexpected input" posture as validateBackup itself.
export async function POST(req: NextRequest) {
  const body = await req.json()
  const backup = validateBackup((body as { backup?: unknown }).backup)
  if (!backup) {
    return NextResponse.json({ error: "that file isn't a valid backup for The Manual" }, { status: 400 })
  }
  if (!isAvatarToken(backup.profile.avatar)) {
    return NextResponse.json({ error: 'backup has an invalid avatar token' }, { status: 400 })
  }

  try {
    const [knownModuleIds, knownCheckpointIds] = await Promise.all([
      db.module.findMany({ select: { id: true } }).then((rows) => new Set(rows.map((r) => r.id))),
      db.checkpoint.findMany({ select: { id: true } }).then((rows) => new Set(rows.map((r) => r.id))),
    ])

    const progress = backup.progress.filter((p) => knownModuleIds.has(p.moduleId))
    const quizAttempts = backup.quizAttempts.filter((q) => knownModuleIds.has(q.moduleId))
    const checkpointSubmissions = backup.checkpointSubmissions.filter((c) => knownCheckpointIds.has(c.checkpointId))
    const droppedCount =
      backup.progress.length - progress.length + (backup.quizAttempts.length - quizAttempts.length) + (backup.checkpointSubmissions.length - checkpointSubmissions.length)

    const profile = await db.$transaction(async (tx) => {
      const created = await tx.profile.create({ data: { name: backup.profile.name, avatar: backup.profile.avatar } })

      if (progress.length) {
        await tx.progress.createMany({
          data: progress.map((p) => ({ userId: created.id, moduleId: p.moduleId, status: p.status, masteryScore: p.masteryScore, updatedAt: new Date(p.updatedAt) })),
        })
      }
      if (quizAttempts.length) {
        await tx.quizAttempt.createMany({
          data: quizAttempts.map((q) => ({
            userId: created.id,
            moduleId: q.moduleId,
            score: q.score,
            answers: JSON.stringify(q.answers ?? {}),
            createdAt: new Date(q.createdAt),
          })),
        })
      }
      if (backup.reviewStates.length) {
        await tx.reviewState.createMany({
          data: backup.reviewStates.map((r) => ({
            userId: created.id,
            itemId: r.itemId,
            itemType: r.itemType,
            easeFactor: r.easeFactor,
            intervalDays: r.intervalDays,
            repetitions: r.repetitions,
            dueAt: new Date(r.dueAt),
          })),
        })
      }
      if (checkpointSubmissions.length) {
        await tx.checkpointSubmission.createMany({
          data: checkpointSubmissions.map((c) => ({
            userId: created.id,
            checkpointId: c.checkpointId,
            artifactUrl: c.artifactUrl,
            selfRubric: JSON.stringify(c.selfRubric),
            status: c.status,
            createdAt: new Date(c.createdAt),
          })),
        })
      }

      return created
    })

    return NextResponse.json({ profile, droppedCount })
  } catch (err) {
    console.error('POST /api/profile/import failed:', err)
    return NextResponse.json({ error: 'failed to import backup' }, { status: 500 })
  }
}
