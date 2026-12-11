const content = document.getElementById("content");
const phases = [
  {id:"micro", name:"微观经济学", en:"Microeconomics", start:1, end:8},
  {id:"macro", name:"宏观经济学", en:"Macroeconomics", start:9, end:14},
  {id:"finance", name:"个人理财", en:"Personal Finance", start:15, end:17},
  {id:"review-phase", name:"综合训练与比赛", en:"Review & Competition", start:18, end:22}
];
let state = emptyStudy();
let previewStudy = emptyStudy();
const packPreviews = new Map();
let packSession = null;
let stopQuizTimer = null;
const cloudClient = location.protocol === "file:" || !window.supabase || typeof studyCloudConfig === "undefined"
  ? null : window.supabase.createClient(studyCloudConfig.url,studyCloudConfig.key,{auth:{detectSessionInUrl:false}});
const sync = createStudySync(cloudClient,updateStudy,{prefix:"ieo-study-v2"});
let syncInfo = sync.snapshot();
const presence = cloudClient ? createPresence(cloudClient,studyCloudConfig,content) : null;

function save() {
  if (syncInfo.isStudent && canUseLesson(syncInfo)) sync.writeDrafts(syncInfo.user.id,state.drafts);
}

function updateSyncLabels() {
  presence?.update(syncInfo);
  const status = syncDescription(syncInfo);
  document.getElementById("study-sync-status").textContent = status;
  content.querySelectorAll("[data-account-status]").forEach(element => { element.textContent = status; });
  const studyNav = document.getElementById("study-nav");
  studyNav.hidden = !(syncInfo.isStudent || syncInfo.isTeacher);
  const requested = Number(content.dataset.requestedPack);
  const nextLesson = requested && canUseLesson(syncInfo,requested) ? requested :
    publishedLessons.find(id => canUseLesson(syncInfo,id));
  studyNav.querySelector('[data-nav="lesson"]').href = nextLesson ? lessonMaterials[nextLesson].notes : "#schedule";
  document.getElementById("teacher-link").hidden = !syncInfo.isTeacher;
  document.getElementById("account-link").textContent = syncInfo.user ? "学习账号" : "登录";
}

function updateStudy(next) {
  const previous = syncInfo;
  const previousState = state;
  const switched = previous.user?.id !== next.user?.id;
  syncInfo = next;
  if (switched) {
    previewStudy = emptyStudy();
    packPreviews.clear();
  }
  if (next.isStudent) {
    const own = next.events.filter(event => event.student_id === next.user.id);
    state = {...studyFromEvents(own,quizzes).state,drafts:sync.readDrafts(next.user.id)};
  } else {
    state = next.isTeacher ? previewStudy : emptyStudy();
  }
  const view = content.dataset.view;
  const hasRoleChanged = previous.isTeacher !== next.isTeacher || previous.isStudent !== next.isStudent;
  const recordsChanged = JSON.stringify(previous.events) !== JSON.stringify(next.events);
  const rosterChanged = JSON.stringify(previous.links) !== JSON.stringify(next.links);
  const quizKey = content.dataset.quiz;
  const requestedId = Number(content.dataset.requestedPack || studyLesson);
  const accessChanged = canUseLesson(previous,requestedId) !== canUseLesson(next,requestedId);
  const oldPackState = packSession?.state;
  if (packSession && !switched) packSession.state = packStudy(packSession.id);
  const releasesChanged = JSON.stringify(previous.releases) !== JSON.stringify(next.releases);
  if (switched || hasRoleChanged || accessChanged ||
      (view === "portal" && (previous.accessChecked !== next.accessChecked || previous.status !== next.status)) ||
      (view === "teacher" && (recordsChanged || rosterChanged || releasesChanged)) ||
      ((view === "home" || view === "schedule") && releasesChanged) ||
      (view === "pack" && packSession?.panel === "review" && JSON.stringify(oldPackState?.errors) !== JSON.stringify(packSession.state.errors)) ||
      (view === "pack" && Object.hasOwn(packSession?.scope.groups ?? {},packSession?.panel) &&
        !packSession.state.drafts[packSession.panel] &&
        JSON.stringify(oldPackState?.attempts[packSession.panel]?.answers) !== JSON.stringify(packSession.state.attempts[packSession.panel]?.answers)) ||
      (view === "account" && !next.user && previous.status !== next.status) ||
      (["home","schedule","review"].includes(view) && JSON.stringify(previousState) !== JSON.stringify(state)) ||
      (view === "quiz" && !state.drafts[quizKey] &&
        JSON.stringify(previousState.attempts[quizKey]?.answers) !== JSON.stringify(state.attempts[quizKey]?.answers))) {
    render(true,false);
  } else if (view === "pack" && packSession?.panel === "notes") {
    updatePackProgress();
  } else if (view === "lesson" && canUseLesson(next)) {
    content.querySelectorAll('input[name="goal"]').forEach(input => {
      input.checked = state.goals.includes(Number(input.value));
    });
    document.getElementById("goal-summary").textContent = `${state.goals.filter(goal=>goal<80).length} / 7 项学习目标已掌握`;
    const complete = document.getElementById("complete");
    complete.setAttribute("aria-pressed",state.completed);
    complete.textContent = state.completed ? "已完成 · 撤销" : "标记课程已完成";
  }
  updateSyncLabels();
}

