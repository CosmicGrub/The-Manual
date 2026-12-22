# Release signing

This directory holds the release-signing keystore for the Android fork —
**never committed, see `.gitignore`**. The actual keystore, its password, and
any built `.apk` live here locally/per-session only; they were delivered to
you directly (see the session that built them) and you're responsible for
keeping your own copy somewhere safe (a password manager, an encrypted
backup — not this repo).

**Key rotated 2026-12-22.** The original key (generated 2026-12-17) was lost
along with the PC it had been saved to — the only durable copy lived there,
nowhere else, so once that machine was gone the key was gone. A brand new
keystore was generated (new password, same `the-manual` alias and DN) and
every release from this date forward is signed with it. The old key material
was kept at `old-key-2026-12-17/` for a few hours as a dead record, then
deleted once the export/uninstall/reinstall/import migration above was
confirmed working on the user's own device — it can't sign an update to an
app already installed with the new key, and vice versa, so there was nothing
left to recover it for. **Because the signer changed,
this is NOT an in-place update**: Android refuses to install an APK signed
with a different key over an app already installed with the old one. Export
every profile first (Profiles page → "Manage profiles (export / delete)" →
Export, per profile) before uninstalling the old sideloaded app, then install
this new APK and re-import each profile from its exported file — don't
uninstall first and export after, the data would already be gone. This is
exactly the scenario this file warned about above: **save this new keystore
and its password somewhere durable now** (a password manager or encrypted
backup, not just this container, which is ephemeral and will eventually be
reclaimed) so this doesn't repeat.

**Why it matters:** Android only accepts an update to an already-installed
app if the new APK is signed by the *same* key as the one already on the
device. Lose the keystore and a future rebuild can't update the app in
place — users have to uninstall the old one and sideload the new one fresh,
losing nothing in this app's case (progress lives in on-device SQLite, not
tied to the install) but still a worse experience than an in-place update.

**To build and sign a release APK yourself:**

```bash
# from mobile/
npm run build
npx cap sync android
cd android
./gradlew assembleRelease

# zipalign + sign (adjust paths/versions to your Android SDK build-tools)
BUILD_TOOLS=$ANDROID_HOME/build-tools/<version>
$BUILD_TOOLS/zipalign -v -p 4 \
  app/build/outputs/apk/release/app-release-unsigned.apk \
  /tmp/the-manual-aligned.apk
$BUILD_TOOLS/apksigner sign \
  --ks ../release-signing/the-manual-release.keystore \
  --ks-key-alias the-manual \
  --out ../release-signing/the-manual.apk \
  /tmp/the-manual-aligned.apk
```

To generate a *new* keystore (only do this if you're starting fresh — reuse
the existing one for every update to the same install):

```bash
keytool -genkeypair -v \
  -keystore the-manual-release.keystore \
  -alias the-manual -keyalg RSA -keysize 2048 -validity 10000
```
