# Original three lesson Stitch integration — QA checkpoint, 30 Dec 2026

This is a **staging QA checkpoint, not a live deployment**. It follows the recorded-only narration checkpoint `883575c1e3b8f145d8aba387acafd57420d5aa3a` on `qa/reader-recorded-audio-readiness-20261230`. The GitHub Pages live source before this work was byte-identical to `main` 71d67078ca641628573206b6ea631144da5096f4 and `ux-test` b3f2b8dc39cb5a18968cea87155673d84f4da18a (SHA256 d99a240ec312c0cd4f0bc5c76df6b6600c7853e34e36863ef31ab671bf9f0430).

## Design evidence and scope

The six actual generated and refined Google Stitch mobile/desktop artboards in the existing authorized Stitch project were inspected by the project lead: 12 lesson cards each, with the same approved existing visual classes and compact recorded-narration reference. The existing nine Stitch screens were preserved. This implementation adapts the observed rendered Stitch designs, palette, copy and layout to the existing application's real DOM and native player. It is not a copied ZIP/export or a claim of pixel-perfect raw Stitch source integration.

The three formerly plain original lessons now have the approved structured design: Hook, Before, After, illustrative answer, original Classroom example/reading, flow, editable practice (with local checklist/reset), three-question quiz and reveal, memory, resources. The original reading is rendered verbatim from its existing published free-source page, not cloned into another lesson or changed in Supabase. The identity guard requires exact free-book ID, chapter UUID, title, one page and approved source SHA256. Unknown or edited source remains plain and readable. Existing 27 structured lessons keep their same DOM content and shared card styles. Only original 1–3 receive the compact scoped native-recording panel styles and local editable practice. No external link, AI call, new account, scheduler change, protected content or database write is introduced.

The original three approved WAVs are unchanged. Their native audio progress/duration is actual browser metadata (not Stitch prototype time/waveform). The original-reading label explicitly distinguishes supplementary practice and quiz from recorded narration. Recorded highlight spans are restricted to the original text, never the supplemental material. The recorded-only playback/identity attachment block is byte-identical to the parent checkpoint. The extra 27 recordings remain unavailable unless separately generated, reviewed and mapped; no device/browser TTS substitution.

## Local verification

The exact 30-row free-published book snapshot was read only for isolated local tests (protected books excluded); the fixture is not committed or used as app data. The browser was local headless Chromium on the cloud test environment, not a physical Android handset. At **360×800 and 1440×900**, independently for each viewport:

| Check | Result |
|---|---|
| Existing chapter headings / contents | 30/30 exact authored content comparisons |
| Structured lesson grids / flow / activity | 30/30; originals have 12 cards each |
| Quiz | 30/30 scored 3/3, incomplete-answer guard, reveal/hide; 90 correct selections per viewport |
| New original local practice | 3/3 textarea, checklist, reset; no network upload |
| Native recorded players | 3 exact existing chapter WAV references; 27 missing not fabricated |
| Navigation | 30/30 navigation pairs, correct endpoints; 58/58 real Prev/Next clicks each viewport, target heading visible; chapter-30 deep link verified |
| Layout | Zero document or reader horizontal overflow |
| Page errors | Zero |

Earlier exact same JS and tests before the final scoped compact CSS-only refinement: 47/48 browser regressions passed; the sole failure was the runner's `getaddrinfo EAI_AGAIN` on the actual Supabase anonymous endpoint. The final compact candidate's local rerun passed **47/47** (1.5 minutes), excluding only that network-dependent probe; the official CI retains the complete 48-test suite unchanged. Offline audio generator/manifest tests passed **12/12**. Recorded follow, original prose integrity, playback/pause/resume/error and fail-closed identity assertions passed in the local regression. No protected-access test, audio file or standard test was concealed or deleted.

Independent original source SHA guard:

- Chapter 1: `ed946f060a7b3908f531502af58272c71e6de30e703608fc99bdd3fa453a52fa`
- Chapter 2: `87c7412a06059d7cc3df257f67856e012767c90a8889a00c135659abd73beda6`
- Chapter 3: `d83b5c0bffca5540723e97e5447a6297be4cab229e781d1c75130df6c18d0a7e`

Candidate `index.html` SHA256: `74ce8bf82fe995b9540ef69efe38254d207014e86fba86480b34263223d1fd83`.

Evidence: [UI matrix](ui-matrix.json), [navigation matrix](navigation-matrix.json). Six screenshots below are local candidate rendering (exact free-published fixture, no protected data), not the live site or physical mobile playback. They show actual native audio durations and compact controls.

| Chapter | 360px mobile | 1440px desktop |
|---|---|---|
| 1 | [Screenshot](candidate-360-chapter-1.png) | [Screenshot](candidate-1440-chapter-1.png) |
| 2 | [Screenshot](candidate-360-chapter-2.png) | [Screenshot](candidate-1440-chapter-2.png) |
| 3 | [Screenshot](candidate-360-chapter-3.png) | [Screenshot](candidate-1440-chapter-3.png) |

## Continue from this checkpoint

1. Verify fresh exact branch HEAD, official GitHub Actions result and source hashes. Keep existing protected Supabase routes and daily unlock; no production data writes.
2. Check separate recorded-marker failure fix and integrate only tested scoped change, if not already included.
3. Complete the remaining 27 **authorized Gemini** recordings with same validated voice/settings; no other provider, duplicates or browser fallback. Require chapter-specific reviewed byte mapping, real playback and source-content identity per recording. Do not remove original approved WAVs.
4. Continue actual mobile/desktop integration QA and controlled public verification on all 30; report exact real audio count separately from UI readiness. Publish only verified authorized changes; this checkpoint itself must not change main, UX-test, Pages source, Supabase, n8n or scheduler.

**Resume prompt:** Resume Smart Reader from latest verified QA checkpoint, not main/old branch. All 30 responsive UI cards verified in isolated actual Chromium; original 3 approved recordings unchanged, 27 missing. Continue verified Gemini recording work and real playback/guard checks. Preserve exact original source, approved 27, chapter URLs, protected Supabase and daily unlock. No fallback TTS, duplicate content, paid service or scheduler activation. Run official CI before any later approved release; save commit/source hashes, precise test results, blockers and remaining audio count.
