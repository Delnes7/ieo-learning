// Render the supplied authored text and attach interactive components at its markers.
function expandedToc(id) { return expandedHandouts[id].sections.slice(1).map(({id,title})=>[id,title]); }
function expandedAnchor(day, anchor) {
 if (!anchor || !expandedHandouts[day]) return anchor;
 const oldSection = sourceHandouts[day]?.sections.find(section=>section.id===anchor);
 if (oldSection) {
  const title = oldSection.title.replace(/^\d+\s*\/\s*/, '');
  const match = expandedHandouts[day].sections.find(section=>section.title.includes(title));
  if (match) return match.id;
 }
 if (day===1) {
  const labs = {calculator:'expanded-lab-day-01','demand-tool':'expanded-lab-day-01-revenue','revenue-tool':'expanded-lab-day-01-revenue'};
  if (Object.hasOwn(labs,anchor)) return labs[anchor];
 }
 return anchor === 'experiment' ? `expanded-lab-day-${String(day).padStart(2,'0')}` : anchor;
}
function legacyGoalRecord(id,selected=[]) {
 const oldGoals=id===1?objectives:lessonPacks[id].goals;
 return `<details class="legacy-goal-record"><summary>查看并管理旧版目标记录</summary><p>这些勾选继续沿用原来的同步记录；新版目标独立保存。</p><ul class="objectives">${oldGoals.map(([en,zh],index)=>`<li><label><input type="checkbox" name="goal" value="${index}" ${selected.includes(index)?'checked':''}><span><strong>${zh}</strong><small lang="en">${en}</small></span></label></li>`).join('')}</ul></details>`;
}
function expandedQuestion(id) {
 const q=expandedHandouts[id].quiz;
 return `<form class="expanded-application" data-application="${id}"><fieldset><legend><span lang="en">${q.question_en}</span><span class="question-translation">${q.question_zh}</span></legend>${q.options.map(o=>`<label class="expanded-choice"><input type="radio" name="answer" value="${o.id}"><span><b>${o.id}.</b> <span lang="en">${o.en}</span>${o.zh&&o.zh!==o.en?`<small>${o.zh}</small>`:''}</span></label>`).join('')}</fieldset><button class="button primary small" type="submit">提交并查看解析</button><p data-application-feedback aria-live="polite"></p></form>`;
}
function expandedNotes(id, goals=[], {printing=false}={}) {
 const h=expandedHandouts[id];
 return h.sections.map(({id:anchor,title,html})=>{
  let body=html.replace(/<div data-expanded-lab="([\w-]+)" id="expanded-lab-[\w-]+"><\/div>/g,(_,lab)=>`<div id="expanded-lab-${lab}">${printing?'<p class="print-task">互动实验请在网站上操作。</p>':expandedLab(id,lab.endsWith('revenue')?'revenue':'')}</div>`)
   .replace(/<div data-expanded-quiz="[\w-]+"><\/div>/g,()=>expandedQuestion(id));
  body=body.replace(/<p>(<strong>分析链<\/strong>[\s\S]*?)<\/p>/g,'<div class="expanded-analysis-chain">$1</div>');
  body=body.replace(/<h3>(原理与条件 Concept notes)<\/h3>\s*([\s\S]*?)(?=<h[234]\b|<div id="expanded-lab-|<hr\s*\/?>|$)/g,
   (_,heading,notes)=>`<details class="expanded-concept-notes" open><summary>${heading}</summary>${notes}</details>`);
  if (dayOnePedFigures(id,title)) {
   body=body.replace(/(<h3>五类需求曲线逐图理解<\/h3>)([\s\S]*?)(?=<details class="expanded-concept-notes")/,
    (_,heading,figures)=>`${heading}<div class="expanded-figure-grid">${figures.replace(/(<h4>[\s\S]*?<\/h4>\s*<figure[\s\S]*?<\/figure>\s*<p><em>[\s\S]*?<\/em><\/p>)/g,'<div class="expanded-figure-item">$1</div>')}</div>`);
  }
  body=body.replace(/<input type="checkbox" name="expanded-goal" value="(\d+)">/g,(_,index)=>`<input type="checkbox" name="expanded-goal" value="${index}" ${goals.includes(Number(index))?'checked':''}>`);
  if (printing) {
   body=body.replace(/<a href="assets\/expanded\/[^"]+"[^>]*>([\s\S]*?)<\/a>/g,'$1');
  } else {
   body=body.replace(/<a href="(assets\/expanded\/specs\/[^"]+)">/g,'<a href="$1" target="_blank" rel="noopener">');
  }
  if(title.includes('Learning Objectives') && !printing) body += `<p class="expanded-local-note">${typeof studyCloudConfig!=='undefined' && studyCloudConfig.expandedSyncEnabled ? '新版目标勾选可同步；原有学习进度仍保留。' : '新版目标勾选暂存在本设备；原有学习进度仍保留并同步。'}</p>`;
  if(title.includes('Quick Check'))body += `<div class="expanded-open-check"><label>写下你的思路（不会自动评分）<textarea rows="3" placeholder="可先写关键词"></textarea></label><button type="button" class="button secondary small" data-show-open>完成后查看参考思路</button><div data-open-answer hidden>${h.quickFeedback.split('\n').map(line=>`<p>${line}</p>`).join('')}</div></div>`;
  const kind=title.includes('Worked Examples')?' expanded-worked':title.includes('Common Mistakes')?' expanded-mistakes':title.includes('Lesson Summary')?' expanded-takeaway':title.includes('Quick Check')?' expanded-quick':'';
  return `<section id="${anchor}" class="expanded-section${kind}">${body}</section>`;
 }).join('');
}
function dayOnePedFigures(id, title) { return id===1 && title.includes('五类弹性'); }
function expandedLocalKey(id,userId) { return `ieo-expanded-v1:${userId || 'preview'}:${id}`; }
function readExpandedLocal(id,userId) { try {return JSON.parse(localStorage.getItem(expandedLocalKey(id,userId))) || {goals:[]};} catch {return {goals:[]};} }
function setupExpanded(container,id,userId,hooks={}) {
 setupExpandedLabs(container);
 const local=readExpandedLocal(id,userId);
 function saveLocal(){try{localStorage.setItem(expandedLocalKey(id,userId),JSON.stringify(local));}catch{}}
 const remote=hooks.enabled?(hooks.events||[]).filter(e=>e.student_id===userId&&e.lesson_id===id).sort(compareStudyEvents):[];
 container.querySelectorAll('input[name="expanded-goal"]').forEach(input=>{
  const index=Number(input.value), event=remote.filter(e=>e.kind==='goal'&&e.item===String(80+index)).at(-1);
  const localTime=local.goalTimes?.[index] ?? ((local.goals||[]).includes(index)?Infinity:0);
  input.checked=event&&Date.parse(event.occurred_at)>localTime?event.checked:(local.goals||[]).includes(index);
  input.setAttribute('aria-label',input.parentElement.textContent.trim());
  input.addEventListener('change',()=>{const goal=Number(input.value);local.goals=input.checked?[...new Set([...(local.goals||[]),goal])]:(local.goals||[]).filter(x=>x!==goal);local.goalTimes={...local.goalTimes,[goal]:Date.now()};saveLocal();if(hooks.enabled)hooks.record('goal',String(80+goal),input.checked,id)});
 });
 for(const form of container.querySelectorAll('[data-application]')) {
  const event=remote.filter(e=>e.kind==='attempt'&&e.item==='expanded_application').at(-1);
  const localTime=local.applicationAt ?? (local.application?Infinity:0);
  if(event&&Date.parse(event.occurred_at)>localTime&&Array.isArray(event.answers)){const option=expandedHandouts[id].quiz.options[event.answers[0]];if(option)local.application=option.id;}
  if(local.application){const saved=form.querySelector(`input[name="answer"][value="${local.application}"]`);if(saved){saved.checked=true;const q=expandedHandouts[id].quiz;form.querySelector('[data-application-feedback]').textContent=`${saved.value===q.answer?'回答正确。':'再看看解析。'} ${q.feedback}`;}}
  form.addEventListener('submit',event=>{
  event.preventDefault();const chosen=form.querySelector('input[name="answer"]:checked'),out=form.querySelector('[data-application-feedback]');
  if(!chosen){out.textContent='请选择一个选项后再提交。';return;}
  const q=expandedHandouts[id].quiz;out.textContent=`${chosen.value===q.answer?'回答正确。':'再看看解析。'} ${q.feedback}`;
  local.application=chosen.value;local.applicationAt=Date.now();saveLocal();if(hooks.enabled)hooks.record('attempt','expanded_application',[q.options.findIndex(option=>option.id===chosen.value)],id);
  });
 }
 container.querySelectorAll('[data-show-open]').forEach(button=>button.addEventListener('click',()=>{button.nextElementSibling.hidden=false;button.hidden=true;}));
 container.querySelectorAll('[data-recall]').forEach(input=>{const stored=Array.isArray(local.recall)?(local.recall.includes(input.dataset.recall)?'mastered':'pending'):local.recall?.[input.dataset.recall];input.value=stored||'pending';input.addEventListener('change',()=>{if(Array.isArray(local.recall))local.recall=Object.fromEntries(local.recall.map(key=>[key,'mastered']));local.recall={...local.recall,[input.dataset.recall]:input.value};saveLocal()})});
 container.querySelectorAll('[data-exam-check]').forEach(input=>{
  const item=input.dataset.examCheck;
  input.checked=(local.examChecks||[]).includes(item);
  input.addEventListener('change',()=>{
   const checks=new Set(local.examChecks||[]);
   if(input.checked) checks.add(item);
   else checks.delete(item);
   local.examChecks=[...checks];
   saveLocal();
  });
 });
 container.querySelectorAll('[data-mistakes]').forEach(area=>{area.value=local.mistakes||'';area.addEventListener('input',()=>{local.mistakes=area.value;saveLocal()})});
}

// Keep the new application in the event decoder without changing existing quiz menus.
for (const id of Object.keys(expandedHandouts).map(Number)) {
 const q=expandedHandouts[id].quiz, groups=id===1?quizzes:packAssessments(id);
 const question={en:q.question_en,zh:q.question_zh,options:q.options.map(o=>[o.en,o.zh]),answer:q.options.findIndex(o=>o.id===q.answer),explanation:q.feedback,hint:'先从题目条件中找出关键变量。',source:id};
 Object.defineProperty(groups,'expanded_application',{value:{name:'讲义应用题',en:'Application MCQ',time:'',intro:'提交后查看解析。',questions:[question]},configurable:true});
}
