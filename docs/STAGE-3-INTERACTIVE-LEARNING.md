# Smart Reader Stage 3 — Interactive Learning Experience

**Status:** Stage 3 interactive MVP is implemented on `main`; responsive, locale-state, quiz-score and Supabase anonymous-access hardening is in progress on `qa-mobile-content-auth-hardening`.
**Product:** अGyan360 Smart Reader
**Goal:** Move beyond passive ebook pages to short, practical, interactive learning units.
**Stage 1 baseline:** Supabase schema, RLS, and server-enforced one-chapter-per-IST-day unlock.
**Stage 2 baseline:** Mobile-first bilingual reader prototype, account UI, reader timer, manual page navigation, watermark and device speech synthesis.
**Stage 3 implementation:** Two interactive lesson flows are wired into the live app: better ChatGPT prompts and Class 5 photosynthesis. They include bilingual copy, Before/After, editable prompt practice, labelled sample reveal, scored quizzes, and local completion state. The lesson renderer is still hand-authored rather than a fully data-driven modular block engine.

## Learning loop

**देखो → समझो → तुलना करो → खुद करके देखो → सीखो**

Each lesson should help a learner recognize a real problem, understand a better method, compare outcomes, try it, and remember one useful takeaway.

## Flexible modular content blocks

Authors choose blocks based on the topic; do not force every lesson into the same number of pages or sections.

- `hook`: short relatable situation, question, or story
- `before`: weak starting method / prompt and its generic result
- `after`: improved method / prompt and a stronger result
- `explanation`: concise teaching text, Hindi or English
- `image`: topic-specific photo or illustration with alt text and caption
- `flowchart`: simple steps or process visualization
- `activity`: learner action, worksheet, or real-world experiment
- `try_it`: editable prompt/task with an example output
- `quiz`: 2–3 questions, answer feedback, and explanations
- `memory_tip`: one short formula or memorable takeaway
- `qr_resource`: QR/link to a useful template, tool, video, or worksheet

Keep lessons concise and practical. A typical unit may fit around one to one-and-a-half reading pages, but the topic—not a fixed page quota—determines length.

## Sample lesson: ChatGPT से बेहतर जवाब कैसे लें?

### Hook
A Class 5 Indian school teacher needs to explain photosynthesis to children. She asks ChatGPT a short question, but the response is too generic to use in class.

### Before
**Prompt:** “Explain photosynthesis.”

**Learner observation:** The answer may be correct, but it does not specify the learner's age, language, classroom use, or the format needed.

### After
**Improved prompt:**
“Act as an experienced primary school science teacher. Explain photosynthesis to Class 5 students in simple Hindi. Use a relatable example, a short classroom activity, a simple flowchart and 3 quiz questions. Keep the explanation under 150 words.”

**What changed:** role + audience + context/task + output format + length.

### Visual learning
Use a topic-relevant Indian classroom visual, a simple plant-to-food flowchart, and an activity such as observing a plant in sunlight. Images must be selected for the lesson—not reused as generic filler.

### Try it yourself
Ask the learner to improve this prompt:
“Explain water cycle.”

Learner should add:
- Role or point of view
- Target audience / class level
- Language and real-life context
- Requested format (example, steps, flowchart, quiz)
- Desired length

Show a sample improved prompt only after the learner tries, or provide a reveal control.

### Quick quiz
1. Which prompt is more useful for a specific audience?
2. What does specifying an output format help the AI do?
3. Which details should you verify in an AI-generated answer?

After checking, explain each answer—not just show a score.

### Memory tip
**Role + Audience + Context + Format + Length = Better Prompt**

### Resource shortcut
Provide a QR/link card for a reusable prompt template, related short video, or printable practice sheet. QR destinations must be real and checked before publishing.

## UX / interaction requirements

- Bilingual Hindi/English content and UI labels.
- Mobile-first, accessible cards with readable line length and strong contrast.
- Before/After comparison must remain understandable on narrow screens; stack cards vertically on mobile.
- Try-it prompt supports editing, copy, and a reveal/sample response; don't imply a real AI call unless one is implemented.
- Quiz supports selection, answer checking, score, and explanatory feedback.
- Timer remains a reading aid, not an auto-advance mechanism. Learner manually advances.
- Keep the current authentication and server-side daily access rules intact. Demo/localStorage paths must never be presented as secure backend access.
- Use safe text rendering for learner input; do not inject raw HTML from prompts or answers.
- Preserve audio controls for lesson text where supported by browser/device voices.
- Include keyboard focus, accessible labels, and responsive checks.

## Verification status

### Implemented
- [x] Two interactive lessons exist in Hindi and English.
- [x] Before/After prompt comparison is rendered.
- [x] Try-it-yourself editor, labelled sample reveal, and copy control work without claiming a real AI call.
- [x] Prompt quiz calculates a score and displays explanations.
- [x] Photosynthesis lesson includes an input/output flow and a two-question knowledge check.
- [x] Completion state is saved locally on the current device.
- [x] Stage 2 timer remains a manual reading aid; audio uses device speech synthesis.
- [x] Published content is fetched only after Supabase sign-in; page access is protected by RLS and the server-side daily unlock function.
- [x] The public unlock wrapper now runs as SECURITY INVOKER; the private implementation remains SECURITY DEFINER with an explicit auth.uid() check.
- [x] Supabase Security Advisor returned no security lints after the wrapper privilege change.

### Automated QA passed
- [x] 320 / 390 / 768 / 1440px viewport checks report zero horizontal overflow; desktop uses the three-column lesson layout.
- [x] Mobile and desktop home/lesson screenshots captured as a GitHub Actions artifact and visually inspected.
- [x] Prompt text, selected quiz answers and revealed sample persist across Hindi/English changes.
- [x] Prompt quiz 0/3, 2/3 and 3/3 paths; unanswered state is blocked with a clear message.
- [x] Photosynthesis two-question quiz computes 2/2 and explains the science.
- [x] Completion state survives reload on the same device.
- [x] Main navigation works; unfinished Explore/Profile controls are disabled.
- [x] Published reader account controls and bilingual book/chapter labels switch with the language setting.
- [x] Account panel is hidden while a lesson or legacy reader is open, keeping focus on the active reading experience.
- [x] Live Supabase anonymous catalog/page/RPC access regression tests pass.
- [x] Browser runtime reports no JavaScript page errors.
- **Result:** 19/19 Playwright tests passed in GitHub Actions (run 38), including bilingual account controls and mobile touch emulation.

### Published Supabase content
- 4 published books, 4 published chapters and 12 pages total.
- Two new bilingual books are live in the database: Better Prompts and Class 5 Photosynthesis (3 pages each).

### Still not verified
- Real user signup, email confirmation, sign-in, sign-out and session restoration using a real inbox.
- Authenticated end-to-end unlock, idempotent same-chapter access, and second-chapter denial using a disposable test account.
- Physical Android browser QA and pixel-level visual comparison against every Stitch frame.
- Full modular block authoring engine, actual lesson photos, verified QR resources, and complete Home/My Books/Explore/Profile navigation.

The live Stitch screenshots are partial viewport references, not exported source assets. The current UI follows the observed palette and layout direction but is not claimed to be a pixel-perfect recreation.

## Not in the current MVP

- No new AI model/API or API key requirement.
- No paid service or infrastructure.
- No redesign of the Supabase daily-access security model.
- No claim that screenshots or external recording can be prevented.
- No production readiness claim until real signup/login and daily-unlock end-to-end checks pass.
