# SAJILAK | سجلّك — Developer handoff

**For:** Hadi · **State as of:** 18 December 2026 · **Status:** working prototype, current and verified

This document describes the project as it is **now**. Earlier designs that were replaced (teal/coral palettes, old onboarding, and so on) are not described. Where old code is still present underneath, this document says so, so you don't mistake it for the live design.

---

## 0. Pilot update (18 December 2026)

The app now has a friends-and-family pilot layer. Read `PILOT-GUIDE.md` for publishing and tester instructions. In short:
- **Real-data mode** (`st.mode = 'own'`): `own.js` loads before `app.js` and replaces the demo collections with the person's own record (`st.own`). The pilot block at the end of `app.js` adds the editors, wrappers and backup.
- **Load order changed:** `index.html` loads `pilot-config.js → data.js → qr.js → own.js`; `own.js` loads `app.js` (after the PIN screen when a PIN is set).
- **App PIN** encrypts `sajilak.v1` (stored as `sajilak.v1.enc`) and uploaded files. `localStorage.getItem('sajilak.v1')` still works inside the app because `own.js` shims it.
- **New storage:** `sajilak.v1.enc`, `sajilak.ui` (language/theme only, for the lock screen), `sajilak.lock.fails`, IndexedDB `sajilak-files`. New state keys: `mode`, `own`, `consent`, `userVitals`, `lastBackup`.
- **New routes:** `ownstart myprofile addlab addappt pinsetup`.
- **Installable:** `manifest.webmanifest`, `sw.js`, `icons/`. Bump `VERSION` in `sw.js` on every release.
- **Older iPhones:** after editing `app.css`, run `python3 tools/ld_fallback.py app.css app.compat.css`.
- Some older statements in §10 were not accurate (overflow at 320 px with xxl text, invisible splash Skip button, Erase all data). See the audit report for what was found and fixed.

## 1. What SAJILAK is

A bilingual (**Arabic RTL** and **English LTR**) personal and family health-records app, built as a prototype.

What a person can do in it:
- See a health timeline, lab results with charts, medicines, doses and appointments.
- Find a doctor and book an appointment.
- Manage family members with consent-based sharing.
- Open an emergency card.
- Use a full accessibility settings centre and a sign-language video centre.
- Join a built-in private-beta / UX-research system.

**Every person, doctor, clinic, result and prescription is fictional** (`data.js`). There is no backend. Everything runs in the browser and saves to `localStorage` / `IndexedDB`.

**Not for medical use.** Do not put real patient data into it.

---

## 2. Run it on your machine (2 minutes)

There is no build step: plain HTML, CSS and JavaScript. You only need to serve the folder over `http://`, because opening `index.html` as a `file://` page breaks some features (IndexedDB video, clipboard, `crypto.subtle`).

Pick any one option, from inside the `sajilak` folder:

