const {test,expect}=require('@playwright/test');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const {ORIGINAL_BOOK_ID,ORIGINAL_CHAPTERS}=require('./fixtures/original-free-book');
const manifest=JSON.parse(readFileSync(path.join(__dirname,'../audio/verified-recordings.json'),'utf8'));
const fixtureContent='HOOK: Classroom question.\nBEFORE PROMPT: Example.\nBEFORE ANSWER: Example.\nAFTER PROMPT: More detail.\nBETTER ANSWER: Improved example.\nCLASSROOM EXAMPLE: Practice.\nFLOWCHART: A → B.\nTRY IT YOURSELF: Try.\nQUICK QUIZ: 1. What? A) First B) Second C) Third\nANSWERS: 1-B\nMEMORY TRICK: Remember.\nRESOURCES: https://example.org/';
const fixture=[...ORIGINAL_CHAPTERS,...Array.from({length:27},(_,i)=>{const n=i+4,r=manifest.recordings.find(r=>r.chapterNumber===n);return{id:r?.chapterId||'qa-chapter-'+n,chapter_number:n,title:r?.title||'Lesson '+n,content:fixtureContent}})];
const fixtureCode=(book=ORIGINAL_BOOK_ID)=>`const fixture=${JSON.stringify(fixture)};window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){}},from(table){let id='';let query={select(){return query},eq(k,v){if(k==='chapter_id')id=v;return query},limit(){return query},order(){return query},then(ok){const data=table==='books'?[{id:${JSON.stringify(book)},title:'AI se Class Interesting Banao',description:'Synthetic catalogue fixture'}]:table==='chapters'?fixture.map(({id,chapter_number,title})=>({id,chapter_number,title})):fixture.filter(c=>c.id===id).map(({content})=>({content}));return Promise.resolve({data,error:null}).then(ok)}};return query}}}};`;
async function setup(page,book=ORIGINAL_BOOK_ID,records=manifest) {
 await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r=>r.fulfill({status:200,contentType:'application/javascript',body:fixtureCode(book)}));
 await page.route('**/audio/verified-recordings.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(records)}));
 const wav=[];page.on('request',r=>{if(/\/audio\/ch\d+\.wav/.test(r.url()))wav.push(r.url())});return wav;
}
for(const width of [360,390,412,1440])test('premium catalogue, honest badge and focused chapter at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:900});
 const wav=await setup(page);
 await page.goto('/');
 const catalogue=page.locator('.masterni-catalog-list');
 await expect(catalogue.locator('a')).toHaveCount(30);
 await expect(catalogue.locator('[data-kind="audio"]')).toHaveCount(29);
 await expect(catalogue.locator('a[data-chapter="21"] .masterni-media-badge')).toHaveText('Read & practise');
 await expect(catalogue.locator('a[data-chapter="4"] .masterni-media-badge')).toContainText('Audio listed');
 await expect(page.locator('.masterni-feature').last().locator('.masterni-media-badge')).toContainText('Audio listed');
 expect(wav).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(await page.locator('.masterni-hero').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(255, 253, 248)');
 await page.locator('.masterni-actions #freeBookLink').click();
 const reader=page.locator('#freeBookReader');
 const select=reader.getByRole('combobox',{name:'Choose lesson'});
 await expect(select.locator('option')).toHaveCount(30);
 await expect(reader.locator('h2[data-chapter-cover]:visible')).toHaveCount(1);
 await expect(reader.getByRole('button',{name:'▶ Listen to chapter 1',exact:true})).toBeEnabled();
 expect(await reader.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
 expect(wav).toEqual([]);
 await select.selectOption('21');
 await expect(reader.locator('#free-chapter-21')).toBeVisible();
 await expect(reader.locator('.free-controls:visible [role="status"]')).toHaveText('Recorded narration not available yet');
 await expect(reader.locator('.masterni-player-head:visible')).toHaveCount(0);
 expect(wav).toEqual([]);
});
test('catalogue manifest identity and invalid record remain fail-closed',async({page})=>{
 const wrong={...manifest,bookId:'wrong-book'};
 await setup(page,ORIGINAL_BOOK_ID,wrong);
 await page.goto('/');
 const catalogue=page.locator('.masterni-catalog-list');
 await expect(catalogue.locator('a')).toHaveCount(30);
 await expect(catalogue.locator('a[data-chapter="4"] .masterni-media-badge')).toHaveText('Check audio in chapter');
 await expect(catalogue.locator('[data-kind="audio"]')).toHaveCount(3);
});
