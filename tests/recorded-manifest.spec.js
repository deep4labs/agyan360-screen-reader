const { test, expect } = require('@playwright/test');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { ORIGINAL_BOOK_ID, ORIGINAL_CHAPTERS } = require('./fixtures/original-free-book');

// No Gemini/network generation: chapter 4 is a synthetic UI fixture only.
// Its audio response is intercepted using an existing approved file; there is
// no copied or new recording on disk, nor a claim of chapter-4 audio QA.
const BOOK = ORIGINAL_BOOK_ID;
const CHAPTER = '12345678-1234-4abc-8abc-012345678904';
const DATA = 'HOOK: Synthetic.\nBEFORE PROMPT: Example.\nFLOWCHART: Start → Finish.\nQUICK QUIZ: 1. What? A) First B) Second C) Third\nANSWERS: 1-B\nMEMORY TRICK: Think.';
const ORIGINAL_WAV = readFileSync(join(__dirname, '../audio/ch1.wav'));
const WAV = Buffer.from(ORIGINAL_WAV);
// A one-byte synthetic media fixture for route/manifest integrity mechanics;
// never saved or offered as additional chapter narration.
WAV[WAV.length-1] ^= 1;
const hash = data => createHash('sha256').update(data).digest('hex');
const entry = overrides => ({ chapterNumber: 4, chapterId: CHAPTER, sourceSha256: hash(DATA), fileSha256: hash(WAV), durationSeconds: 29.75, model: 'gemini-3.8-flash-tts', voice: 'Kore', reviewed: true, answersExcluded: true, ...overrides });

async function setup(page, records=[], options={}) {
  const calls=[];
  const bookId=options.bookId || BOOK;
  const originals=ORIGINAL_CHAPTERS.map(c=>({...c,...(options.originalOverrides?.[c.chapter_number]||{})}));
  const originalPages=Object.fromEntries(originals.map(c=>[c.id,c.content]));
  const originalCatalog=originals.map(({id,chapter_number,title})=>({id,chapter_number,title}));
  await page.addInitScript(()=>{
    class MockUtterance { constructor(text){this.text=text;} }
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});
    Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return [{lang:'hi-IN',name:'Hindi'}]},speak(){window.synthesisCalls=(window.synthesisCalls||0)+1},cancel(){},pause(){},resume(){},addEventListener(){},removeEventListener(){}},configurable:true});
  });
  const code=`window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){}},from(table){let id='';let query={select(){return query},eq(k,v){if(k==='chapter_id')id=v;return query},limit(){return query},order(){return query},then(ok){const data=table==='books'?[{id:${JSON.stringify(bookId)},title:'AI se Class Interesting Banao',description:'Demo'}]:table==='chapters'?Array.from({length:30},(_,i)=>({...${JSON.stringify(originalCatalog)}[i],...(i>=3?{id:i===3?${JSON.stringify(CHAPTER)}:String(i+1),chapter_number:i+1,title:'Lesson '+(i+1)}:{})})):[{content:id===${JSON.stringify(CHAPTER)}?${JSON.stringify(DATA)}:(${JSON.stringify(originalPages)}[id]||'Plain text.')}];return Promise.resolve({data,error:null}).then(ok)}};return query}}}};`;
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r=>r.fulfill({status:200,contentType:'application/javascript',body:code}));
  await page.route('**/audio/verified-recordings.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({schemaVersion:1,bookId:BOOK,recordings:records})}));
  await page.route('**/audio/ch*.wav', route=>{
    const n=Number(route.request().url().match(/ch(\d+)\.wav$/)?.[1]);calls.push(n);
    if(n!==4)return route.continue();
    return options.missing?route.fulfill({status:404,body:'Recording not found'}):route.fulfill({status:200,contentType:'audio/wav',body:WAV});
  });
  await page.goto('/?free=1#free-chapter-30');
  await expect(page.locator('#free-chapter-30')).toBeVisible();
  return calls;
}


async function chooseChapter(page,n){
  const chooser=page.getByRole('combobox',{name:'Choose lesson'});
  await expect(chooser).toBeVisible();
  await chooser.selectOption(String(n));
  await expect(page.locator('#free-chapter-'+n)).toBeVisible();
  await expect(page.locator('#freeBookReader h2:visible')).toHaveCount(1);
}

