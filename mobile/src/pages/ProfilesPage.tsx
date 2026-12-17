import { useEffect, useRef, useState } from 'react'
import { AVATAR_TOKENS, AVATAR_COLORS, validateBackup, type AvatarToken } from '@the-manual/core'
import { createProfile, deleteProfile, exportProfileData, importProfileData, listProfiles, type Profile } from '../db/repository'
import { setActiveProfileId } from '../lib/activeProfile'
import { navigate } from '../router'

// Export via the Web Share API (shares a real file, e.g. to Drive/email/
// Files) when the platform supports sharing files; otherwise falls back to
// a plain blob-URL download. No native Capacitor plugin needed either way.
async function shareOrDownloadBackup(profile: Profile, backup: unknown) {
  const filename = `the-manual-backup-${profile.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
  const json = JSON.stringify(backup, null, 2)
  const file = new File([json], filename, { type: 'application/json' })

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename })
      return
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
      // fall through to download on any other share failure
    }
  }

  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function Avatar({ name, avatar, size = 56 }: { name: string; avatar: string; size?: number }) {
  const color = AVATAR_COLORS[avatar as AvatarToken] ?? AVATAR_COLORS.blue
  const initials = name.trim().slice(0, 2).toUpperCase()
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-semibold shrink-0"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}

// Mirrors app/'s /profiles + ProfilePicker — same "no password, pick or
// create a local profile" flow, reading/writing on-device SQLite directly
// instead of a POST to a server API route (there is no server in this
// fork).
export function ProfilesPage({ onSelected }: { onSelected: (profile: Profile) => void }) {
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState<AvatarToken>('blue')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [managing, setManaging] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    listProfiles()
      .then((p) => {
        setProfiles(p)
        setAdding(p.length === 0)
      })
      .catch(() => setError('Could not read the on-device database.'))
  }, [])

  async function selectProfile(profile: Profile) {
    setBusy(true)
    setActiveProfileId(profile.id)
    onSelected(profile)
    navigate('/')
    setBusy(false)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setError(null)
    try {
      const profile = await createProfile(name.trim(), avatar)
      await selectProfile(profile)
    } catch {
      setError("Couldn't create that profile — try again.")
      setBusy(false)
    }
  }

  async function handleExport(profile: Profile) {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const backup = await exportProfileData(profile.id)
      await shareOrDownloadBackup(profile, backup)
      setNotice(`Exported a backup for ${profile.name}.`)
    } catch {
      setError("Couldn't export that profile — try again.")
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(profile: Profile) {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await deleteProfile(profile.id)
      setProfiles((prev) => prev?.filter((p) => p.id !== profile.id) ?? null)
      setNotice(`Deleted ${profile.name} and all of their progress.`)
    } catch {
      setError("Couldn't delete that profile — try again.")
    } finally {
      setConfirmDeleteId(null)
      setBusy(false)
    }
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const text = await file.text()
      const parsed = validateBackup(JSON.parse(text))
      if (!parsed) {
        setError("That file isn't a valid backup for The Manual.")
        return
      }
      const profile = await importProfileData(parsed)
      setProfiles((prev) => [...(prev ?? []), profile])
      setNotice(`Imported ${profile.name} as a new profile.`)
    } catch {
      setError("Couldn't read that backup file — try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="max-w-lg mx-auto space-y-8 mt-12 px-4">
      <header className="text-center">
        <h1 className="text-2xl font-semibold">The Manual</h1>
        <p className="text-neutral-500 mt-1">Who's using this?</p>
      </header>

      {profiles === null ? null : (
        <div className="space-y-6">
          {profiles.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {profiles.map((profile) =>
                managing ? (
                  <div key={profile.id} className="flex flex-col items-center gap-2 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 min-h-[104px]">
                    <Avatar name={profile.name} avatar={profile.avatar} />
                    <span className="text-sm font-medium truncate w-full text-center">{profile.name}</span>
                    {confirmDeleteId === profile.id ? (
                      <div className="flex flex-col gap-1 w-full">
                        <p className="text-xs text-center text-red-600">Delete all progress?</p>
                        <div className="flex gap-1">
                          <button
                            disabled={busy}
                            onClick={() => handleDelete(profile)}
                            className="flex-1 text-xs px-2 py-1 rounded bg-red-600 text-white disabled:opacity-50"
                          >
                            Delete
                          </button>
                          <button disabled={busy} onClick={() => setConfirmDeleteId(null)} className="flex-1 text-xs px-2 py-1 rounded border">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-1 w-full">
                        <button disabled={busy} onClick={() => handleExport(profile)} className="flex-1 text-xs px-2 py-1 rounded border disabled:opacity-50">
                          Export
                        </button>
                        <button
                          disabled={busy}
                          onClick={() => setConfirmDeleteId(profile.id)}
                          className="flex-1 text-xs px-2 py-1 rounded border border-red-300 text-red-600 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    key={profile.id}
                    onClick={() => selectProfile(profile)}
                    disabled={busy}
                    className="flex flex-col items-center gap-2 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 disabled:opacity-50 min-h-[104px]"
                  >
                    <Avatar name={profile.name} avatar={profile.avatar} />
                    <span className="text-sm font-medium truncate w-full text-center">{profile.name}</span>
                  </button>
                )
              )}
            </div>
          )}

          {profiles.length > 0 && (
            <button
              onClick={() => {
                setManaging((m) => !m)
                setConfirmDeleteId(null)
              }}
              className="text-xs underline text-neutral-500 min-h-11"
            >
              {managing ? 'Done managing profiles' : 'Manage profiles (export / delete)'}
            </button>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}
          {notice && <p className="text-sm text-green-700">{notice}</p>}

          {adding ? (
            <form onSubmit={handleCreate} className="space-y-4 border rounded-lg p-4">
              <div>
                <label htmlFor="profile-name" className="block text-sm font-medium mb-1">
                  Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={40}
                  autoFocus
                  className="border rounded px-2 py-1 w-full"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <fieldset>
                <legend className="block text-sm font-medium mb-2">Avatar color</legend>
                <div className="flex gap-2">
                  {AVATAR_TOKENS.map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => setAvatar(token)}
                      aria-label={`${token} avatar color`}
                      aria-pressed={avatar === token}
                      className="rounded-full min-h-11 min-w-11 flex items-center justify-center"
                      style={{
                        backgroundColor: AVATAR_COLORS[token],
                        outline: avatar === token ? '2px solid currentColor' : 'none',
                        outlineOffset: 2,
                      }}
                    >
                      {avatar === token && <span className="text-white text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="flex gap-3">
                <button type="submit" disabled={busy || !name.trim()} className="px-4 py-2 rounded-md bg-neutral-900 text-white disabled:opacity-50">
                  {busy ? 'Creating…' : 'Create profile'}
                </button>
                {profiles.length > 0 && (
                  <button type="button" onClick={() => setAdding(false)} className="px-4 py-2 text-sm underline">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="w-full px-4 py-2 rounded-md border border-dashed border-neutral-300 dark:border-neutral-700 text-sm text-neutral-500 min-h-11"
            >
              + Add a profile
            </button>
          )}

          <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="w-full px-4 py-2 rounded-md border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-500 min-h-11 disabled:opacity-50"
          >
            Import a backup
          </button>
        </div>
      )}
    </main>
  )
}
