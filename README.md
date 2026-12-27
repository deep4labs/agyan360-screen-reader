# अGyan360 Smart Reader

A mobile-first Hindi/English browser reader and interactive mini-learning MVP.

## Live app

https://agyan360-smart-reader.onrender.com/

## Implemented

- Bilingual demo reader with manual page navigation and a 20-second reflection timer (no auto-advance).
- Device-native speech synthesis controls for demo pages.
- Two Stage 3 interactive lessons:
  - Better ChatGPT prompts: Before/After, editable prompt practice, labelled example output, copy action, scored quiz.
  - Class 5 photosynthesis: story/explanation, process flow, two-question knowledge check.
- Local-device lesson completion state.
- Supabase Auth email/password sign-up, sign-in and sign-out UI.
- Published book/chapter catalog fetched from Supabase after sign-in (4 books, 4 chapters, 12 pages currently published).
- Server-side one-chapter-per-IST-day unlock through `unlock_daily_chapter`.
- RLS protects published catalog, daily access records and chapter pages.
- Public unlock wrapper uses SECURITY INVOKER; private function checks `auth.uid()` and enforces the daily uniqueness rule.
- Playwright browser regression tests (19 passing, including 320/390/768/1440px layouts, mobile touch emulation, bilingual state and anonymous Supabase access).

## Run locally

Requirements: Node.js.

```bash
npm install
npm test
```

The Playwright config starts the lightweight local static server automatically. The Supabase anonymous-access regression test also contacts the configured public Supabase project.

## Supabase security model

- Frontend uses the Supabase publishable key only; no service-role or secret key belongs in this repository.
- `books` and `chapters` expose published catalog rows.
- `chapter_pages` is readable only when the signed-in user has an unlock for that chapter on the current India (IST) date.
- `daily_chapter_access` is readable only by its owner; clients cannot insert unlock records directly.
- The public RPC wrapper is callable by authenticated users only and delegates to a private SECURITY DEFINER implementation that validates `auth.uid()`, publication state and one-chapter-per-day uniqueness.

## Important limitations

- Real signup, email confirmation, sign-in, sign-out and authenticated daily-unlock E2E still require testing with a disposable mailbox/account. Automated browser tests do not prove those flows.
- Physical Android device testing and pixel-level Stitch comparison have not been completed.
- Stage 3 lessons are currently hand-authored in the frontend, not managed by a modular lesson CMS.
- Explore/Profile navigation, real lesson photography, verified QR resources, cloud progress and real AI generation are not implemented.
- LocalStorage completion is device-local and is not secure account progress.
- No claim is made that copy, screenshots, screen recording or second-device photography can be prevented.

Do not put private or paid ebook content in local demo data. Publish protected content through the Supabase schema and keep the RLS/daily-unlock model enabled.

## Product direction

- Product: अGyan360 Smart Reader
- Audience: Indian school students, teachers and AI/technology beginners
- Languages: Hindi and English
- Learning loop: देखें → समझें → तुलना करें → खुद आजमाएं → सीखें
- Content should be practical, concise and example-led; lesson length should vary by topic.
- Free-first; no paid AI API is required for the current MVP.