**Windows (included script, nothing to install):**
```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

**macOS / Linux / Windows with Python:**
```bash
python3 -m http.server 8765
```

**With Node:**
```bash
npx serve -l 8765 .
```

Then open **http://localhost:8765/**.

How it looks at different widths:
- **Below 760 px wide:** the app fills the screen, as on a phone.
- **760 px and wider:** a presentation layout. The app sits in a 430 px phone frame, with a side panel of links to the other pages.

To test as a phone, use the browser DevTools device mode (for example iPhone, 375 × 812).

**Reset to a fresh state:** DevTools → Application → Local Storage → delete the `sajilak.*` keys (or run `localStorage.clear()` in the console), then reload.

Internet is needed only for Google Fonts (IBM Plex Sans Arabic, Inter, Newsreader). Offline, the app still works with system fonts.

---

## 3. Files

| File | What it is | Edit it? |
|---|---|---|
| `index.html` | App shell: side panel (`.rail`), phone frame (`.device`), loads `data.js` → `qr.js` → `app.js`. | Rarely |
| `app.js` | **The whole app** (~2,820 lines): state, i18n, icons, router, every screen, every action, accessibility engine, sign-language centre, beta system. | Yes, main file |
| `app.css` | All styles (~1,600 lines), in layers; later blocks override earlier ones (see §7). | Yes |
| `data.js` | Fictional demo data (`window.SJ_DATA`). Dates are generated relative to *today*, so the demo always looks current. | Yes, to change demo content |
| `qr.js` | Self-contained QR-code generator (ISO/IEC 18004, byte mode, error-correction level M, versions 1–10). `QR.svg(text, label)`, `QR.matrix(text)`. Used for beta invitations. | No need |
| `serve.ps1` | Local server for Windows (above). | — |
| `qa.html` + `qa/*.jpg` | Design QA report (20 issues, all fixed) with before/after screenshots. | Update when you fix things |
| `beta.md` | Spec of the private-beta system: what is recorded, rules, what was tested, what needs a server. | Reference |
| `theme.html` | Colour system page (light/dark palette, live contrast ratios). | Reference |
| `mobile.html`, `medical.html`, `showcase.html` | Presentation pages that show the real app in `<iframe>`s (`index.html#route`). | Optional |
| `platform.html` | Accessibility platform build log. | Reference |
| `identity.html`, `brand.html`, `color.html` (+ `color-data.js`) | Brand identity / brand book / older colour study pages. | Reference only |
| `research.md` | Accessibility and competitor research notes. | Reference |
| `audit.js`, `sweep.js`, `qrtest.js` | **Dev-only test tools.** Not loaded by the app; see §10. | Keep, don't ship |
| `own.js`, `pilot-config.js`, `sw.js`, `manifest.webmanifest`, `icons/`, `app.compat.css`, `tools/ld_fallback.py`, `PILOT-GUIDE.md` | Pilot layer (see §0 and `PILOT-GUIDE.md`). | Yes |

---

## 4. How `app.js` works

### 4.1 One block, shared helpers

The whole file is wrapped in `{ … }`, so its `const`s are **not** global. You can't reach `st`, `S`, `R` and the others from the browser console. Use the DOM, or the test helpers in §10.

Core helpers (top of file):

| Helper | Purpose |
|---|---|
| `st` | App state (persisted). `save()` writes it to `localStorage['sajilak.v1']`. |
| `S` | Demo data (`window.SJ_DATA`). |
| `T(ar, en)` | Pick a string by current language. **Every visible string goes through `T()`.** |
| `L(obj)` | Pick `{ar, en}` from data objects. |
| `N(n)` / `fd(ts)` / `ft(ts)` | Number / date / time formatting with `Intl` (respects the Latin or Arabic-Indic digits setting). |
| `arN(n, one, two, few, many, zero)` / `enN(n, one, many)` | Correct Arabic and English plurals (Arabic has different forms for 0, 1, 2, 3–10 and 11+). **Always use these for counts.** |
| `esc(v)` | HTML-escape. **Escape everything that comes from data or user input.** |
| `I(name)` | Inline SVG icon. Available names: `home records pill care family bell search chev back plus camera upload share lock shield check x clock chart flask image sparkle mic speaker sliders help phone pulse drop wind scale steps pin truck store cal edit trash eye key finger globe info alert history visit rx xray copy send person logout text contrast repeat moon sun card grid hr gear hand ear play pause`. |
| `CHEV` | The direction-aware "go forward" chevron. |
| `row(href, icon, colour, title, meta)` | Standard list row. |
| `toast(msg)` · `sheet(html)` · `confirmSheet(…)` · `closeSheet()` | Feedback and bottom sheets. Sheets are `role=dialog`, focus moves in and back out. |
| `go('route-param')` | Navigate. |

### 4.2 Router

Hash routes: `#base-param`, for example `#lab-l1`, `#doctor-d2`, `#btester-T-ABC123`. `route()` splits at the **first** dash.

Each screen is a function on `R`:

```js
R.example = param => ({
  title: T('عنوان', 'Title'),   // h1 (inserted as HTML: escape data!)
  sub: T('…', '…'),             // optional subtitle
  back: 1,                      // show back button
  tab: 'home',                  // which bottom tab is active
  noTab: true,                  // hide bottom tabs
  actions: `<button class="ib" …>`, // header buttons
  body: `…html…`,
  after: () => { /* runs after render, e.g. charts */ }
});
```

**Layering pattern:** later sections wrap earlier screens instead of editing them:

```js
const old = R.prefs;
R.prefs = () => { const v = old(); v.body += '…'; return v; };
```

Several screens (`home`, `prefs`, `health`, `welcome`, `login`, `access`) are wrapped this way. **The last definition in the file wins.** Search for `R.home =` and read the *last* one first.

Routes available before onboarding is finished are listed in `OB` (an array). Add a route there if it must work for a signed-out person.

**Routes:**
- **Onboarding:** `splash welcome intro phone otp secure setup access login quick experience register recover basics done`
- **Main tabs:** `home records meds care family`
- **Health:** `health vital insights history profile rec labs lab upload heart body stats`
- **Medicines:** `med reminders rx scan addmed pharmacist schedule`
- **Care:** `find map doctor book booked appts appt visits`
- **Family:** `emergency member person perms addmember`
- **Other:** `ai notifs privacy prefs appearance profiles assist help search`
- **Sign language:** `sign signv signadmin signedit`
- **Beta:** `beta btester bjourney bpage btask bbug join`
- **Errors:** `notfound`

### 4.3 Actions

Buttons carry `data-act="name"` (plus optional `data-id`, `data-k`, `data-v`). One delegated click listener calls `A[name](el.dataset)`. To add an action: `Object.assign(A, { myAction: d => { … save(); render(); } })`.

### 4.4 State (`localStorage['sajilak.v1']`)

Defaults live in `DEF`:
- **Display:** `lang` (`ar`|`en`), `theme` (`light`|`dark`|`system`), `text` (`m`|`l`|`xl`|`xxl`), `contrast`, `motion`, `digits` (`latn`|`arab`).
- **Account:** `onboarded`, `account`.
- **Health:** `active` (whose profile is viewed), `doses`, `apptOv`, `newAppts`, `userMeds`, `userDocs`, `stopped`, `times`.
- **Sharing:** `shares`, `requests`, `perms`.
- **Other:** `reviews`, `invites`, `ai`, and the accessibility keys (profiles, fonts, spacing, speech, reading ruler and others).

Short-lived flow values use `sessionStorage` keys starting `sj.`.

### 4.5 Rendering

`render()` builds the header, body and tab bar into `.device`. It also:
- sets `<html lang dir>` and the `data-theme`, `data-text`, `data-contrast` and `data-palette` attributes;
- moves focus to the `h1`;
- announces the screen title to screen readers;
- translates the side panel (`railLang()`).

**Never** set `lang` or `dir` by hand inside a screen. Use `T()` and logical CSS (`inset-inline-start`, `padding-inline`, `margin-inline`).

### 4.6 Claude runtime (optional AI features)

When the app runs inside Claude (as an artifact), `window.claude.use('sample'|'tts'|'dictation')` may provide AI text, speech and dictation; see `cap` near line 125.
- **Locally there is no `window.claude`:** those buttons hide themselves, and **everything else works**.
- AI output is only ever **JSON mapped onto allow-listed components and settings**. The app never runs generated code.
- Keep that rule if you add AI features.

---

## 5. Main features (current)

1. **Onboarding:** welcome → optional accessibility quick setup → choose experience → register or log in (simulated phone code; no real SMS) → basic profile → done. Every accessibility option is optional and reversible, and **nobody is asked about a disability**.
2. **My health (home):** next step / dose card, today's doses, emergency card, medical history, recent records, readings & body links.
3. **Records:**
   - Timeline by year, with search, sort and type filters.
   - Shortcut tiles to history, allergies, vaccines, labs, prescriptions and documents.
   - Lab detail with charts; document upload (stored in this browser).
4. **Health support (الدعم الصحي):** the user chose this name for the Medicines tab; keep it.
   - Medicines, dose logging (taken / snooze / missed), reminders and a weekly schedule.
   - Statistics with patterned bars, so information is never shown by colour alone.
   - A simulated pack scanner and a pharmacist page. **Not a pharmacy marketplace; don't turn it into one.**
5. **Appointments:** find a doctor (list and illustrative map; location is simulated, no GPS), doctor profile, booking, confirmation, reschedule and cancel.
6. **Family:** profiles of people you care for, with **per-scope consent** (what each person shares), an emergency card for each, and a permissions screen.
7. **Readings dashboard / heart / body:** vitals with charts, heart overview, and a body map with tappable condition points (44 px hit areas).
8. **Accessibility settings centre:**
   - **Reading and text:** text size up to xxl, contrast, reduced motion, reading-font options (Atkinson Hyperlegible + Noto Sans Arabic, Lexend, OpenDyslexic; loaded only when chosen), letter / line / word spacing, reading ruler, text-to-speech with highlighted reading position.
   - **Vision and colour:** colour-vision profiles that add patterns, underlines and labels.
   - **Interaction and layout:** larger touch targets, simplified home, keyboard shortcuts (Alt+Shift, chosen by physical key so they also work on Arabic keyboards).
   - **Saved profiles:** named profiles you can save and switch between.
9. **Accessibility assistant:** natural-language requests ("make everything bigger") mapped by deterministic rules (and optionally Claude) to allow-listed setting changes, with a confirmation and an undo.
10. **Sign-language video centre:**
    - A library and player with captions, transcripts, speed control and full screen.
    - An admin with a human review workflow; nothing is published unless a person approves it.
    - Each video carries its sign language explicitly (for example Jordanian Sign Language vs ASL); they are never treated as interchangeable.
    - Videos are stored in IndexedDB on this device. **No real sign-language videos are bundled.**
11. **Private beta & UX research:** see §8.

---

## 6. Design system (live)

The palette is called **`sj`** in code and is the only one in use. Its style is a soft blue reference: light grey background, white cards, one blue accent.

| Token | Light | Dark | Use |
|---|---|---|---|
| Background | `#F5F6F8` | `#0F141B` | Page |
| Surface | `#FFFFFF` | `#18202A` | Cards, sheets |
| Text | `#20242B` | `#F3F5F8` | Body text |
| Secondary text | `#5F646D` | `#A9B0BA` | Meta (passes 4.5:1) |
| Brand / link / focus | `#2867C0` | `#7FB2F2` | Links, focus ring, active tab |
| Accent | `#438FEA` | `#438FEA` | Charts, decorative accent, never body text on white |
| Accent soft | `#EAF2FD` | `#1C2E45` | Selected chips, info notes |
| Button fill | `#2B74D2` | `#438FEA` | Primary buttons |
| Grey `#92969D` | 3:1 only | — | Large decorative elements only, **never text** |

