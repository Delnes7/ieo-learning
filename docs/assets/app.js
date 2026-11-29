const storageKey = "ieo-learning-hub-v1";
const content = document.getElementById("content");
const phases = [
  {id:"micro", name:"微观经济学", en:"Microeconomics", start:1, end:8},
  {id:"macro", name:"宏观经济学", en:"Macroeconomics", start:9, end:14},
  {id:"finance", name:"个人理财", en:"Personal Finance", start:15, end:17},
  {id:"review-phase", name:"综合训练与比赛", en:"Review & Competition", start:18, end:22}
];
const weekdays = "日一二三四五六";
let canStore = true;
let guestStudy = emptyStudy();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) guestStudy = {...guestStudy,...saved};
} catch { canStore = false; }
let state = guestStudy;
let previewStudy = emptyStudy();
const cloudClient = location.protocol === "file:" || !window.supabase || typeof studyCloudConfig === "undefined"
  ? null : window.supabase.createClient(studyCloudConfig.url,studyCloudConfig.key,{auth:{detectSessionInUrl:false}});
const sync = createStudySync(cloudClient,updateStudy,{prefix:"ieo-study-v2"});
let syncInfo = sync.snapshot();

function save() {
  if (syncInfo.user) {
    if (syncInfo.isStudent) sync.writeDrafts(syncInfo.user.id,state.drafts);
    return;
  }
  if (!canStore) return;
  try { localStorage.setItem(storageKey,JSON.stringify(guestStudy)); }
  catch { canStore = false; updateSyncLabels(); }
}

function updateSyncLabels() {
  const status = !syncInfo.user && !canStore ? "浏览器存储不可用，本次进度仅保留在当前页面。" : syncDescription(syncInfo);
  document.getElementById("study-sync-status").textContent = status;
  content.querySelectorAll("[data-account-status]").forEach(element => { element.textContent = status; });
  document.getElementById("teacher-link").hidden = !syncInfo.isTeacher;
  const accountLink = document.getElementById("account-link");
  accountLink.textContent = syncInfo.user ? "学习账号" : "登录";
  accountLink.hidden = location.protocol === "file:";
}

function updateStudy(next) {
  const previous = syncInfo;
  const previousState = state;
  const switched = previous.user?.id !== next.user?.id;
  syncInfo = next;
  if (switched) previewStudy = emptyStudy();
  if (next.isStudent) {
    const own = next.events.filter(event => event.student_id === next.user.id);
    state = {...studyFromEvents(own,quizzes).state,drafts:sync.readDrafts(next.user.id)};
  } else {
    state = next.user ? previewStudy : guestStudy;
  }
  const view = content.dataset.view;
  const hasRoleChanged = previous.isTeacher !== next.isTeacher || previous.isStudent !== next.isStudent;
  const recordsChanged = JSON.stringify(previous.events) !== JSON.stringify(next.events);
  const rosterChanged = JSON.stringify(previous.links) !== JSON.stringify(next.links);
  const quizKey = content.dataset.quiz;
  if (switched || hasRoleChanged ||
      (view === "teacher" && (recordsChanged || rosterChanged)) ||
      (view === "account" && !next.user && previous.status !== next.status) ||
      (["home","schedule","review"].includes(view) && JSON.stringify(previousState) !== JSON.stringify(state)) ||
      (view === "quiz" && !state.drafts[quizKey] &&
        JSON.stringify(previousState.attempts[quizKey]?.answers) !== JSON.stringify(state.attempts[quizKey]?.answers))) {
    render(true,false);
  } else if (view === "lesson") {
    content.querySelectorAll('input[name="goal"]').forEach(input => {
      input.checked = state.goals.includes(Number(input.value));
    });
    document.getElementById("goal-summary").textContent = `${state.goals.length} / 7 项学习目标已掌握`;
    const complete = document.getElementById("complete");
    complete.setAttribute("aria-pressed",state.completed);
    complete.textContent = state.completed ? "已完成 · 撤销" : "标记课程已完成";
  }
  updateSyncLabels();
}

const dayNumber = i => String(i).padStart(2,"0");
const dateFor = i => {
  const date = new Date(Date.UTC(2026,10,28+i));
  return `${date.getUTCMonth()+1} 月 ${date.getUTCDate()} 日 · 周${weekdays[date.getUTCDay()]}`;
};
const pdfLink = (style = "secondary") => `<a class="button ${style}" href="pdf/lesson-01-ped.pdf" download>下载讲义 PDF</a>`;
const lessonProgress = () => state.goals.length + Number(Boolean(state.attempts.practice)) + Number(Boolean(state.attempts.homework));
const progressBar = () => `<progress max="9" value="${lessonProgress()}" aria-label="第 1 课进度"></progress>`;
const letter = i => "ABCD"[i];
const introHeading = (zh,en,detail) => `<header class="page-title"><p class="eyebrow" lang="en">${en}</p><h1>${zh}</h1>${detail ? `<p>${detail}</p>` : ""}</header>`;

