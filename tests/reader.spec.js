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
  // Before the free-book migration all books are protected. After it, select only a protected title.
  const schemaProbe = await request.get(`${base}/rest/v1/books?select=is_free&limit=1`, { headers });
  const freeColumnExists = schemaProbe.ok();
  if (!freeColumnExists) {
    expect(schemaProbe.status()).toBe(400);
    expect((await schemaProbe.json()).message).toMatch(/is_free/);
  }
  const booksResponse = await request.get(`${base}/rest/v1/books?select=id,title&is_published=eq.true${freeColumnExists ? "&is_free=eq.false" : ""}&limit=1`, { headers });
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
  // New UI removes dead actions from the accessible navigation but retains their disabled DOM state.
  const future=page.locator('.bottom button.masterni-future-nav');
  await expect(future).toHaveCount(2);
  for (const button of await future.all()){await expect(button).toBeDisabled();await expect(button).toBeHidden();}
  await expect(page.getByRole('button',{name:/Explore|Profile/})).toHaveCount(0);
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
   speak(u){window.__lessonAudio={text:u.text,lang:u.lang,rate:u.rate,pitch:u.pitch,voice:u.voice?.name};window.__lessonCurrent=u;(window.__lessonSentences??=[]).push(window.__lessonAudio);},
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


test('classic free book is accessible without sign-in; only scoped mock public reads; unrelated guide cannot use approved recordings', async ({ page }) => {
  await page.route('**/npm/@supabase/supabase-js@2', async route => route.fulfill({contentType:'application/javascript', body:`
    window.__freeReads = [];
    window.supabase = {createClient(url,key,options) {
      if (!options) return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>{}}};
      window.__freeOptions=options;
      return {from(table){
        const conditions={};
        const query={select(fields){conditions.select=fields;return query},eq(k,v){conditions[k]=v;return query},order(k){conditions.order=k;return query},limit(n){conditions.limit=n;return query},
          then(resolve,reject){window.__freeReads.push({table,...conditions});
            let data=[];
            if(table==='books'&&conditions.is_free===true&&conditions.is_published===true)data=[{id:'book-1',title:'Fictional free teachers guide',description:'Demo text'}];
            if(table==='chapters'&&conditions.book_id==='book-1'&&conditions.is_published===true)data=[1,2,3].map(n=>({id:'chapter-'+n,chapter_number:n,title:'Synthetic chapter '+n}));
            if(table==='chapter_pages'&&/^chapter-[123]$/.test(conditions.chapter_id))data=[{content:'Synthetic lesson content '+conditions.chapter_id}];
            return Promise.resolve({data,error:null}).then(resolve,reject);
          }};
        return query;
      }};
    }};
  `}));
  await page.addInitScript(() => {
    class U { constructor(text){this.text=text;} }
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:U,configurable:true});
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[{lang:'hi-IN',name:'Mock Hindi'}],cancel:()=>{},
      speak(u){window.__freeSpoken=(window.__freeSpoken||[]).concat(u.text);setTimeout(()=>u.onend?.(),5)}
    }});
  });
  await page.goto('/');
  await expect(page.locator('#language')).toBeVisible();
  await expect(page.locator('#demoNote')).toBeVisible();
  await expect(page.locator('#freeBookLink')).toBeVisible();
  await page.locator('#language').click();
  await expect(page.locator('#freeBookLink')).toContainText('फ्री किताब');
  await page.locator('#freeBookLink').click();
  const reader=page.locator('#freeBookReader');
  await expect(reader.getByRole('heading',{level:1})).toHaveText('Fictional free teachers guide');
  await expect(reader.getByRole('heading',{level:2})).toHaveCount(3);
  await expect(reader.locator('.free-page')).toHaveCount(3);
  const reads=await page.evaluate(()=>window.__freeReads);
  expect(reads).toHaveLength(5);
  expect(reads[0]).toMatchObject({table:'books',is_free:true,is_published:true});
  expect(reads[1]).toMatchObject({table:'chapters',book_id:'book-1',is_published:true});
  expect(await page.evaluate(()=>window.__freeOptions.auth.persistSession)).toBe(false);
  // The fictional free-book data does not match the approved original recording
  // identity. Keep the original public read/route assertions above; verify the
  // replacement contract never substitutes unrelated audio or device speech.
  await expect(reader.locator('audio')).toHaveCount(0);
  for(let n=1;n<=3;n++){
    const listen=reader.getByRole('button',{name:'▶ Listen to chapter '+n,exact:true});
    await expect(listen).toBeDisabled();
    const controls=listen.locator('..');
    await expect(controls.getByRole('button',{name:'Pause audio'})).toBeDisabled();
    await expect(controls.getByRole('button',{name:'Stop audio'})).toBeDisabled();
    await expect(controls.getByRole('status')).toHaveText('Recorded narration not available yet');
    // Even an explicitly dispatched click must never invoke a device fallback.
    await listen.dispatchEvent('click');
  }
  expect(await page.evaluate(()=>window.__freeSpoken||[])).toHaveLength(0);
  await expect(reader.locator('.free-spoken, .stitch-recorded-active')).toHaveCount(0);
  await reader.getByRole('link',{name:/Smart Reader/}).click();
  await expect(page.locator('#freeBookReader')).toHaveCount(0);
  await expect(page.locator('#language')).toBeVisible();
});


