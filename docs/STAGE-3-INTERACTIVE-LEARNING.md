# Smart Reader Stage 3 — Interactive Learning Experience

**Status:** Stage 3 scope and sample lesson authored on branch `stage-3-interactive-learning`.
**Product:** अGyan360 Smart Reader
**Goal:** Move beyond passive ebook pages to short, practical, interactive learning units.
**Stage 1 baseline:** Supabase schema, RLS, and server-enforced one-chapter-per-IST-day unlock.
**Stage 2 baseline:** Mobile-first bilingual reader prototype, account UI, reader timer, manual page navigation, watermark and device speech synthesis.
**Stage 3 scope:** Content block model, reusable lesson flow, sample prompt-engineering lesson, and interaction/QA requirements. This document does not claim these features are already wired into the live app.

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

## Stage 3 acceptance checklist

- [ ] A lesson can render a variable sequence of modular blocks.
- [ ] Sample “Better ChatGPT prompts” lesson is available in Hindi and English.
- [ ] Before/After comparison works responsively.
- [ ] Try-it-yourself interaction supports input and example reveal without pretending to call an AI model.
- [ ] Quiz answers, score, and explanations work.
- [ ] Memory tip and QR/resource card display only verified resource destinations.
- [ ] Lesson reading, timer, manual navigation, and speech controls continue to work.
- [ ] Authenticated published content still requires the existing server-side daily unlock.
- [ ] Mobile and desktop UI checks pass.
- [ ] README accurately describes implemented vs planned functionality.

## Not in Stage 3

- No new AI model/API or API key requirement.
- No paid service or infrastructure.
- No redesign of the Supabase daily-access security model.
- No claim that screenshots or external recording can be prevented.
- No production readiness claim until real signup/login and daily-unlock end-to-end checks pass.