Use the CSS variables (`--primary`, `--ink`, `--ink-2`, `--surface`, `--surface-2`, `--line`, `--bg`, `--shadow`, `--fs`), never raw hex. Colours use `light-dark()`, so dark mode is automatic.

**Fonts:**
- **Arabic:** `"IBM Plex Sans Arabic"`.
- **Latin and numbers:** `"Helvetica Neue"` → `"Inter"` → Arial.
- Don't add plain `Helvetica` to font stacks: Windows maps it to Arial.

**Type scale** (px; always multiplied by `var(--fs)` so the text-size setting works):
- Sizes: 11, 12, 14, 16, 19, 24, 30, 40.
- Classes: `.t-display` 40, `.t-stat` 30, `.t-h` 24, `.t-sub` 19, `.t-lead` 16.
- Weights: 400, 500, 600 (700 for big numbers only).

**Radius:** 8 (pills / badges), 12 (buttons, inputs, chips, icon tiles), 14 (notes, tiles), 20 (cards), round icon buttons.

**Touch targets:** 44 px minimum for every control (chips, `.btn.sm`, segmented buttons, selects). The "larger targets" setting raises them to 56.

**Components to reuse:** `.card`, `.list` > `.row`, `.btn.primary|ghost|danger|sm`, `.ib` (icon button), `.chip[aria-pressed]` (filters / toggles only), `.recidx` (navigation tiles), `.pill.{green|amber|red|blue|grey|violet}`, `.note`, `.seg`, `.switch`, `.input`, `.kv` (definition list), `.rf-stats` (stat row), `.empty` (empty state).

