const dayNumber = i => String(i).padStart(2,"0");
function dateFor(i) {
  const date = new Date(Date.UTC(2026,10,28+i));
  return `${date.getUTCMonth()+1} 月 ${date.getUTCDate()} 日 · 周${"日一二三四五六"[date.getUTCDay()]}`;
}
function packHref(id,panel = "") {
  return `#day/${dayNumber(id)}${panel ? "/" + panel : ""}`;
}
function packFile(id,name) {
  return `lesson-${dayNumber(id)}-${name}.pdf`;
}
function packHeader(id) {
  const [zh,en,mode] = calendar[id-1];
  return `<header class="lesson-header">
    <div class="lesson-meta"><span class="tag green">${mode}</span><span>第 ${id} 天</span><span>${sourceHandouts[id]?.meta || dateFor(id)}</span></div>
    <h1>${zh}</h1><p class="lesson-english" lang="en">${en}</p></header>`;
}
function packAgenda(id) {
  const {teacher} = lessonPacks[id];
  const mode = calendar[id-1][2];
  const video = videoAssignments[id];
  return section("agenda",mode==="辅导"?"Tutor’s lesson plan":"Independent study plan",mode==="辅导"?"教师教学指南":"自学步骤和完成标准",`
    ${video ? `<div class="resources"><strong>指定视频</strong><a href="${video[1]}" target="_blank" rel="noopener">${video[0]}</a><small>${video[2]}</small></div>` : ""}
    <ol class="pack-steps">${teacher.map(pair=>`<li>${parallel(...pair)}</li>`).join("")}</ol>`);
}

function beginnerGuide(id) {
  const guide = beginnerGuides[id];
  return section("introduction","Getting started","从生活出发",`
    <p class="beginner-intro">${guide.intro}</p>
    <p>${guide.foundation}</p>
    <h3>一步一步想 <small lang="en">Step by step</small></h3>
    <ol class="beginner-steps">${guide.steps.map(step=>`<li>${step}</li>`).join("")}</ol>
    <details class="beginner-check"><summary>停下来想一想</summary>
      <p>${guide.check}</p><p><strong>参考思路</strong> ${guide.answer}</p></details>
    <div class="print-only print-task"><strong>停下来想一想</strong><p>${guide.check}</p></div>`);
}

function packNotes(id,progress,{teacher = false,printing = false} = {}) {
  const {goals,terms,sections} = lessonPacks[id];
  const mode = calendar[id-1][2];
  const video = videoAssignments[id];
  const imported = importedHandouts[id];
  if (imported || expandedHandouts[id]) return (imported ? '<div data-imported-handout></div>' : expandedNotes(id, [], {printing})) +
    (printing || imported ? '' : legacyGoalRecord(id,progress.goals)) + (!printing && (teacher || mode==='自学') ? packAgenda(id) : "") + (printing ? "" : `<section class="lesson-section"><div class="complete-row"><button type="button" class="button secondary" id="complete" aria-pressed="${progress.completed}">${progress.completed ? "已完成 · 撤销" : "标记课程已完成"}</button><span id="complete-feedback" aria-live="polite"></span></div></section>` +
      (imported ? `<nav class="actions pack-nav" aria-label="本课练习"><a class="button primary" href="${packHref(id,assessmentKey(id,"practice"))}">自学练习</a><a class="button secondary" href="${packHref(id,assessmentKey(id,"homework"))}">课后作业</a></nav>` : ""));
  if (sourceHandouts[id]) return `<details class="lesson-section progress-details"><summary>学习进度记录</summary>${section("goals","Learning objectives","学习目标",`
    <ul class="objectives">${goals.map(([en,zh],index)=>`<li><label><input type="checkbox" name="goal" value="${index}" ${progress.goals.includes(index)?"checked":""}><span><strong>${zh}</strong><small lang="en">${en}</small></span></label></li>`).join("")}</ul>`)}</details>` +
    sourceNotes(id,{teacher}) + (teacher || mode!=="辅导" ? packAgenda(id) : "") + packToolMarkup(id) + (printing ? "" : `<section class="lesson-section"><div class="complete-row"><button type="button" class="button secondary" id="complete" aria-pressed="${progress.completed}">${progress.completed ? "已完成 · 撤销" : "标记课程已完成"}</button><span id="complete-feedback" aria-live="polite"></span></div></section>`);
  return `${section("goals","Learning objectives","学习目标",`
    <ul class="objectives">${goals.map(([en,zh],index)=>`<li><label>
      <input type="checkbox" name="goal" value="${index}" ${progress.goals.includes(index)?"checked":""}>
      <span><strong>${zh}</strong><small lang="en">${en}</small></span></label></li>`).join("")}</ul>
    ${video && mode==="辅导" ? `<p class="muted"><a href="${video[1]}" target="_blank" rel="noopener">${video[0]}</a></p>` : ""}`)}
    ${teacher || mode!=="辅导" ? packAgenda(id) : ""}
    ${beginnerGuide(id)}
    ${visualLesson(id)}
    ${sections.map(({title,body},i)=>section(`part-${i+1}`,title[0],title[1],
      `<div class="pack-knowledge">${body.map(([en,zh])=>`<div class="pack-keypoint"><p>${formatLessonMath(zh)}</p><p class="pack-english" lang="en">${formatLessonMath(en)}</p></div>`).join("")}</div>` +
      (expandedExplanations[id]?.[i] ?? []).map(paragraph=>`<p class="expanded-explanation">${formatLessonMath(paragraph)}</p>`).join(""))).join("")}
    ${packToolMarkup(id)}
    ${section("vocabulary","Key terms","核心词汇",table(["English","中文"],terms))}
    ${printing ? "" : `<section class="lesson-section">
      <div class="complete-row"><button type="button" class="button secondary" id="complete" aria-pressed="${progress.completed}">${progress.completed ? "已完成 · 撤销" : "标记课程已完成"}</button><span id="complete-feedback" aria-live="polite"></span></div>
    </section>`}`;
}

function packPrintLayout(id,answers = false) {
  const groups = packAssessments(id);
  if (answers) return packHeader(id) + `<h2>答案与解析 <small lang="en">Answer key</small></h2>${importedHandouts[id]?"":`<section class="answer-sheet"><h3>引入思考题</h3><p>${beginnerGuides[id].answer}</p></section>`}` +
    Object.values(groups).map(group => `<section class="answer-sheet"><h3>${group.name} <small lang="en">${group.en}</small></h3>
      <ol>${group.questions.map(q=>`<li><strong>${letter(q.answer)}</strong> · ${optionText(q.options[q.answer])}<p>${q.explanation || q.options[q.answer][2]}</p></li>`).join("")}</ol></section>`).join("");
  return packHeader(id) + packNotes(id,{goals:[]},{printing:true}) + Object.values(groups).map(group=>
    `<section class="worksheet pack-worksheet">
      <header class="section-title"><h2>${group.name}</h2><p>${group.en} · ${group.time}</p></header><p>${group.intro}</p>
      ${group.questions.map((q,i)=>`<div class="question-print"><h3>${i+1}. <span lang="en">${q.en}</span><small>${q.zh}</small></h3>
        ${questionMaterial(q)}<ol type="A">${q.options.map(option=>`<li>${optionText(option)}</li>`).join("")}</ol></div>`).join("")}
    </section>`).join("");
}
