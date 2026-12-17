# Running The Manual across your devices

This repo is two forks of the same app (see MASTERFILE.md §3.6.5) — pick whichever fits a device, or run both:

- **`app/` (PC/LAN fork)** — a real server, run on one PC. Your other devices reach it over Wi-Fi in a browser or install it as a PWA. §1-4 below cover this.
- **`mobile/` (standalone Android fork)** — a genuinely offline Android app with its own on-device database. No PC, no network, no account — install the APK and it works on its own. §5 below covers this.

Both forks are local-first, single-learner (or single-household) apps — there's no cloud server either way, and no accounts: you pick or create a named local profile on first launch, the same as a shared game console's local profiles. A profile's progress is NOT automatically shared between the two forks — if you use both, carry progress over with the backup/export feature (§6).

## 1. Run it on the PC

### Option A — Docker (recommended: identical steps on Windows/macOS/any Linux distro)

Docker sidesteps "which Linux distro" entirely — whatever the host, the container is the same Debian userspace every time.

1. Install Docker:
   - **Windows / macOS:** [Docker Desktop](https://www.docker.com/products/docker-desktop/). On Windows, Docker Desktop uses WSL2 automatically — accept the prompt to enable it if asked.
   - **Linux (any distro):** [Docker Engine](https://docs.docker.com/engine/install/) — the install page has exact commands per distro (Ubuntu/Debian via apt, Fedora via dnf, Arch via pacman, etc.).
2. From the repo root, create a `.env` file with a real auth secret (`docker compose` reads this automatically — never reuse the same value across deployments):
   ```bash
   echo "BETTER_AUTH_SECRET=$(openssl rand -base64 32)" > .env
   ```
3. Start it:
   ```bash
   docker compose up --build
   ```
4. Open `http://localhost:3000` on the PC. Keep it running — your phone/tablet will connect to this same process (see §2).
5. **Pick or create a profile right in the app** — no account, no password. The first visit lands on a profile picker; click "+ Add a profile," give it a name, and you're in. Add one for everyone in the household who should have their own tracked progress — each profile's progress is fully separate, the same as a shared game console's local profiles. (The old admin-provisioned `npm run create-user` email/password flow still exists but is unused by default — see MASTERFILE.md §3.6.4.)

To stop: `docker compose down` (your progress persists in a Docker volume; `docker compose down -v` would erase it).

### Option B — Native Node.js

Install **Node.js 20 LTS**:

| OS | How |
|---|---|
| **Windows** | [nodejs.org installer](https://nodejs.org/) (LTS), or `winget install OpenJS.NodeJS.LTS` in PowerShell. WSL2 + a Linux distro inside it also works if you prefer that environment. |
| **macOS** | `brew install node@20` (Homebrew), or the [nodejs.org installer](https://nodejs.org/). |
| **Linux (any distro)** | Easiest cross-distro option: [nvm](https://github.com/nvm-sh/nvm) → `nvm install 20`. Or your distro's package manager (`apt install nodejs npm` on Debian/Ubuntu, `dnf install nodejs` on Fedora, `pacman -S nodejs npm` on Arch) — check the version matches 20.x, distro-packaged Node is sometimes older. |

Then, from `app/`:

```bash
cd app
cp .env.example .env
# Replace the BETTER_AUTH_SECRET placeholder .env.example left in .env —
# never ship the placeholder value:
sed -i.bak "s#replace-with-a-real-openssl-rand--base64-32-secret#$(openssl rand -base64 32)#" .env && rm .env.bak
npm install
npm run build        # compiles content/ via Velite, then builds Next.js
npx prisma db push
npm run db:seed
npm start             # binds 0.0.0.0:3000 — reachable from other devices on your network
```

(`npm run dev` also binds `0.0.0.0` for the same reason, if you're actively editing content/code rather than running a built copy. Use `npm run dev:local-only` if you specifically want it unreachable from other devices.)

**Pick or create a profile right in the app** — no account, no password. The first visit lands on a profile picker; click "+ Add a profile," give it a name, and you're in. Add one for everyone in the household who should have their own tracked progress — each profile's progress is fully separate, the same as a shared game console's local profiles. (The old admin-provisioned `npm run create-user` email/password flow still exists but is unused by default — see MASTERFILE.md §3.6.4.)

## 2. Reach it from your Galaxy Z Fold 5 / Galaxy Tab S9 FE

Both devices need to be on the **same Wi-Fi network** as the PC.

1. Find the PC's LAN IP address:

   | OS | Command |
   |---|---|
   | Windows | `ipconfig` → look for "IPv4 Address" under your active adapter |
   | macOS | `ipconfig getifaddr en0` (Wi-Fi) in Terminal, or System Settings → Wi-Fi → Details |
   | Linux | `hostname -I` or `ip addr show` |

2. If a firewall prompt appears the first time the server starts (Windows Defender Firewall, macOS's firewall), **allow** the connection — that prompt is the OS asking whether Node/Docker may accept incoming network requests, which is exactly what you want here.
3. On the Z Fold 5 or Tab S9 FE, open Chrome and go to `http://<that-IP>:3000` (e.g. `http://192.168.1.23:3000`).

## 3. Install the PC fork as a PWA on Android

Once the page loads in Chrome on either device:

- Tap the Chrome menu (⋮) → **Install app** (or **Add to Home screen** on older Chrome versions).
- It installs with its own icon and opens in a standalone window (no address bar), per the manifest in `app/public/manifest.json`.
- The layout is responsive and safe-area-aware (`app/src/app/layout.tsx`) specifically so it works whether the **Z Fold 5 is folded** (phone-width) or **unfolded** (tablet-width, where the layout gets more breathing room), and on the **Tab S9 FE's** larger fixed screen — nothing assumes one fixed width.
- The service worker (`app/public/sw.js`) precaches the **entire written curriculum** — every track page and every lesson (quiz included), not just the app shell — per the standing offline-first rule in MASTERFILE.md §3.8. Once you've opened the app online at least once (so the first precache can run), every lesson you've had built works fully with no connection at all: reading it, taking its quiz, marking it complete. Quiz attempts and progress writes made offline are queued locally and sync automatically the moment you're back online — nothing is lost to a dropped connection. The dashboard and `/review` page (which reflect live, per-moment state) show your last-synced snapshot when offline and refresh the instant you're reconnected.

## 4. The HTTPS caveat (read this if "Install app" doesn't show up)

Browsers restrict full PWA install behavior to "secure contexts": `https://` or `http://localhost`. Your PC's LAN IP (`http://192.168.1.23:3000`) is neither. In practice, Chrome on Android is lenient about this for private/local addresses and installability usually still works — but if it doesn't:

- **Simplest fix — skip installing:** just use it as a normal browser tab at that URL. Everything works identically; you only lose the standalone app icon/window chrome, not any functionality.
- **Proper fix — get a trusted local HTTPS cert:** use [mkcert](https://github.com/FiloSottile/mkcert) to generate a certificate for your PC's hostname or IP, then run Next.js with it:
  ```bash
  mkcert -install
  mkcert 192.168.1.23   # use your actual LAN IP; re-run if it changes
  # then run Next.js with the resulting cert (see Next.js custom-server docs),
  # or put a reverse proxy like Caddy in front, which can automate this step.
  ```
  This is optional polish, not required to use the app.

## 5. The standalone Android app (`mobile/` fork — sideload, no PC)

This is a genuinely different app, not a shortcut to the PWA above: it's a Capacitor-wrapped build with its own on-device SQLite database (`@capacitor-community/sqlite`), built from `mobile/`. There's no server anywhere in this path — no PC needs to be running, ever, not even on first launch — and the Android manifest deliberately carries no `INTERNET` permission. See MASTERFILE.md §3.6.5 for why (Prisma's query engine doesn't officially support Android as a runtime target, which is what rules out just embedding the PC fork's server).

### Installing a signed APK someone already built for you

If you were handed a `.apk` file directly (the usual case — see "Building it yourself" below for doing this from source):

1. On the Android device: **Settings → Apps → Special app access → Install unknown apps** → pick the app you'll open the file with (e.g. Files, or your browser) → allow it to install unknown apps. This is normal for sideloading anything outside the Play Store — Android just wants an explicit yes.
2. Transfer the `.apk` to the device (USB cable + a file manager, or any cloud/chat transfer you already use) and tap it to install.
3. Open **The Manual**. First launch lands on the same kind of profile picker as the PC fork — pick or create a local profile; progress is tracked per-profile, on-device, from then on.

Reinstalling a *newer* build signed with the *same* keystore updates in place, keeping all profiles and progress. A build signed with a **different** keystore (e.g. after losing the original signing key) can't be installed over the old one — Android will refuse it as a different app. That case needs a fresh install (uninstall the old one first), which loses on-device data unless you exported a backup first — see §6 below, and do this *before* uninstalling.

### Building it yourself

From the repo root, with the Android SDK installed (`cmdline-tools`, `platform-tools`, `platforms;android-35`, `build-tools;35.0.0`) and a release keystore generated (`keytool -genkeypair -v -keystore release.keystore -alias manual -keyalg RSA -keysize 2048 -validity 10000`, then keep both the keystore file and its password somewhere safe — **never commit either to git**):

```bash
cd mobile
npm install
npm run build          # velite + content bundling + vite build
npx cap sync android    # first time: npx cap add android, then re-apply the
                         # INTERNET-permission removal in AndroidManifest.xml
cd android
./gradlew assembleRelease --no-daemon
# sign + align the output APK with your keystore (zipalign, then apksigner sign),
# then apksigner verify to confirm it installs cleanly
```

The resulting signed `.apk` is what §"Installing a signed APK" above describes handing to a device.

## 6. Moving progress between the two forks, deleting a profile, and what happens if something crashes

Both forks share the same backup format (`packages/core/src/backup.ts`) — a portable, per-profile JSON file. This is also your only way to preserve progress across a phone reset, a fresh APK install signed with a different keystore, or rebuilding the PC fork's Docker volume from scratch.

- **Export:** open the profile picker (`/profiles` on the PC fork, the same screen on mobile), tap **"Manage profiles (export / delete)"**, then **Export** on the profile you want. The PC fork downloads the file directly; mobile offers the system share sheet (save it, email it to yourself, AirDrop/Nearby Share it — whatever's easiest) or falls back to a download if sharing isn't available.
- **Import:** on the destination fork's profile picker, tap **"Import a backup"** and pick the `.json` file. This always creates a **new** profile (never overwrites one already on the device) — the backup's own row ids are discarded and regenerated, so the same file can be imported more than once without colliding with anything.
- **Delete a profile:** same "Manage profiles" view, **Delete**, then confirm — this permanently removes that profile and everything it ever recorded (progress, quiz attempts, review schedule, checkpoint submissions) on that device. Export first if you want to keep a copy.
- **If something crashes:** both forks catch unexpected errors with a friendly "Something went wrong" screen instead of a blank page — "Try again" retries in place, "Switch profile" gets you back to the picker. Nothing you've already saved is lost; a crash mid-action just means that one action didn't save.

## 7. Summary of what's covered

| Device | How | Status |
|---|---|---|
| Windows PC | Docker or native Node (`app/`) | ✅ |
| macOS | Docker or native Node (`app/`) | ✅ |
| Linux (any distro) | Docker (identical everywhere) or native Node (`app/`) | ✅ |
| Galaxy Z Fold 5 | Chrome over LAN, installable as PWA (`app/`), responsive folded/unfolded — or a sideloaded standalone APK (`mobile/`) | ✅ |
| Galaxy Tab S9 FE | Chrome over LAN, installable as PWA (`app/`) — or a sideloaded standalone APK (`mobile/`) | ✅ |
| Any other Android device | Sideloaded standalone APK (`mobile/`), fully offline, no PC required | ✅ |

See MASTERFILE.md §3.6 for what's still phase-2 (multi-user auth on the PC fork, a real hosted deployment instead of LAN-only, etc.) — this setup is single-learner (or single-household), local-first, by design on both forks.
