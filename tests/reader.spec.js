const { test, expect } = require('@playwright/test');

test('loads the bilingual library and switches to Hindi', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/अGyan360 Smart Reader/);
  await expect(page.locator('#library')).toBeVisible();
  await expect(page.locator('#bookTitle')).toContainText('AI Tools');

  await page.locator('#language').click();
  await expect(page.locator('#headline')).toContainText('एक उपयोगी विचार');
  await expect(page.locator('#bookTitle')).toContainText('AI टूल्स');
});

test('opens a book and supports manual page navigation', async ({ page }) => {
  await page.goto('/');
  await page.locator('#openBook').click();

  await expect(page.locator('#reader')).toBeVisible();
  await expect(page.locator('#pageLabel')).toContainText('Page 1 of 3');
  await expect(page.locator('#prev')).toBeDisabled();

  await page.locator('#next').click();
  await expect(page.locator('#pageLabel')).toContainText('Page 2 of 3');
  await expect(page.locator('#prev')).toBeEnabled();

  await expect(page.locator('body')).toHaveClass(/reader-open/);
  await expect(page.locator('.hero')).toBeHidden();
  await expect(page.locator('.bottom')).toBeHidden();
  await page.locator('#back').click();
  await expect(page.locator('body')).not.toHaveClass(/reader-open/);
  await expect(page.locator('#library')).toBeVisible();
  await expect(page.locator('#stage3Library')).toBeVisible();
  await expect(page.locator('#accountPanel')).toBeVisible();
});

test('shows the timer warning without automatically advancing', async ({ page }) => {
  await page.goto('/');
  await page.locator('#openBook').click();

  await expect(page.locator('#warning')).toHaveClass(/show/, { timeout: 25000 });
  await expect(page.locator('#pageLabel')).toContainText('Page 1 of 3');
  await expect(page.locator('#warningNext')).toBeVisible();

  await page.locator('#warningNext').click();
  await expect(page.locator('#pageLabel')).toContainText('Page 2 of 3');
});

test('opens the second sample book', async ({ page }) => {
  await page.goto('/');
  await page.locator('#openBook2').click();
  await expect(page.locator('#chapterTitle')).toContainText('Make focus easier');
  await expect(page.locator('#pageHeading')).toContainText('Shrink the first step');
});
test('provides page read-aloud controls and speaks the current page', async ({ page }) => {
  await page.addInitScript(() => {
    class MockUtterance {
      constructor(text) { this.text = text; }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: MockUtterance, configurable: true });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        paused: false,
        cancel() {},
        getVoices() { return [{ lang: 'en-IN' }]; },
        speak(utterance) { window.__lastSpokenText = utterance.text; },
        pause() { this.paused = true; },
        resume() { this.paused = false; }
      },
      configurable: true
    });
  });
  await page.goto('/');
  await page.locator('#openBook').click();
  await expect(page.locator('#audioPlay')).toBeVisible();
  await expect(page.locator('#audioSpeed')).toBeVisible();
  await page.locator('#audioPlay').click();
  await expect.poll(() => page.evaluate(() => window.__lastSpokenText)).toContain('Begin with the task');
});

test('Stage 3 prompt lesson supports practice, sample reveal, scoring and saved progress', async ({ page }) => {
  await page.goto('/');
  await page.locator('#s3Open1').click();
  await expect(page.locator('#accountPanel')).toBeHidden();
  await expect(page.locator('body')).toHaveClass(/lesson-open/);
  await expect(page.locator('.hero')).toBeHidden();
  await expect(page.locator('.bottom')).toBeHidden();
  await expect(page.locator('#s3LessonView')).toHaveClass(/active/);
  await expect(page.locator('#s3Title')).toContainText('Get better answers from ChatGPT');
  await expect(page.locator('#s3TryInput')).toBeVisible();

  await page.locator('#s3TryInput').fill('Act as a teacher. Explain the water cycle to Class 5 in simple Hindi using a short example.');
  await page.locator('#s3Reveal').click();
  await expect(page.locator('#s3Sample')).toBeVisible();

  await page.locator('input[name="s3q1"][value="1"]').check();
  await page.locator('input[name="s3q2"][value="1"]').check();
  await page.locator('input[name="s3q3"][value="1"]').check();
  await page.locator('#s3Check').click();
  await expect(page.locator('#s3QuizResult')).toContainText('3/3');

  await page.locator('#s3Finish').click();
  await expect(page.locator('#s3Dynamic')).toContainText('Progress is saved');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('agyan-s3-progress')))).toMatchObject({1:true});
  await page.locator('#s3Back').click();
  await expect(page.locator('#s3Progress1')).toContainText('Completed');
  await page.reload();
  await expect(page.locator('#s3Progress1')).toContainText('Completed');
});