### Rules (from QA; keep them)
- **Never show meaning by colour alone.** Add an icon, text, pattern or underline.
- Every control has an accessible name, and every icon-only button has an `aria-label`.
- Heading order is h1 → h2 → h3, with no skipped levels.
- Wrap Latin values inside Arabic text in `<bdi dir="ltr">` (blood type `O+`, IDs, codes).
- Separators follow the language: `T('، ', ', ')`.
- Wrap user-typed text with `<bdi>` or `dir="auto"`.
- Counts use `arN` / `enN`.
- Visible focus ring everywhere (`:focus-visible`, blue `#2867C0`).
- Reduced motion is respected.
- Test with: Arabic and English, light and dark, phone 375 and 320 widths, and text size xxl.

---

## 7. `app.css` structure

The CSS is written in **layers, top to bottom**. Later blocks deliberately override earlier ones, so read from the bottom up when something looks wrong. Section headers (search `v8 ·`, `v9 ·` and so on):

| Lines (approx.) | Block | Note |
|---|---|---|
| 1–1025 | Base components, layout, tab bar, sheets, charts | Foundation |
| ~1026 | v8 `care` palette | **Legacy**, not active (palette is `sj`) |
| ~1095 | v9 accessibility onboarding & personalisation | Live |
| ~1172 | v10 `sj` identity | Live, partly overridden by v13 |
| ~1256 | v11 accessibility platform | Live |
| ~1334 | v12 medical dashboard / heart / body | Live |
| ~1406 | v13 reference style (soft blue, all screens) | **Current look** |
| ~1536 | v14 design QA fixes | Live |
| ~1563 | v15 private beta (`.bt-*`) | Live |
| ~1593 | v16 QA round 2 | Live, last word |