function calendarRows(start,end) {
  return calendar.slice(start-1,end).map(([zh,en,mode],offset) => {
    const day = start + offset;
    const text = `<span class="day-number">${dayNumber(day)}</span><span class="day-name"><strong>${zh}</strong><small lang="en">${en}</small></span><span class="day-date">${dateFor(day)}</span><span class="tag ${mode==="自学" ? "green" : "lilac"}">${mode}</span>`;
    const badge = day === 1 ? (state.completed ? "已完成" : "开始学习") : day === 22 ? "比赛日程" : "计划";
    return day === 1 ? `<a class="day-row available" href="#lesson">${text}<span class="row-link">${badge}</span></a>` :
      `<div class="day-row">${text}<span class="row-status">${badge}</span></div>`;
  }).join("");
}

function dashboard() {
  return `
    <div class="dashboard-title"><div><p class="eyebrow" lang="en">IEO JUNIOR-HL</p><h1>22 天冲刺学习台</h1></div><span class="date-range">2026.11.29 – 12.20</span></div>
    <div class="dashboard-grid">
      <article class="hero">
        <div class="hero-copy"><p class="eyebrow" lang="en">LESSON 01 <span></span> ${dateFor(1)}</p>
          <h2>需求价格弹性</h2><p class="hero-english" lang="en">Price Elasticity of Demand</p>
          <p class="hero-description">同样涨价 20%，为什么有的商品几乎照买，有的销量却大幅下降？</p>
          <div class="actions"><a class="button primary" href="#lesson">${state.completed ? "复习第 1 课" : lessonProgress() ? "继续学习" : "开始学习"}</a>${pdfLink("light")}</div>
        </div>
        <figure class="hero-chart"><figcaption><strong>需求曲线</strong><span lang="en">Demand curve</span></figcaption><canvas id="hero-plot" width="350" height="235" role="img" aria-label="涨价或降价使消费者沿向下倾斜的需求曲线移动"></canvas></figure>
      </article>
      <aside class="progress-card"><div><p class="eyebrow" lang="en">MY PROGRESS</p><h2>第 1 课进度</h2></div>
        <div class="progress-count"><strong>${lessonProgress()}</strong><span> / 9 项</span></div>${progressBar()}
        <ul><li><span>学习目标</span><strong>${state.goals.length}/7</strong></li><li><span>自学练习</span><strong>${state.attempts.practice ? state.attempts.practice.score+"/6" : "待完成"}</strong></li><li><span>课后作业</span><strong>${state.attempts.homework ? state.attempts.homework.score+"/10" : "待完成"}</strong></li></ul>
      </aside>
    </div>
    <section class="quick-area" aria-label="学习工具">
      <a href="#lesson/calculator" class="quick"><span class="quick-icon lilac" aria-hidden="true">%</span><span><strong>PED 计算器</strong><small>调整价格与需求量</small></span></a>
      <a href="#lesson/demand-tool" class="quick"><span class="quick-icon green" aria-hidden="true">∿</span><span><strong>图像实验</strong><small>探索需求曲线与总收益</small></span></a>
      <a href="#quiz/practice" class="quick"><span class="quick-icon peach" aria-hidden="true">✓</span><span><strong>自学练习</strong><small>6 道双语题 · 自动批改</small></span></a>
    </section>
    <section class="roadmap"><div class="title-row"><div><p class="eyebrow" lang="en">COURSE ROADMAP</p><h2>课程路线</h2></div><a class="button secondary small" href="#schedule">查看全部 22 天</a></div>
      <div class="course-list">${calendarRows(1,4)}</div>
    </section>`;
}

function schedule() {
  return `${introHeading("22 天备考计划","COURSE ROADMAP","2026 年 11 月 29 日至 12 月 20 日。第 1 课已开放，后续日期显示原定学习安排。")}
    <nav class="phase-links" aria-label="备考阶段">${phases.map(p => `<a class="button secondary small" href="#schedule/${p.id}">${p.name}</a>`).join("")}</nav>
    ${phases.map(p => `<section class="roadmap" id="${p.id}"><div class="title-row"><div><p class="eyebrow" lang="en">${p.en}</p><h2>${p.name}</h2></div><span class="tag lilac">Day ${dayNumber(p.start)}–${dayNumber(p.end)}</span></div><div class="course-list">${calendarRows(p.start,p.end)}</div></section>`).join("")}`;
}