test('Stage 3 photosynthesis lesson scores two MCQs and explains the science', async ({ page }) => {
  await page.goto('/');
  await page.locator('#s3Open2').click();
  await expect(page.locator('#s3Title')).toContainText('How plants make their food');
  await page.locator('input[name="plantq1"][value="1"]').check();
  await page.locator('input[name="plantq2"][value="1"]').check();
  await page.locator('#s3CheckPlant').click();
  await expect(page.locator('#s3PlantResult')).toContainText('2/2');
  await expect(page.locator('#s3PlantResult')).toContainText('water and carbon dioxide');
  await page.locator('#s3Finish').click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('agyan-s3-progress')))).toMatchObject({2:true});
});

test('Stage 3 lesson content switches to Hindi while a lesson is open', async ({ page }) => {
  await page.goto('/');
  await page.locator('#s3Open1').click();
  await page.locator('#language').click();
  await expect(page.locator('#s3Title')).toContainText('ChatGPT से बेहतर जवाब पाएं');
  await expect(page.locator('#s3Dynamic')).toContainText('खुद');
});


test('Stage 3 quiz computes 0/3, 2/3 and requires all answers', async ({ page }) => {
  await page.goto('/');
  await page.locator('#s3Open1').click();
  await page.locator('#s3Check').click();
  await expect(page.locator('#s3QuizResult')).toContainText('Please answer all three questions');

  await page.locator('input[name="s3q1"][value="0"]').check();
  await page.locator('input[name="s3q2"][value="0"]').check();
  await page.locator('input[name="s3q3"][value="0"]').check();
  await page.locator('#s3Check').click();
  await expect(page.locator('#s3QuizResult')).toContainText('0/3');

  await page.locator('input[name="s3q2"][value="1"]').check();
  await page.locator('input[name="s3q3"][value="1"]').check();
  await page.locator('#s3Check').click();
  await expect(page.locator('#s3QuizResult')).toContainText('2/3');
});

test('switching language preserves prompt, selected answers and sample reveal', async ({ page }) => {
  await page.goto('/');
  await page.locator('#s3Open1').click();
  await page.locator('#s3TryInput').fill('Explain the water cycle to Class 5 with four steps.');
  await page.locator('input[name="s3q1"][value="1"]').check();
  await page.locator('#s3Reveal').click();
  await page.locator('#language').click();
  await expect(page.locator('#s3Title')).toContainText('ChatGPT से बेहतर जवाब पाएं');
  await expect(page.locator('#s3TryInput')).toHaveValue('Explain the water cycle to Class 5 with four steps.');
  await expect(page.locator('input[name="s3q1"][value="1"]')).toBeChecked();
  await expect(page.locator('#s3Sample')).toBeVisible();
});