const lessonMaterials = {
  [studyLesson]: {
    notes:"#lesson",
    activities:Object.entries(quizzes).map(([key,group]) => [group.name,`#quiz/${key}`]),
    files:["lesson-01-ped.pdf","lesson-01-answers.pdf"]
  },
  ...Object.fromEntries(Object.keys(lessonPacks).map(Number).map(id => [id,{
    notes:packHref(id),
    activities:Object.entries(packAssessments(id)).map(([key,group]) => [group.name,packHref(id,key)]),
    files:[packFile(id,"handout"),...([3,4,5,6].includes(id)?[`IEO_Day${dayNumber(id)}_Pretest.pdf`,`IEO_Day${dayNumber(id)}_Homework.pdf`]:id===2?["IEO_Day02_Homework.pdf"]:[]),packFile(id,"answers")]
  }]))
};
const publishedLessons = Object.keys(lessonMaterials).map(Number);
const lessonViews = new Set(["lesson","quiz","review","print","answers"]);
const pdfLessons = new Map(publishedLessons.flatMap(id => lessonMaterials[id].files.map(file=>[file,id])));
const pdfButton = (file,style = "secondary") => `<button type="button" class="button ${style}" data-pdf="${file}">${file.endsWith("-answers.pdf") ? "下载答案 PDF" : file.endsWith("_Homework.pdf") ? "下载作业 PDF" : file.endsWith("_Pretest.pdf") ? "下载课前测 PDF" : "下载讲义 PDF"}</button>`;

async function downloadLessonPdf(button) {
  const file = button.dataset.pdf;
  const id = pdfLessons.get(file);
  if (!id || !canUseLesson(syncInfo,id)) return;
  const accountId = syncInfo.user.id;
  button.disabled = true;
  const feedback = button.closest(".teacher-material-row")?.querySelector("[data-download-feedback]") ??
    document.getElementById("pdf-feedback");
  feedback.textContent = "正在检查课程权限并准备下载…";
  try {
    const verified = await sync.refresh();
    if (!verified || syncInfo.user?.id !== accountId || !canUseLesson(syncInfo,id)) throw new Error("Download access unverified");
    const localPreview = ['localhost','127.0.0.1','::1'].includes(location.hostname) && location.pathname.startsWith('/docs/');
    const pdfVersion = id === 1 ? 'day01-homework' : id===5 ? 'targeted-05' : id===4 ? 'day04-full' : importedHandouts[id] ? `day${dayNumber(id)}-source` : 'expanded-v2';
    const pdfUrl = localPreview ? `../materials/lesson-${dayNumber(id)}/${file}` : `https://raw.githubusercontent.com/Delnes7/ieo-learning/main/materials/lesson-${dayNumber(id)}/${file}?v=${pdfVersion}`;
    const response = await fetch(pdfUrl);
    if (!response.ok) throw new Error("Download unavailable");
    const blob = await response.blob();
    if (syncInfo.user?.id !== accountId || !canUseLesson(syncInfo,id)) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url),30000);
    feedback.textContent = "下载已开始。";
  } catch {
    feedback.textContent = "暂时无法下载，请确认课程已解锁并重试。";
  } finally {
    button.disabled = false;
  }
}
const lessonProgress = () => state.goals.filter(goal=>goal<80).length + Number(Boolean(state.attempts.practice)) + Number(Boolean(state.attempts.homework_ped));
const progressBar = () => `<progress max="9" value="${lessonProgress()}" aria-label="第 1 课进度"></progress>`;
const introHeading = (zh,en,detail) => `<header class="page-title"><p class="eyebrow" lang="en">${en}</p><h1>${zh}</h1>${detail ? `<p>${detail}</p>` : ""}</header>`;