function lessonHeader() {
  return `<header class="lesson-header">
    <div class="lesson-meta"><span class="tag green">自学</span><span>第 1 天 · Chapter 8（上）</span><span>60–80 分钟（不含课前测）</span></div>
    <h1>需求价格弹性</h1><p class="lesson-english" lang="en">Price Elasticity of Demand <span>(PED)</span></p>
    <p class="prerequisites">前置知识 · Demand Curve（需求曲线）、Law of Demand（需求定律）、Ceteris Paribus（其他条件不变）</p>
  </header>`;
}
function lesson() {
  return `${lessonHeader()}
    <div class="lesson-actions actions">${pdfLink("primary")}<a class="button secondary" href="pdf/lesson-01-answers.pdf" download>下载答案 PDF</a><a class="button secondary" href="pdf/lesson-01-ped.pdf" target="_blank" rel="noopener">打开打印版</a></div>
    <div class="lesson-grid"><aside class="lesson-toc"><nav aria-label="讲义目录"><h2>本课目录</h2>${lessonSections.map(([id,zh])=>`<a href="#lesson/${id}">${zh}</a>`).join("")}
      <hr><a href="#quiz/warmup">课前复习</a><a href="#quiz/practice">自学练习</a><a href="#quiz/homework">课后作业</a></nav><p id="goal-summary">${state.goals.length} / 7 项学习目标已掌握</p></aside>
    <article class="lesson-content">${chapterNotes(state.goals)}
      <section class="lesson-section" id="next"><header class="section-title"><h2>独立练习</h2><p lang="en">Review and practice</p></header>
        <div class="actions"><a class="button secondary" href="#quiz/warmup">课前复习</a><a class="button primary" href="#quiz/practice">自学练习</a><a class="button secondary" href="#quiz/homework">课后作业</a></div>
        <div class="complete-row"><button type="button" class="button secondary" id="complete" aria-pressed="${state.completed}">${state.completed ? "已完成 · 撤销" : "标记课程已完成"}</button><span id="complete-feedback" aria-live="polite"></span></div>
      </section>
    </article></div>`;
}

function optionText(option) {
  return `<span lang="en">${option[0]}</span>${option[1] ? `<span class="option-translation">${option[1]}</span>` : ""}`;
}
function questionText(q,i) {
  return `<span class="q-number">${i+1}.</span><span><span lang="en">${q.en}</span><span class="question-translation">${q.zh}</span></span>`;
}
function explanation(q,selected) {
  const wrong = Number.isInteger(selected) && selected !== q.answer ? q.options[selected]?.[2] : "";
  return `${wrong ? `<p>所选答案 · ${wrong}</p>` : ""}<p>${q.explanation || q.options[q.answer][2]}</p>`;
}

function quiz(key) {
  const {name,en,questions,intro,time} = quizzes[key];
  const answers = state.drafts[key] || state.attempts[key]?.answers || [];
  return `${introHeading(name,en,intro)}<div class="quiz-shell">
    <div class="quiz-meta"><span class="tag green">${questions.length} 道单选题</span><span>${time}</span><a href="#lesson">返回讲义</a></div>
    <div id="quiz-feedback" class="quiz-feedback" tabindex="-1" aria-live="polite"></div>
    <form id="quiz-form" novalidate>
      ${questions.map((q,i)=>`<div class="question-card"><fieldset id="question-${i}">
        <legend>${questionText(q,i)}</legend>
        <div class="options">${q.options.map((opt,j)=>`<label class="choice"><input name="q${i}" type="radio" value="${j}" ${answers[i]===j ? "checked" : ""}><span class="letter" aria-hidden="true">${letter(j)}</span><span>${optionText(opt)}</span></label>`).join("")}</div>
        <details class="hint"><summary>查看提示</summary><p>${q.hint}</p></details>
        <div class="question-feedback" id="feedback-${i}" hidden></div>
      </fieldset></div>`).join("")}
      <div class="actions quiz-submit"><button type="submit" class="button primary">提交并批改</button><button type="button" class="button secondary" id="retry-quiz">重新作答</button></div>
    </form></div>`;
}

