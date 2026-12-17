// A portable, per-profile backup format — the only way progress survives
// losing a phone, clearing app data, or rebuilding the PC fork's Docker
// volume from scratch. Framework- and storage-agnostic on purpose: both
// forks serialize their own tables into this exact same shape, and either
// fork can import a backup produced by the other (a profile doesn't care
// which fork tracked its progress).
//
// Row ids are deliberately NOT part of the format — they're per-device
// implementation details. Only content-addressed ids (moduleId, itemId,
// checkpointId — identifying real curriculum content, not a local row)
// carry over; everything else gets a fresh id on import.

export type BackupProgressRow = {
  moduleId: string
  status: string
  masteryScore: number | null
  updatedAt: string
}

export type BackupQuizAttempt = {
  moduleId: string
  score: number
  answers: unknown
  createdAt: string
}

export type BackupReviewState = {
  itemId: string
  itemType: string
  easeFactor: number
  intervalDays: number
  repetitions: number
  dueAt: string
}

export type BackupCheckpointSubmission = {
  checkpointId: string
  artifactUrl: string
  selfRubric: boolean[]
  status: string
  createdAt: string
}

export const BACKUP_FORMAT = 'the-manual-profile-backup' as const
export const BACKUP_VERSION = 1 as const

export type ProfileBackup = {
  format: typeof BACKUP_FORMAT
  version: typeof BACKUP_VERSION
  exportedAt: string
  profile: { name: string; avatar: string }
  progress: BackupProgressRow[]
  quizAttempts: BackupQuizAttempt[]
  reviewStates: BackupReviewState[]
  checkpointSubmissions: BackupCheckpointSubmission[]
}

/**
 * A backup file is untrusted input the moment it's read back in — hand
 * edited, corrupted, or from a future format version. Validates the shape
 * before anything touches a database; returns null (never throws) on
 * anything that doesn't look right, so callers can show a clear "this
 * doesn't look like a Manual backup" message instead of a stack trace.
 */
export function validateBackup(data: unknown): ProfileBackup | null {
  if (typeof data !== 'object' || data === null) return null
  const d = data as Record<string, unknown>
  if (d.format !== BACKUP_FORMAT) return null
  if (d.version !== BACKUP_VERSION) return null
  if (typeof d.exportedAt !== 'string') return null
  if (typeof d.profile !== 'object' || d.profile === null) return null
  const profile = d.profile as Record<string, unknown>
  if (typeof profile.name !== 'string' || typeof profile.avatar !== 'string') return null
  if (!Array.isArray(d.progress) || !Array.isArray(d.quizAttempts) || !Array.isArray(d.reviewStates) || !Array.isArray(d.checkpointSubmissions)) {
    return null
  }
  return data as ProfileBackup
}
