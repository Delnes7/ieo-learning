// Run with PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE set; no production services are used.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--disable-gpu']});
 try {
  for(const width of [320,390,1150]){
   const page=await browser.newPage({viewport:{width,height:850}}),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   const url=pathToFileURL(path.join(__dirname,'print-layout.html')).href;
   for(let day=1;day<=21;day++){
    await page.goto(`${url}#${day===1?'print':`day/${String(day).padStart(2,'0')}/print`}`);
    const result=await page.evaluate(async day=>{
     document.body.classList.remove('document-view');
     document.getElementById('content').innerHTML=expandedNotes(day);
     setupExpanded(document.getElementById('content'),day,'browser-test');
     await Promise.all([...document.images].map(image=>image.decode()));
     return {sections:document.querySelectorAll('.expanded-section').length,expected:expandedHandouts[day].sections.length,images:[...document.images].filter(image=>!image.naturalWidth).length,placeholder:document.querySelectorAll('[data-expanded-lab],[data-expanded-quiz]').length,quiz:document.querySelectorAll('.expanded-application').length,errors:[...document.querySelectorAll('[data-lab-error]')].map(e=>e.textContent),overflow:document.documentElement.scrollWidth>innerWidth};
    },day);
    assert.equal(result.sections,result.expected,`sections ${day}`);assert.equal(result.images,0,`images ${day}`);assert.equal(result.placeholder,0,`mounts ${day}`);assert.equal(result.quiz,1,`quiz ${day}`);assert.ok(result.errors.every(e=>!e),`lab ${day}: ${result.errors}`);assert.equal(result.overflow,false,`overflow ${day} at ${width}px`);
    if(day===1){const ped=page.locator('[data-model=ped]');assert.match(await ped.locator('[data-lab-result]').innerText(),/-1.6/);await ped.locator('input[name=p2]').fill('20');assert.match(await ped.locator('[data-lab-result]').innerText(),/未定义/);const revenue=page.locator('[data-model=revenue]');await revenue.locator('select[name=e]').selectOption('1');await revenue.locator('input[data-range-for=p]').fill('18');assert.match(await revenue.locator('[data-lab-result]').innerText(),/1,000/);}
    if(day===3){const market=page.locator('[data-model=market]');await market.locator('input[name=d]').fill('20');await market.locator('input[name=s]').fill('-20');assert.match(await market.locator('[data-lab-result]').innerText(),/均衡价\s*30/);assert.match(await market.locator('[data-lab-result]').innerText(),/均衡量\s*60/);}
    if(day===16)assert.match(await page.locator('[data-model=interest] [data-lab-result]').innerText(),/1,102.5/);
    if(day===20 && width===390){
     const form=page.locator('[data-model=pacing]');
     assert.match(await form.locator('[data-lab-result]').innerText(),/90/);
     await form.locator('[data-clock-phase]').selectOption('35');
     await form.locator('[data-clock-start]').click();
     assert.equal(await form.locator('[data-clock]').textContent(),'35:00');
     await form.locator('[data-can-return]').selectOption('no');
     assert.equal(await form.locator('[data-clock-phase]').isVisible(),false);
     assert.match(await form.locator('[data-pacing-advice]').textContent(),/按平均每题时间/);
    }
    if(day===2 && width===390){
     const result=await page.evaluate(()=>{
      window.compareStudyEvents=(a,b)=>Date.parse(a.occurred_at)-Date.parse(b.occurred_at);
      localStorage.removeItem(expandedLocalKey(2,'sync-test'));
      const content=document.getElementById('content');content.innerHTML=expandedNotes(2);
      const calls=[],events=[{student_id:'sync-test',lesson_id:2,kind:'goal',item:'80',checked:true,occurred_at:'2030-01-01T00:00:00Z'}];
      setupExpanded(content,2,'sync-test',{enabled:true,events,record:(...args)=>calls.push(args)});
      const goal=content.querySelector('input[name="expanded-goal"]'),initial=goal.checked;goal.checked=false;goal.dispatchEvent(new Event('change',{bubbles:true}));
      const form=content.querySelector('.expanded-application');form.querySelector('input[value="A"]').checked=true;form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
      return {initial,calls};
     });
     assert.equal(result.initial,true);assert.deepEqual(result.calls[0],['goal','80',false,2]);assert.deepEqual(result.calls[1],['attempt','expanded_application',[0],2]);
    }
   }
   await page.goto(`${url}?preview=1#day/1`);
   await page.locator('#preview-day').selectOption('16');
   await page.waitForURL('**#day/16');
   assert.equal(await page.locator('.expanded-section').first().isVisible(),true);
   assert.equal(await page.locator('[data-model=interest]').isVisible(),true);
   assert.deepEqual(errors,[]);await page.close();console.log(`21 lessons passed at ${width}px`);
  }
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
