# Teacher-reviewed reader: 29-recording-safe review candidate (2027-01-01)

## Scope and release protection

This is a nondeploying update to existing draft PR #17, not a production approval. Base: exact live main and GitHub Pages `ux-test` revision `aff82b3ffd407babea1ab3ae92cc8af67dce06f6`. Prior draft: `1bb5c37dbe6d7708f7910284b0fb9c011a815398`. The old draft tree predates the recording releases. The review tree is based on the current live audio tree and reuses the exact approved UI/quiz index blob `33224e04d107347f286f509a57aec32fc5c842bc`, the prior structured-reader test and quiz note, and the synthetic teacher-clarity test adjusted to Chapter 21 with an explicit empty synthetic manifest. No chapter content or audio files changed. No new recordings, provider calls, database writes, protected content reads, scheduler activation, WordPress edits, or production ref changes.

- Manifest SHA-256: `964caa9723f1809435ee9a8ceffb8d524fceea9689a8c50b7bc8bad2351ac312` (all 26 approved extra entries unchanged); 29/29 exact WAV byte hashes match approved entries/originals. All 29 unique. Original and alternate legacy WAVs remain unchanged. Chapter 21 intentionally has no file or recording entry.
- 30/30 free published chapter IDs, titles and source SHA-256 checked via three bounded anonymous public reads; match pinned source. Protected books, RLS, unlock rules and original recordings preserved; no protected content collected.

## Actual local browser results

- 120/120 individual chapter layout tests (30 × 360/390/412/1440 CSS px). One title/outcome, compact navigation, correct audio-player availability, no overflow, no upfront quiz feedback, 30 chapter links. Each width exercises both the root value proposition and existing `?free=1` direct route. Fresh local state verified; direct route does not render landing hero.
- 120/120 real scoring journeys (30 × all-A and correct answers × 390/1440). Original ABC / BCA / CAB patterns retained; option meanings and explanations tied to the correct answer. All 90 correct answer positions: A=30, B=30, C=30.
- 58/58 actual media cases (29 recordings × 360/1440). Real local released manifest and full WAV bytes, not synthetic media: chapter identity, correct duration, lazy loading, seek, rate, pause, resume, navigation stops and unloads audio, stored position restores; zero device TTS or JS errors. Chapter 21 remains honest unavailable. Plus 4 focused chapter-1 playback checks in layout harness.
- Existing local browser suite: 51/52 passed, including all four synthetic teacher clarity tests. One existing direct Supabase RLS probe failed with network DNS EAI_AGAIN (no response), not counted as pass. Existing provider-free Python suite 12/12 passed. Need official PR CI and physical Android review before any release.
- Test logs: UI SHA-256 `0025ce551b4859990596e85a50a84639bd3af4c2fdf6e8963173ef264b9c29fe`; playback SHA-256 `207e04b86af94c913f370bcfc48b789073b8c75da22535e62cc5c05f7a69ac14`; full local browser SHA-256 `956e37c11f7b979ac33e8666a204ddd3f0053c6cc5bc9eb987111c5a83015872`. Screenshots captured at 390 and 1440 for Home and actual recorded Chapter 8, and 390 for unavailable Chapter 21.

## Existing hosted route (unchanged)

Actual WordPress home CTA “🎧 AI से क्लास बदलें • Free Read & Listen” clicked in cloud Chrome; opens `https://deep4labs.github.io/agyan360-screen-reader/?free=1#free-chapter-1` and loads 30 chapters plus 29 playable controls. Existing root `https://deep4labs.github.io/agyan360-screen-reader/` separately loads 30 chapter links and the previous Aarohi AI Classroom hero. The direct CTA intentionally skips the homepage hero; no link change made. This is live audio availability evidence, not new UI deployment.

## Release gate

Keep PR #17 draft until explicit owner review/approval. Before publication, recheck latest refs and ensure current audio manifest/files survive exact merge; if Chapter 21 arrives first, update availability QA. Official CI must pass; do not mark physical Android playback verified from browser emulation. Rollback: prior production revision `aff82b3`, via reviewed compensating commit only (no force push). No release or request to retry Chapter 21 is implied by this review candidate.
