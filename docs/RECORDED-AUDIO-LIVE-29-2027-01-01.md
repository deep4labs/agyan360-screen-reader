# Owner-approved phased release — 29 recorded chapters live, 1 January 2027

Owner explicitly approved only chapters 22–30 (message Sentinel_5f88e8adac688191a64543b392a842e3) after review archive, explained Chapter30 minor ASR phrase difference. First 20 recordings and all UI/content unchanged. No independent human listening certification claimed.

- Previous main / ux-test: 87d994b5d4dcace1bd96038a59dfc859770364df (20 playable).
- New exact main and existing Pages source ux-test / root: aff82b3ffd407babea1ab3ae92cc8af67dce06f6, tree 53a5ff1e5eb506caa9a2262d1f499130195d4125. Compare shows precisely nine new unpadded WAV files ch22–30 and 153 added lines to verified-recordings.json; zero unrelated modifications or deletions. All nine Git blob SHAs independently computed from provider bytes. Previous 17 manifest entries identical; new 9 owner-approved entries. Manifest SHA256 964caa9723f1809435ee9a8ceffb8d524fceea9689a8c50b7bc8bad2351ac312. Index SHA256 0435f7bd91fe1187eb7da9391585f000aa5c3c2ce802a9b95fd7e85540b881d5 exact unchanged.
- Candidate CI [53116918710](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/53116918710) actual 48 browser +12 offline PASS, job164483185843. Main [53117132640](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/53117132640) success. Exact release local 18/18 actual new recording playback cases, following previous 58/58 on temporary test manifest.
- [Pages deployment](https://github.com/deep4labs/agyan360-screen-reader/actions/runs/53117133645) actual completed success; build, report and deploy. Actual hosted 32/32 byte matches (29 chapter WAV, alternate original ch1.wav.wav, manifest and index), absent chapter21 HTTP404. Actual 22/22 hosted smoke tests at 360/1440, 30 chapter identities, 29 available, selected ten real recordings clock advance, pause/resume/stop, quiz and no overflow/errors or premature audio. No provider call, paid service, backend edits, protected content, scheduler change, or PR17 release. Chapter21 remains explicitly unavailable following 503; safe separately authorized recovery required.
- Live https://deep4labs.github.io/agyan360-screen-reader/?free=1&v=aff82b3 ; Chapter22 https://deep4labs.github.io/agyan360-screen-reader/?free=1&v=aff82b3#free-chapter-22
- Rollback plan: create new reviewed compensating commit restoring old 17-entry manifest and removing only nine new WAV paths; no force push or stale PR merge. Obtain user approval if rollback needed.

```
PASS 1 360 home response exact tested HTML
PASS 2 360 modern hero + real reader CTA + no horizontal overflow
PASS 3 360 original URL actual 30 lesson identities + no pre-play WAV fetch
PASS 4 360 chapter 1 exact live recording, pause/resume/stop
PASS 5 360 chapter 20 exact live recording, pause/resume/stop
PASS 6 360 chapter 22 exact live recording, pause/resume/stop
PASS 7 360 chapter 27 exact live recording, pause/resume/stop
PASS 8 360 chapter 30 exact live recording, pause/resume/stop
PASS 9 360 30/30 live chapter covers/outcomes, 3-question quiz each, no overflow; only chapter21 recorded-only disabled
PASS 10 360 live chapter 1 quiz grading and response reveal
PASS 11 360 zero page JS errors
TOTAL 11 PASS
PASS 1 1440 home response exact tested HTML
PASS 2 1440 modern hero + real reader CTA + no horizontal overflow
PASS 3 1440 original URL actual 30 lesson identities + no pre-play WAV fetch
PASS 4 1440 chapter 1 exact live recording, pause/resume/stop
PASS 5 1440 chapter 20 exact live recording, pause/resume/stop
PASS 6 1440 chapter 22 exact live recording, pause/resume/stop
PASS 7 1440 chapter 27 exact live recording, pause/resume/stop
PASS 8 1440 chapter 30 exact live recording, pause/resume/stop
PASS 9 1440 30/30 live chapter covers/outcomes, 3-question quiz each, no overflow; only chapter21 recorded-only disabled
PASS 10 1440 live chapter 1 quiz grading and response reveal
PASS 11 1440 zero page JS errors
TOTAL 11 PASS
TOTAL 32 actual live byte matches
PASS ch21 WAV absent HTTP404
```