for(const width of [360,1440]){
  test(`reviewed mapping attaches exactly one eligible extra player at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    const calls=await setup(page,[entry()]);
    const players=page.locator('#freeBookReader audio');
    const newAudio=page.locator('audio[data-chapter-audio="4"]');
    await expect(players).toHaveCount(4);
    await expect(newAudio).toHaveAttribute('data-recording-src','audio/ch4.wav');
    await expect(newAudio).not.toHaveAttribute('src',/./);
    await expect(page.locator('#lesson-answer-4')).toBeHidden();
    expect(calls).toEqual([]);
    await chooseChapter(page,4);
    expect(calls).toEqual([]);
    const controls=page.locator('.free-controls:visible');
    const listen=controls.getByRole('button',{name:'▶ Listen to chapter 4',exact:true});
    await listen.click();
    await expect(newAudio).toHaveAttribute('src','audio/ch4.wav');
    await expect.poll(()=>newAudio.evaluate(a=>a.readyState)).toBeGreaterThan(0);
    expect(calls.every(n=>n===4)).toBeTruthy();
    await expect.poll(()=>newAudio.evaluate(a=>a.currentTime)).toBeGreaterThan(0);
    await controls.getByRole('button',{name:'Pause audio',exact:true}).click();
    const stoppedAt=await newAudio.evaluate(a=>a.currentTime);
    await page.waitForTimeout(150);
    expect(await newAudio.evaluate(a=>a.currentTime)).toBe(stoppedAt);
    await controls.getByRole('button',{name:'Resume audio',exact:true}).click();
    await expect.poll(()=>newAudio.evaluate(a=>a.currentTime)).toBeGreaterThan(stoppedAt);
    // Focus navigation must stop the synthetic extra before starting an approved original.
    await chooseChapter(page,1);
    await expect.poll(()=>newAudio.evaluate(a=>a.paused)).toBeTruthy();
    await expect(newAudio).not.toHaveAttribute('src',/./);
    expect(calls.every(n=>n===4)).toBeTruthy();
    await page.getByRole('button',{name:'▶ Listen to chapter 1',exact:true}).click();
    await expect.poll(()=>newAudio.evaluate(a=>a.paused)).toBeTruthy();
    expect(await page.evaluate(()=>window.synthesisCalls || 0)).toBe(0);
    expect(calls.every(n=>n===1||n===4)).toBeTruthy();
    expect(await page.locator('#freeBookReader').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
  });
}

for(const [label,records,options] of [
  ['empty manifest',[],{}],
  ['stale source hash',[entry({sourceSha256:'0'.repeat(64)})],{}],
  ['wrong chapter id',[entry({chapterId:'12345678-1234-4abc-8abc-012345678999'})],{}],
  ['wrong voice',[entry({voice:'Not-Kore'})],{}],
  ['unreviewed audio',[entry({reviewed:false})],{}],
  ['duplicate entries',[entry(),entry()],{}],
  ['duplicate original bytes',[entry({fileSha256:hash(ORIGINAL_WAV)})],{}],
  ['duplicate original chapter identity',[entry({chapterId:ORIGINAL_CHAPTERS[0].id})],{}],
  ['different book',[entry()],{bookId:'other-book'}]
]){
 test(`fail closed for ${label}`,async({page})=>{
  const calls=await setup(page,records,options);
  await expect(page.locator('#freeBookReader audio')).toHaveCount(options.bookId?0:3);
  await page.waitForTimeout(150);
  if(options.bookId){expect(calls).toEqual([]);await expect(page.locator('.original-stitch-grid')).toHaveCount(0);}
  expect(calls).toEqual([]);
  expect(await page.evaluate(()=>window.synthesisCalls || 0)).toBe(0);
 });
}

test('missing reviewed file removes its player and never auto-starts device voice',async({page})=>{
 const calls=await setup(page,[entry()],{missing:true});
 await expect(page.locator('#freeBookReader audio')).toHaveCount(4);
 expect(calls).toEqual([]);
 await chooseChapter(page,4);
 await page.getByRole('button',{name:'▶ Listen to chapter 4',exact:true}).click();
 await expect.poll(()=>calls.includes(4)).toBeTruthy();
 await expect(page.locator('#freeBookReader audio')).toHaveCount(3);
 await expect(page.locator('audio[data-chapter-audio="4"]')).toHaveCount(0);
 expect(await page.evaluate(()=>window.synthesisCalls || 0)).toBe(0);
});

for(const width of [360,1440]){
 test(`original three custom Listen buttons play their exact recorded WAVs, missing 27 remain honestly unavailable at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  const calls=await setup(page,[]);
  await expect(page.locator('#freeBookReader audio')).toHaveCount(3);
  for(let n=1;n<=3;n++){
    await chooseChapter(page,n);
    const control=page.locator('.free-controls:visible');
    const listen=control.getByRole('button',{name:'▶ Listen to chapter '+n,exact:true});
    const audio=page.locator('audio[data-chapter-audio="'+n+'"]');
    await expect(audio).toHaveAttribute('data-recording-src','audio/ch'+n+'.wav');
    await expect(audio).not.toHaveAttribute('src',/./);
    expect(calls.includes(n)).toBeFalsy();
    await expect(listen).toBeEnabled();
    await listen.click();
    await expect(audio).toHaveAttribute('src','audio/ch'+n+'.wav');
    await expect.poll(()=>audio.evaluate(a=>a.currentTime)).toBeGreaterThan(0);
    await expect(control.getByRole('status')).toContainText('Recorded narration playing');
    await control.getByRole('button',{name:'Pause audio',exact:true}).click();
    const position=await audio.evaluate(a=>a.currentTime);
    await expect(control.getByRole('status')).toContainText('Recorded narration paused');
    await expect.poll(()=>audio.evaluate(a=>a.paused)).toBeTruthy();
    await control.getByRole('button',{name:'Resume audio',exact:true}).click();
    await expect.poll(()=>audio.evaluate(a=>a.currentTime)).toBeGreaterThan(position);
    await control.getByRole('button',{name:'Stop audio',exact:true}).click();
    await expect(control.getByRole('status')).toContainText('Recorded narration stopped');
    expect(await audio.evaluate(a=>a.currentTime)).toBe(0);
    await expect(audio).not.toHaveAttribute('src',/./);
  }
  for(let n=4;n<=30;n++){
    await chooseChapter(page,n);
    const control=page.locator('.free-controls:visible');
    const listen=control.locator('button').first();
    await expect(listen).toHaveText('▶ Listen to chapter '+n);
    await expect(listen).toBeDisabled();
    await expect(listen).toBeHidden();
    await expect(control.getByRole('status')).toHaveText('Recorded narration not available yet');
    await expect(page.locator('#freeFollow')).toBeDisabled();
  }
  expect(calls.every(n=>n<=3)).toBeTruthy();
  expect(await page.evaluate(()=>window.synthesisCalls || 0)).toBe(0);
 });
}

