# Day 1 — Actual recorded narration content and playback QA (30 Dec 2026 IST)

Generation and exact WAV SHA evidence: [Day 1 checkpoint](./RECORDED-AUDIO-DAY1-2026-12-30.md). Nine new recordings (4–12), plus three original approved recordings = 12/30 actual WAVs, still only three approved/live pending original-voice review/final release.

## Actual content analysis
- [Chapter 4 transcript run 52736195607](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/52736195607) completed success; verification job 163217812468, reservation artifact 18235236643, transcript artifact 18234628582. Actual Gemini Transcribe 1; no narration generation and legacy job skipped.
- [Chapters 5–12 transcript run 52736493215](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/52736493215) completed success; verification job 163218822740, reservation artifact 18235725181, transcript artifact 18234532311. Actual transcripts downloaded and manually read against pinned narration inputs, exact SHA/chapter identity verified.
- Public lesson-only audio submitted using previously approved existing Free-tier key. No protected/user reference audio sent, no billing escalation, no TTS calls during review.

| Chapter | Expected words | ASR words | Literal normalized similarity | End gap seconds |
|---:|---:|---:|---:|---:|
| 4 | 218 | 213 | 0.6244 | 0.17 |
| 5 | 190 | 190 | 0.5955 | 0.29 |
| 6 | 190 | 191 | 0.6434 | 0.1 |
| 7 | 194 | 194 | 0.6102 | 0.23 |
| 8 | 181 | 184 | 0.5577 | 0.15 |
| 9 | 198 | 199 | 0.6538 | 0.21 |
| 10 | 165 | 162 | 0.5447 | 0.15 |
| 11 | 172 | 171 | 0.9213 | 0.27 |
| 12 | 188 | 191 | 0.5053 | 0.22 |

**Substantive content aligns in all 9**: hooks, English/Hinglish prompt, explanation, example, flow, task, all quiz choices, memory trick and resources are represented; no hidden answer-key reading found. Literal scores are not semantic accuracy (English speech transcribed into Devanagari). For precision review note possible ch7 opening ASR 'बड़े बांट' vs authored 'बड़े पाठ', ch6 arrow mnemonic verbalized as 'equals', ch8 final 'पार्ट' vs authored 'पाठ'. These are ASR-level discrepancies, not confirmed actual speech defects. Exact word-for-word and acoustic voice/pace identity are not independently certified. Owner received real 94.21s ch4 for listening. All nine actual sidecars remain reviewed=false, no approved manifest change.

## Real browser playback technical QA
18/18 mobile+desktop chapter × viewport checks PASS on exact index blob 0dac7182ce32ae7c642eb3623d06c03ff4e04e11. Tested ch4–12 with actual unmodified WAV bytes and temporary test-only manifest; titles, UUIDs, source/file checksums, actual media clocks advance, click pause freezes, resume advances, previous stops when next starts, next/back progress retained and all positions restored after reload (within 0.5s), players 336×56 at 360 and 980×56 at 1440; original three hashes unchanged. 12 players total, 13–30 disabled, no device speech and no errors. No repo or live changes from test. Browser CI exact 470b0c2 green; offline controls 22/22.

Next: Day2 ch13–21 after Dec31 13:30 IST provider reset and Day3 ch22–30 after Jan1 reset; check existing reservation artifacts, never duplicate, no paid upgrades; perform same QA. Verify voice/pace and final 30/30 acceptance before release. No main, ux-test, public Pages, Supabase protected content, n8n or scheduler changes.
