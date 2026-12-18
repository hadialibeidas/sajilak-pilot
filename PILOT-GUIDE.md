# SAJILAK pilot: publish and run it

This folder is ready to publish as an installable web app (PWA) for a small friends-and-family pilot.

## What changed for the pilot

| Area | What it does | Where |
|---|---|---|
| Real-data mode | Testers choose "Start my real record" at the end of onboarding (or in Settings). The fictional demo people, results and appointments are replaced by their own, empty record. | `own.js`, pilot block at the end of `app.js` |
| Consent screen | Explains on-device storage, backups, no medical advice, reminder limits. Must be ticked. | `#ownstart` |
| Editors | Health profile, allergies, conditions, operations, vaccines, emergency contact and notes (`#myprofile`); lab results (`#addlab`); appointments booked outside the app (`#addappt`, also used to edit). Readings, medicines and documents use the existing screens. | `app.js` pilot block |
| App PIN | Optional 4–12 digit PIN. When on, the saved state and uploaded files are encrypted (AES-GCM 256, key from PBKDF2-SHA-256, 310,000 rounds). Locks again after 5 minutes in the background. 5 wrong tries pause entry (30 s, then doubling). A forgotten PIN can only be fixed by erasing. | `own.js`, `#pinsetup` |
| Files | Uploaded photos and PDFs are stored in IndexedDB (`sajilak-files`). Before, they were lost on reload. | `own.js` (`SJ_FILES`) |
| Backup / restore | One `.json` file with everything, including files. On an installed iPhone app it opens the share sheet (Save to Files). | Settings → Your data |
| Feedback | Home → "Tell us what you think", or Settings → "Send pilot feedback" (`#feedback`): seven Yes/No questions and a comment, turned into one WhatsApp message in the app's language. Questions are in `fbQs` in `app.js`. Set your WhatsApp number or email in `pilot-config.js`; otherwise the phone's share sheet opens. | `pilot-config.js` |
| Installable app | `manifest.webmanifest`, icons, `sw.js` (offline, caches only app files, never health data). | root, `icons/` |
| Older iPhones | `app.compat.css` is a copy of `app.css` with CSS `light-dark()` replaced by variables (same rules, same order) (needs iOS 17.5+). `own.js` swaps it in automatically on older browsers. | `app.compat.css` |

## Before you publish

1. Open `pilot-config.js` and set `feedbackWhatsApp` or `feedbackEmail`. `feedbackWhatsApp` takes one or more numbers with optional names; with two or more, testers choose who to message. The repository is public, so the numbers are too.
2. If you changed `app.css`, rebuild the older-iPhone stylesheet:
   `pip install tinycss2` then `python3 tools/ld_fallback.py app.css app.compat.css`
3. Bump `VERSION` in `sw.js` (now `sajilak-pilot-3`; next `sajilak-pilot-4`) on every release, so phones fetch the new files.

## Publish on GitHub Pages (free)

1. Create a GitHub repository, for example `sajilak-pilot`. On the free plan it must be **public**: the code is visible, but no health data is ever in it (data stays on each tester's phone).
2. Upload the contents of this folder (not the folder itself) to the repository root. Include `.nojekyll`.
3. Repository → Settings → Pages → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)` → Save.
4. After a minute the app is at `https://<your-user>.github.io/sajilak-pilot/`.
5. Open it on your own phone first and run the checklist below.

If you would rather keep the code private, Netlify or Cloudflare Pages host the same folder from a private repository, also free.

`index.html` has `noindex` so search engines don't list it, but anyone with the link can open it.

## Tell testers exactly this

**iPhone (Safari):** open the link → Share button → "Add to Home Screen" → Add. Then open SAJILAK from the new icon and only enter data there. Data typed in a Safari tab stays in Safari and is not in the home-screen app.

**Android (Chrome):** open the link → menu ⋮ → "Install app" (or "Add to Home screen"). Open it from the icon.

Then: go through the welcome steps → "Start my real record" → read and tick the agreement → fill your profile → set an app PIN → Settings → "Save a backup" once a week.

## Pilot test checklist (do it yourself on one iPhone and one Android first)

- Install from the link, open from the icon, no browser bar shows.
- Start real record, fill profile, add a medicine, a lab result, an appointment, a blood-pressure reading, a photo.
- Close the app fully, reopen: everything is still there, the photo shows.
- Set a PIN, close, wait 6 minutes, reopen: the lock screen shows; wrong PIN is refused; right PIN opens.
- Save a backup, erase all data, restore the backup: everything returns.
- Airplane mode: the app still opens.
- Switch to English and back; try the largest text size.

## Known limits of this pilot

- Reminders appear only while the app is open. Real push reminders need a server (web push).
- No sync between devices, and family sharing doesn't work across phones yet. Both need the cloud version.
- Login and phone codes are still simulated (the code is 246810). In real-data mode the app PIN is the real protection.
- The doctor directory, booking, pharmacist, AI assistant and sign-language videos are still demos.