function calendarRows(start,end) {
  return calendar.slice(start-1,end).map(([zh,en,mode],offset) => {
    const day = start + offset;
    const text = `<span class="day-number">${dayNumber(day)}</span><span class="day-name"><strong>${zh}</strong><small lang="en">${en}</small></span><span class="day-date">${dateFor(day)}</span><span class="tag ${mode==="自学" ? "green" : "lilac"}">${mode}</span>`;
    const isPublished = publishedLessons.includes(day);
    const available = isPublished && canUseLesson(syncInfo,day);
    const badge = available ? (syncInfo.isTeacher ? "预览" : (day === studyLesson ? state : packStudy(day)).completed ? "已完成" : "开始学习") :
      isPublished ? "待教师解锁" : day === 22 ? "比赛日程" : "计划";
    return available ? `<a class="day-row available" href="${lessonMaterials[day].notes}">${text}<span class="row-link">${badge}</span></a>` :
      `<div class="day-row">${text}<span class="row-status">${badge}</span></div>`;
  }).join("");
}

function lockedLesson() {
  return `${introHeading("课程待解锁","LESSON ACCESS","老师解锁后，你就可以查看讲义、做题和下载 PDF。")}
    <section class="account-card"><div class="actions">
      <button class="button primary" id="sync-now" type="button">刷新解锁状态</button>
      <a class="button secondary" href="#schedule">查看备考计划</a>
    </div><p class="account-status" data-account-status></p></section>`;
}

function portalStatus() {
  const message = syncInfo.accessChecked ? "这个账号尚未加入课程，请联系老师。"
    : syncInfo.status === "offline" || syncInfo.status === "error" ? "暂时无法确认学习权限，请联网重试。"
    : "正在确认你的学习权限…";
  return `${introHeading("学习账号","COURSE ACCESS",message)}
    <section class="account-card"><div class="actions"><button class="button primary" id="sync-now" type="button">重新检查</button>
      <a class="button secondary" href="#account">学习账号</a></div></section>`;
}

function dashboard() {
  const later = publishedLessons.filter(id => id!==studyLesson && canUseLesson(syncInfo,id));
  const ready = later.length ? `<section class="roadmap locked-roadmap"><div class="title-row"><h2>${syncInfo.isTeacher?"后续课程":"已解锁课程"}</h2></div>
    <div class="course-list">${later.map(id=>calendarRows(id,id)).join("")}</div></section>` : "";
  if (!canUseLesson(syncInfo) && later.length) {
    return introHeading("学习台","STUDY DASHBOARD","选择已解锁的课程继续学习。") + ready;
  }
  if (!canUseLesson(syncInfo)) {
    return `${lockedLesson()}<section class="roadmap locked-roadmap"><div class="title-row"><h2>课程路线</h2></div>
      <div class="course-list">${calendarRows(1,4)}</div></section>`;
  }
  return `
    <div class="dashboard-title"><div><p class="eyebrow" lang="en">IEO JUNIOR-HL</p><h1>22 天冲刺学习台</h1></div><span class="date-range">2026.11.29 – 12.20</span></div>
    <div class="dashboard-grid">
      <article class="hero">
        <div class="hero-copy"><p class="eyebrow" lang="en">LESSON 01 <span></span> ${dateFor(1)}</p>
          <h2>需求价格弹性</h2><p class="hero-english" lang="en">Price Elasticity of Demand</p>
          <p class="hero-description">同样涨价 20%，为什么有的商品几乎照买，有的销量却大幅下降？</p>
          <div class="actions"><a class="button primary" href="#lesson">${state.completed ? "复习第 1 课" : lessonProgress() ? "继续学习" : "开始学习"}</a>${pdfButton("lesson-01-ped.pdf","light")}</div><p id="pdf-feedback" class="account-feedback" role="status"></p>
        </div>
        <figure class="hero-chart"><figcaption><strong>需求曲线</strong><span lang="en">Demand curve</span></figcaption><canvas id="hero-plot" width="350" height="235" role="img" aria-label="涨价或降价使消费者沿向下倾斜的需求曲线移动"></canvas></figure>
      </article>
      <aside class="progress-card"><div><p class="eyebrow" lang="en">MY PROGRESS</p><h2>第 1 课进度</h2></div>
        <div class="progress-count"><strong>${lessonProgress()}</strong><span> / 9 项</span></div>${progressBar()}
        <ul><li><span>学习目标</span><strong>${state.goals.filter(goal=>goal<80).length}/7</strong></li><li><span>自学练习</span><strong>${state.attempts.practice ? state.attempts.practice.score+"/6" : "待完成"}</strong></li><li><span>课后作业</span><strong>${state.attempts.homework_ped ? state.attempts.homework_ped.score+"/10" : "待完成"}</strong></li></ul>
      </aside>
    </div>
    <section class="quick-area" aria-label="学习工具">
      <a href="#lesson/calculator" class="quick"><span class="quick-icon lilac" aria-hidden="true">%</span><span><strong>PED 计算器</strong><small>调整价格与需求量</small></span></a>
      <a href="#lesson/demand-tool" class="quick"><span class="quick-icon green" aria-hidden="true">∿</span><span><strong>图像实验</strong><small>探索需求曲线与总收益</small></span></a>
      <a href="#quiz/practice" class="quick"><span class="quick-icon peach" aria-hidden="true">✓</span><span><strong>自学练习</strong><small>6 道双语题 · 自动批改</small></span></a>
    </section>
    <section class="roadmap"><div class="title-row"><div><p class="eyebrow" lang="en">COURSE ROADMAP</p><h2>课程路线</h2></div><a class="button secondary small" href="#schedule">查看全部 22 天</a></div>
      <div class="course-list">${calendarRows(1,4)}</div>
    </section>${ready}`;
}

