# Aarohi AI Classroom — on-demand recorded audio QA (30 December 2026)

## Scope

Nondeploy QA branch `qa/ai-masterni-reskin-20261230`, exact starting commit `cda514df126ebe33524ea0102df4580268f4295e`. No design, chapter source/identity, approval, recording file, active scheduler, provider, Supabase, protected book, sign-in or daily-unlock change. The separate recorded-audio runner branch, main and ux-test are not deployment targets for this fix.

## Measured mobile problem and fix

Actual Chromium DevTools Network cold-cache trace at 360×800, simulated 1.2 Mbps downstream (150,000 B/s), 40,000 B/s upstream, 150 ms latency, fresh browser context per route, cache disabled, eight-second observation window after page ready. Test-only manifest maps the existing 3 original WAVs and 9 genuine quarantined WAVs (chapters 4–12). Quarantine review flags were simulated only in temporary local responses, not changed in the repo. Freely published chapter content came from the exact independently hash-checked public fixture; no provider calls or protected writes.

| Before any Listen press | Baseline cda514df | Fixed candidate |
| --- | ---: | ---: |
| Home WAV requests | 0 | 0 |
| Home WAV encoded data observed | 0 bytes | 0 bytes |
| Deep link chapter 4 WAV HTTP range requests | 36 | 0 |
| Distinct WAV chapters requested | 12 | 0 |
| Hidden chapter requests | 33 | 0 |
| Observed WAV data bytes (CDP encodedDataLength from dataReceived) | 1,244,179 | 0 |

This is a 100% reduction of observed **pre-play WAV traffic** in the fixed observation window, not total website bytes or a claim about a physical device or deployed page. Several baseline range responses had been cancelled or were still running, so 1.24 MB is the observed quantity, not a claimed full media size. Home was already free of media requests. Baseline and fixed traces had no browser page errors.

After the fix, pressing Listen on chapter 4 requested only chapter 4, with a real playback position >0.38 seconds, release of its source on switching to chapter 5, no chapter 5 request until explicit intent, and restored position 1.440976s → 1.442116s after back + Listen. One actual media src was attached after explicit Play. No synthetic voice.

Implementation: the approved identity map exposes recording metadata without a media src or network preload; the original exact RIFF durations are 29.75, 20.33 and 21.54 seconds and additional duration comes from the already-validated reviewed manifest. The actual deterministic local filename is attached only on Listen, using the user gesture. A previous active resource is paused, its position saved, and src removed on navigation; saved position and chosen playback speed are restored after explicit reloading. Stop clears local resume state and releases the resource. An unavailable, invalid or failed recording remains fail-closed; no browser/device TTS fallback. The real seek and follow controls, aria-current clearing and pause/resume continue to work.

## QA and handoff

Final candidate HTML SHA-256: `7419da715300bcff26bf26e4e7f84174c97b483e019c1b82f3d0b3d6ac3b9efd`.

- Full local non-network browser regression: **47/47 passed (3.5 minutes)**; original protected-route live access-denial case is unchanged and will run in official branch CI. Offline recording-integrity, quota and ASR regressions: **22/22 passed**.
- Existing recording contracts maintain all identity/hash/voice, duplicate, stale-source, wrong book, unreviewed manifest, 404, stop, accessibility and no-synthesis assertions. The network timing contract is now stronger: assert no src or WAV requests before Play, only correct chapter source after explicit action, no hidden source after navigation, saved position on re-entry and restored 1.25× speed. No original fixture text changed and no assertions weakened.
- Actual freely published exact-data browser run on 360 and 1440: 30/30 lesson content/focus/navigation cases and 30/30 actual three-question quiz scores per viewport (60 lesson cases and 60 quiz cases), none requests WAVs while browsing. 12/12 genuine media cases per viewport (24 total) with actual media clocks, seek/speed, pause/resume, navigation release and explicit reload resume; zero device synthesis calls or page errors.
- Exact final candidate including playback-speed persistence independently rerun, with HTML SHA-256 read from the actual server response fixture: both 360 and 1440 each passed 30/30 lessons, 30/30 quizzes and 12/12 genuine media cases (60/60 + 60/60 + 24/24), including retained 1.25× through source release and replay. Final harness exit 0, zero browser errors and zero device speech calls.
- Original three WAV files and existing extra-recordings manifest are byte-for-byte unchanged. The nine extra WAVs used by the test harness remain quarantined and are not committed or exposed by candidate. Remaining 18 recorded chapters are still outside this technical playback test. No voice/content approval inferred.
- Official branch CI must be read after checkpoint creation; no claim of deployment, live physical-device validation or release.

Resume from the latest verified commit of this nondeploy QA branch. Keep every approved chapter/recording identity and original file intact. Do not allow hidden media src assignment or request before actual Listen; preserve local progress, Stop, resume, playback speed, follow/read-along and fail-closed behavior. Continue the separately authorized free-only recording workflow and independent content/voice review on its existing recording QA branch. No new provider, scheduler, production release, protected database modification or workflow change.