test('regular reader is not touched by the free-book recording manifest',async({page})=>{
 let manifestRequests=0;
 await page.route('**/audio/verified-recordings.json',route=>{manifestRequests++;return route.abort()});
 await page.addInitScript(()=>{
  class MockUtterance{constructor(text){this.text=text}}
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return [{lang:'en-IN'}]},speak(u){window.regularSpoken=u.text},cancel(){},pause(){},resume(){}},configurable:true});
 });
 await page.goto('/');
 await expect(page.locator('#freeBookReader')).toHaveCount(0);
 await page.locator('#openBook').click();
 await page.locator('#audioPlay').click();
 await expect.poll(()=>page.evaluate(()=>window.regularSpoken)).toContain('Begin with the task');
 expect(manifestRequests).toBe(0);
});

for(const [name,overrides] of [
 ['wrong chapter identity',{1:{id:'11111111-1111-4111-8111-111111111111'}}],
 ['stale source',{1:{content:'A changed chapter source.'}}]
]){
 test(`original WAV fails closed for ${name}, correct 2 and 3 remain available`,async({page})=>{
  const calls=await setup(page,[],{originalOverrides:overrides});
  await expect(page.locator('#freeBookReader audio')).toHaveCount(2);
  await expect(page.locator('audio[data-chapter-audio="1"]')).toHaveCount(0);
  await expect(page.locator('.original-stitch-grid')).toHaveCount(2);
  await expect(page.locator('.original-stitch-grid[data-original-chapter="1"]')).toHaveCount(0);
  const untouched=page.locator('#free-chapter-1 ~ .free-page:not(.lesson-grid)').first();
  expect(await untouched.textContent()).toBe(overrides[1].content||ORIGINAL_CHAPTERS[0].content);
  await chooseChapter(page,1);
  const denied=page.locator('.free-controls:visible button').first();
  await expect(denied).toHaveText('▶ Listen to chapter 1');
  await expect(denied).toBeDisabled();
  await expect(denied).toBeHidden();
  await expect(page.locator('audio[data-chapter-audio="2"]')).toHaveAttribute('data-recording-src','audio/ch2.wav');
  await expect(page.locator('audio[data-chapter-audio="3"]')).toHaveAttribute('data-recording-src','audio/ch3.wav');
  expect(calls).toEqual([]);
  expect(await page.evaluate(()=>window.synthesisCalls || 0)).toBe(0);
 });
}

for(const width of [360,1440]){
 test(`recorded following exposes and clears one aria-current marker at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await setup(page,[]);
  const marker=page.locator('#freeBookReader .stitch-recorded-active');
  const current=page.locator('#freeBookReader .free-speech-segment[aria-current="true"]');
  await chooseChapter(page,1);
  const controls=page.locator('.free-controls:visible');
  const listen=controls.getByRole('button',{name:'▶ Listen to chapter 1',exact:true});
  const follow=page.locator('#freeFollow');
  await expect(follow).toBeEnabled();
  await follow.check();
  await listen.click();
  await expect(marker).toHaveCount(1);
  await expect(current).toHaveCount(1);
  await expect(marker).toHaveAttribute('aria-current','true');
  await controls.getByRole('button',{name:'Pause audio',exact:true}).click();
  await expect(marker).toHaveCount(0);
  await expect(current).toHaveCount(0);
  await controls.getByRole('button',{name:'Resume audio',exact:true}).click();
  await expect(current).toHaveCount(1);
  await follow.uncheck();
  await expect(marker).toHaveCount(0);
  await expect(current).toHaveCount(0);
  await follow.check();
  await expect(current).toHaveCount(1);
  await controls.getByRole('button',{name:'Stop audio',exact:true}).click();
  await expect(marker).toHaveCount(0);
  await expect(current).toHaveCount(0);
  expect(await page.evaluate(()=>window.synthesisCalls || 0)).toBe(0);
 });
}
