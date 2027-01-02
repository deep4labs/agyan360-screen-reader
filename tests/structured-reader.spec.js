const {test,expect}=require('@playwright/test');
const { ORIGINAL_BOOK_ID, ORIGINAL_CHAPTERS }=require('./fixtures/original-free-book');
test('structured free reader: 30 chapters, responsive cards, accessible answers, recorded-only narration',async({page})=>{
 // This now exercises 30 actual focused selections and a media seek/speed round-trip.
 // Keep each assertion timeout unchanged; allow the expanded end-to-end journey its own budget.
 test.setTimeout(90_000);
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  class MockUtterance { constructor(text){this.text=text;} }
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return [{lang:'hi-IN',name:'Hindi'}]},speak(u){window.spoken=(window.spoken||[]).concat(u.text);u.onstart?.();setTimeout(()=>u.onend?.(),10)},cancel(){},pause(){},resume(){},addEventListener(){},removeEventListener(){}},configurable:true});
 });
 const synthetic='HOOK: Parent and teacher.\nBEFORE PROMPT: Bad.\nBEFORE ANSWER: Fine.\nAFTER PROMPT: Better.\nBETTER ANSWER: Specific.\nCLASSROOM EXAMPLE: Science.\nFLOWCHART: A → B.\nTRY IT YOURSELF: Try.\nQUICK QUIZ: 1. What? A) First B) Second C) Third\nANSWERS: 1-B\nMEMORY TRICK: Think.\nRESOURCES: https://example.org/';
 // Originals are immutable public test fixtures so the real source/identity
 // pin is exercised. Lessons 4–30 are synthetic UI fixtures, never copied
 // production lesson text or new recordings.
 const chapters=[...ORIGINAL_CHAPTERS,...Array.from({length:27},(_,i)=>({id:String(i+4),chapter_number:i+4,title:'Lesson '+(i+4),content:synthetic}))];
 const code=`const fixture=${JSON.stringify(chapters)};window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){}},from(table){let id='';let query={select(){return query},eq(k,v){if(k==='chapter_id')id=v;return query},limit(){return query},order(){return query},then(ok){const data=table==='books'?[{id:${JSON.stringify(ORIGINAL_BOOK_ID)},title:'AI se Class Interesting Banao',description:'Demo'}]:table==='chapters'?fixture.map(({id,chapter_number,title})=>({id,chapter_number,title})):fixture.filter(c=>c.id===id).map(({content})=>({content}));return Promise.resolve({data,error:null}).then(ok)}};return query}}}};`;
 await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r=>r.fulfill({status:200,contentType:'application/javascript',body:code}));
 const wavRequests=[];page.on('request',r=>{if(/\/audio\/ch[0-9]+[.]wav(?:[?]|$)/.test(r.url()))wavRequests.push(r.url())});
 await page.goto('/?free=1#free-chapter-30');
 await expect(page.locator('#free-chapter-30')).toBeVisible();
 const reader=page.locator('#freeBookReader');
 const choose=reader.getByRole('combobox',{name:'Choose lesson'});
 await expect(choose).toBeVisible();
 await expect(choose).toHaveValue('30');
 const allChapters=reader.getByRole('link',{name:'← All chapters / सभी अध्याय'});
 await expect(allChapters).toBeVisible();
 await expect(allChapters).toHaveAttribute('href','./#stitchBook');
 await expect(reader.locator('.stitch-reader-top a')).toHaveCount(1);
 await expect(reader.locator('.stitch-reader-top>span')).toHaveText('अGyan360 · Smart Reader');
 await expect(choose.locator('option:checked')).toHaveText('अध्याय 30 / 30 · चुनें');
 await expect(choose.locator('option[value="1"]')).toContainText('ChatGPT se activity ideas');
 await expect(page).toHaveTitle('Aarohi AI Classroom | अGyan360 Smart Reader');
 await expect(choose.locator('option')).toHaveCount(30);
 await expect(reader.locator('h2:visible')).toHaveCount(1);
 await expect(reader.locator('.lesson-grid')).toHaveCount(30);
 await expect(reader.locator('.original-stitch-grid')).toHaveCount(3);
 await expect(reader.locator('audio')).toHaveCount(3);
 await expect(reader.locator('audio[src]')).toHaveCount(0);
 expect(wavRequests).toEqual([]);
 // The three original texts now occupy their original-reading cards verbatim.
 const originalText=reader.locator('.lesson-original-text');
 await expect(originalText).toHaveCount(3);
 for(let i=0;i<3;i++){
  await choose.selectOption(String(i+1));
  await expect(reader.locator('#free-chapter-'+(i+1))).toBeVisible();
  await expect(reader.locator('h2:visible')).toHaveCount(1);
  expect(await originalText.nth(i).textContent()).toBe(ORIGINAL_CHAPTERS[i].content);
  const grid=reader.locator('.original-stitch-grid').nth(i);
  await expect(grid.locator('.lesson-card')).toHaveCount(12);
  await expect(grid.locator('.lesson-question')).toHaveCount(3);
  await expect(grid.locator('.free-speech-segment').first()).toBeVisible();
  expect(await grid.locator('.free-speech-segment').count()).toBe(await originalText.nth(i).locator('.free-speech-segment').count());
  const draft=grid.locator('textarea'),initial=await draft.inputValue();
  await draft.fill('My private local practice draft');
  const checks=grid.locator('.original-stitch-practice input');
  await checks.first().check();
  await grid.getByRole('button',{name:'Reset practice'}).click();
  await expect(draft).toHaveValue(initial);
  await expect(checks.first()).not.toBeChecked();
  const originalReveal=grid.locator('.lesson-reveal'),originalAnswer=grid.locator('.lesson-answers');
  await originalReveal.click();await expect(originalAnswer).toBeHidden();
  await expect(grid.locator('.lesson-question-feedback')).toHaveCount(0);
  const quizQuestions=await grid.locator('.lesson-question').all();
  for(const fieldset of quizQuestions)await fieldset.getByRole('radio').first().check();
  await originalReveal.click();await expect(originalAnswer).toBeVisible();
  await expect(grid.locator('.lesson-feedback')).toContainText('1/3');
  await expect(grid.locator('.lesson-question-feedback')).toHaveCount(3);
  await expect(grid.locator('.lesson-question-feedback').first()).toContainText(' — ');
  await originalReveal.click();await expect(originalAnswer).toBeHidden();
  const correctTexts=[['सवाल या गेम','शिक्षक textbook से','Student का नाम या personal data'],['अनुमति वाले class notes','शिक्षक','अधिकृत material'],['एक','Recap','Account और plan']];
  const patterns=['ABC','BCA','CAB'];
  for(let q=0;q<quizQuestions.length;q++){
    const position=patterns[i][q];
    const radio=quizQuestions[q].locator('input[value="'+position+'"]');
    await expect(radio.locator('..')).toContainText(correctTexts[i][q]);
    await radio.check();
  }
  await originalReveal.click();await expect(originalAnswer).toBeVisible();
  await expect(grid.locator('.lesson-feedback')).toContainText('3/3');
  for(let q=0;q<quizQuestions.length;q++){await expect(originalAnswer).toContainText((q+1)+'-'+patterns[i][q]);await expect(grid.locator('.lesson-question-feedback').nth(q)).toContainText(correctTexts[i][q]);}
  await originalReveal.click();await expect(originalAnswer).toBeHidden();
 }
 await expect(reader.locator('.lesson-flow')).toHaveCount(30);
 await expect(reader.locator('.lesson-activity')).toHaveCount(30);
 // Actual focused podcast interface uses one play/pause control and a real media timeline.
 await choose.selectOption('1');
 const podcast=reader.locator('.free-controls:visible');
 const player=reader.locator('audio[data-chapter-audio="1"]');
 await expect(player).toBeHidden(); // native chrome is replaced, actual audio element stays authoritative
 await expect(player).not.toHaveAttribute('src',/./);
 expect(wavRequests).toEqual([]);
 await expect(podcast.getByRole('button',{name:'▶ Listen to chapter 1'})).toBeEnabled();
 await podcast.getByRole('button',{name:'▶ Listen to chapter 1'}).click();
 await expect(player).toHaveAttribute('src','audio/ch1.wav');
 await expect(podcast.getByRole('button',{name:'Pause audio'})).toBeVisible();
 await expect(podcast.locator('button').first()).toBeHidden();
 await expect.poll(()=>player.evaluate(a=>a.currentTime)).toBeGreaterThan(0.1);
 const seek=reader.getByRole('slider',{name:'Seek chapter 1'});
 await seek.evaluate(el=>{el.value='3';el.dispatchEvent(new Event('input',{bubbles:true}))});
 await expect.poll(()=>player.evaluate(a=>a.currentTime)).toBeGreaterThanOrEqual(2.9);
 await reader.getByRole('combobox',{name:'Playback speed chapter 1'}).selectOption('1.25');
 await expect.poll(()=>player.evaluate(a=>a.playbackRate)).toBe(1.25);
 await podcast.getByRole('button',{name:'Pause audio'}).click();
 await expect(podcast.getByRole('button',{name:'Resume audio'})).toBeVisible();
 await expect.poll(()=>player.evaluate(a=>a.paused)).toBe(true);
 await podcast.getByRole('button',{name:'Resume audio'}).click();
 await expect.poll(()=>player.evaluate(a=>a.paused)).toBe(false);
 await choose.selectOption('4');
 await expect.poll(()=>player.evaluate(a=>a.paused)).toBe(true);
 await expect(player).not.toHaveAttribute('src',/./);
 const stored=await page.evaluate(()=>Number(localStorage.getItem('agyan-free-audio-v1:1')));
 expect(stored).toBeGreaterThanOrEqual(2.9);
 const beforeReturn=wavRequests.length;
 await choose.selectOption('1');
 await expect(player).not.toHaveAttribute('src',/./);
 expect(wavRequests.length).toBe(beforeReturn);
 await podcast.getByRole('button',{name:'▶ Listen to chapter 1'}).click();
 await expect.poll(()=>player.evaluate(a=>a.currentTime)).toBeGreaterThanOrEqual(stored);
 await expect.poll(()=>player.evaluate(a=>a.playbackRate)).toBe(1.25);
 await choose.selectOption('4');
 await expect(player).not.toHaveAttribute('src',/./);
 expect(wavRequests.every(x=>x.includes('/audio/ch1.wav'))).toBeTruthy();
 await expect(reader.locator('#free-chapter-4')).toBeVisible();
 await expect(page.locator('#lesson-answer-4')).toBeHidden();
 await reader.locator('.lesson-grid').nth(3).locator('.lesson-reveal').click();
 await expect(page.locator('#lesson-answer-4')).toBeHidden();
 await reader.locator('.lesson-grid').nth(3).locator('.lesson-quiz').getByRole('radio',{name:'B) Second'}).check();
 await reader.locator('.lesson-grid').nth(3).locator('.lesson-reveal').click();
 await expect(page.locator('#lesson-answer-4')).toBeVisible();
 await expect(reader.locator('.lesson-grid').nth(3).locator('.lesson-feedback')).toContainText('1/1');
 await reader.locator('.lesson-grid').nth(3).locator('.lesson-reveal').click();
 await expect(page.locator('#lesson-answer-4')).toBeHidden();
 await expect(page.locator('.stitch-reader-nav')).toHaveCount(30);
 // User's explicit new contract replaces the old device-chapter-30
 // expectation. All 27 unavailable recordings must remain disabled and
 // understandable without falling back, while all 27 lessons remain readable.
 for(let n=4;n<=30;n++){
  await choose.selectOption(String(n));
  await expect(reader.locator('#free-chapter-'+n)).toBeVisible();
  await expect(reader.locator('h2:visible')).toHaveCount(1);
  const listen=reader.locator('.free-controls button').filter({hasText:'▶ Listen to chapter '+n}).filter({hasText:new RegExp('^▶ Listen to chapter '+n+'$')});
  await expect(listen).toBeDisabled();
  await expect(listen).toBeHidden();
  await expect(reader.locator('#freeFollow')).toBeDisabled();
  await expect(reader.locator('.free-follow')).toBeHidden();
  await expect(reader.locator('.masterni-player-head:visible')).toHaveCount(0);
  await expect(listen.locator('..').getByRole('status')).toHaveText('Recorded narration not available yet');
  await expect(reader.locator('audio[data-chapter-audio="'+n+'"]')).toHaveCount(0);
  await listen.dispatchEvent('click');
 }
 expect(await page.evaluate(()=>window.spoken||[])).toHaveLength(0);
 await expect(reader.locator('.free-spoken')).toHaveCount(0);
 await expect(reader.locator('#free-chapter-30')).toBeVisible();
 await reader.locator('.masterni-complete:visible').click();
 await expect(reader.locator('.masterni-complete:visible')).toHaveAttribute('aria-pressed','true');
 await reader.locator('.stitch-reader-nav:visible button').first().click();
 await expect(reader.locator('#free-chapter-29')).toBeVisible();
 await expect(choose).toHaveValue('29');
 await page.reload();
 await expect(choose).toHaveValue('29');
 await expect(reader.locator('#free-chapter-29')).toBeVisible();
 await choose.selectOption('1');
 expect(await page.locator('#freeBookReader .lesson-grid').first().evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
 await page.goto('/');
 await expect(page.locator('.masterni-hero h2')).toHaveText('AI से कक्षा को रोचक बनाएं');
 await expect(page.locator('.masterni-hero .masterni-tagline')).toHaveText('शिक्षकों के लिए निःशुल्क इंटरैक्टिव पुस्तक');
 await expect(page.locator('.masterni-learning-count')).toHaveText('30 अध्याय • पढ़ें, सुनें और अभ्यास करें');
 await expect(page.locator('.masterni-actions #freeBookLink')).toHaveText('फ्री किताब पढ़ें →');
 await expect(page.locator('.masterni-actions #freeBookLink')).toHaveAttribute('href','?free=1');
 await expect(page.getByText('Aarohi AI Classroom',{exact:true})).toBeVisible();
 await expect(page.locator('.masterni-hero-media')).toBeVisible();
 expect(await page.locator('.masterni-hero-media').evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
 await expect(page.getByRole('progressbar',{name:'Free book chapter completion'})).toHaveAttribute('aria-valuenow','1');
 await expect(page.locator('.masterni-progress a')).toHaveAttribute('href','?free=1#free-chapter-1');
 await page.getByRole('button',{name:'सभी अध्याय देखें'}).click();
 await expect(page.locator('.stitch-chapter-list a')).toHaveCount(30);
});
