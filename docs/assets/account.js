const topicNames = {
  meaning:"概念与定义", calculation:"PED 计算", determinants:"影响需求弹性的因素",
  graph:"需求曲线与弹性类型", revenue:"总收益", taxation:"税收应用", prerequisites:"前置知识"
};
const quizTopics = {
  warmup:["prerequisites","prerequisites","prerequisites"],
  practice:["meaning","calculation","determinants","calculation","revenue","determinants"],
  homework_ped:["calculation","calculation","determinants","graph","revenue","taxation","revenue","revenue","graph","revenue"],
  homework:["calculation","calculation","graph","determinants","graph","revenue","revenue","taxation","prerequisites","prerequisites"]
};

function escapeAccountText(value) {
  return String(value).replace(/[&<>"']/g,character => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[character]);
}
const studyDate = new Intl.DateTimeFormat("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
const studentAliasDomain = "ieo-learning.example";

function studyDateText(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? studyDate.format(date) : "时间未记录";
}

function accountEmail(login) {
  const identifier = login.trim();
  return identifier.includes("@") ? identifier : `${identifier.toLowerCase()}@${studentAliasDomain}`;
}


function syncDescription(info) {
  if (info.status === "unavailable") return "请打开线上网站登录。";
  if (!info.user) return info.status === "loading" ? "正在检查登录状态…" : "请登录后学习";
  if (!info.usableStorage && info.queued) return "浏览器无法保存待同步记录，请保持本页打开";
  if (info.status === "offline") return info.queued ? `离线 · ${info.queued} 条待同步` : "离线";
  if (info.status === "syncing" || info.status === "loading") return "正在同步…";
  if (info.status === "error") return info.queued ? `同步失败 · 已保留 ${info.queued} 条待同步记录` : "同步暂未成功，可重试";
  if (!info.isStudent && !info.isTeacher) return "账号已登录 · 等待开通学习关系";
  if (info.isStudent && !info.isTeacher && !publishedLessons.some(id => canUseLesson(info,id))) {
    return info.queued ? `课程待解锁 · ${info.queued} 条记录已保留` : "课程待老师解锁";
  }
  return info.queued ? `还有 ${info.queued} 条待同步记录` :
    info.lastSync ? `最近同步 ${studyDateText(info.lastSync)}` : "等待首次同步";
}

const studyPrivacy = `<details class="account-password">
  <summary>数据与隐私</summary>
  <p>绑定的老师可以查看学习进度、作答记录、学习页是否可见、最后在线时间和近 72 小时的上下线记录。网站不会读取其他应用的内容。</p>
</details>`;

function accountPage(info) {
  const description = info.isTeacher ? "打开教师端，查看与你绑定的学生记录。" : info.user ?
    "在其他设备登录同一学生账号即可继续学习。" : "登录后，可学习老师已解锁的课程。";
  const heading = introHeading(info.user ? "学习账号" : "登录学习",info.user ? "YOUR ACCOUNT" : "IEO LEARNING HUB",description);
  if (info.user) {
    const email = info.user.email || "";
    const name = escapeAccountText(email.endsWith("@" + studentAliasDomain) ? email.split("@")[0] : email || "已登录");
    return `${heading}<section class="account-card"><h2>${name}</h2>
      <p>${info.isTeacher ? "教师账号" : info.isStudent ? "学生账号" : "等待开通学习关系"}</p>
      <p class="account-status" data-account-status></p>
      <div class="actions">${info.isTeacher ? '<a class="button primary" href="#teacher">打开教师端</a>' : '<a class="button primary" href="#home">返回学习台</a>'}
        <button class="button secondary" id="sync-now" type="button">立即同步</button><button class="button secondary" id="sign-out" type="button">退出登录</button></div>
      <p id="account-feedback" role="status" class="account-feedback"></p>
      ${info.isStudent ? studyPrivacy : ""}
      <details class="account-password"><summary>修改密码</summary>
        <form id="change-password" class="sign-in-form">
          <label>新密码<input name="password" type="password" autocomplete="new-password" minlength="12" required></label>
          <button class="button secondary" type="submit">保存新密码</button>
        </form>
        <p id="password-feedback" class="account-feedback" role="status"></p>
      </details></section>`;
  }
  const unavailable = info.status === "unavailable" || info.status === "loading";
  return `${heading}<section class="account-card">
    <form id="sign-in" class="sign-in-form">
      <label>邮箱或学生用户名<input name="login" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required ${unavailable ? "disabled" : ""}></label>
      <label>密码<input name="password" type="password" autocomplete="current-password" required ${unavailable ? "disabled" : ""}></label>
      <button class="button primary" type="submit" ${unavailable ? "disabled" : ""}>登录</button>
    </form>
    <p class="account-status" data-account-status></p><p id="account-feedback" class="account-feedback" role="status"></p>
    ${studyPrivacy}</section>`;
}

function teacherMaterials() {
  const rows = calendar.map(([title,en],index) => {
    const day = index + 1;
    const material = lessonMaterials[day];
    if (!material) return `<li class="teacher-material-row"><div class="material-heading">
      <span class="day-number">${dayNumber(day)}</span><div class="day-name"><strong>${title}</strong><small lang="en">${en}</small></div>
    </div></li>`;
    const pretest = material.activities.find(([label])=>label==="课前测");
    const actions = `<div class="actions">
      ${pretest ? `<a class="button primary small" href="${pretest[1]}">在线课前测</a>` : ""}
      <a class="button ${pretest?"secondary":"primary"} small" href="${material.notes}">互动讲义</a>
      ${material.activities.filter(activity=>activity!==pretest).map(([label,href]) => `<a class="button secondary small" href="${href}">${label}</a>`).join("")}
      ${material.files.map(file => pdfButton(file,"secondary small")).join("")}
    </div><p class="account-feedback" data-download-feedback role="status"></p>`;
    return `<li class="teacher-material-row">
      <div class="material-heading"><span class="day-number">${dayNumber(day)}</span>
        <div class="day-name"><strong>${title}</strong><small lang="en">${en}</small></div>
        <span class="day-date">${dateFor(day)}</span><span class="tag green">可预览</span>
      </div>${actions}
    </li>`;
  }).join("");
  return `<ol class="teacher-material-list course-list" aria-label="22 天备课资料">${rows}</ol>`;
}

function teacherPage(info,{materials = false} = {}) {
  const detail = info.isTeacher ? (materials
    ? "教师可以直接预览所有已制作的讲义、练习和 PDF。"
    : "管理课程解锁，查看学习进度、作业和错题。") : "";
  const heading = introHeading(materials ? "备课资料" : "教师端",materials ? "COURSE MATERIALS" : "STUDENT PROGRESS",detail);
  if (!info.isTeacher) {
    return `${heading}<section class="account-card"><p>教师端仅供教师账号使用。</p><a class="button secondary" href="#account">学习账号</a></section>`;
  }
  const nav = `<nav class="phase-links" aria-label="教师端导航">
    <a class="button ${materials ? "secondary" : "primary"} small" href="#teacher" ${materials ? "" : 'aria-current="page"'}>学生进度</a>
    <a class="button ${materials ? "primary" : "secondary"} small" href="#teacher/materials" ${materials ? 'aria-current="page"' : ""}>备课资料</a>
  </nav>`;
  if (materials) return heading + nav + teacherMaterials();
  const allStudents = info.links.filter(link => link.teacher_id === info.user.id);
  function studentCard(link) {
    const events = info.events.filter(event => event.student_id === link.student_id);
    const {state:progress} = studyFromEvents(events,quizzes);
    const last = events.filter(event=>event.recorded_at).reduce((latest,event) =>
      Math.max(latest,Date.parse(event.recorded_at)),0);
    const byTopic = new Map();
    for (const {key,index} of Object.values(progress.errors)) {
      const topic = quizTopics[key]?.[index];
      if (topic) byTopic.set(topicNames[topic],(byTopic.get(topicNames[topic]) ?? 0)+1);
    }
    const recent = [];
    const courseProgress = publishedLessons.map(id => {
      const groups = id === studyLesson ? quizzes : packAssessments(id);
      const {state:progress,submissions:lessonSubmissions} = studyFromEvents(events,groups,id);
      recent.push(...lessonSubmissions.map(attempt=>({attempt,group:groups[attempt.key],day:id})));
      if (id !== studyLesson) {
        for (const {key,index} of Object.values(progress.errors)) {
          const question = groups[key].questions[index];
          const day = question.source <= 17 ? question.source : id;
          const topic = calendar[day-1][0];
          byTopic.set(topic,(byTopic.get(topic) ?? 0)+1);
        }
      }
      const status = homeworkSubmitted(progress,id) ? "已完成" : events.some(event=>event.lesson_id===id) ? "学习中" : "未开始";
      const score = key => progress.attempts[key]
        ? teacherAttemptDetails(groups[key],progress.attempts[key])
        : "未提交";
      const imported = importedHandouts[id];
      const expanded = studyCloudConfig.expandedSyncEnabled && expandedHandouts[id]
        ? [id===1?"—":imported?imported.goalCount ? `${progress.goals.filter(goal=>goal>=importedGoalOffset && goal<importedGoalOffset+imported.goalCount).length} / ${imported.goalCount}` : "—" : `${progress.goals.filter(goal=>goal>=80 && goal<90).length} / ${expandedHandouts[id].goalCount}`,score(id===1?"day01_handout_check":"expanded_application")]
        : studyCloudConfig.expandedSyncEnabled ? ['—','—'] : [];
      return [`第 ${id} 天 · ${calendar[id-1][0]}`,status,score(assessmentKey(id,"warmup")),score(assessmentKey(id,"practice")),score(homeworkKey(id)),...expanded];
    });
    recent.sort((a,b)=>Date.parse(b.attempt.submittedAt)-Date.parse(a.attempt.submittedAt) || b.attempt.id.localeCompare(a.attempt.id));
    const ranks = [...byTopic.entries()].sort((a,b) => b[1]-a[1]);
    const courses = publishedLessons.map(lessonId => {
      const unlocked = info.releases.some(release => release.teacher_id === info.user.id &&
        release.student_id === link.student_id && release.lesson_id === lessonId && release.unlocked);
      return `<li><div><strong>第 ${lessonId} 课 · ${calendar[lessonId-1][0]}</strong><span class="tag ${unlocked ? "green" : "lilac"}">${unlocked ? "已解锁" : "已锁定"}</span></div>
        <button type="button" class="button ${unlocked ? "secondary" : "primary"} small" data-access-student="${escapeAccountText(link.student_id)}" data-access-lesson="${lessonId}" data-unlocked="${unlocked}">${unlocked ? "锁定" : "解锁"}第 ${lessonId} 课</button></li>`;
    }).join("");
    return `<section class="teacher-card">
      <div class="student-heading" data-presence="${escapeAccountText(link.student_id)}">
        <div><h2>${escapeAccountText(link.student_label)}</h2>
          <p data-seen>正在获取在线状态…</p>
          <p>${last ? `最近学习记录 ${studyDateText(last)}` : "还没有学习记录"}</p>
        </div>
        <span class="presence-badge" data-online="loading" role="status">正在检测</span>
      </div>
      <p class="presence-note">每 10 秒刷新。在线表示至少一个设备的学习页可见，无法判断是否正在阅读。</p>
      <details class="presence-history" data-history="${escapeAccountText(link.student_id)}">
        <summary>近 3 天上下线记录</summary>
        <p class="presence-note">最近 72 小时 · 按本机时间显示。约号表示根据 55 秒超时推算，首次记录前的时段不计入。</p>
        <div data-intervals>正在读取记录…</div>
      </details>
      <section class="teacher-access"><h3>课程解锁</h3><ul>${courses}</ul><p class="account-feedback" data-access-feedback role="status"></p></section>
      <div class="teacher-stats">
        <div><span>课程状态</span><strong>${homeworkSubmitted(progress,studyLesson) ? "已完成" : events.some(event=>event.lesson_id===studyLesson) ? "学习中" : "未开始"}</strong></div>
        <div><span>旧版目标</span><strong>${progress.goals.filter(goal=>goal<80).length} / ${objectives.length}</strong></div>
        <div><span>待复习错题</span><strong>${Object.keys(progress.errors).length} 道</strong></div>
      </div>
      <div class="teacher-grid">
        <div><h3>第一课最新成绩</h3><ul class="teacher-list">${[...Object.entries(quizzes),["day01_handout_check",quizzes.day01_handout_check]].map(([key,group]) =>
          `<li><span>${group.name}</span>${progress.attempts[key] ? teacherAttemptDetails(group,progress.attempts[key]) : "<strong>未提交</strong>"}</li>`).join("")}</ul></div>
        <div><h3>优先复习</h3>${ranks.length ? `<ul class="teacher-list">${ranks.map(([topic,count])=>`<li><span>${topic}</span><strong>${count} 道错题</strong></li>`).join("")}</ul>` : '<p class="muted">当前没有待复习错题。</p>'}</div>
      </div>
      <details class="pack-teacher-progress"><summary>各课进度与测验成绩</summary>
        ${table(["课程","进度","课前测","练习／模拟","作业",...(studyCloudConfig.expandedSyncEnabled?["新版目标","讲义自检／应用题"]:[])],courseProgress)}</details>
      ${recent.length ? `<details class="teacher-recent"><summary>最近提交</summary>
        ${recent.slice(0,8).map(({attempt,group,day})=>teacherAttemptDetails(group,attempt,`第 ${day} 天 · ${group.name} · ${studyDateText(attempt.submittedAt)}`)).join("")}
      </details>` : ""}
    </section>`;
  }
  return `${heading}${nav}<div class="teacher-toolbar"><button class="button secondary small" id="sync-now" type="button">刷新进度</button><span data-account-status></span></div>${allStudents.map(studentCard).join("")}`;
}

function teacherAttemptDetails(group, attempt, title = "") {
  return `<details class="teacher-attempt">
    <summary>${title ? `${escapeAccountText(title)} · ` : ""}${attempt.score} / ${group.questions.length} · 逐题明细</summary>
    <p class="muted">提交时间 ${escapeAccountText(studyDateText(attempt.submittedAt))}</p>
    <ol class="teacher-attempt-questions">${group.questions.map((question,index)=>{
      const selected = attempt.answers[index];
      const answered = Number.isInteger(selected) && Boolean(question.options[selected]);
      const outcome = !answered ? "未作答" : selected===question.answer ? "答对" : "答错";
      return `<li><div class="teacher-attempt-stem"><strong>${outcome}</strong>
        <span lang="en">${escapeAccountText(question.en)}</span><small lang="zh-CN">${escapeAccountText(question.zh)}</small></div>
        ${questionMaterial(question)}
        <p><b>学生作答</b> ${answered ? letter(selected) : "未作答"}</p>
        <p><b>正确答案</b> ${letter(question.answer)}</p></li>`;
    }).join("")}</ol>
  </details>`;
}

function setupAccountControls(sync) {
  const feedback = document.getElementById("account-feedback");
  const form = document.getElementById("sign-in");
  if (form) form.addEventListener("submit",async event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const fields = new FormData(form);
    button.disabled = true;
    feedback.textContent = "正在登录…";
    try {
      const {error} = await sync.signIn(accountEmail(String(fields.get("login"))),String(fields.get("password")));
      if (error) {
        feedback.textContent = error.status === 400 ? "登录失败。请核对账号和密码。" : "暂时无法登录，请检查网络后重试。";
      } else form.reset();
    } catch {
      feedback.textContent = "暂时无法登录，请检查网络后重试。";
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById("sign-out")?.addEventListener("click",async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const {error} = await sync.signOut();
      if (error) feedback.textContent = "暂时无法退出，请稍后重试。";
    } catch {
      feedback.textContent = "暂时无法退出，请稍后重试。";
    } finally {
      button.disabled = false;
    }
  });
  const passwordForm = document.getElementById("change-password");
  passwordForm?.addEventListener("submit",async event => {
    event.preventDefault();
    const button = passwordForm.querySelector("button");
    const status = document.getElementById("password-feedback");
    button.disabled = true;
    status.textContent = "正在保存…";
    try {
      const {error} = await sync.changePassword(String(new FormData(passwordForm).get("password")));
      status.textContent = error ? "修改失败。请尝试重新登录后再修改。" : "密码已修改。";
      if (!error) passwordForm.reset();
    } catch {
      status.textContent = "修改失败。请检查网络后重试。";
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById("sync-now")?.addEventListener("click",() => sync.refresh());
  document.querySelectorAll("[data-access-student]").forEach(button => {
    button.addEventListener("click",async () => {
      const {accessStudent,accessLesson,unlocked} = button.dataset;
      const updateFeedback = message => {
        const current = document.querySelector(`[data-access-student="${accessStudent}"][data-access-lesson="${accessLesson}"]`);
        current?.closest(".teacher-access").querySelector("[data-access-feedback]").replaceChildren(message);
        if (current && current !== button && document.activeElement === document.body) current.focus({preventScroll:true});
      };
      button.disabled = true;
      updateFeedback("正在更新课程权限…");
      try {
        const {error} = await sync.setLessonAccess(accessStudent,Number(accessLesson),unlocked !== "true");
        updateFeedback(error ? "权限更新失败，请刷新后重试。" : "课程权限已更新。");
      } catch {
        updateFeedback("权限更新失败，请检查网络后重试。");
      } finally {
        button.disabled = false;
      }
    });
  });
}
