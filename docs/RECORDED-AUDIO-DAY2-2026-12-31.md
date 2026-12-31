# Day 2 — actual partial Gemini recording and playback verification, 31 Dec 2026

## Outcome: eight new recordings, one provider failure, no release
- Exact free runner branch `qa/reader-recorded-audio-readiness-20261230`, dispatch SHA `5c2ec5208441c316e0a91a6355f0bc9c4a4aa7d0`. Owner previously approved existing free key and daily nine chapter batches. Day2 range 13–21, cost flag false, single manual [run 52929495546](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/52929495546) in Pacific quota day 2026-12-31 after reset. Free quarantine job 163868570079 FAILED, legacy audio and verify jobs SKIPPED. Durable reservation artifact 18314667124 persisted before any provider request; partial artifact 18315461810 saved. No second dispatch, no paid key, no billing changes.
- Successfully generated chapters 13–20 (8 distinct WAVs; 87.05–98.94 s) with official Gemini 3.8 Flash TTS Kore. Chapter 21 stopped on **Gemini HTTP 503**, ledger status reserved-uncertain; no ch21 WAV or JSON. Do NOT retry this reserved chapter blindly or attempt to remove reservation. Separate provider reconciliation and safe explicit recovery required.
- Total completed technical recordings: 20/30 (original 3 + 17 new). All new recordings are quarantine awaiting content/voice review, not approved/public. 27/27 current exact public source hashes pinned and narration inputs excluding answer section validated. All 17 new WAVs independently extracted with exact safe member allowlists, separately SHA-verified against per-chapter sidecar, matched chapter UUID, source and input SHA, voice/model/style and valid distinct non-silent PCM 24 kHz mono16. No duplicates or original alterations.
- Latest actual UI QA checkpoint `b1dc5ca6ae5d95db43be88be0b7085642ee948e7` (legacy non-main dispatch guard only; official [CI 52805877258](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/52805877258), 24 offline + 48 browser PASS). New actual playback QA: 16/16 cases (chapters13–20 × 360/1440), real WAV bytes, exact unpadded path, playback clock, seek, playback rate, pause/resume, navigation unload, no pre-play request, return position/rate recovery, no speech synthesis or JS errors. All 30 pinned PUBLIC source snapshots rendered individually both widths, 21–30 appropriately disabled, no protected database writes or test-only manifest committed.
- Existing ASR verifier only allows successful source-run preflight; this run failed with an ambiguous attempt in ch21. Do not dispatch verify:52929495546 against the existing successful-only guard. Content transcription of the eight completed partial WAVs remains unverified, as does acoustic/voice review. A narrow successful-output-only content-audit candidate would need to preserve the failed-run reservation, ledger, exact SHA/identity, no TTS calls and no repeat ASR; do not bypass preflight.
- Archive of original day1/day2 provider ZIPs and validated metadata privately saved, 60,786,530 bytes, SHA256 1abf00cdab6af005bd0232b7eb851aefbaa2125d37f3d44c675d84720ac2be4c. Original run artifacts remain downloadable (14-day retention) and reservations 90 days. Do not regenerate merely to recover artifacts. All files remain unreviewed.
- Day3: Jan 1 after 13:30 IST continue ONLY chapters 22–30, once, false cost flag; check reservation and quota. Chapter21 separate uncertain recovery, no retry or reservation override. User expects complete release only after all 30 recordings and review/QA; no partial deployment or claims. Main 71d67078ca641628573206b6ea631144da5096f4, ux-test b3f2b8dc39cb5a18968cea87155673d84f4da18a unchanged. No workflow/schedule activation, production merge or deployment.

## Actual verification output
```text
CH21 RESERVATION/PARTIAL: reserved-uncertain; no WAV; no retry
PASS ch13 92.33s PCM24k mono16 RMS 4909.90 SHA 3fe52036a55eabad87ca4ebd66e1cff0a1698838fbca6248a6ad6a2c715ae537
PASS ch14 97.87s PCM24k mono16 RMS 4903.64 SHA 338ec2579127a46cb6407ef6869e1933935b0a8945f68ba1726a6180071a35fc
PASS ch15 98.94s PCM24k mono16 RMS 4662.36 SHA ca8ebb5fd13abae7e043d84e332561e64817a6747b8171e9207c30c838d85c50
PASS ch16 95.30s PCM24k mono16 RMS 5440.03 SHA 3b4683f5b7d2d9085bdb8bae8f1e3ceeb8e9e88e6b7a5aa2a82aa4b67414cce4
PASS ch17 87.05s PCM24k mono16 RMS 4830.58 SHA 872a4d2cf9a4389c650ff0fb578c1876a73f4b175d27c0e7465305515a735cc0
PASS ch18 95.51s PCM24k mono16 RMS 4269.19 SHA fa2969f1c4ac1da86bbe33cde06cbdc76b8f09aa1f6ca3952032769eba188863
PASS ch19 95.08s PCM24k mono16 RMS 4380.09 SHA 5ad5a359848107711066a49b26978937fc26039e451eb82febfb611aa597ae6f
PASS ch20 95.97s PCM24k mono16 RMS 5306.45 SHA e1d780420915c760837e7794c1bf9b198c0e8c9fc70f2d141fe8234b37e7437a
TOTAL 17 unique provider WAVs, originals untouched; quarantine only
PASS 1 360px chapter 13 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 2 360px chapter 14 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 3 360px chapter 15 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 4 360px chapter 16 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 5 360px chapter 17 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 6 360px chapter 18 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 7 360px chapter 19 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 8 360px chapter 20 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 360px 30 source snapshots, unavailable 21–30, no JS errors/device TTS
TOTAL 8 actual media cases with test-only manifest; no approval or release
PASS 1 1440px chapter 13 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 2 1440px chapter 14 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 3 1440px chapter 15 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 4 1440px chapter 16 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 5 1440px chapter 17 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 6 1440px chapter 18 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 7 1440px chapter 19 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 8 1440px chapter 20 real media identity, lazy load, seek, rate, pause, resume, stop, restore
PASS 1440px 30 source snapshots, unavailable 21–30, no JS errors/device TTS
TOTAL 8 actual media cases with test-only manifest; no approval or release
```
