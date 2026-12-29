const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const fixture=[
'HOOK: क्या रंगीन कागज़ से भिन्न समझ आ सकती हैं?',
'BEFORE PROMPT: Explain fractions.',
'BEFORE ANSWER: Fractions represent parts of a whole.',
'AFTER PROMPT: Act as a Class 5 maths teacher. Explain one-half and one-fourth in Hindi with a paper-folding activity and a quick quiz.',
'BETTER ANSWER: बराबर भाग बनाइए, फिर रंग भरकर संख्या और भाग के संबंध को समझाइए।',
'CLASSROOM EXAMPLE: एक कागज़ को दो बराबर भागों में मोड़ें। फिर चार बराबर भागों का चित्र बनाइए।',
'FLOWCHART: कागज़ → बराबर भाग → रंग भरें → तुलना → चर्चा',
'TRY IT YOURSELF: अपनी कॉपी में 4 बराबर भाग बनाएं। तीन भागों को रंग दें। मित्र को बताएं, कितना रंगा?',
'QUICK QUIZ: 1. चार में से तीन भाग? A) 1/4 B) 3/4 C) 4/3\n2. आधे में कितने बराबर भाग? A) दो B) चार C) तीन\n3. उत्तर कौन जाँचे? A) केवल AI B) शिक्षक C) कोई नहीं',
'ANSWERS: 1-B, 2-A, 3-B',
'MEMORY TRICK: Whole → Equal parts → Count.',
'RESOURCES: शिक्षक द्वारा चुनी हुई गणित की पुस्तक और कागज़।'
].join('\n\n');
test('capture actual responsive draft UI with synthetic chapter fixture',async({page})=>{
const stub="window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){}},from(table){let id='';let query={select(){return query},eq(k,v){if(k==='chapter_id')id=v;return query},limit(){return query},order(){return query},then(ok){const data=table==='books'?[{id:'b',title:'AI se Class Interesting Banao',description:'Synthetic QA fixture'}]:table==='chapters'?Array.from({length:4},(_,i)=>({id:String(i+1),chapter_number:i+1,title:i===3?'कक्षा में भिन्नों की तुलना':'Synthetic chapter '+(i+1)})):[{content:Number(id)<4?'Existing-style sample.':"+JSON.stringify(fixture)+"}];return Promise.resolve({data,error:null}).then(ok)}};return query}}}};";
await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r=>r.fulfill({status:200,contentType:'application/javascript',body:stub}));
fs.mkdirSync('test-results',{recursive:true});
await page.setViewportSize({width:1180,height:1700});
await page.goto('/?free=1#free-chapter-4');
await expect(page.locator('.lesson-grid')).toHaveCount(1);
await page.locator('.lesson-grid').screenshot({path:'test-results/visual-structured-desktop.png',animations:'disabled'});
await page.setViewportSize({width:390,height:844});
await page.locator('.lesson-grid').scrollIntoViewIfNeeded();
await page.locator('.lesson-grid').screenshot({path:'test-results/visual-structured-phone-full.png',animations:'disabled'});
await page.locator('.lesson-quiz').getByRole('radio',{name:'B) 3/4'}).check();
await page.locator('.lesson-quiz').getByRole('radio',{name:'A) दो'}).check();
await page.locator('.lesson-quiz').getByRole('radio',{name:'B) शिक्षक'}).check();
await page.locator('.lesson-reveal').click();
await expect(page.locator('.lesson-feedback')).toContainText('3/3');
await page.locator('.lesson-quiz').screenshot({path:'test-results/visual-structured-phone-quiz.png',animations:'disabled'});
});