function schedule() {
  return `${introHeading("22 天备考计划","COURSE ROADMAP","2026 年 11 月 29 日至 12 月 20 日。教师可预览全部资料，学生按解锁进度学习。")}
    <nav class="phase-links" aria-label="备考阶段">${phases.map(p => `<a class="button secondary small" href="#schedule/${p.id}">${p.name}</a>`).join("")}</nav>
    ${phases.map(p => `<section class="roadmap" id="${p.id}"><div class="title-row"><div><p class="eyebrow" lang="en">${p.en}</p><h2>${p.name}</h2></div><span class="tag lilac">Day ${dayNumber(p.start)}–${dayNumber(p.end)}</span></div><div class="course-list">${calendarRows(p.start,p.end)}</div></section>`).join("")}`;
}

function lesson() {
  return `${lessonHeader()}
    <div class="lesson-actions actions">${pdfButton("lesson-01-ped.pdf","primary")}${pdfButton("lesson-01-answers.pdf")}<a class="button secondary" href="#print" target="_blank" rel="noopener">打开打印版</a></div><p id="pdf-feedback" class="account-feedback" role="status"></p>
    <article class="lesson-content">${chapterNotes(state.goals,{teacher:syncInfo.isTeacher})}
      <section class="lesson-section" id="next"><header class="section-title"><h2>独立练习</h2><p lang="en">Review and practice</p></header>
        <p id="goal-summary">${state.goals.filter(goal=>goal<80).length} / 7 项学习目标已掌握</p>
        <div class="actions"><a class="button secondary" href="#quiz/warmup">课前复习</a><a class="button primary" href="#quiz/practice">自学练习</a><a class="button secondary" href="#quiz/homework">课后作业</a></div>
        <div class="complete-row"><button type="button" class="button secondary" id="complete" aria-pressed="${state.completed}">${state.completed ? "已完成 · 撤销" : "标记课程已完成"}</button><span id="complete-feedback" aria-live="polite"></span></div>
      </section>
    </article>`;
}

function questionText(q,i) {
  return `<span class="q-number">${i+1}.</span><span><span lang="en">${q.en}</span><span class="question-translation">${q.zh}</span></span>`;
}
function explanation(q,selected) {
  const wrong = Number.isInteger(selected) && selected !== q.answer ? q.options[selected]?.[2] : "";
  return `${wrong ? `<p>所选答案 · ${wrong}</p>` : ""}<p>${q.explanation || q.options[q.answer][2]}</p>`;
}

const dayOneQuiz = {
  groups:quizzes,state:() => state,notes:"#lesson",review:"#review",
  quizHref:key => key==="day01_handout_check" ? "#lesson/quiz" : `#quiz/${key==="homework"?"homework-old":key}`,save,record:(key,answers) => sync.record("attempt",key,answers)
};

function quiz(key,scope = dayOneQuiz) {
  const {name,en,questions,intro,time,timer} = scope.groups[key];
  const current = scope.state();
  const answers = current.drafts[key] || current.attempts[key]?.answers || [];
  return `${introHeading(name,en,intro)}<div class="quiz-shell">
    <div class="quiz-meta"><span class="tag green">${questions.length} 道单选题</span><span>${time}</span><a href="${scope.notes}">返回讲义</a></div>
    ${timer ? `<div class="pack-timer"><button type="button" class="button primary" id="start-timer">开始计时</button><output id="quiz-countdown" aria-label="剩余时间">${timer}:00</output><span>到时自动交卷，未作答计 0 分。</span></div>` : ""}
    <div id="quiz-feedback" class="quiz-feedback" tabindex="-1" aria-live="polite"></div>
    <form id="quiz-form" novalidate>
      ${questions.map((q,i)=>`<div class="question-card"><fieldset id="question-${i}">
        <legend>${questionText(q,i)}</legend>
        ${questionMaterial(q)}
        <div class="options">${q.options.map((opt,j)=>`<label class="choice"><input name="q${i}" type="radio" value="${j}" ${answers[i]===j ? "checked" : ""}><span class="letter" aria-hidden="true">${letter(j)}</span><span>${optionText(opt)}</span></label>`).join("")}</div>
        ${timer || !q.hint ? "" : `<details class="hint"><summary>查看提示</summary><p>${q.hint}</p></details>`}
        <div class="question-feedback" id="feedback-${i}" hidden></div>
      </fieldset></div>`).join("")}
      <div class="actions quiz-submit"><button type="submit" class="button primary">提交并批改</button><button type="button" class="button secondary" id="retry-quiz">重新作答</button></div>
    </form></div>`;
}