When you add styles, **append a new block at the end** (`v17 · …`) rather than editing deep inside older blocks. That keeps the override order predictable.

---

## 8. Private beta & UX research (built in)

Entry: **Settings → For the team → Beta testing admin.** On first open you create an admin PIN (6–12 digits; stored as a PBKDF2 hash; locks for 30 s after 5 wrong tries).

- **Flow:** add tester → gets **Tester ID** (`T-XXXXXX`) + **one-time invitation link and QR code** (expires in 3, 7 or 14 days; only a SHA-256 hash is kept after use) → tester opens `#join-<token>`, sees what is and isn't recorded, agrees (activity recording is a separate optional tick) → a **"Beta" button** appears for them: try tasks, report a problem, share an idea, pause recording, leave (with or without deleting their data).
- **Recorded:** screens viewed and time spent, button presses (by internal action name), errors, rejected forms, real dead/rage taps (`isTrusted` only), quick returns, task attempts, feedback.
- **Never recorded:** typed text, health records or readings, medicine names, location.
- **Team dashboard (10 sections):** overview, testers, invitations & QR, user journey, behaviour analytics, usability testing (editable tasks with success rules), feedback & bugs (statuses + team notes), insights (fixed rules with evidence, no guessing), reports & exports (pseudonymised JSON/CSV by default), privacy & settings (master switch, retention, audit log, erase all).
- **Storage:** `localStorage['sajilak.beta.v1']` (all beta data) and `localStorage['sajilak.beta.me']` (which tester this device is); admin unlock in `sessionStorage['sajilak.beta.admin']`.
- **Limitation:** this is a **single-device prototype**: the tester must accept the invitation in the same browser. Real remote testing needs a backend (see §11). Full spec in `beta.md`.

---

