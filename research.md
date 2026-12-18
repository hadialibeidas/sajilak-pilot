# SAJILAK (سجّلك): Accessibility Research Report

*Scope: a bilingual Arabic/English (RTL/LTR) personal and family health-records web app prototype for Jordan. Research compiled 18 Dec 2026. Each factual claim has its source URL next to it. Anything I could not confirm is marked **not verified**.*

---

## 1. Standards

### 1.1 WCAG 2.2: the criteria that matter most here
WCAG 2.2 adds 9 success criteria and removes 4.1.1 Parsing as obsolete (https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/).

| SC | Level | What it requires | Relevance to SAJILAK |
|---|---|---|---|
| 2.4.11 Focus Not Obscured (Min) | AA | Content the site adds must not fully cover a focused element | The floating read-aloud button, sticky headers and one-handed bottom bars must not hide the focused element |
| 2.5.7 Dragging Movements | AA | Every drag action needs a single-pointer alternative | Sliders for text size and speech rate, reorderable family members, and the reading ruler need +/- buttons or tap alternatives |
| 2.5.8 Target Size (Min) | AA | At least 24×24 CSS px, with exceptions for spacing, an equivalent control, inline text and others | SAJILAK's 56px large-target mode goes well beyond this. The default mode still has to meet 24px |
| 3.2.6 Consistent Help | A | Help that repeats across pages stays in the same relative order | The assistant entry point and the "contact clinic" link must not move around |
| 3.3.7 Redundant Entry | A | Information already entered is auto-filled or offered for selection | Re-entering family member details, national ID fields and booking details |
| 3.3.8 Accessible Authentication (Min) | AA | No cognitive-function test (memorising, puzzles, transcribing) unless an alternative exists | Allow paste and password managers. Avoid CAPTCHA-only login |

All of the above: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/