function showResults(key,attempt,{focus=false}={}) {
  const feedback = document.getElementById("quiz-feedback");
  feedback.className = "quiz-feedback scored";
  feedback.innerHTML = `<strong>本次得分 ${attempt.score} / ${quizzes[key].questions.length}</strong><span>查看逐题解析，或打开<a href="#review">错题本</a>。</span>`;
  quizzes[key].questions.forEach((q,i) => {
    const answer = attempt.answers[i];
    const block = document.getElementById(`feedback-${i}`);
    const correct = answer===q.answer;
    block.hidden = false;
    block.className = `question-feedback ${correct ? "correct" : "incorrect"}`;
    block.innerHTML = `<strong>${correct ? "回答正确" : `你选了 ${letter(answer)} · 正确答案 ${letter(q.answer)}`}</strong>${explanation(q,answer)}`;
    document.querySelectorAll(`#question-${i} .choice`).forEach((choice,j) => {
      choice.classList.toggle("correct-option",j===q.answer);
      choice.classList.toggle("wrong-option",j===answer && !correct);
    });
  });
  if (focus) {
    feedback.focus({preventScroll:true});
    feedback.scrollIntoView({block:"center"});
  }
}
function clearResults() {
  const feedback = document.getElementById("quiz-feedback");
  feedback.className = "quiz-feedback";
  feedback.textContent = "";
  document.querySelectorAll(".question-feedback").forEach(block => { block.hidden = true; });
  document.querySelectorAll(".correct-option,.wrong-option").forEach(choice => choice.classList.remove("correct-option","wrong-option"));
}
function setupQuiz(key) {
  const form = document.getElementById("quiz-form");
  const {questions} = quizzes[key];
  function readAnswers() {
    return questions.map((_,i) => {
      const checked = form.querySelector(`input[name="q${i}"]:checked`);
      return checked ? Number(checked.value) : null;
    });
  }
  if (state.attempts[key] && !state.drafts[key]) showResults(key,state.attempts[key]);
  form.addEventListener("change",() => {
    state.drafts[key] = readAnswers();
    clearResults();
    save();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const answers = readAnswers();
    const missing = answers.indexOf(null);
    if (missing >= 0) {
      const feedback = document.getElementById("quiz-feedback");
      feedback.className = "quiz-feedback warning";
      feedback.textContent = `还有 ${answers.filter(answer=>answer===null).length} 道题未作答。请完成第 ${missing+1} 题后继续。`;
      feedback.focus({preventScroll:true});
      feedback.scrollIntoView({block:"center"});
      return;
    }
    let score = 0;
    questions.forEach((q,i) => {
      const id = `${key}-${i}`;
      if (q.answer === answers[i]) {
        score++;
        delete state.errors[id];
      } else state.errors[id] = {key,index:i,selected:answers[i]};
    });
    const attempt = {answers,score};
    state.attempts[key] = attempt;
    delete state.drafts[key];
    save();
    sync.record("attempt",key,answers);
    showResults(key,attempt,{focus:true});
  });
  document.getElementById("retry-quiz").addEventListener("click",() => {
    form.querySelectorAll('input[type="radio"]').forEach(input => { input.checked = false; });
    clearResults();
    state.drafts[key] = readAnswers();
    save();
    form.querySelector("input").focus();
  });
}
function errorBank() {
  const list = Object.values(state.errors);
  return `${introHeading("错题本","ERROR BANK","做错的题会自动收录。重做该组练习并答对后，题目会移出错题本。")}
    <div class="quiz-shell">${list.length ? list.map(({key,index,selected})=>{
      const group = quizzes[key];
      const q = group.questions[index];
      return `<article class="question-card error-card"><div class="error-meta"><span class="tag peach">${group.name} · 第 ${index+1} 题</span><a href="#quiz/${key}/question-${index}">返回原题</a></div><h2><span lang="en">${q.en}</span><span>${q.zh}</span></h2><details><summary>查看答案与解析</summary><p>你选了 ${letter(selected)} · ${optionText(q.options[selected])}</p><p><strong>正确答案 ${letter(q.answer)}</strong> · ${optionText(q.options[q.answer])}</p>${explanation(q,selected)}</details></article>`;
    }).join("") : `<div class="empty-state"><h2>当前没有错题</h2><p>提交练习后，这里会显示需要复习的题目。</p><a class="button primary" href="#quiz/practice">做自学练习</a></div>`}</div>`;
}

