const {test,expect}=require('@playwright/test');
const { ORIGINAL_BOOK_ID, ORIGINAL_CHAPTERS }=require('./fixtures/original-free-book');
test('structured free reader: 30 chapters, responsive cards, accessible answers, recorded-only narration',async({page})=>{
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
 await page.goto('/?free=1#free-chapter-30');
 await expect(page.locator('#free-chapter-30')).toBeVisible();
 const reader=page.locator('#freeBookReader');
 await expect(reader.locator('.lesson-grid')).toHaveCount(30);
 await expect(reader.locator('.original-stitch-grid')).toHaveCount(3);
 await expect(reader.locator('audio')).toHaveCount(3);
 // The three original texts now occupy their original-reading cards verbatim.
 const originalText=reader.locator('.lesson-original-text');
 await expect(originalText).toHaveCount(3);
 for(let i=0;i<3;i++){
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
  for(const fieldset of await grid.locator('.lesson-question').all())await fieldset.getByRole('radio').first().check();
  await originalReveal.click();await expect(originalAnswer).toBeVisible();
  await expect(grid.locator('.lesson-feedback')).toContainText('3/3');
  await originalReveal.click();await expect(originalAnswer).toBeHidden();
 }
 await expect(reader.locator('.lesson-flow')).toHaveCount(30);
 await expect(reader.locator('.lesson-activity')).toHaveCount(30);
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
  const listen=reader.getByRole('button',{name:'▶ Listen to chapter '+n,exact:true});
  await expect(listen).toBeDisabled();
  await expect(listen.locator('..').getByRole('status')).toHaveText('Recorded narration not available yet');
  await expect(reader.locator('audio[data-chapter-audio="'+n+'"]')).toHaveCount(0);
  await listen.dispatchEvent('click');
 }
 expect(await page.evaluate(()=>window.spoken||[])).toHaveLength(0);
 await expect(reader.locator('.free-spoken')).toHaveCount(0);
 expect(await page.locator('#freeBookReader .lesson-grid').first().evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
 await page.goto('/');
 await expect(page.getByText('30 chapters • Hinglish',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'View chapters'}).click();
 await expect(page.locator('.stitch-chapter-list a')).toHaveCount(30);
});