// The user explicitly requested recorded-only free-book playback. Keep its
// previous follow/readability/manual/keyboard/paused/stale/error assertions,
// translated to real recorded-media controls. No speech synthesis is permitted
// in this route; only the unaffected regular-reader route exercises the adapter.
const { ORIGINAL_BOOK_ID, ORIGINAL_CHAPTERS } = require('./fixtures/original-free-book');

async function installApprovedFreeBookFixture(page, chapters=ORIGINAL_CHAPTERS) {
  await page.route('**/npm/@supabase/supabase-js@2', route=>route.fulfill({contentType:'application/javascript',body:`
    const records=${JSON.stringify(chapters)};
    window.supabase={createClient(url,key,options){if(!options)return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>{}}};
    return {from(table){let id='';const q={select(){return q},eq(k,v){if(k==='chapter_id')id=v;return q},order(){return q},limit(){return q},then(resolve){
    const data=table==='books'?[{id:${JSON.stringify(ORIGINAL_BOOK_ID)},title:'AI se Class Interesting Banao',description:'Teacher guide'}]:table==='chapters'?records.map(({id,title,chapter_number})=>({id,title,chapter_number})):records.filter(c=>c.id===id).map(c=>({content:c.content}));
    return Promise.resolve({data,error:null}).then(resolve)}};return q;}}}};
  `}));
}

