# Day 3: recorded narration batch — 1 January 2027

## Actual frozen evidence

- Manual QA run [53112312514](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/53112312514), job 164468777708, source exact 2362edd65f0e71fbd39b82c69a3fbf6c9eccbdd1. Chapters 22–30, free-only flag false for potential charges. Reservation artifact 18390122652; generation succeeded, legacy and verifier skipped.
- Quarantine artifact 18390892275 (34,200,800 bytes), SHA256 4c37dfcf414eeb1381b0ada68796710f5ae4f1063fc17eeada1040b1121a92f5 exact downloaded match. Nine distinct new WAVs, each matching pinned chapter ID, title, source hash, narration input hash, model Gemini 3.8 Flash TTS, Kore, warm cheerful teacher/natural Hinglish; verified 24kHz signed PCM16 mono, non-silent and duration.
- Original three and live 4–20 untouched; combined signal scan 29 distinct hashes, not speaker identity certification. Chapter 21 remains reserved-uncertain following the Dec31 HTTP503; no retry or reservation override. No other generation, new key, or paid services.
- Verification-only run [53113290641](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/53113290641) requested once, approved existing free key only, public generated audio, pending at checkpoint. Full content and playback QA underway; no publication or manifest approval for 22–30.

```
PASS ch22 91.50s PCM24k mono16 RMS 4563.90 SHA 5f5ff67263de15ed62faffd18a4f4d755c5fee1cc5a5b5999214b26f694668c3
PASS ch23 111.54s PCM24k mono16 RMS 3934.20 SHA 021b4a83f960286b5ac54699095256609723202df3436096fc09b40704f4cf93
PASS ch24 81.79s PCM24k mono16 RMS 5048.61 SHA b363c6c9a7208571be7d2642fd24697846ec1f3f42cf0b1696323e9dd0a322e1
PASS ch25 93.46s PCM24k mono16 RMS 4951.72 SHA c394d222694fe8a79baf3e334592c0ff7bb732d41f80ac3092f6e2de98ff2220
PASS ch26 100.84s PCM24k mono16 RMS 4810.39 SHA 36e86764edce4985a940746202b3445e9e2b9d72d922219227cb5c169ea52e2a
PASS ch27 104.70s PCM24k mono16 RMS 4641.40 SHA e5edf97de95c236c3f0a30727f4a04b801978b419657091a0cfd91c5fe615279
PASS ch28 86.03s PCM24k mono16 RMS 4602.46 SHA f8e10cf734b0c851fe8eeba7da013d64bf91e5aafeb2578a726f85f74987aba7
PASS ch29 95.04s PCM24k mono16 RMS 4265.24 SHA d217df9413c7efd3a9b52fdadaefeb653220efa250457cd76f3cf9f75e524f42
PASS ch30 135.57s PCM24k mono16 RMS 4813.89 SHA d3c66d940a5b519a23e12f3ee3fa436de9e496bd6d9d484c8e5b38201c3190f0
TOTAL NEW 9 quarantine only
22 91.5 -17.12 -0.99 0 0.688 1.2 216.2
23 111.54 -18.41 -1.06 0 0.628 1.3 210.5
24 81.79 -16.25 -0.94 0 0.711 0.95 195.1
25 93.46 -16.41 -1.31 0 0.7 1.0 200.0
26 100.84 -16.67 -1.03 0 0.676 0.95 195.1
27 104.7 -16.98 -1.42 0 0.696 1.4 195.1
28 86.03 -17.05 -1.45 0 0.774 0.75 186.0
29 95.04 -17.71 -1.37 0 0.676 1.05 195.1
30 135.57 -16.66 -0.99 0 0.679 1.25 186.0
unique sha 29 / 29
```

Current main and Pages source ux-test: 87d994b5d4dcace1bd96038a59dfc859770364df. Current local QA app uses exact live index and test-only manifest (not committed). Preserve PR17 independently. Resume by checking terminal verification run, download artifact, compare full transcripts to pinned source, review 360/1440 playback outputs and add final QA record. Keep chapter 21 absent until definitive safe reconciliation. No release without scoped owner approval.
