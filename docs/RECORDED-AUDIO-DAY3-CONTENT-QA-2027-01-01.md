# Day 3 content, playback and recovery gate — 2027-01-01

## Verified

- Generation run [53112312514](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/53112312514), free_quarantine 164468777708 successful; 9/9 distinct Gemini Kore chapter-specific recordings 22–30. See [generation evidence](RECORDED-AUDIO-DAY3-2027-01-01.md). All 29 known recordings have distinct SHA256, 24kHz PCM16 mono, no near-full-scale samples. New median voiced F0 186–216Hz, longest 50ms silence run 1.4s; not a speaker identity or perceived tone test.
- ASR-only run [53113290641](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/53113290641), verify_quarantine job 164471816073 success, both TTS jobs skipped. Reservation 18391705211; evidence 18390627978 (36,978 bytes, SHA256 ce86582fd413500f6048fcd6632c81c909d0136aa5f327f1918b9d112d2c185e). Nine exact public-source/WAV IDs and hashes matched, all nine transcribed exactly once; no further ASR retry. All status transcribed-review-required.
- Local actual HTML SHA256 0435f7bd91fe1187eb7da9391585f000aa5c3c2ce802a9b95fd7e85540b881d5; exact published index and existing 20 WAVs, temporary test-only local manifest appending 9 non-approved WAVs. 58/58 actual Chromium media cases (29 at 360 and 29 at 1440), including 18/18 new recording playback, exact unpadded chapter URL, lazy load/no requests before Listen, clock advances, seek, speed, pause/resume, navigation stop/releases previous, local time/rate restores; both widths 30 source identities, chapter21 honest unavailable, no JS errors, no device TTS. Not a deployed build and not physical Android.
- Private owner review archive contains 9 original full WAVs exact byte hashes (34,264,176 bytes, SHA256 5903122d41e2d36e0b250a20b11230c63de8685d1cb7f66071337f7f9518ea44). Original 1–20 unchanged.

## Transcript compared to each pinned source

| Chapter | Expected/ASR words | End gap s | Substantive review |
|---|---:|---:|---|
|22|172/177|0.12|Case study, three safe options, limited funds, don't invent actual savings/costs, leak safety, quiz/resource preserved. Transliteration/arrow mnemonic variants.|
|23|193/193|0.12|Inclusive activity, same goal, multiple response modes, free materials, quiet role and privacy preserved.|
|24|184/183|0.19|Six curiosity questions, observe/predict/explain, magnet safety and adult supervision/quiz retained.|
|25|185/185|0.20|Air occupies space, teacher-led shallow-water demo, no electricity/flame/chemicals; safety and cleanup retained.|
|26|195/205|0.22|Solar/lunar geometry, verify citations, no direct sun viewing, source categories, questions retained.|
|27|185/186|0.18|Fictional anonymous data, no identity request, data minimisation, aggregate fraction example, teacher review and policy retained; possible opening filler and English transliteration.|
|28|202/203|0.11|General parent draft only, ten minutes, no names/scores, teacher review before sending, fraction example and privacy retained.|
|29|192/189|0.16|Five-day paper-waste project, group totals, safe observation/no off-campus collection, reuse and reflection retained.|
|30|244/255|0.15|Whole-class lesson integration, no personal data, source verification, teacher responsibility and quiz retained. ASR reads “before slash prompt comparison” rather than “before/after prompt comparison” and “साथ ही शिक्षक” rather than “साथी शिक्षक”; audible review recommended to check if ASR wording or actual narration. Not certified verbatim.|

Comparison of full source and transcripts supports substantive coverage; Latin-to-Devanagari transliteration and punctuation lower literal similarity. No secret/private student data or quiz-answer/explanation block submitted. This is not independent human listening, voice identity, perfect verbatim or pronunciation certification. Owner acceptance required before live manifest flags; chapter30 particular phrase needs listening. Chapters 1–20 live, 22–30 quarantine, 21 reserved-uncertain HTTP503; **29 generated, not 30 and not 29 live**. No repeat request for 21, no reservation override, no other provider calls, no published updates; main/ux-test remain 87d994b. PR17 still separate. Resume: owner review 9 WAVs, verify chapter30 phrase; safe provider reconciliation chapter21 only, no duplicate; append accepted records to exact latest live baseline and run CI and live checks only after explicit scoped release.