## 9. How to add things

**A new screen:**
```js
R.myscreen = id => ({ title: T('شاشتي', 'My screen'), back: 1, tab: 'home', body: `
  <div class="card"><p>${T('مرحباً', 'Hello')} ${esc(L(S.people[0].name))}</p></div>` });
// link to it: <a href="#myscreen-123">…</a>
```
Put it **before** the final `render();` call at the end of `app.js`.

**A new action:** `Object.assign(A, { hello: d => toast(T('تم', 'Done')) });` and `<button class="btn primary" data-act="hello">…</button>`.

**New demo data:** add to the right array in `data.js` (each text field `{ ar, en }`), and add it to the `return { … }` at the bottom if it's a new collection.

**A new bottom tab:** edit `TABS` (keep 5 tabs max on phones).

**A new string:** always `T('عربي', 'English')`. Never hard-code one language.

**A new beta task:** do it in the dashboard (Usability testing → New task), no code needed.

---

## 10. Testing tools (dev only)

Load them from the browser console while the app is open at localhost:

```js
for (const f of ['audit.js','sweep.js']) await new Promise(r => { const s = document.createElement('script'); s.src = f; s.onload = r; document.body.append(s); });
```

- **`await __audit(['home','records','meds'])`**: per route, checks overflow, clipped text, missing accessible names, duplicate IDs, heading skips, Arabic-in-English and Arabic-Indic digits, and touch targets under 24 and 44 px. Summarise with `__summ(result)`.
- **`await __sweep(['home','records'])`**: WCAG contrast of every visible text against its real background. `[]` means no failures.
- **`__act({act:'lang', v:'en'})`**, **`__act({act:'prefLive', k:'theme', v:'dark'})`**, **`__act({act:'prefLive', k:'text', v:'xxl'})`**: switch language, theme and text size from the console.
- **`qrtest.js`**: `__qrtest(['text', …])` decodes `QR.matrix()` output with an independent decoder (format bits, Reed–Solomon, byte mode). Expect `ok: true` for every entry.
- Re-inject the scripts after every page reload.

**Current verified status (18 Dec 2026, Chromium on Windows):**
- **Automated checks:** 0 contrast failures in either language or theme, no clipped text or overflow at 320 px and at xxl, all 20 QA issues fixed.
- **Beta system:** checked end to end (invite, QR decode, join, tasks, feedback, revoke, leave and delete, exports, PIN lockout, and code-injection attempts blocked).
- **Not yet tested:** real devices (iOS, Android), screen readers (VoiceOver, TalkBack, NVDA), Safari and Firefox, and real users.

---

## 11. Not built yet / needs infrastructure

1. **Backend + database** (for example Supabase or Postgres with row-level security): real accounts, multi-device sync, and remote beta testing.
2. **Real authentication:** login and phone codes are simulated today.
3. **Sending invitations / notifications:** needs an email or SMS provider, and the owner's approval.
4. **Real sign-language content:** recorded and reviewed by qualified interpreters, per sign language.
5. **Legal / privacy review:** consent forms, data-retention policy, and health-data regulations before any real users.
6. **Security review** before any launch.

None of these are connected. Nothing costs money. Nothing is public.

---

## 12. Rules of the project (from the owner; please keep)

- This is an **existing app**: extend it, don't rebuild it. Keep working features.
- Keep the **brand, typography, palette and design direction**. Fix inconsistencies; don't redesign without a reason.
- **Never** fabricate test results, analytics, tester activity, research or AI insights. Label simulations as simulations.
- **Never** use real patient information.
- **Never** run generated code. AI may only choose from allow-listed components and settings.
- **Never** show critical information by colour alone.
- **Never** force anyone to state a disability or medical information to use accessibility features.
- Sign languages are **not interchangeable**. Automatic sign translation is not trusted without human review.
- Don't turn SAJILAK into a **pharmacy marketplace**.
- Don't claim the app is "fully accessible" from automated tests alone.
- Don't publish publicly, spend money or connect external services without the owner's authorisation.