function printQuestions() {
  return Object.entries(quizzes).map(([key,group]) => `<section class="worksheet" id="worksheet-${key}"><header class="section-title"><h2>${group.name}</h2><p>${group.en} · ${group.time}</p></header>
    <p>${group.intro}</p>${group.questions.map((q,i) => `<div class="question-print"><h3>${i+1}. <span lang="en">${q.en}</span><small>${q.zh}</small></h3><ol type="A">${q.options.map(opt => `<li>${optionText(opt)}</li>`).join("")}</ol></div>`).join("")}</section>`).join("");
}
function printAnswers() {
  return `${lessonHeader()}<h2>参考答案 <small lang="en">Answer key</small></h2>
    <section class="answer-sheet"><h3>实验题</h3>
    <p>计算器 · 新价格 ¥30 时，%ΔP = 50%，%ΔQ = −40%，PED = −0.8，需求缺乏弹性。</p>
    <p>总收益 · 在 |PED| = 2 的模型中，价格从 ¥10 涨到 ¥12，需求量从 100 降到约 69.44，总收益从 ¥1,000 降到约 ¥833.33。</p></section>
    ${Object.values(quizzes).map(group=>`<section class="answer-sheet"><h3>${group.name} <small lang="en">${group.en}</small></h3><ol>${group.questions.map(q=>`<li><strong>${letter(q.answer)}</strong> · ${q.explanation || q.options[q.answer][2]}</li>`).join("")}</ol></section>`).join("")}`;
}

function render(force = false, scroll = true) {
  let [rawView,target,anchor] = location.hash.slice(1).split("/");
  if (rawView === "content") {
    if (!force) return;
    rawView = content.dataset.view;
    target = content.dataset.quiz;
  }
  const view = ["schedule","lesson","review","quiz","print","answers","account","teacher"].includes(rawView) ? rawView : "home";
  const title = {home:"22 天冲刺",schedule:"22 天计划",lesson:"需求价格弹性",review:"错题本",quiz:"双语练习",print:"需求价格弹性 · 打印版",answers:"需求价格弹性 · 参考答案",account:"学习账号",teacher:"教师端"};
  document.title = `${title[view]} · IEO Learning Hub`;
  document.body.classList.toggle("document-view",view==="print" || view==="answers");
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === (view==="quiz" ? "lesson" : view)) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  let sectionId = view==="quiz" ? anchor : target;
  if (force || content.dataset.view !== view || (view==="quiz" && content.dataset.quiz !== (Object.hasOwn(quizzes,target) ? target : "practice"))) {
    content.dataset.view = view;
    if (view==="home") {
      content.innerHTML = dashboard();
      heroPlot(document.getElementById("hero-plot"));
    } else if (view==="schedule") content.innerHTML = schedule();
    else if (view==="lesson") {
      content.innerHTML = lesson();
      setupLessonCharts();
      content.querySelector(".objectives").addEventListener("change",event => {
        const input = event.target;
        if (input.name !== "goal") return;
        const i = Number(input.value);
        state.goals = input.checked ? [...new Set([...state.goals,i])] : state.goals.filter(goal=>goal!==i);
        document.getElementById("goal-summary").textContent = `${state.goals.length} / 7 项学习目标已掌握`;
        save();
        sync.record("goal",String(i),input.checked);
      });
      document.getElementById("complete").addEventListener("click",event => {
        state.completed = !state.completed;
        event.target.setAttribute("aria-pressed",state.completed);
        event.target.textContent = state.completed ? "已完成 · 撤销" : "标记课程已完成";
        document.getElementById("complete-feedback").textContent = state.completed ? "已记入课程路线。" : "已撤销完成标记。";
        save();
        sync.record("complete","",state.completed);
      });
    } else if (view==="review") content.innerHTML = errorBank();
    else if (view==="quiz") {
      const key = Object.hasOwn(quizzes,target) ? target : "practice";
      content.dataset.quiz = key;
      content.innerHTML = quiz(key);
      setupQuiz(key);
    } else if (view==="account" || view==="teacher") {
      content.innerHTML = view==="account" ? accountPage(syncInfo) : teacherPage(syncInfo);
      setupAccountControls(sync);
    } else if (view==="print") {
      content.innerHTML = lessonHeader() + chapterNotes() + printQuestions();
      setupLessonCharts();
    } else content.innerHTML = printAnswers();
  }
  updateSyncLabels();
  if (!scroll) return;
  const section = sectionId && document.getElementById(sectionId);
  if (section) section.scrollIntoView({block:"start"});
  else window.scrollTo(0,0);
}
window.addEventListener("hashchange",() => render());
render();
sync.start();
if (cloudClient) {
  window.addEventListener("online",() => sync.refresh());
  window.addEventListener("offline",() => sync.refresh());
  window.addEventListener("storage",event => {
    if (event.key?.startsWith("ieo-study-v2:") && event.key.includes(":event:")) sync.refresh();
  });
  document.addEventListener("visibilitychange",() => {
    if (!document.hidden) sync.refresh();
  });
  window.setInterval(() => {
    if (!document.hidden) sync.refresh();
  },30000);
}