Long-standing criteria that also apply (https://www.w3.org/TR/WCAG22/):
- **1.4.12 Text Spacing (AA):** content must survive these user overrides: line height 1.5×, paragraph spacing 2×, letter spacing 0.12× and word spacing 0.16× the font size. SAJILAK's planned letter and paragraph spacing controls should be tested at these values in Arabic too. Connected Arabic script is easily broken by letter-spacing; that point is my engineering inference and is **not verified** by a source.
- **1.4.1 Use of Color (A):** colour must not be the only visual way to convey information.
- **1.4.3 Contrast (AA):** text needs 4.5:1, and large text needs 3:1.
- **1.4.11 Non-text Contrast (AA):** UI components, their states and required graphics need 3:1.
- **1.2.2 Captions, prerecorded (A)** and **1.2.4 Captions, live (AA)**. **1.2.5 Audio Description, prerecorded (AA)**. **1.2.6 Sign Language, prerecorded, is AAA**: it is not required for AA, but it is the right target for a sign-language video centre.
- **2.5.3 Label in Name (A):** the accessible name must contain the visible label text (see §2.2).

### 1.2 WAI-ARIA Authoring Practices basics
Source: https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/
- "No ARIA is better than bad ARIA". Incorrect roles mislead screen-reader users.
- A role is a promise. `role="button"` on a `div` gives no keyboard behaviour, so the author must script it. Prefer native `<button>`, `<input>` and `<dialog>`.
- Test every browser and assistive-technology pairing. The APG does not yet say which patterns work on touch.

### 1.3 Design principles (one or two lines each)
- **Microsoft Inclusive Design** has three principles: *Recognize exclusion*, *Learn from diversity*, *Solve for one, extend to many* (https://inclusive.microsoft.design/). Its "Persona Spectrum" links permanent, temporary and situational limitations. For example, design for someone with one arm also helps a person with a wrist injury or a parent holding an infant (https://learn.microsoft.com/en-us/training/modules/inclusive-design-principles/3-inclusive-design-principles). This applies directly to SAJILAK's one-handed mode. Microsoft also describes a "Persona Network" of family and carers, which matches the family-records model.
- **Universal Design: the 7 principles** from NC State: equitable use, flexibility in use, simple and intuitive use, perceptible information, tolerance for error, low physical effort, size and space for approach and use (https://ergo.human.cornell.edu/univdesign/principles.html; centre status: https://design.ncsu.edu/?p=32673).

---

## 2. Assistive technology

### 2.1 Screen readers and Arabic
- **VoiceOver:** Apple lists Arabic among VoiceOver languages (https://support.apple.com/en-au/111748). Users have reported a macOS bug where individual Arabic letters were mispronounced, still present in macOS 14 (https://applevis.com/comment/160279).
- **Diacritics:** written Arabic usually omits short-vowel diacritics, so TTS has to infer them. Microsoft reported that a fine-tuned diacritic model cut word-level pronunciation errors by 78% (https://techcommunity.microsoft.com/blog/azure-ai-services-blog/-/4360306). Third-party Arabic voices such as Fasih add automatic diacritisation for VoiceOver (https://www.applevis.com/apps/ios/utilities/fasih-arabic-voices).
- **TalkBack:** Google's TalkBack language list includes Arabic (https://support.google.com/accessibility/android/answer/11101402?hl=en).
- **NVDA:** ships with eSpeak NG, which supports more than 120 languages including Arabic (https://github.com/nvaccess/nvda/wiki/ExtraVoices; https://en.wikipedia.org/wiki/ESpeak). The quality of eSpeak's Arabic diacritisation is **not verified**.
- **JAWS Arabic support:** **not verified**.
- **What this means for SAJILAK:** set `lang="ar"`/`lang="en"` and `dir` on every mixed-language fragment, such as English drug names inside Arabic text. Consider vocalising critical medical terms, and test with real Arabic screen-reader users.

### 2.2 Voice control and Label in Name (2.5.3)
- Speech-input users activate a control by speaking its visible label. If the accessible name differs, commands such as "click Save" fail, and hidden names can be triggered by accident (https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html).
- **Android Voice Access:** Google's help page lists English, Spanish, German, Italian, French, Portuguese and Japanese. **Arabic is not listed** (https://support.google.com/accessibility/android/answer/6151848?hl=en).
- **iOS Voice Control:** Apple's support page mentions Siri recognition "for U.S. English only" in the passage retrieved (https://support.apple.com/en-us/111778). Arabic availability is **not verified**.
- **What this means for SAJILAK:** Arabic-speaking voice-control users may run these tools in English. Keep icon-only buttons rare, start each `aria-label` with the visible text, and consider bilingual visible labels on key actions.

### 2.3 Web Speech API limits
- **SpeechRecognition:** caniuse shows Chrome and Safari with partial support, Edge not supported, and Firefox disabled by default (https://caniuse.com/speech-recognition). MDN says the browser may use a remote service or the device, and errors include `language-not-supported` (https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API). Because recognition may run on a remote server, health dictation raises privacy questions.
- **SpeechSynthesis:** `getVoices()` returns the voices on the current device (https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices). Readium's survey found:
  - Chrome desktop's preloaded voices need online access.
  - Firefox ships no voices of its own.
  - Safari hides downloadable voices.
  - Windows natural voices do not appear in Chrome or Firefox.

  (https://readium.org/speech/docs/WebSpeech.html)
- **Arabic voices:** no source documents default Arabic voice availability per browser. A developer reported `ar-SA` missing from Chrome's voice list (https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/questions/27702842/html5-speech-synthesis-api-voice-languages-support). SAJILAK should detect this and fall back to its runtime TTS, telling the user clearly when no Arabic voice is available.

---

## 3. Colour vision deficiency (CVD)

**Types**
- Protanopia: no functional red (L) cones.
- Deuteranopia: no functional green (M) cones.
- Tritanopia: no functional blue (S) cones.

Source: https://pressbooks.cuny.edu/sensationandperception/chapter/tri-chromatic-vs-color-opponent-processing/

**Prevalence**
- Congenital CVD affects up to about 8% of males and 0.5% of females (https://www.nature.com/articles/eye2009251?free=2). In European Caucasians, red-green deficiency is about 8% of men and 0.4% of women (https://pubmed.ncbi.nlm.nih.gov/22472762/).
- A 2025 global meta-analysis of children found 4.38% of males and 0.64% of females, so rates vary by region (https://pubmed.ncbi.nlm.nih.gov/40769301/). I found no Jordan-specific figure (**not verified**).
- Tritan defects are rare, and published estimates vary between sources.
- Complete achromatopsia (rod monochromacy) affects about 1 in 30,000 people (https://medlineplus.gov/genetics/condition/achromatopsia; https://eyewiki.aao.org/Achromatopsia).

**Design implications**
- Never rely on colour alone, in line with WCAG 1.4.1 (https://www.w3.org/TR/WCAG22/).
- Pair the colour of lab-result status (normal/high/low) with an icon, a text label and a shape or pattern.
- Charts should use direct labels and dash or marker styles.
- An achromat profile has to work at luminance contrast alone, so test in greyscale.
- A single green-to-blue swap helps deutan users most. Tritan users need a different palette.

---

## 4. Dyslexia

### 4.1 Dyslexia fonts vs spacing: what controlled studies found
- **OpenDyslexic:** in a study of 12 children with dyslexia, it produced no improvement in reading rate or accuracy compared with Arial and Times New Roman (https://pmc.ncbi.nlm.nih.gov/articles/PMC5629233).
- **Dyslexie:** among 170 children with dyslexia, text in Dyslexie was not read faster or more accurately than Arial. Most children preferred Arial (https://pmc.ncbi.nlm.nih.gov/articles/PMC5934461).
- **What drives any benefit:** Marinus et al. found that any benefit of Dyslexie came from its spacing settings, not its letter shapes (https://pubmed.ncbi.nlm.nih.gov/27194598/).
- **Letter spacing:** extra-large letter spacing improved reading accuracy and speed in Italian and French children with dyslexia. The study attributes this to reduced crowding (https://pubmed.ncbi.nlm.nih.gov/22665803/). Later replication was partial.
- **2026 meta-analysis:** dyslexia-friendly fonts showed no consistent effect on reading speed or accuracy (https://strathprints.strath.ac.uk/97732/1/Azzarello-etal-AD-2026-Does-font-improve-reading-in-dyslexic-children-meta-analysis.pdf). I confirmed this conclusion only through search summaries.
- **Implication for SAJILAK:** offer font choice as a preference, not as a treatment. Invest in letter, word and line spacing controls.

### 4.2 Style guidance (British Dyslexia Association and related)
- The BDA publishes a Dyslexia Style Guide (2023 edition). I could not fetch the full current PDF (https://www.bdadyslexia.org.uk/advice/educators/teaching-for-neurodiversity/creating-dyslexia-friendly-resources — page returned 404 at time of check).
- Secondary summaries of the 2018 BDA guide give these recommendations (https://theaccessofficer.n-somerset.gov.uk/2019/08/01/dyslexia-style-guide-2018):
  - 12–14 pt body text
  - dark (not black) text on a light (not white), single-colour background
  - short paragraphs and active voice
- Dyslexia Scotland recommends 1.5× line spacing and cream rather than white. It also says no single font suits everyone, so readers should be offered choices (https://dyslexiascotland.org.uk/dyslexia-friendly-typed-formats).

### 4.3 Reading rulers and line focus
- **Digital reading rulers:** a CHI 2023 study tested four ruler designs with 91 readers with dyslexia and 86 without (https://research.adobe.com/publication/digital-reading-rulers-evaluating-inclusively-designed-rulers-for-readers-with-dyslexia-and-without).
  - Many readers benefited, and readers with dyslexia gained the most.
  - No single design was preferred by everyone, so SAJILAK should offer several styles.
- **Physical rulers:** evidence for physical line-focus rulers is **not verified**.

### 4.4 Arabic dyslexia
- Vowelisation (diacritics) plays a key role in reading for Arabic-speaking children with dyslexia. Diglossia (spoken vs standard Arabic) also affects reading (https://link.springer.com/10.1007/s11145-016-9713-1).
- Diacritics help phonological decoding but add visual complexity (https://www.uv.es/psicologica/articulos2.14/5ABULEIL.pdf).
- **Implication for SAJILAK:** consider an optional "show diacritics on key terms" setting. Do not add letter-spacing to Arabic, because it breaks letter joining (engineering inference). Use word spacing and line height instead.

---

## 5. Older adults

- **W3C WAI (https://www.w3.org/WAI/older-users/):** age brings reduced contrast sensitivity and near focus, reduced dexterity, hearing loss, and reduced short-term memory and attention. WAI recommends following WCAG and including older users in testing.
- **NN/g (Kane, 2019):** small buttons, links and text are common problems for older users. Older users make more mistakes, so designs should accept varied input formats and give clear, easy-to-fix error messages. Website-use ability declines about 0.8% per year between ages 25 and 60 (https://www.nngroup.com/articles/usability-for-senior-citizens/).
- **NN/g on text size:** default fonts should be at least 12 pt, and all sites should let users enlarge text (https://www.nngroup.com/articles/usability-seniors-improvements/).
- **Platform target sizes:** Material guidance calls for 48×48 dp targets with 8 dp spacing (https://support.google.com/accessibility/android/answer/7101858). Apple's 44 pt figure is cited widely, but I confirmed it only through secondary sources (https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/).
- **Confirmation:** NN/g's 2019 article does not cover confirmation dialogs directly (**not verified**). WCAG's error-prevention criteria are the safer basis.

---

## 6. Deaf and hard-of-hearing users, and sign language

- **Sign languages are distinct languages.** Jordanian Sign Language (LIU) has multiple dialects and no standard form. It is often classed within Levantine Arabic Sign Language (https://en.wikipedia.org/wiki/Levantine_Arabic_Sign_Language).
- **Arab sign languages are not one language.** A lexical comparison found that sign languages in the Arab world are varied and unlikely to be related (https://crl.ucsd.edu/newsletter/19-1/). Glottolog reports a contested "Arab Sign family" (https://glottolog.org/resource/languoid/id/jord1238). A pan-Arab unified sign language met wide resistance, because Deaf viewers said they could not understand it (https://www.cambridge.org/core/books/sign-languages/sign-languages-in-the-arab-world/ED68813275B115798E8E6533801A3F04). The WFD has issued a statement on unification (https://wfdeaf.org/wp-content/uploads/Statement-on-the-Unification-of-Arab-Sign-Languages-FINAL-091.pdf). SAJILAK should use LIU signed by Jordanian Deaf signers or interpreters, not a "unified Arabic" sign language.
- **Signing avatars:** the WFD and WASLI "caution against the use of signing avatars as a replacement for human signers" (https://wasli.org/news/wfd-wasli-statement-use-signing-avatars/). They cite gaps in linguistic quality and cultural appropriateness, especially for live, complex or important information (https://wfdeaf.org/wp-content/uploads/WFD-and-WASLI-Statement-on-Avatar-FINAL-14032018-Updated-14042018.pdf). Health information falls in that high-stakes category.
- **Captions vs sign language:** captions (WCAG 1.2.2/1.2.4) serve people who read the written language. Sign language (1.2.6, AAA) serves people whose first language is signed. Provide both.
- **Human review:** every sign-language video should be produced or approved by qualified interpreters and Deaf reviewers. This follows the WFD/WASLI position.
- **Able Player** (https://ableplayer.github.io/ableplayer/) shows what an accessible player looks like:
  - WebVTT captions with customisable styling
  - an interactive transcript you can click to seek
  - a movable, resizable sign-language window (not on iOS)
  - text-based audio description
  - playback speed control
  - full keyboard control

---

## 7. Competitor and reference analysis

| Product | Strongest verified accessibility features | Lesson for SAJILAK |
|---|---|---|
| **Microsoft Immersive Reader** | Line Focus (1, 3 or 5 lines), text spacing, syllables, Read Aloud with word highlighting and adjustable voice and speed, Picture Dictionary (https://support.microsoft.com/accessibility/word/use-immersive-reader-in-word) | Make read-aloud highlight each word. Let line focus show 1, 3 or 5 lines. Consider pictures for medical terms |
| **Apple Assistive Access** | High-contrast buttons, large text labels, visual alternatives to text. Choice of grid or row layout. A trusted supporter can set it up (https://developer.apple.com/documentation/accessibility/assistive-access.md; https://apple.com/accessibility/cognitive) | Add a family-carer setup flow for the simplified interface and senior preset. Offer grid vs list layouts |
| **Android Accessibility Suite / Voice Access** | Accessibility Menu, Select to Speak, Switch Access, TalkBack (https://support.google.com/accessibility/android/answer/16323943?hl=en). Voice Access works by spoken commands (https://support.google.com/accessibility/android/answer/6151848?hl=en) | Support switch and keyboard-only use. Add "select to speak" (read the selected element) to the read-aloud button |
| **Be My Eyes** | Sighted volunteers in 185+ languages, matched to the user's language. Be My AI image descriptions with follow-up chat (https://support.bemyeyes.com/hc/en-us/articles/360005528557-Getting-started-with-Be-My-Eyes) | Combine AI with a human: route uncertain assistant answers to a human, and match the user's language |
| **Hand Talk** | 3D avatar (Hugo) signs text and audio in ASL, BSL and Libras. Signing speed control and avatar rotation (https://play.google.com/store/apps/details?id=br.com.handtalk) | Copy the speed control and replay. Do **not** use an avatar for clinical content (WFD/WASLI). No LIU support was found |
| **Helperbird** | Dyslexia fonts, reading ruler, colour overlay, text-to-speech, spacing customisation, reading mode (https://www.helperbird.com/) | Bundle these as a "reading toolkit" profile. A colour overlay is cheap to add |
| **BeeLine Reader** | Colour gradient that guides the eye across lines. Independent evidence is mixed, and some beginning readers read more slowly (https://www.universiteitleiden.nl/en/research/research-output/social-and-behavioural-sciences/digital-reading-applications-bring-color-to-reading) | Treat it as optional and experimental, not a default. Never rely on colour alone |
| **Epic MyChart** | Epic targets WCAG 2.1 AA (https://www.southcoast.org/accessibility-statement/). Supports VoiceOver, TalkBack, JAWS and NVDA, with exceptions: screen readers cannot sign forms, and login and scheduling have exceptions (https://callen-lorde.org/graphics/2026/08/508_OCHIN-Screen-Reader-Details.pdf) | Fill the gaps MyChart has: make form signing, booking and authentication fully screen-reader accessible. Publish an accessibility statement |

Medisafe's App Store listing declares no accessibility features (https://apps.apple.com/app/id573916946). Its user reviews on VoiceOver conflict, so I left it out.

---

## 8. Feature gap analysis

| Need / feature | SAJILAK status | Gap | Priority | Reason |
|---|---|---|---|---|
| WCAG 2.2 AA conformance audit (2.4.11, 2.5.7, 2.5.8, 3.3.7, 3.3.8) | Not stated | Yes | **High** | This is the legal and ethical baseline. The floating button risks failing 2.4.11 |
| Text Spacing 1.4.12 robustness, including Arabic | Partial (dyslexia spacing, line spacing); letter and paragraph spacing planned | Partial | **High** | Must survive WCAG override values without breaking Arabic joining |
| CVD support | Single green-to-blue swap; full protan, deutan, tritan and achromat profiles planned | Partial | **High** | A single swap leaves tritan and achromat users out. Charts and lab statuses need non-colour cues |
| Non-colour status encoding (icons and labels on results) | Not stated | Likely | **High** | WCAG 1.4.1 requires it whatever the CVD mode |
| Arabic TTS fallback and voice detection | Read-aloud uses speechSynthesis or runtime TTS | Partial | **High** | Arabic voices vary by OS and browser. Users need to be told when none is available |
| Voice and speech-rate settings | Planned | Planned | Medium | Immersive Reader and Able Player both offer speed control |
| Word-by-word highlight during read-aloud | Not stated | Yes | Medium | Proven pattern in Immersive Reader that helps both dyslexic and low-vision users |
| Reading ruler and line highlight | Planned | Planned | Medium | CHI 2023 evidence supports it. Offer several styles |
| Font family choice | Planned | Planned | Low | Evidence for dyslexia fonts is weak, so offer it as a preference only |
| Label in Name / voice-control readiness | Not stated | Likely | **High** | Level A. Voice Access has no Arabic, so English labels matter |
| Screen-reader testing (VoiceOver, TalkBack, NVDA) in Arabic | Not stated | Yes | **High** | Diacritic and bidi issues are documented |
| Sign-language video centre with human review | Planned (interpreter booking exists) | Planned | **High** | LIU-specific. Matches WFD/WASLI. Use Able Player-style features |
| Captions and transcripts for any video | Not stated | Yes | **High** | WCAG 1.2.2 (A). Required before any video ships |
| Named accessibility profiles | Planned (senior preset exists) | Planned | Medium | Lowers setup effort. Add a family-carer setup flow (Assistive Access pattern) |
| Accessibility assistant (natural language to validated settings, with undo) | Planned | Planned | Medium | Undo and validation support error tolerance (Universal Design principle 5) |
| Accessible authentication (paste, password managers, no cognitive test) | Not stated | Likely | **High** | 3.3.8 AA. Health portals commonly fail here (see the MyChart exceptions) |
| Redundant entry across family members and bookings | Not stated | Likely | Medium | 3.3.7 (A). Reduces cognitive load for carers |
| Consistent Help placement | Not stated | Likely | Medium | 3.2.6 (A). The assistant and help must stay in a fixed position |
| Drag alternatives for sliders and reordering | Not stated | Likely | Medium | 2.5.7 AA |
| Switch and keyboard-only operation | Not stated | Likely | Medium | Android Switch Access users need it |
| Optional Arabic diacritics on key medical terms | No | Yes | Low | Research suggests vowelisation helps readers with dyslexia. Needs user testing |
| Picture support for medical terms | No | Yes | Low | Immersive Reader Picture Dictionary pattern. Useful for low literacy |
| Reduce motion, high contrast, theme, device-preference detection | Exists | No | — | Already covered. Keep it in sync with OS settings |
| Larger targets (56px) and one-handed mode | Exists | No | — | Exceeds the 24px AA minimum and the 48dp Material guidance |

---

## 9. UX recommendations

1. Encode every health status (lab range, medication due or missed) with **icon, text and colour**, never colour alone. Test in greyscale for the achromat profile.
2. Keep the floating read-aloud and assistant buttons from covering focus (2.4.11). Reserve page padding for them and let users move or dock them.
3. Apply spacing controls to **word spacing and line height for Arabic**, and letter spacing for Latin text only. Verify against the 1.4.12 values in both scripts.
4. Present font choice as comfort, not therapy. Make spacing and the reading ruler the main dyslexia tools, and offer several ruler styles.
5. Highlight each word as read-aloud speaks it. Show which voice is active, and give a clear message when no Arabic voice is installed.
6. Start every accessible name with its visible label. Avoid icon-only buttons, and consider bilingual labels on primary actions for English-language voice control.
7. Build the sign-language centre around **LIU signed by humans**, reviewed by Deaf reviewers and a qualified interpreter. Do not use avatars for clinical content. Always add captions and a transcript.
8. Add a "trusted supporter" setup flow so a family member can set up profiles and the simplified interface for an older relative. Keep changes reversible.
9. Make every accessibility-assistant change previewable and undoable, and keep it inside validated setting ranges.
10. Allow paste and password managers at login. Avoid cognitive CAPTCHAs, and offer passkeys or a magic link.
11. Pre-fill repeated data across family members and bookings (3.3.7). Write error messages that say exactly how to fix the problem (NN/g).
12. Recruit Jordanian older adults, Deaf LIU users, Arabic screen-reader users and users with CVD for testing, as WAI recommends.

## Phased technical roadmap

- **Phase 1, foundations (now):**
  - WCAG 2.2 AA audit, covering focus obscuring, target sizes, drag alternatives and authentication
  - non-colour status encoding
  - Label-in-Name sweep
  - `lang`/`dir` tagging
  - Arabic voice detection and fallback
- **Phase 2, this iteration:**
  - CVD profiles using a palette for each type plus pattern tokens
  - letter, word and paragraph spacing tokens, with Arabic-safe rules
  - reading ruler and line highlight with several styles
  - voice and speech-rate settings, plus word highlighting
  - named profiles stored per family member
  - accessibility assistant with a validated settings schema, a diff preview and undo
- **Phase 3, media:**
  - sign-language video centre built on an Able Player-style player (captions, transcript, sign window, speed)
  - human review workflow: draft, interpreter check, Deaf reviewer approval, publish, with version history
- **Phase 4, validation:**
  - moderated testing with the user groups in recommendation 12
  - automated checks (axe or similar) in CI
  - published accessibility statement

---

## Sources

- https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- https://www.w3.org/TR/WCAG22/
- https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html
- https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/
- https://www.w3.org/WAI/older-users/
- https://inclusive.microsoft.design/
- https://learn.microsoft.com/en-us/training/modules/inclusive-design-principles/3-inclusive-design-principles
- https://ergo.human.cornell.edu/univdesign/principles.html
- https://design.ncsu.edu/?p=32673
- https://support.apple.com/en-au/111748
- https://applevis.com/comment/160279
- https://www.applevis.com/apps/ios/utilities/fasih-arabic-voices
- https://techcommunity.microsoft.com/blog/azure-ai-services-blog/-/4360306
- https://support.google.com/accessibility/android/answer/11101402?hl=en
- https://github.com/nvaccess/nvda/wiki/ExtraVoices
- https://en.wikipedia.org/wiki/ESpeak
- https://support.google.com/accessibility/android/answer/6151848?hl=en
- https://support.apple.com/en-us/111778
- https://caniuse.com/speech-recognition
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices
- https://readium.org/speech/docs/WebSpeech.html
- https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/questions/27702842/html5-speech-synthesis-api-voice-languages-support
- https://pressbooks.cuny.edu/sensationandperception/chapter/tri-chromatic-vs-color-opponent-processing/
- https://www.nature.com/articles/eye2009251?free=2
- https://pubmed.ncbi.nlm.nih.gov/22472762/
- https://pubmed.ncbi.nlm.nih.gov/40769301/
- https://medlineplus.gov/genetics/condition/achromatopsia
- https://eyewiki.aao.org/Achromatopsia
- https://pmc.ncbi.nlm.nih.gov/articles/PMC5629233
- https://pmc.ncbi.nlm.nih.gov/articles/PMC5934461
- https://pubmed.ncbi.nlm.nih.gov/27194598/
- https://pubmed.ncbi.nlm.nih.gov/22665803/
- https://strathprints.strath.ac.uk/97732/1/Azzarello-etal-AD-2026-Does-font-improve-reading-in-dyslexic-children-meta-analysis.pdf
- https://theaccessofficer.n-somerset.gov.uk/2019/08/01/dyslexia-style-guide-2018
- https://dyslexiascotland.org.uk/dyslexia-friendly-typed-formats
- https://research.adobe.com/publication/digital-reading-rulers-evaluating-inclusively-designed-rulers-for-readers-with-dyslexia-and-without
- https://link.springer.com/10.1007/s11145-016-9713-1
- https://www.uv.es/psicologica/articulos2.14/5ABULEIL.pdf
- https://www.nngroup.com/articles/usability-for-senior-citizens/
- https://www.nngroup.com/articles/usability-seniors-improvements/
- https://support.google.com/accessibility/android/answer/7101858
- https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/
- https://en.wikipedia.org/wiki/Levantine_Arabic_Sign_Language
- https://crl.ucsd.edu/newsletter/19-1/
- https://glottolog.org/resource/languoid/id/jord1238
- https://www.cambridge.org/core/books/sign-languages/sign-languages-in-the-arab-world/ED68813275B115798E8E6533801A3F04
- https://wfdeaf.org/wp-content/uploads/Statement-on-the-Unification-of-Arab-Sign-Languages-FINAL-091.pdf
- https://wasli.org/news/wfd-wasli-statement-use-signing-avatars/
- https://wfdeaf.org/wp-content/uploads/WFD-and-WASLI-Statement-on-Avatar-FINAL-14032018-Updated-14042018.pdf
- https://ableplayer.github.io/ableplayer/
- https://support.microsoft.com/accessibility/word/use-immersive-reader-in-word
- https://developer.apple.com/documentation/accessibility/assistive-access.md
- https://apple.com/accessibility/cognitive
- https://support.google.com/accessibility/android/answer/16323943?hl=en
- https://support.bemyeyes.com/hc/en-us/articles/360005528557-Getting-started-with-Be-My-Eyes
- https://play.google.com/store/apps/details?id=br.com.handtalk
- https://www.helperbird.com/
- https://www.universiteitleiden.nl/en/research/research-output/social-and-behavioural-sciences/digital-reading-applications-bring-color-to-reading
- https://www.southcoast.org/accessibility-statement/
- https://callen-lorde.org/graphics/2026/08/508_OCHIN-Screen-Reader-Details.pdf
- https://apps.apple.com/app/id573916946
