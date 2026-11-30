const letter = i => "ABCD"[i];

function lessonHeader() {
  return `<header class="lesson-header">
    <div class="lesson-meta"><span class="tag green">自学</span><span>第 1 天</span><span>${sourceHandouts[1].meta}</span></div>
    <h1>${sourceHandouts[1].zh}</h1><p class="lesson-english" lang="en">${sourceHandouts[1].en}</p>
  </header>`;
}

function optionText(option) {
  return `<span lang="en">${option[0]}</span>${option[1] && option[1] !== option[0] ? `<span class="option-translation">${option[1]}</span>` : ""}`;
}

function questionMaterial(q) {
  if (q.figure) {
    const alt = q.figureAlt || (q.figure === "day01-q04.png"
      ? "直线需求曲线上的 A、B、C、D 四点 · Four points on a linear demand curve"
      : "需求曲线 D₁ 与 D₂ 交于 E 点 · Demand curves D₁ and D₂ intersect at E");
    const figureUrl = new URL("assets/homework/" + q.figure, document.baseURI);
    return `<img class="homework-figure" src="${figureUrl.href}" alt="${alt}">`;
  }
  return q.dataTable ? table(q.tableHeaders ?? ["Product 商品","PED"],q.dataTable) : "";
}

function printQuestions() {
  return Object.entries(quizzes).map(([key,group]) => `<section class="worksheet" id="worksheet-${key}"><header class="section-title"><h2>${group.name}</h2><p>${group.en} · ${group.time}</p></header>
    <p>${group.intro}</p>${group.questions.map((q,i) => `<div class="question-print"><h3>${i+1}. <span lang="en">${q.en}</span><small>${q.zh}</small></h3>${questionMaterial(q)}<ol type="A">${q.options.map(opt => `<li>${optionText(opt)}</li>`).join("")}</ol></div>`).join("")}</section>`).join("");
}
function printAnswers() {
  return `${lessonHeader()}<h2>参考答案 <small lang="en">Answer key</small></h2>
    <section class="answer-sheet"><h3>实验题</h3>
    <p>计算器 · 新价格 ¥30 时，%ΔP = 50%，%ΔQ = −40%，PED = −0.8，需求缺乏弹性。</p>
    <p>总收益 · 在 |PED| = 2 的模型中，价格从 ¥10 涨到 ¥12，需求量从 100 降到约 69.44，总收益从 ¥1,000 降到约 ¥833.33。</p></section>
    ${Object.values(quizzes).map(group=>`<section class="answer-sheet"><h3>${group.name} <small lang="en">${group.en}</small></h3><ol>${group.questions.map(q=>`<li><strong>${letter(q.answer)}</strong> · ${q.explanation || q.options[q.answer][2]}</li>`).join("")}</ol></section>`).join("")}`;
}
