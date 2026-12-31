# Recorded audio Day 2: content and technical QA (31 Dec 2026)

## Scope/results

The app remains at published UI commit `643d7a5ce4ab3c29b52bd31b65fcbff29c7270a3`, draft PR #17 combined tested UI/quiz commit `1bb5c37dbe6d7708f7910284b0fb9c011a815398`. Main and Pages remain unchanged. Only original 1–3 recordings approved/live. 17 new WAVs (4–20) are authentic Gemini Kore, 20/30 total generated; no reviewed flag or published WAV changed.

- Partial-only verification guard commit `934ea0dcbb8ed10c6c16ea0d510fdb040119b965`: exact failed source generation run 52929495546, exact source head 5c2ec520, exact artifact IDs 18314667124/18315461810, exact artifact digests and job 163868570079. Accept only 13–20 generated with 21 reserved-uncertain, disallow any 21 WAV or sidecar. All normal successful-source checks unchanged. 16 offline assertions including original successful Ch4 bundle and rejection of wrong run/head/job/attempt/artifact/ledger/extra clip/digest. No provider request in offline tests.
- Real manual ASR-only run [52965235258](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/52965235258) job 163987599033 **success**; TTS and legacy jobs skipped. Preflight and ASR reserve succeeded, all 8 complete verbatim transcripts and word timestamps from approved existing free Gemini Transcribe 1, store:false. Reservation artifact 18328884112, transcript artifact 18329173352, exact ZIP SHA256 0f6b79633727c0662ffb632075343a96e35138fa93127aba8372c0c76535ecd8. Validated each exact file SHA, chapter ID, source and narration-input SHA against pinned public sources and original generation sidecars; no private lesson data; chapter 21 excluded from ASR and TTS. No paid approval, duplicate generation, schedule, deployment or app change.
- Actual combined candidate tests (test-only reviewed-manifest fixture, not release approval) 34/34 new chapter recording playback cases, chapters 4–20 at 360 and 1440px. Each exact WAV hash, correct lazy-load path, duration, seek, speed, pause and resume, navigation stop/release, position and speed restore. All 30 chapter source snapshots at each width, chapters 21–30 no audio, no JS errors/device speech, no requests before Listen. Original recordings unchanged.
- Offline signal scan: 20/20 distinct SHA, 24kHz mono PCM16, all non-silent, zero near-full-scale samples. New WAV duration 86.79–103.83s; RMS -18.14 to -15.60 dBFS; peak -1.47 to -0.54 dBFS; longest < -45 dBFS silence 0.80–1.35s; rough voiced median F0 186–216 Hz vs original 205–222 Hz. These are approximate signal metrics, not proof of identical speaker or human acoustic acceptance. User received Ch4 WAV for voice review and private ZIP of all 20 exact recordings (63,736,992 bytes, SHA256 0c346771a149d7652524a3cdf7716df48c62df8951082af636b26eeac4271ab0).

## Substantive ASR/source review

All eight preserve intended practical prompt, example, exercise, quiz options and resource; no separate answer section appears. ASR transliterates English into Devanagari, so literal character similarity is not language correctness. Actual human acoustic/voice review remains pending, particularly flagged minor variations below.

| Chapter | Source/ASR words | End gap sec | Review observations |
|---|---:|---:|---|
| 13 Root explanations | 187/186 | 0.11 | All three explanations, root facts and analogy limitation retained. |
| 14 Exit ticket | 203/206 | 0.21 | Anonymous three-question exit task, fraction equality, no unnecessary student data; section label absent in ASR. |
| 15 Rubric | 169/169 | 0.30 | Four equal 3-point criteria and 12 total; ASR repeats "three" once; check audible delivery. |
| 16 Feedback/privacy | 189/190 | 0.14 | No personal details, positive/correction/practice and plants need water grammar retained; English 'or' recognized as और, context unambiguous. |
| 17 Revision game | 178/175 | 0.13 | Ten-minute game, teacher-approved facts, no elimination, explain and check retained. |
| 18 Storyboarding | 192/191 | 0.19 | Six frames, safe classroom simulation, adult accompaniment retained. |
| 19 Diagram labels | 193/199 | 0.14 | Accurate plant parts/functions, textbook check, no invented species details; ASR has possible short filler vocalizations. |
| 20 Audio lesson script | 192/192 | 0.23 | 90s script prompt, clear pauses, solar-system facts, transcript, no copyrighted music retained. |

## Resume

Day 3 January 1 after 13:30 IST dispatch 22–30 once, same approved free key and exact QA branch; no chapter 21 retry or reservation override without definitive reconciliation, no duplication or paid calls. ASR for this exact Day2 run is complete; do not dispatch it again. Day3 remaining generation, content QA and acoustic review then complete 30-chapter candidate and explicit final release approval. No automatic publication; original approved recordings, main/ux-test, protected content, user URLs and n8n schedules unchanged.
