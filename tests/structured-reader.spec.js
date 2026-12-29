const {test,expect}=require('@playwright/test');
test('structured free reader: 30 chapters, responsive cards, accessible answers and device narration fallback',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  class MockUtterance { constructor(text){this.text=text;} }
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:MockUtterance,configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return [{lang:'hi-IN',name:'Hindi'}]},speak(u){window.spoken=(window.spoken||[]).concat(u.text);u.onstart?.();setTimeout(()=>u.onend?.(),10)},cancel(){},pause(){},resume(){},addEventListener(){},removeEventListener(){}},configurable:true});
 });
 await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r=>r.fulfill({status:200,contentType:'application/javascript',body:"window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){}},from(table){let id='';let query={select(){return query},eq(k,v){if(k==='chapter_id')id=v;return query},limit(){return query},order(){return query},then(ok){const data=table==='books'?[{id:'b',title:'AI se Class Interesting Banao',description:'Demo'}]:table==='chapters'?Array.from({length:30},(_,i)=>({id:String(i+1),chapter_number:i+1,title:'Lesson '+(i+1)})):[{content:Number(id)<4?'Plain old text.':'HOOK: Parent and teacher.\\nBEFORE PROMPT: Bad.\\nBEFORE ANSWER: Fine.\\nAFTER PROMPT: Better.\\nBETTER ANSWER: Specific.\\nCLASSROOM EXAMPLE: Science.\\nFLOWCHART: A → B.\\nTRY IT YOURSELF: Try.\\nQUICK QUIZ: 1. What? A) First B) Second C) Third\\nANSWERS: 1-B\\nMEMORY TRICK: Think.\\nRESOURCES: https://example.org/'}];return Promise.resolve({data,error:null}).then(ok)}};return query}}}};"}));
 await page.goto('/?free=1#free-chapter-30');
 await expect(page.locator('#free-chapter-30')).toBeVisible();
 await expect(page.locator('#freeBookReader .lesson-grid')).toHaveCount(27);
 await expect(page.locator('#freeBookReader audio')).toHaveCount(3);
 await expect(page.getByText('Plain old text.',{exact:true})).toHaveCount(3);
 await expect(page.locator('#lesson-answer-4')).toBeHidden();
 await page.locator('.lesson-reveal').first().click();
 await expect(page.locator('#lesson-answer-4')).toBeHidden();
 await page.locator('.lesson-quiz').first().getByRole('radio',{name:'B) Second'}).check();
 await page.locator('.lesson-reveal').first().click();
 await expect(page.locator('#lesson-answer-4')).toBeVisible();
 await expect(page.locator('.lesson-feedback').first()).toContainText('1/1');
 await page.locator('.lesson-reveal').first().click();
 await expect(page.locator('#lesson-answer-4')).toBeHidden();
 await expect(page.locator('.stitch-reader-nav')).toHaveCount(30);
 await page.getByRole('button',{name:'▶ Listen to chapter 30',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.spoken?.join(' '))).toContain('Parent and teacher');
 expect(await page.locator('#freeBookReader .lesson-grid').first().evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
 await page.goto('/');
 await expect(page.getByText('30 chapters • Hinglish',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'View chapters'}).click();
 await expect(page.locator('.stitch-chapter-list a')).toHaveCount(30);
});