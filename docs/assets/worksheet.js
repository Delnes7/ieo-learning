const letter = i => "ABCD"[i];

function lessonHeader() {
  return `<header class="lesson-header">
    <div class="lesson-meta"><span class="tag green">自学</span><span>第 1 天 · Chapter 8（上）</span><span>60–80 分钟（不含课前测）</span></div>
    <h1>需求价格弹性</h1><p class="lesson-english" lang="en">Price Elasticity of Demand <span>(PED)</span></p>
    <p class="prerequisites">前置知识 · Demand Curve（需求曲线）、Law of Demand（需求定律）、Ceteris Paribus（其他条件不变）</p>
  </header>`;
}

function optionText(option) {
  return `<span lang="en">${option[0]}</span>${option[1] ? `<span class="option-translation">${option[1]}</span>` : ""}`;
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