function showResults(key,attempt,{focus=false,scope=dayOneQuiz}={}) {
  const feedback = document.getElementById("quiz-feedback");
  const {questions} = scope.groups[key];
  feedback.className = "quiz-feedback scored";
  feedback.innerHTML = `<strong>本次得分 ${attempt.score} / ${questions.length}</strong><span>查看逐题解析，或打开<a href="${scope.review}">错题本</a>。</span>`;
  questions.forEach((q,i) => {
    const answer = attempt.answers[i];
    const block = document.getElementById(`feedback-${i}`);
    const correct = answer===q.answer;
    block.hidden = false;
    block.className = `question-feedback ${correct ? "correct" : "incorrect"}`;
    block.innerHTML = `<strong>${correct ? "回答正确" : `${answer < 0 ? "未作答" : "你选了 " + letter(answer)} · 正确答案 ${letter(q.answer)}`}</strong>${explanation(q,answer)}`;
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
function setupQuiz(key,scope = dayOneQuiz) {
  const form = document.getElementById("quiz-form");
  const {questions,timer} = scope.groups[key];
  const deadlineKey = `deadline:${key}`;
  let deadline = scope.state().drafts[deadlineKey] || null;
  const start = document.getElementById("start-timer");
  const clock = document.getElementById("quiz-countdown");
  let interval = null;

  function readAnswers() {
    return questions.map((_,i) => {
      const checked = form.querySelector(`input[name="q${i}"]:checked`);
      return checked ? Number(checked.value) : null;
    });
  }
  function setTimedInput(active) {
    if (!timer) return;
    const finished = Boolean(scope.state().attempts[key] && !scope.state().drafts[key]);
    start.hidden = active || finished;
    form.hidden = !active && !finished;
    form.querySelector('button[type="submit"]').disabled = !active;
    form.querySelectorAll("fieldset").forEach(field => { field.disabled = !active; });
  }
  function tick() {
    if (!deadline) return;
    const seconds = Math.max(0,Math.ceil((deadline-Date.now())/1000));
    clock.value = `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;
    if (!seconds) form.requestSubmit();
  }
  function startClock() {
    setTimedInput(true);
    interval = window.setInterval(tick,250);
    tick();
  }
  function stopClock() {
    if (interval !== null) window.clearInterval(interval);
    interval = null;
  }
  if (scope.state().attempts[key] && !scope.state().drafts[key]) showResults(key,scope.state().attempts[key],{scope});
  form.addEventListener("change",() => {
    scope.state().drafts[key] = readAnswers();
    clearResults();
    scope.save();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (timer && !deadline) return;
    const answers = readAnswers();
    const missing = answers.indexOf(null);
    if (missing >= 0 && !timer) {
      const feedback = document.getElementById("quiz-feedback");
      feedback.className = "quiz-feedback warning";
      feedback.textContent = `还有 ${answers.filter(answer=>answer===null).length} 道题未作答。请完成第 ${missing+1} 题后继续。`;
      feedback.focus({preventScroll:true});
      feedback.scrollIntoView({block:"center"});
      return;
    }
    const selected = answers.map(answer => answer ?? -1);
    const local = scope.state();
    let score = 0;
    questions.forEach((q,i) => {
      const id = `${key}-${i}`;
      if (q.answer === selected[i]) {
        score++;
        delete local.errors[id];
      } else local.errors[id] = {key,index:i,selected:selected[i]};
    });
    const attempt = {answers:selected,score};
    local.attempts[key] = attempt;
    delete local.drafts[key];
    delete local.drafts[deadlineKey];
    deadline = null;
    stopClock();
    setTimedInput(false);
    if (timer) clock.value = "已交卷";
    scope.save();
    scope.record(key,selected);
    showResults(key,attempt,{focus:true,scope});
  });
  document.getElementById("retry-quiz").addEventListener("click",() => {
    form.querySelectorAll('input[type="radio"]').forEach(input => { input.checked = false; });
    clearResults();
    const local = scope.state();
    local.drafts[key] = readAnswers();
    if (timer) {
      deadline = null;
      delete local.drafts[deadlineKey];
      stopClock();
      setTimedInput(false);
      clock.value = `${timer}:00`;
      start.focus();
    } else form.querySelector("input").focus();
    scope.save();
  });
  start?.addEventListener("click",() => {
    deadline = Date.now()+timer*60000;
    scope.state().drafts[deadlineKey] = deadline;
    scope.state().drafts[key] = readAnswers();
    scope.save();
    startClock();
  });
  if (timer) {
    stopQuizTimer = stopClock;
    setTimedInput(Boolean(deadline));
    if (deadline) startClock();
    else if (scope.state().attempts[key] && !scope.state().drafts[key]) clock.value = "已交卷";
  }
}
function errorBank(scope = dayOneQuiz) {
  const list = Object.values(scope.state().errors);
  const id = scope === dayOneQuiz ? 1 : packSession?.id;
  const local = expandedHandouts[id] ? readExpandedLocal(id,syncInfo.user?.id) : null;
  const application = expandedHandouts[id]?.quiz;
  const localWrong = local?.application && application && local.application !== application.answer && !scope.state().attempts.expanded_application;
  const localCard = localWrong ? `<article class="question-card error-card"><div class="error-meta"><span class="tag peach">讲义应用题 · 本设备</span><a href="${scope.notes}">返回讲义重做</a></div><h2><span lang="en">${application.question_en}</span><span>${application.question_zh}</span></h2><details><summary>查看答案与解析</summary><p>正确答案 ${application.answer} · ${application.feedback}</p></details></article>` : '';
  return `${introHeading("错题本","ERROR BANK","做错的题会自动收录。重做该组练习并答对后，题目会移出错题本。")}
    <div class="quiz-shell">${localCard}${list.length ? list.map(({key,index,selected})=>{
      const group = scope.groups[key];
      const q = group.questions[index];
      return `<article class="question-card error-card"><div class="error-meta"><span class="tag peach">${group.name} · 第 ${index+1} 题</span><a href="${scope.quizHref(key)}${key==="day01_handout_check"?"":"/question-"+index}">返回原题</a></div><h2><span lang="en">${q.en}</span><span>${q.zh}</span></h2>${questionMaterial(q)}<details><summary>查看答案与解析</summary><p>${selected < 0 ? "未作答" : "你选了 " + letter(selected) + " · " + optionText(q.options[selected])}</p><p><strong>正确答案 ${letter(q.answer)}</strong> · ${optionText(q.options[q.answer])}</p>${explanation(q,selected)}</details></article>`;
    }).join("") : localCard ? '' : `<div class="empty-state"><h2>当前没有错题</h2><p>提交练习后，这里会显示需要复习的题目。</p><a class="button primary" href="${scope.quizHref(assessmentKey(id,"practice"))}">开始练习</a></div>`}</div>`;
}

function packStudy(id) {
  if (!syncInfo.isStudent) {
    if (!packPreviews.has(id)) packPreviews.set(id,emptyStudy());
    return packPreviews.get(id);
  }
  const own = syncInfo.events.filter(event => event.student_id === syncInfo.user.id);
  const progress = studyFromEvents(own,packAssessments(id),id).state;
  return {...progress,drafts:sync.readDrafts(syncInfo.user.id,id)};
}

function updatePackProgress() {
  const {id,state:progress} = packSession;
  content.querySelectorAll('input[name="goal"]').forEach(input => {
    input.checked = progress.goals.includes(Number(input.value));
  });
  if (importedHandouts[id]) {
    updateImportedGoals(content,id,progress.goals);
  } else {
    document.getElementById("pack-goal-summary").textContent = `${progress.goals.filter(goal=>goal<80).length} / ${lessonPacks[id].goals.length} 项学习目标已掌握`;
  }
  const complete = document.getElementById("complete");
  complete.setAttribute("aria-pressed",progress.completed);
  complete.textContent = progress.completed ? "已完成 · 撤销" : "标记课程已完成";
}

function renderPack(id,panel) {
  const imported = importedHandouts[id];
  const session = {id,panel,state:packStudy(id)};
  const groups = packAssessments(id);
  const scope = {
    groups,state:()=>session.state,notes:packHref(id),review:packHref(id,"review"),
    quizHref:key=>packHref(id,assessmentKey(id,key)!==key?key+"-old":key),
    save() {
      if (syncInfo.isStudent && canUseLesson(syncInfo,id)) {
        sync.writeDrafts(syncInfo.user.id,session.state.drafts,id);
      }
    },
    record(key,answers) { sync.record("attempt",key,answers,id); }
  };
  session.scope = scope;
  packSession = session;
  if (panel === "print" || panel === "answers") {
    content.innerHTML = packPrintLayout(id,panel === "answers");
    if (panel === "print" && imported) mountImportedHandout(content,id);
    else if (panel === "print" && !expandedHandouts[id]) setupPackTools(id);
    return;
  }
  if (panel === "review") {
    content.innerHTML = errorBank(scope);
    return;
  }
  if (Object.hasOwn(groups,panel)) {
    content.innerHTML = quiz(panel,scope);
    setupQuiz(panel,scope);
    return;
  }
  const guide = syncInfo.isTeacher || calendar[id-1][2]!=="辅导";
  const sections = imported ? imported.sections : expandedHandouts[id] ? expandedToc(id) : sourceHandouts[id] ? [...sourceToc(id),...(packTools[id]?[["experiment",packTools[id].title]]:[])] : [["goals","学习目标"],...(guide?[["agenda",calendar[id-1][2]==="辅导"?"教师教学指南":"自学步骤"]]:[]),
    ["introduction","从生活出发"],["visual-guide","先看懂，再做题"],...lessonPacks[id].sections.map(({title},index)=>[`part-${index+1}`,title[1]]),
    ...(packTools[id]?[["experiment",packTools[id].title]]:[]),["vocabulary","核心词汇"]];
  content.innerHTML = `${packHeader(id)}<nav class="actions pack-nav" aria-label="本课练习与下载">
    ${Object.entries(groups).filter(([key])=>!imported || key!==assessmentKey(id,"practice")).map(([key,group])=>{
      const pretest = key===assessmentKey(id,"warmup") && group.name==="课前测";
      return `<a class="button ${pretest || key==="practice"?"primary":"secondary"}" href="${scope.quizHref(key)}">${pretest?"在线课前测":group.name}</a>`;
    }).join("")}
    <a class="button secondary" href="${scope.review}">错题本</a>
    ${lessonMaterials[id].files.map(file=>pdfButton(file)).join("")}
  </nav><p id="pdf-feedback" class="account-feedback" role="status"></p>
  <div class="lesson-grid"><aside class="lesson-toc"><nav aria-label="讲义目录"><h2>本课目录</h2>
    ${sections.map(([anchor,label])=>`<a href="${packHref(id,"notes")}/${anchor}">${label}</a>`).join("")}</nav>${imported?"":'<p id="pack-goal-summary"></p>'}</aside>
    <article class="lesson-content">${packNotes(id,session.state,{teacher:syncInfo.isTeacher})}</article></div>`;
  if (imported) mountImportedHandout(content,id,session.state.goals,(goal,selected) => {
    const goals = new Set(session.state.goals);
    if (selected) goals.add(goal);
    else goals.delete(goal);
    session.state.goals = [...goals];
    sync.record("goal",String(goal),selected,id);
  });
  updatePackProgress();
  if (!imported && expandedHandouts[id]) setupExpanded(content,id,syncInfo.user?.id,{enabled:!!studyCloudConfig.expandedSyncEnabled && syncInfo.isStudent,events:syncInfo.events,record:sync.record});
  else if (!imported) setupPackTools(id);
  content.querySelector(".objectives")?.addEventListener("change",event => {
    if (event.target.name!=="goal") return;
    const goal=Number(event.target.value);
    const selected=event.target.checked;
    session.state.goals=selected?[...new Set([...session.state.goals,goal])]:session.state.goals.filter(value=>value!==goal);
    updatePackProgress();
    sync.record("goal",String(goal),selected,id);
  });
  document.getElementById("complete").addEventListener("click",() => {
    session.state.completed=!session.state.completed;
    updatePackProgress();
    document.getElementById("complete-feedback").textContent=session.state.completed?"已记入课程进度。":"已撤销完成标记。";
    sync.record("complete","",session.state.completed,id);
  });
}

function render(force = false, scroll = true) {
  let [rawView,target,anchor,detail] = location.hash.slice(1).split("/");
  if (rawView === "content") {
    if (!force) return;
    rawView = content.dataset.view;
    target = content.dataset.quiz;
    if (rawView === "pack" || (rawView === "locked" && content.dataset.requestedPack)) {
      rawView = "day";
      target = content.dataset.requestedPack;
      anchor = packSession?.panel;
      if (assessmentKey(Number(target),anchor)!==anchor) anchor += "-old";
    }
  }
  if (rawView === "teacher" && target === "materials") rawView = "teacher-materials";
  if (rawView === "day" && Number(target) === studyLesson) {
    rawView = Object.hasOwn(quizzes,anchor) ? "quiz" : ["review","print","answers"].includes(anchor) ? anchor : "lesson";
    target = rawView === "quiz" ? anchor : detail;
    anchor = detail;
  }
  if (rawView === "quiz" && target === "homework") target = "homework_ped";
  else if (rawView === "quiz" && target === "homework-old") target = "homework";
  const packId = rawView === "day" && Object.hasOwn(lessonPacks,Number(target)) ? Number(target) : null;
  if (revisedAssessmentKeys[packId] && anchor) {
    const legacy = anchor.endsWith("-old") ? anchor.slice(0,-4) : null;
    anchor = legacy && Object.hasOwn(revisedAssessmentKeys[packId],legacy) ? legacy : assessmentKey(packId,anchor);
  }
  const panel = packId && (Object.hasOwn(packAssessments(packId),anchor) || ["review","print","answers"].includes(anchor))
    ? anchor : "notes";
  if (packId) content.dataset.requestedPack = packId;
  else delete content.dataset.requestedPack;
  const requested = packId ? "pack" : ["schedule","lesson","review","quiz","print","answers","account","teacher","teacher-materials"].includes(rawView) ? rawView : "home";
  let view = requested;
  if (!syncInfo.user) view = "account";
  else if (requested !== "account" && !(syncInfo.isStudent || syncInfo.isTeacher)) view = "portal";
  else if ((lessonViews.has(requested) || requested==="pack") && !canUseLesson(syncInfo,packId ?? studyLesson)) view = "locked";
  const title = {home:"22 天冲刺",schedule:"22 天计划",lesson:"需求价格弹性",review:"错题本",quiz:"双语练习",print:"需求价格弹性 · 打印版",answers:"需求价格弹性 · 参考答案",account:syncInfo.user ? "学习账号" : "登录",teacher:"教师端","teacher-materials":"备课资料",locked:"课程待解锁",portal:"学习权限"};
  document.title = `${view === "pack" ? calendar[packId-1][0] : title[view]} · IEO Learning Hub`;
  document.body.classList.toggle("document-view",view==="print" || view==="answers" || (view==="pack" && ["print","answers"].includes(panel)));
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === (view==="quiz" || view==="pack" ? "lesson" : view==="teacher-materials" ? "teacher" : view)) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  const sectionId = view==="pack" ? detail : view==="quiz" ? anchor : target;
  if (force || content.dataset.view !== view || (view==="pack" && (packSession?.id!==packId || packSession.panel!==panel)) || (view==="quiz" && content.dataset.quiz !== (Object.hasOwn(quizzes,target) ? target : "practice"))) {
    stopQuizTimer?.();
    stopQuizTimer = null;
    packSession = null;
    content.dataset.view = view;
    if (view==="pack") renderPack(packId,panel);
    else if (view==="home") {
      content.innerHTML = dashboard();
      const hero = document.getElementById("hero-plot");
      if (hero) heroPlot(hero);
      else setupAccountControls(sync);
    } else if (view==="schedule") content.innerHTML = schedule();
    else if (view==="lesson") {
      content.innerHTML = lesson();
      mountDay01Handout(content, answers=>sync.record("attempt","day01_handout_check",answers,1));
      content.querySelector(".objectives")?.addEventListener("change",event => {
        const input = event.target;
        if (input.name !== "goal") return;
        const i = Number(input.value);
        state.goals = input.checked ? [...new Set([...state.goals,i])] : state.goals.filter(goal=>goal!==i);
        document.getElementById("goal-summary").textContent = `${state.goals.filter(goal=>goal<80).length} / 7 项学习目标已掌握`;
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
    } else if (["account","teacher","teacher-materials","locked","portal"].includes(view)) {
      const pages = {account:() => accountPage(syncInfo),teacher:() => teacherPage(syncInfo),
        "teacher-materials":() => teacherPage(syncInfo,{materials:true}),locked:lockedLesson,portal:portalStatus};
      content.innerHTML = pages[view]();
      setupAccountControls(sync);
    } else if (view==="print") {
      content.innerHTML = lessonHeader() + chapterNotes([], {printing:true}) + printQuestions();
      mountDay01Handout(content);
    } else content.innerHTML = printAnswers();
  }
  updateSyncLabels();
  if (!scroll) return;
  const resolvedSection = view==='lesson' || (view==='pack' && panel==='notes') ? expandedAnchor(packId ?? 1,sectionId) : sectionId;
  const section = view==='lesson' && day01HandoutSection(content,sectionId)
    || view==="pack" && importedHandouts[packId] && importedHandoutSection(content,sectionId,packId)
    || resolvedSection && document.getElementById(resolvedSection);
  if (section) section.scrollIntoView({block:"start"});
  else window.scrollTo(0,0);
}
content.addEventListener("click",event => {
  const button = event.target.closest("[data-pdf]");
  if (button) downloadLessonPdf(button);
});
window.addEventListener("hashchange",() => {
  render();
  sync.refresh();
});
render();
sync.start();
if (cloudClient) {
  window.addEventListener("online",() => sync.refresh({repeat:true}));
  window.addEventListener("offline",() => sync.refresh());
  window.addEventListener("storage",event => {
    if (event.key?.startsWith("ieo-study-v2:") && event.key.includes(":event:")) sync.refresh({repeat:true});
  });
  document.addEventListener("visibilitychange",() => {
    if (!document.hidden) sync.refresh();
  });
  window.setInterval(() => {
    if (!document.hidden) sync.refresh();
  },30000);
}