for (const width of [320, 390, 768, 1440]) {
  test(`responsive layout has no horizontal overflow at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('#stage3Library')).toBeVisible();
    if (width === 390) await page.screenshot({ path: 'test-results/visual-mobile-home.png', fullPage: true });
    if (width === 1440) await page.screenshot({ path: 'test-results/visual-desktop-home.png', fullPage: true });
    let dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);

    await page.locator('#s3Open1').click();
    await expect(page.locator('#s3LessonView')).toHaveClass(/active/);
    if (width === 390) await page.screenshot({ path: 'test-results/visual-mobile-lesson.png', fullPage: true });
    if (width === 1440) await page.screenshot({ path: 'test-results/visual-desktop-lesson.png', fullPage: true });
    dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
    if (width >= 1100) {
      const columns = await page.locator('.s3layout').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      expect(columns).toBe(3);
    }
    await context.close();
  });
}

test('published book catalog is public but chapter pages and daily unlock are not public', async ({ request }) => {
  const base = 'https://vzaomlrebciotqabwzja.supabase.co';
  const key = 'sb_publishable_jR267TXZtI6NROWetyZAJg_X9QNcgmO';
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const booksResponse = await request.get(`${base}/rest/v1/books?select=id,title&is_published=eq.true&limit=1`, { headers });
  expect(booksResponse.ok()).toBeTruthy();
  const books = await booksResponse.json();
  expect(books.length).toBeGreaterThan(0);

  const chaptersResponse = await request.get(`${base}/rest/v1/chapters?select=id,book_id&book_id=eq.${books[0].id}&is_published=eq.true&limit=1`, { headers });
  expect(chaptersResponse.ok()).toBeTruthy();
  const chapters = await chaptersResponse.json();
  expect(chapters.length).toBeGreaterThan(0);

  const pagesResponse = await request.get(`${base}/rest/v1/chapter_pages?select=id&chapter_id=eq.${chapters[0].id}`, { headers });
  if (pagesResponse.ok()) expect(await pagesResponse.json()).toHaveLength(0);
  else expect([401, 403]).toContain(pagesResponse.status());

  const unlockResponse = await request.post(`${base}/rest/v1/rpc/unlock_daily_chapter`, { headers, data: { p_chapter_id: chapters[0].id } });
  expect(unlockResponse.ok()).toBeFalsy();
});


test('main navigation keeps unfinished areas clearly disabled', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#navHome')).toBeEnabled();
  await expect(page.locator('#navBooks')).toBeEnabled();
  await expect(page.getByRole('button', { name: /Explore/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Profile/ })).toBeDisabled();
  await page.locator('#navBooks').click();
  await expect(page.locator('#stage3Library')).toBeInViewport();
  await page.locator('#openBook').click();
  await expect(page.locator('#reader')).toBeVisible();
  await expect(page.locator('body')).toHaveClass(/reader-open/);
  await expect(page.locator('.hero')).toBeHidden();
  await expect(page.locator('.bottom')).toBeHidden();
  await page.locator('#back').click();
  await expect(page.locator('#reader')).toBeHidden();
  await expect(page.locator('body')).not.toHaveClass(/reader-open/);
  await expect(page.locator('#stage3Library')).toBeVisible();
});


test('diagnostic: Stage 3 runtime binds its lesson controls', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const state = await page.evaluate(() => ({
    open1: typeof document.querySelector('#s3Open1')?.onclick,
    open2: typeof document.querySelector('#s3Open2')?.onclick,
    nav1: !!document.querySelector('#s3Nav1'),
    lesson: !!document.querySelector('#s3LessonView'),
    language: typeof lang
  }));
  console.log('STAGE3_DIAGNOSTIC', JSON.stringify(state), 'PAGE_ERRORS', JSON.stringify(errors));
  expect(state.open1).toBe('function');
  expect(errors).toEqual([]);
});


test('published reader account controls switch between English and Hindi', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#authTitle')).toContainText('Smart Reader Account');
  await expect(page.locator('#signInBtn')).toHaveText('Sign in');
  await page.locator('#language').click();
  await expect(page.locator('#authTitle')).toContainText('Smart Reader खाता');
  await expect(page.locator('#authEmail')).toHaveAttribute('placeholder', 'ईमेल पता');
  await expect(page.locator('#signInBtn')).toHaveText('साइन इन');
  await expect(page.locator('#backendBooksTitle')).toContainText('प्रकाशित किताबें');
});


test('mobile touch emulation can open, answer and return from a lesson', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3
  });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('#s3Open1').tap();
  await expect(page.locator('#s3LessonView')).toHaveClass(/active/);
  await page.locator('input[name="s3q1"][value="1"]').tap();
  await page.locator('input[name="s3q2"][value="1"]').tap();
  await page.locator('input[name="s3q3"][value="1"]').tap();
  await page.locator('#s3Check').tap();
  await expect(page.locator('#s3QuizResult')).toContainText('3/3');
  const widths = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
  await page.locator('#s3Back').tap();
  await expect(page.locator('#stage3Library')).toBeVisible();
  await context.close();
});

test('Stage 3 bilingual lesson audio and journey are usable at 390px; speech is mocked', async ({ browser }) => {
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage();
 try {
 await page.addInitScript(()=>{
  class MockUtterance{constructor(text){this.text=text}}
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices(){return [{lang:'en-IN',name:'English basic',localService:true},{lang:'en-IN',name:'English Natural Female',localService:true},{lang:'hi-IN',name:'Hindi basic',localService:true},{lang:'hi-IN',name:'Swara Natural',localService:true}]},
   speak(u){window.__lessonAudio={text:u.text,lang:u.lang,rate:u.rate,pitch:u.pitch,voice:u.voice?.name};window.__lessonCurrent=u;(window.__lessonSentences??=[]).push(window.__lessonAudio);u.onstart?.();},
   cancel(){window.__lessonCancelled=(window.__lessonCancelled||0)+1},
   pause(){window.__lessonPaused=true},resume(){window.__lessonPaused=false}
  },configurable:true});
 });
 await page.goto('/');
 await page.locator('#s3Open1').click();
 await expect(page.locator('#s3AudioPlay')).toBeVisible();
 await expect(page.locator('#s3Journey button')).toHaveCount(5);
 await expect(page.locator('#s3Journey')).toContainText('Try Yourself');
 await page.locator('#s3TryInput').fill('Private sample input that should not be spoken');
 await page.locator('#s3AudioSpeed').selectOption('1.25');
 await page.locator('#s3AudioPlay').click();
 const en=await page.evaluate(()=>{window.__lessonCurrent.onend();return window.__lessonAudio;});
 expect(en.lang).toBe('en-IN');expect(en.rate).toBe(1.25);expect(en.pitch).toBe(1.04);expect(en.voice).toBe('English Natural Female');expect(en.text).toContain('A real classroom problem');expect(en.text).not.toContain('Private sample input');
 await page.locator('#s3AudioPause').click();
 await expect(page.locator('#s3AudioPause')).toHaveText('Resume');
 await page.locator('#s3AudioPause').click();
 // Exercise the complete authored narration queue; no typed prompt can reach speech.
 const spoken=await page.evaluate(()=>{for(let i=0;i<100;i++){const u=window.__lessonCurrent,before=window.__lessonSentences.length;u.onend();if(window.__lessonSentences.length===before)break;}return window.__lessonSentences.map(x=>x.text).join(' ');});
 expect(spoken).toContain('A real classroom problem');expect(spoken).not.toContain('Private sample input');
 await expect(page.locator('#s3AudioPlay')).toBeEnabled();
 await page.locator('#s3AudioPlay').click();
 await page.evaluate(()=>{window.__staleLessonUtterance=window.__lessonCurrent});
 await page.locator('#language').click();
 await expect(page.locator('#s3AudioPlay')).toContainText('पाठ सुनें');
 await expect(page.locator('#s3Journey')).toContainText('खुद आजमाएं');
 await expect(page.locator('#s3AudioPlay')).toBeEnabled();
 await page.locator('#s3AudioPlay').click();
 const hindi=await page.evaluate(()=>{const count=window.__lessonSentences.length;window.__staleLessonUtterance.onend();return {utterance:window.__lessonAudio,unchanged:count===window.__lessonSentences.length};});
 expect(hindi.utterance.lang).toBe('hi-IN');expect(hindi.utterance.voice).toBe('Swara Natural');expect(hindi.utterance.pitch).toBe(1.12);expect(hindi.unchanged).toBe(true);
 await page.locator('#s3AudioStop').click();
 await expect(page.locator('#s3AudioStatus')).toContainText('बंद');
 await page.locator('#s3Back').click();
 await page.locator('#s3Open2').click();
 await expect(page.locator('#s3Journey button')).toHaveCount(4);
 await expect(page.locator('#s3AudioPlay')).toBeVisible();
 await page.locator('#s3AudioPlay').click();
 const science=await page.evaluate(()=>{const first=window.__lessonSentences.length-1;for(let i=0;i<100;i++){const before=window.__lessonSentences.length;window.__lessonCurrent.onend();if(window.__lessonSentences.length===before)break;}return window.__lessonSentences.slice(first).map(x=>x.text).join(' ');});expect(science).toContain('प्रकाश संश्लेषण');
 await page.locator('#s3Back').click();
 await expect(page.locator('#s3AudioBar')).toBeHidden();
 await expect(page.locator('#stage3Library')).toBeVisible();
 const widths=await page.evaluate(()=>({vw:innerWidth,doc:document.documentElement.scrollWidth}));
 expect(widths.doc).toBeLessThanOrEqual(widths.vw);
 } finally {await context.close()}
});

test('Stitch-inspired slide mode: real navigation, authored comparisons, quiz result and next chapter retain state', async ({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage();
 try{
 await page.goto('/');
 await page.locator('#s3Open1').click();
 await page.locator('#s3SlideToggle').click();
 await expect(page.locator('#s3SlideStatus')).toContainText('1/6');
 await expect(page.locator('#s3Dynamic > :visible')).toHaveCount(1);
 await expect(page.locator('#s3SlidePrev')).toBeDisabled();
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('#s3Dynamic > :visible')).toContainText('A simple prompt formula');
 await page.locator('#s3Journey button').nth(2).click();
 await expect(page.locator('#s3SlideStatus')).toContainText('3/6');
 await page.locator('#s3BeforeExample summary').click();
 await expect(page.locator('#s3BeforeExample p')).toContainText('not live AI');
 await page.locator('#s3AfterExample summary').click();
 await expect(page.locator('#s3AfterExample p')).toContainText('tiny kitchens');
 await page.locator('#language').click();
 await expect(page.locator('#s3SlideStatus')).toContainText('3/6');
 await expect(page.locator('#s3AfterExample')).toHaveAttribute('open','');
 await expect(page.locator('#s3AfterExample p')).toContainText('क्लोरोफिल');
 await page.locator('#s3SlideNext').click();
 await page.locator('#s3TryInput').fill('my sample prompt');
 await page.locator('#s3Reveal').click();
 await page.locator('#s3SlidePrev').click();
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('#s3TryInput')).toHaveValue('my sample prompt');
 await expect(page.locator('#s3Sample')).toBeVisible();
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('#s3SlideNext')).toBeDisabled();
 await page.locator('input[name="s3q1"][value="1"]').check();
 await page.locator('input[name="s3q2"][value="0"]').check();
 await page.locator('input[name="s3q3"][value="1"]').check();
 await page.locator('#s3Check').click();
 await expect(page.locator('#s3QuizResult')).toContainText('2/3');
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('#s3SlideResult')).toBeVisible();
 await expect(page.locator('#s3SlideResult')).toContainText('2/3');
 await expect(page.locator('#s3SlideStatus')).toContainText('6/6');
 await page.locator('#s3SlidePrev').click();
 await page.locator('input[name="s3q2"][value="1"]').check();
 await expect(page.locator('#s3SlideNext')).toBeDisabled();
 await expect(page.locator('#s3QuizResult')).toBeEmpty();
 await page.locator('input[name="s3q2"][value="0"]').check();
 await page.locator('#s3Check').click();
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('#s3SlideResult')).toContainText('2/3');
 await page.screenshot({path:'test-results/visual-mobile-slides-result.png',fullPage:true});
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('#s3Title')).toContainText('पौधे');
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('.s3diagram')).toBeVisible();
 await expect(page.locator('.s3diagram')).toContainText('कच्चा माल');
 await page.locator('#s3SlideToggle').click();
 await expect(page.locator('#s3Dynamic > :visible')).toHaveCount(5);
 await page.locator('#s3Back').click();
 await page.locator('#s3Open1').click();
 await expect(page.locator('#s3TryInput')).toHaveValue('my sample prompt');
 await expect(page.locator('#s3QuizResult')).toContainText('2/3');
 await expect(page.locator('#s3Sample')).toBeVisible();
 const widths=await page.evaluate(()=>({vw:innerWidth,doc:document.documentElement.scrollWidth}));
 expect(widths.doc).toBeLessThanOrEqual(widths.vw);
 }finally{await context.close()}
});


test('Stitch home shows real lesson progress, resumes the next chapter and resets local demo progress', async ({ page }) => {
 await page.addInitScript(()=>{window.confirm=()=>true;});
 await page.goto('/');
 await expect(page.locator('#s3HomeJourney')).toBeVisible();
 await expect(page.locator('#s3HomeProgressText')).toHaveText('0 of 2 lessons complete');
 await expect(page.locator('#s3HomeProgressBar')).toHaveCSS('width','0px');
 await page.locator('#s3Open1').click();
 await page.locator('#s3Finish').click();
 await page.locator('#s3Back').click();
 await expect(page.locator('#s3HomeProgressText')).toHaveText('1 of 2 lessons complete');
 await expect(page.locator('#s3HomeProgressBar')).not.toHaveCSS('width','0px');
 await page.locator('#s3ResumeLesson').click();
 await expect(page.locator('#s3Title')).toContainText('How plants make their food');
 await page.locator('#s3Back').click();
 await page.locator('#s3ResetProgress').click();
 await expect(page.locator('#s3HomeProgressText')).toHaveText('0 of 2 lessons complete');
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem('agyan-s3-progress'))).toBeNull();
 await page.locator('#language').click();
 await expect(page.locator('#s3HomeProgressText')).toContainText('0 / 2 पाठ पूरे');
 await expect(page.locator('#s3ResumeLesson')).toContainText('पढ़ना जारी रखें');
});

test('Stitch editorial artwork, slide entry, prompt chips and actual per-answer result work on mobile', async ({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage();
 try{
 await page.goto('/');
 await expect(page.locator('#s3HomeArt1 svg')).toBeVisible();
 await expect(page.locator('#s3HomeArt2 svg')).toBeVisible();
 await expect(page.locator('#s3HomeArt1 svg')).toHaveAttribute('aria-label',/teacher and two pupils/);
 await expect(page.locator('#s3HomeArt2 svg')).toHaveAttribute('aria-label',/green plant/);
 await page.screenshot({path:'test-results/visual-editorial-home-mobile.png',fullPage:true});
 await page.locator('#s3StartSlides1').click();
 await expect(page.locator('#s3SlideToggle')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#s3Dynamic .s3lessonart svg')).toBeVisible();
 await page.screenshot({path:'test-results/visual-editorial-story-mobile.png',fullPage:true});
 await page.locator('#s3Journey button').nth(3).click();
 const editor=page.locator('#s3TryInput');await editor.fill('Explain the water cycle.');
 await page.getByRole('button',{name:'Audience',exact:true}).click();
 await expect(editor).toHaveValue('Explain the water cycle. For Class 5 students.');
 await page.getByRole('button',{name:'Audience',exact:true}).click();
 await expect(editor).toHaveValue('Explain the water cycle. For Class 5 students.');
 await page.locator('#language').click();
 await expect(editor).toHaveValue('Explain the water cycle. For Class 5 students.');
 await page.getByRole('button',{name:'भाषा',exact:true}).click();
 await expect(editor).toHaveValue('Explain the water cycle. For Class 5 students. आसान हिंदी में।');
 await page.screenshot({path:'test-results/visual-editorial-prompt-mobile.png',fullPage:true});
 await page.locator('#s3SlideNext').click();
 await page.locator('input[name="s3q1"][value="1"]').check();await page.locator('input[name="s3q2"][value="0"]').check();await page.locator('input[name="s3q3"][value="1"]').check();
 await page.locator('#s3Check').click();await page.locator('#s3SlideNext').click();
 await expect(page.locator('.s3resultbadge')).toHaveText('2/3');
 await expect(page.locator('.s3answerlist li[data-correct="true"]')).toHaveCount(2);
 await expect(page.locator('.s3answerlist li[data-correct="false"]')).toHaveCount(1);
 await expect(page.locator('#s3ResourcesInline')).toContainText('जांच के बाद');
 await page.screenshot({path:'test-results/visual-editorial-result-mobile.png',fullPage:true});
 await page.locator('#s3SlideNext').click();
 await expect(page.locator('.s3lessonart svg')).toHaveAttribute('aria-label',/पौधा/);
 await page.screenshot({path:'test-results/visual-editorial-science-mobile.png',fullPage:true});
 const widths=await page.evaluate(()=>({vw:innerWidth,doc:document.documentElement.scrollWidth}));
 expect(widths.doc).toBeLessThanOrEqual(widths.vw);
 }finally{await context.close()}
});

test('teacher voice shares sentence pacing and cancels delayed voice loading on navigation',async({page})=>{
 await page.addInitScript(()=>{
  class MockUtterance{constructor(text){this.text=text}}
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});
  const voices=[],listeners=new Set();window.__voiceList=voices;window.__spoken=[];
  Object.defineProperty(window,'speechSynthesis',{value:{paused:false,getVoices(){return voices},
   speak(u){window.__spoken.push(u);window.__current=u},cancel(){},pause(){this.paused=true},resume(){this.paused=false},
   addEventListener(name,fn){if(name==='voiceschanged')listeners.add(fn)},removeEventListener(name,fn){listeners.delete(fn)}
  },configurable:true});window.__loadVoices=()=>{voices.push({lang:'hi-IN',name:'Swara Natural',localService:true});for(const fn of [...listeners])fn()};
 });
 await page.goto('/');await page.locator('#language').click();await page.locator('#openBook').click();await page.locator('#audioPlay').click();
 await page.locator('#audioStop').click();
 await page.evaluate(()=>window.__loadVoices());expect(await page.evaluate(()=>window.__spoken.length)).toBe(0);
 await page.locator('#audioPlay').click();
 const first=await page.evaluate(()=>({text:window.__current.text,lang:window.__current.lang,voice:window.__current.voice.name,pitch:window.__current.pitch}));
 expect(first.lang).toBe('hi-IN');expect(first.voice).toBe('Swara Natural');expect(first.pitch).toBe(1.12);
 await page.evaluate(()=>window.__current.onend());expect(await page.evaluate(()=>window.__spoken.length)).toBe(2);
 await page.evaluate(()=>{window.__stale=window.__current});await page.locator('#audioStop').click();
 await page.evaluate(()=>window.__stale.onend());expect(await page.evaluate(()=>window.__spoken.length)).toBe(2);
});

test('real speech start is distinguished from loading, reports device failure categories and detects missing language',async({page})=>{
 await page.addInitScript(()=>{
  class MockUtterance{constructor(text){this.text=text}}
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});
  window.__available=[{lang:'en-IN',name:'Device English',localService:true}];
  window.__calls=0;
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return window.__available},
   speak(u){window.__utterance=u;window.__calls++},cancel(){},pause(){},resume(){},addEventListener(){},removeEventListener(){}
  },configurable:true});
 });
 await page.goto('/');await page.locator('#s3Open1').click();
 await page.locator('#s3VoiceCheck').click();
 await expect(page.locator('#s3VoiceInfo')).toContainText('1 English (1 local)');
 await page.locator('#s3AudioPlay').click();
 await expect(page.locator('#s3AudioStatus')).toContainText('Starting lesson audio');
 await expect(page.locator('#s3AudioPause')).toBeDisabled();await expect(page.locator('#s3AudioStop')).toBeEnabled();
 await page.evaluate(()=>window.__utterance.onstart());
 await expect(page.locator('#s3AudioStatus')).toContainText('Reading the lesson aloud');
 await expect(page.locator('#s3AudioPause')).toBeEnabled();
 await page.evaluate(()=>window.__utterance.onerror({error:'audio-hardware'}));
 await expect(page.locator('#s3AudioStatus')).toContainText('audio-hardware');
 await expect(page.locator('#s3AudioStatus')).toContainText('Check speakers');
 await expect(page.locator('#s3AudioPlay')).toBeEnabled();await expect(page.locator('#s3AudioStop')).toBeDisabled();
 await page.locator('#language').click();await page.locator('#s3VoiceCheck').click();
 await expect(page.locator('#s3VoiceInfo')).toContainText('0 हिंदी');
 await page.locator('#s3AudioPlay').click();
 await expect(page.locator('#s3AudioStatus')).toContainText('language-unavailable');
 expect(await page.evaluate(()=>window.__calls)).toBe(1);
 await page.evaluate(()=>{window.__available=[]});
 await page.locator('#s3VoiceCheck').click();await expect(page.locator('#s3VoiceInfo')).toContainText('सूची में नहीं हैं');
 await page.locator('#s3AudioPlay').click();
 await expect.poll(()=>page.evaluate(()=>window.__calls)).toBe(2);
 await page.evaluate(()=>window.__utterance.onerror({error:'synthesis-unavailable'}));
 await expect(page.locator('#s3AudioStatus')).toContainText('synthesis-unavailable');
 await expect(page.locator('#s3AudioPlay')).toBeEnabled();
});
test('legacy reader stops queued narration when leaving the reader or completing the chapter',async({page})=>{
 await page.addInitScript(()=>{
  class MockUtterance{constructor(text){this.text=text}}
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});window.__spoken=0;
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return [{lang:'en-IN',name:'English',localService:true}]},speak(u){window.__spoken++;window.__current=u;u.onstart?.()},cancel(){},pause(){},resume(){}},configurable:true});
 });
 await page.goto('/');await page.locator('#openBook').click();await page.locator('#audioPlay').click();
 await page.locator('#back').click();await page.evaluate(()=>window.__current.onend());
 expect(await page.evaluate(()=>window.__spoken)).toBe(1);
 await page.locator('#openBook').click();await page.locator('#next').click();await page.locator('#next').click();await page.locator('#audioPlay').click();
 await page.locator('#next').click();await page.evaluate(()=>window.__current.onend());
 expect(await page.evaluate(()=>window.__spoken)).toBe(2);
 await expect(page.locator('#chapterTitle')).toContainText('Chapter completed');
 await expect(page.locator('#audioPlay')).toBeEnabled();
});