test('recorded free book follows approximate reading position at mobile size with keyboard and manual override', async ({ browser }) => {
  const context=await browser.newContext({viewport:{width:390,height:640},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try {
    const page=await context.newPage();
    await installApprovedFreeBookFixture(page);
    // The tiny local static test server returns entire WAVs even when Chromium
    // asks for a byte range. Supply real byte ranges from the unchanged approved
    // WAV files so native media seeking tests the same byte-range semantics as
    // static production hosting, rather than stubbing playback or time events.
    const fs=require('node:fs'), path=require('node:path');
    await page.route(/\/audio\/ch[123]\.wav$/, route=>{
      const file=route.request().url().match(/ch[123]\.wav$/)[0];
      const bytes=fs.readFileSync(path.join(__dirname,'../audio',file));
      const range=route.request().headers()['range']?.match(/^bytes=(\d+)-(\d*)$/);
      if(!range)return route.fulfill({status:200,headers:{'Content-Type':'audio/wav','Content-Length':String(bytes.length),'Accept-Ranges':'bytes'},body:bytes});
      const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),bytes.length-1):bytes.length-1;
      return route.fulfill({status:206,headers:{'Content-Type':'audio/wav','Content-Range':`bytes ${start}-${end}/${bytes.length}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'},body:bytes.subarray(start,end+1)});
    });
    await page.route('**/audio/ch2.wav?qa-missing=1', route=>route.fulfill({status:404,body:'Test unavailable recording'}));
    await page.addInitScript(()=>{
      window.__utterances=[];window.__followScrolls=[];
      const real=Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView=function(options){
        if(this.classList.contains('free-speech-segment'))window.__followScrolls.push({text:this.textContent.trim(),behavior:options?.behavior});
        return real.call(this,options);
      };
      class U {constructor(text){this.text=text;}}
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:U,configurable:true});
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'hi-IN',name:'Mock'}],cancel(){},pause(){},resume(){},speak(u){window.__utterances.push(u)}}});
    });
    await page.goto('/?free=1');
    const reader=page.locator('#freeBookReader'),follow=reader.getByRole('checkbox',{name:/Follow narration/});
    const first=reader.getByRole('button',{name:'▶ Listen to chapter 1',exact:true}),second=reader.getByRole('button',{name:'▶ Listen to chapter 2',exact:true});
    const controls1=first.locator('..'),controls2=second.locator('..');
    const audio=n=>reader.locator('audio[data-chapter-audio="'+n+'"]');
    const marker=reader.locator('.stitch-recorded-active');
    const assertNoSpeech=async()=>{
      await expect(reader.locator('.free-spoken')).toHaveCount(0);
      expect(await page.evaluate(()=>window.__utterances.length)).toBe(0);
    };
    // Seek to the middle of a rendered sentence's approximate weighted interval.
    // This validates recorded follow mechanics, not word-level transcription.
    const seekTo=async(n,text)=>{await audio(n).evaluate((a,{n,text})=>{
      const h=document.getElementById('free-chapter-'+n),spans=[];
      for(let node=h.nextElementSibling;node&&!node.matches('h2');node=node.nextElementSibling){
        if(node.classList.contains('free-page'))spans.push(...node.querySelectorAll('.free-speech-segment'));
      }
      const k=spans.findIndex(x=>x.textContent.includes(text));
      if(k<0)throw Error('Expected visible recorded passage: '+text);
      const widths=spans.map(x=>Math.max(1,x.textContent.trim().length));
      const target=(widths.slice(0,k).reduce((x,y)=>x+y,0)+widths[k]/2)/widths.reduce((x,y)=>x+y,0);
      a.currentTime=a.duration*target;
    },{n,text});};
    await expect(follow).toBeChecked();
    await expect(first).toBeEnabled();
    await expect(audio(1)).toHaveAttribute('data-recording-src','audio/ch1.wav');
    await expect(audio(1)).not.toHaveAttribute('src',/./);
    await expect(marker).toHaveCount(0); // Metadata descriptor only, no media request or playback.
    await expect(reader.locator('[aria-current="true"]')).toHaveCount(0);
    await first.click();
    await expect(audio(1)).toHaveAttribute('src','audio/ch1.wav');
    await expect.poll(()=>audio(1).evaluate(a=>a.currentTime)).toBeGreaterThan(0);
    await expect(marker).toContainText('Boring definition');
    await seekTo(1,'Smart city example');
    await expect(marker).toContainText('Smart city example');
    await expect(marker).toHaveAttribute('aria-current','true'); // Preserve accessible current reading cue.
    await expect(reader.locator('[aria-current="true"]')).toHaveCount(1);
    expect(await reader.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(()=>window.__followScrolls.length>0&&window.__followScrolls.every(x=>x.behavior==='auto'))).toBe(true);

    await marker.dispatchEvent('wheel',{deltaY:100});
    await expect(follow).not.toBeChecked();
    // Recorded follow is intentionally cleared, rather than announcing an
    // approximate reading position while the learner manually scrolls.
    await expect(marker).toHaveCount(0);
    await expect(reader.locator('[aria-current="true"]')).toHaveCount(0);
    const before=await page.evaluate(()=>window.__followScrolls.length);
    await seekTo(1,'Class se pehle');
    await page.waitForTimeout(300);
    expect(await page.evaluate(()=>window.__followScrolls.length)).toBe(before);
    await follow.focus();await follow.press('Space');
    await expect(follow).toBeChecked();
    await expect(marker).toContainText('Class se pehle');
    expect(await page.evaluate(()=>window.__followScrolls.length)).toBeGreaterThan(before);

    await controls1.getByRole('button',{name:'Pause audio',exact:true}).click();
    await expect(marker).toHaveCount(0);
    await expect(reader.locator('[aria-current="true"]')).toHaveCount(0);
    const pausedCount=await page.evaluate(()=>window.__followScrolls.length);
    await seekTo(1,'Student ka naam');
    await page.waitForTimeout(300);
    await expect(marker).toHaveCount(0);
    expect(await page.evaluate(()=>window.__followScrolls.length)).toBe(pausedCount);
    await controls1.getByRole('button',{name:'Resume audio',exact:true}).click();
    await expect(marker).toContainText('Student ka naam');
    await expect(marker).toHaveAttribute('aria-current','true');
    await controls1.getByRole('button',{name:'Stop audio',exact:true}).click();
    await expect(marker).toHaveCount(0);
    await expect(reader.locator('[aria-current="true"]')).toHaveCount(0);
    // Stale media timeupdate cannot re-highlight after stopping.
    await audio(1).dispatchEvent('timeupdate');
    await expect(marker).toHaveCount(0);
    await expect(first).toBeEnabled();

    await first.click();
    await expect.poll(()=>audio(1).evaluate(a=>a.paused)).toBe(false);
    await second.click();
    await expect.poll(()=>audio(1).evaluate(a=>a.paused)).toBe(true);
    await expect(marker).toContainText('NotebookLM');
    // A real 404 in this isolated browser must remove the failed player,
    // clear the reading cue, and never trigger a synthesized fallback.
    await audio(2).evaluate(a=>{a.src='audio/ch2.wav?qa-missing=1';a.load();});
    await expect(audio(2)).toHaveCount(0);
    await expect(marker).toHaveCount(0);
    await expect(reader.locator('[aria-current="true"]')).toHaveCount(0);
    await expect(controls2.getByRole('status')).toHaveText('Recorded narration not available yet');
    await expect(second).toBeDisabled();
    await assertNoSpeech();
  } finally {await context.close();}
});

test('recorded free-book narration keeps the exact authored Hinglish and never uses the speech adapter',async({page})=>{
  await installApprovedFreeBookFixture(page, ORIGINAL_CHAPTERS.slice(0,1));
  await page.addInitScript(()=>{
    class U {constructor(text){this.text=text;}}
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:U,configurable:true});
    window.__utterances=[];
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'hi-IN',name:'Hindi Indian Natural'}],cancel(){},pause(){},resume(){},speak(u){window.__utterances.push(u)}}});
  });
  await page.goto('/?free=1');
  const reader=page.locator('#freeBookReader');
  const visible=await reader.locator('.lesson-original-text').textContent();
  expect(visible).toBe("Boring definition se shuru karne ke bajay, ek sawaal ya game se shuru karein.\n\nChatGPT se poochhein:\n\"Class 5 science ke liye photosynthesis par 10 minute ki group activity do. 40 students hain, extra saamaan nahi hai. Simple Hinglish.\"\n\nSmart city example: students sochein ki road ke kinare lage ped ko khana kahan se milta hai.\n\nClass se pehle facts textbook se check karein. Student ka naam ya personal data na daalein.");
  const play=reader.getByRole('button',{name:'▶ Listen to chapter 1',exact:true});
  await expect(play).toBeEnabled();
  const audio=reader.locator('audio[data-chapter-audio="1"]');
  await expect(audio).toHaveAttribute('data-recording-src','audio/ch1.wav');
  await expect(audio).not.toHaveAttribute('src',/./);
  await play.click();
  await expect(audio).toHaveAttribute('src','audio/ch1.wav');
  await expect.poll(()=>audio.evaluate(a=>a.currentTime)).toBeGreaterThan(0);
  await expect(reader.locator('.stitch-recorded-active')).toBeVisible();
  expect(await reader.locator('.lesson-original-text').textContent()).toBe(visible);
  expect(await page.evaluate(()=>window.__utterances.length)).toBe(0);
  await reader.getByRole('button',{name:'Stop audio',exact:true}).click();
  await audio.dispatchEvent('timeupdate');
  await expect(reader.locator('.free-spoken,.stitch-recorded-active')).toHaveCount(0);
  expect(await reader.locator('.lesson-original-text').textContent()).toBe(visible);
});

// Retain the unchanged general speech adapter's punctuation, technical-token,
// contraction handling and Hindi locale selection. This is explicitly the
// regular reader on /, where device speech already remains supported.
test('regular reader speech adapter still removes quote delimiters and preserves technical text',async({page})=>{
  await page.addInitScript(()=>{
    class U {constructor(text){this.text=text;}}
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:U,configurable:true});
    const utterances=[];window.__utterances=utterances;
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-IN',name:'English voice'},{lang:'hi-US',name:'Other Hindi natural'},{lang:'hi-IN',name:'Hindi Indian Natural'}],cancel(){},pause(){},resume(){},speak(u){utterances.push(u)}}});
  });
  await page.goto('/');
  await expect(page.locator('#freeBookReader')).toHaveCount(0);
  await page.evaluate(()=>speakText('“पेड़ अपना खाना कैसे बनाते हैं?” ChatGPT से एक आसान उदाहरण पूछिए। Gemini 3.8, Node.js. Don’t remove numbers. **Keep text**.', 'hi'));
  expect(await page.evaluate(()=>window.__utterances[0].lang)).toBe('hi-IN');
  expect(await page.evaluate(()=>window.__utterances[0].voice.name)).toBe('Hindi Indian Natural');
  for(let i=0;i<5;i++)await page.evaluate(n=>window.__utterances[n].onend(),i);
  expect(await page.evaluate(()=>window.__utterances.map(u=>u.text))).toEqual(['पेड़ अपना खाना कैसे बनाते हैं?','ChatGPT से एक आसान उदाहरण पूछिए।','Gemini 3.8, Node.js.','Don’t remove numbers.','Keep text.']);
});
