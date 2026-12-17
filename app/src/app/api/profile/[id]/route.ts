import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// DELETE /api/profile/:id — permanently remove a profile and everything it
// owns. Takes the id straight from the route param rather than the
// requireUserId cookie — this is a picker-level operation (same as POST
// /api/profile for creation) reachable before any profile is "active" on
// this device, not a mutation on the signed-in profile's own data. Every
// child row (Progress/QuizAttempt/ReviewState/CheckpointSubmission) cascades
// via the schema's `onDelete: Cascade` — one delete is enough.
export async function DELETE(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  try {
    await db.profile.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/profile/[id] failed:', err)
    return NextResponse.json({ error: 'failed to delete profile' }, { status: 500 })
  }
}
