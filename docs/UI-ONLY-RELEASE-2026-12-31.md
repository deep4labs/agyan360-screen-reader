# Aarohi AI Classroom — UI-only release candidate (2026-12-31)
Owner explicitly requested the redesigned landing and reader at the existing GitHub Pages URL (including ?free=1). Scope: tested modern UI, three original responsive learning activities, recorded-only controls and manifest safety. No other product or deployment.
- Main baseline/rollback: 71d67078ca641628573206b6ea631144da5096f4.
- UI source: b1dc5ca6ae5d95db43be88be0b7085642ee948e7, pinned index SHA256 7419da715300bcff26bf26e4e7f84174c97b483e019c1b82f3d0b3d6ac3b9efd; exact Stitch-derived hero SHA256 3ff4a15bcfe991572c42b0937cbf326a02461d102a1ba59f708f488d1f46550f.
- The release contains only the UI, public hero, empty reviewed supplemental recording manifest, UI tests and manifest validation. No generation script/workflows/schedules, DB schema, credentials, unlock behavior, protected contents, URLs, source chapters, original WAVs or n8n changes. No new Gemini calls.
- Only chapters 1–3 have publicly approved recorded narration; the 17 additional genuine files are quarantined and not included. Missing narration has explicit status, no device-TTS replacement. Chapter 21 HTTP503; Day 3 free continuation remains separate.
- 12/12 offline checks passed on the selective release tree. Prior full candidate ran 48/48 browser and 24/24 offline; isolated release CI and hosted checks must be independently verified before reporting published status.
- Rollback: revert this exact UI-only tree change to baseline with a normal commit (no force push), verify pages build and actual browser.
