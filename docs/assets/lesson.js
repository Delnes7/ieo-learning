const table = (heads, rows) => `<div class="table-wrap"><table><thead><tr>${heads.map(cell => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const parallel = (en, zh) => `<p class="parallel"><span lang="en">${en}</span><span>${zh}</span></p>`;
const note = (en, zh) => `<aside class="note">${parallel(en, zh)}</aside>`;
const section = (id, en, zh, body) => `<section id="${id}" class="lesson-section"><header class="section-title"><h2>${zh}</h2><p lang="en">${en}</p></header>${body}</section>`;

const formats = [
  ["0", "Perfectly inelastic", "完全无弹性", "A vertical curve: quantity is unchanged as price varies.", "需求曲线垂直。价格变化时需求量保持不变。"],
  ["0 < |PED| < 1", "Price inelastic", "缺乏弹性", "Quantity changes by a smaller percentage than price.", "需求量变化的百分比小于价格变化的百分比。"],
  ["|PED| = 1", "Unit elastic", "单位弹性", "Equal percentage responses locally. A constant unit-elastic curve has P × Q fixed.", "局部的需求量与价格变化幅度相同。若整条曲线保持单位弹性，P × Q 恒定。"],
  ["1 < |PED| < ∞", "Price elastic", "富有弹性", "Quantity changes by a larger percentage than price.", "需求量变化的百分比大于价格变化的百分比。"],
  ["∞", "Perfectly elastic", "完全弹性", "A horizontal curve at a given price. Even a small price increase eliminates demand in this idealised model.", "需求曲线在给定价格上水平。在这个理想模型中，价格略高于该水平时，需求量降为零。"]
];

const determinants = [
  ["Availability of substitutes", "替代品的可获得性", "More close substitutes make switching easier. For example, buyers can switch to another brand of cola after a price rise.", "替代品越多，消费者越容易转买别的商品。某品牌可乐涨价后，消费者可以改买其他品牌。必需药物如果缺少替代品，需求通常更缺乏弹性。"],
  ["Necessity or luxury", "必需品或奢侈品", "People are generally less willing to cut purchases of necessities. A luxury purchase, such as a holiday, can often be postponed.", "基本食品和生活用电往往较难削减。豪华旅游等非必需消费涨价后，消费者更容易推迟或取消购买。"],
  ["Proportion of income", "支出占收入的比例", "A larger budget share generally makes buyers more sensitive. A 50% price rise adds ¥1 to a ¥2 pack of tissues and ¥2,000 to a ¥4,000 computer.", "纸巾从 ¥2 涨到 ¥3，电脑从 ¥4,000 涨到 ¥6,000，涨幅都为 50%。对月收入 ¥10,000 的消费者而言，电脑涨价对预算的影响更大。"],
  ["Time period", "调整时间", "Demand is often more elastic in the long run. After a petrol price rise, commuters may eventually change vehicles or switch to public transport.", "长期内消费者通常有更多时间调整。汽油涨价后，短期很难改变固定的通勤安排，长期可以换车、改乘公交或改变通勤地点。"],
  ["Market definition", "市场定义的宽窄", "A narrowly defined product generally has more close substitutes. A milk-tea brand competes with other brands, coffee and juice.", "市场定义越窄，通常越容易找到替代品。某个品牌的奶茶涨价时还可以买其他品牌或饮品，而全部食品涨价时更难找到替代选择。"]
];

const lessonSections = [
  ["goals", "学习目标", "Learning objectives"],
  ["intro", "定义与直觉", "Definition and intuition"],
  ["calculation", "公式与计算", "Formula and calculation"],
  ["types", "五种弹性与图像", "Types and diagrams"],
  ["determinants", "影响因素", "Determinants of PED"],
  ["revenue", "弹性与总收益", "PED and total revenue"],
  ["applications", "应用与易错点", "Applications and pitfalls"],
  ["vocabulary", "双语词汇", "Vocabulary"]
];

function condensedChapterNotes(selected = []) {
  const goals = section("goals", "Learning objectives", "学习目标", `
    ${parallel("Check each objective when you can explain it without your notes.", "能独立讲清楚一项，就勾选一项。")}
    <ul class="objectives">${objectives.map(([en, zh], i) => `<li><label><input type="checkbox" name="goal" value="${i}" ${selected.includes(i) ? "checked" : ""}><span><strong>${zh}</strong><small lang="en">${en}</small></span></label></li>`).join("")}</ul>
    <div class="resources"><strong>指定视频 · Chapter 8</strong><a href="https://www.bilibili.com/video/BV11G411G7xC/" target="_blank" rel="noopener">B 站 · 需求价格弹性</a><a href="https://www.econplusdal.com/videos/" target="_blank" rel="noopener" lang="en">EconplusDal · Videos</a><small>如果资源使用中点法，本讲义中的计算仍以初始值为基期。外部视频需要联网。</small></div>`);
  const intro = section("intro", "Definition and intuition", "定义与直觉", `
    ${parallel("The law of demand tells us the direction of the change. Elasticity tells us how much quantity demanded responds.", "需求定律告诉我们变化的方向。其他条件不变时，商品涨价，需求量通常下降。弹性进一步告诉我们需求量对价格变化有多敏感。")}
    <div class="example-pair"><div><h3>胰岛素 <small lang="en">Insulin</small></h3><strong>−2%</strong><p>价格上涨 20% 时的需求量变化</p><p>假设患者缺少可替代的治疗方案。</p></div><div><h3>某品牌奶茶 <small lang="en">Milk tea</small></h3><strong>−40%</strong><p>价格上涨 20% 时的需求量变化</p><p>假设消费者可以转买很多其他品牌。</p></div></div>
    <p class="muted">以上数据为概念示例中的假设值。 All figures in this comparison are hypothetical.</p>
    ${note("Price elasticity of demand (PED) measures the responsiveness of quantity demanded to a change in the good’s own price, ceteris paribus.", "需求价格弹性衡量在其他条件不变时，商品的需求量对其自身价格变化的反应程度。")}
    ${table(["术语", "在定义中的含义"], [["Responsiveness", "反应程度。可以比较相同的价格变化引起多大的需求量变化。"], ["Quantity demanded", "需求量。商品自身价格变化通常使消费者沿需求曲线移动。"], ["Own price", "商品自身价格。收入和其他商品的价格分别用于计算 YED 与 XED。"]])}`);
  const calculation = section("calculation", "Formula and calculation", "公式与计算", `
    <div class="formula">PED = %ΔQ<sub>d</sub> ÷ %ΔP</div>
    ${parallel("Use the initial value as the base for each percentage change: (new − initial) ÷ initial × 100%.", "本课用初始值作基期。每个变量的变化百分比 =（新值 − 初始值）÷ 初始值 × 100%。")}
    <h3>例题 · 咖啡涨价 <small lang="en">Worked example</small></h3>
    ${parallel("Coffee rises from ¥20 to ¥25 and daily sales fall from 100 to 60 cups. Find PED.", "咖啡从 ¥20 涨到 ¥25，每日需求量从 100 杯降至 60 杯。求需求价格弹性。")}
    <ol class="steps"><li>价格变化 <strong>(25 − 20) ÷ 20 = 25%</strong></li><li>需求量变化 <strong>(60 − 100) ÷ 100 = −40%</strong></li><li>需求价格弹性 <strong>−40% ÷ 25% = −1.6</strong></li></ol>
    ${parallel("PED is typically negative because price and quantity demanded move in opposite directions. Use its magnitude for classification: |−2.5| > |−0.5|.", "价格与需求量通常反向变化，所以 PED 通常是负数。判断弹性大小时取绝对值。本例 |PED| = 1.6，需求富有弹性。")}
    <div class="interactive calculator" id="calculator">
      <div class="tool-heading"><div><h3>PED 计算器</h3><p>调整价格和需求量，观察弹性变化。</p></div><button class="button small secondary" id="calc-reset" type="button">重置例题</button></div>
      <div class="tool-inputs">
        ${[["p0","初始价格 P₁",5,50,1,20],["p1","新价格 P₂",5,50,1,25],["q0","初始需求量 Q₁",10,200,5,100],["q1","新需求量 Q₂",0,200,5,60]].map(([id,label,min,max,step,value]) => `<label><span>${label}<output for="${id}" id="${id}-out">${value}</output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join("")}
      </div><div class="result-grid" id="calc-results" aria-live="polite"></div>
    </div>
    <div class="print-only print-task"><strong>计算练习 · Calculator task</strong>${parallel("Keep coffee at 60 cups after the price change. Try a new price of ¥30, then classify the result.", "保持新需求量 60 杯，将新价格改为 ¥30。重新计算 PED 并判断需求是否富有弹性。")}</div>`);
  const types = section("types", "Types and diagrams", "五种弹性与图像", `
    ${table(["|PED|", "Classification 分类", "需求量的反应"], formats.map(([value,en,zh, ,detail]) => [value,`${zh}<br><span lang="en">${en}</span>`,detail]))}
    <div class="interactive" id="demand-tool">
      <div class="tool-heading"><div><h3>需求曲线实验</h3><p>切换类型并移动观察点，比较曲线形状。</p></div></div>
      <div class="diagram-controls"><label>弹性类型<select id="curve-type">${formats.map(([,en,zh],i) => `<option value="${i}" ${i===2 ? "selected" : ""}>${zh} · ${en}</option>`).join("")}</select></label><label><span>沿需求曲线移动</span><input id="curve-point" type="range" min="15" max="85" value="50"></label></div>
      <canvas id="demand-chart" class="plot" width="680" height="350" role="img" aria-label="需求曲线，纵轴为价格 P，横轴为数量 Q"></canvas>
      <div id="curve-description" class="curve-description" aria-live="polite"></div>
    </div>
    <div class="print-only print-figures">${formats.map(([,en,zh],index) => `<figure><canvas class="print-demand" data-curve="${index}" width="400" height="260" role="img" aria-label="${zh}"></canvas><figcaption>${zh}<br><span lang="en">${en}</span></figcaption></figure>`).join("")}</div>
    <h3>同一条直线上的弹性 <small lang="en">Slope and elasticity</small></h3>
    <div class="slope-explanation"><div>${parallel("Slope links absolute changes, while elasticity compares percentage changes. On a downward-sloping linear demand curve with positive intercepts, point |PED| is above 1 in the upper half, 1 at the midpoint and below 1 in the lower half.", "斜率反映绝对变化量之间的关系，弹性比较百分比变化量。对与两个正坐标轴相交的向下倾斜直线，上半段的点弹性绝对值大于 1，中点等于 1，下半段小于 1。")}
    ${note("To compare elasticity, check the price and quantity being compared and the scales of both axes.", "比较需求曲线的弹性时，先核对坐标尺度和所比较的价格与需求量。")}</div>
    <canvas id="slope-chart" class="plot slope" width="680" height="320" role="img" aria-label="直线需求曲线上半段富有弹性，中点为单位弹性，下半段缺乏弹性"></canvas></div>`);
  const factors = section("determinants", "Determinants of PED", "影响因素", `
    ${determinants.map(([en,zh,details,translation]) => `<div class="factor"><h3>${zh} <small lang="en">${en}</small></h3>${parallel(details,translation)}</div>`).join("")}
    ${table(["因素", "较富有弹性", "较缺乏弹性"], [["Substitutes 替代品","替代品较多","替代品较少"],["Necessity 必需性","通常为非必需品","通常为必需品"],["Budget share 预算占比","比例较高","比例较低"],["Time 时间","长期","短期"],["Market definition 市场定义","狭窄","宽泛"]])}
    ${note("Use the information in the question to explain the mechanism. Other things equal, more substitutes make switching easier, so quantity demanded responds more to price.", "做题时优先使用题目给出的条件。以替代品为例：替代品更多，消费者更容易转买其他商品，需求量的变化幅度通常更大。")}`);
  const revenue = section("revenue", "PED and total revenue", "弹性与总收益", `
    <div class="formula">TR = P × Q</div>
    ${parallel("A price increase raises the revenue per unit but usually lowers the quantity sold. Compare the strength of these two effects.", "涨价增加每件商品的收益，同时通常减少销量。总收益取决于两个方向相反的效应谁更强。")}
    ${table(["情形", "价格和需求量", "总收益"], [["Inelastic 缺乏弹性","¥10 × 100 至 ¥12 × 95","¥1,000 至 ¥1,140"],["Elastic 富有弹性","¥10 × 100 至 ¥12 × 60","¥1,000 至 ¥720"],["Unit elastic 单位弹性","¥5 × 200、¥10 × 100、¥20 × 50","均为 ¥1,000"]])}
    ${table(["需求弹性", "涨价 Price rises", "降价 Price falls"], [["Elastic 富有弹性","TR 下降","TR 上升"],["Inelastic 缺乏弹性","TR 上升","TR 下降"],["Unit elastic 单位弹性","TR 不变","TR 不变"]])}
    <div class="interactive" id="revenue-tool">
      <div class="tool-heading"><div><h3>总收益实验</h3><p>改变价格，观察代表总收益的矩形。</p></div></div>
      <div class="diagram-controls"><label>需求的绝对价格弹性<select id="revenue-e"><option value="0.5">0.5 · 缺乏弹性</option><option value="1">1 · 单位弹性</option><option value="2" selected>2 · 富有弹性</option></select></label><label><span>商品价格 <output id="revenue-price" for="revenue-p">¥10</output></span><input id="revenue-p" type="range" min="6" max="18" step=".5" value="10"></label></div>
      <canvas id="revenue-chart" class="plot" width="680" height="350" role="img" aria-label="恒定弹性需求曲线以及代表总收益的价格乘数量矩形"></canvas>
      <div class="result-grid" id="revenue-results" aria-live="polite"></div>
      <p class="muted">恒定弹性模型 Q = 100 × (P ÷ 10)<sup>−e</sup>。基准价格 ¥10，基准需求量 100。</p>
    </div>
    <div class="print-only print-task"><strong>图像练习 · Revenue experiment</strong>${parallel("Compare the two rectangles at P = ¥10 and P = ¥12 for a constant elasticity of 2.", "图中需求弹性恒为 2。比较 P = ¥10 和 P = ¥12 时的总收益矩形。")}</div>
    <div class="print-only print-figures revenue-print"><figure><canvas id="print-revenue-10" width="400" height="260"></canvas><figcaption>P = ¥10 · TR = ¥1,000</figcaption></figure><figure><canvas id="print-revenue-12" width="400" height="260"></canvas><figcaption>P = ¥12 · TR ≈ ¥833.33</figcaption></figure></div>
    ${note("These rules apply locally, or when the elasticity category holds throughout the relevant range. With two observed prices and quantities, compare the two P × Q values directly.", "上表适用于局部变动，或弹性类型在相关区间内保持不变的情况。遇到较大变动，若题目直接给出两组价格与销量，直接比较两个 P × Q。")}`);
  const applications = section("applications", "Applications and pitfalls", "应用与易错点", `
    <h3>企业定价 <small lang="en">Business pricing</small></h3>
    ${parallel("If demand is elastic over the relevant range, a price cut can raise revenue. With inelastic demand a price rise can raise revenue. Profit equals total revenue minus total cost.", "相关区间内需求富有弹性时，降价可能增加总收益。需求缺乏弹性时，涨价可能增加总收益。利润 = 总收益 − 总成本。销量增加的同时生产成本也可能增加，因此需要比较两者的变化。")}
    <h3>政府间接税 <small lang="en">Indirect taxation</small></h3>
    ${parallel("If an indirect tax on cigarettes raises the consumer price and demand is inelastic, consumption may fall relatively little. Tax revenue also depends on the tax per unit and the quantity sold. Tax incidence depends on both demand and supply elasticity.", "若香烟间接税提高消费者支付的价格，且香烟需求缺乏弹性，消费量可能只小幅下降。政府税收取决于单位税额和销量，税负分配还与供给弹性有关。")}
    <h3>交卷前检查 <small lang="en">Common mistakes</small></h3>
    ${table(["常见错误", "正确做法"], [["看到负号就判为缺乏弹性","取绝对值再与 1 比较。"],["用绝对变化量相除","先分别计算两个百分比变化。"],["把新值作为基期","本课的变化百分比以初始值为基期。"],["把涨价画成需求曲线左移","商品自身价格变化体现为沿同一条需求曲线移动。"],["只看曲线陡缓判断弹性","核对坐标尺度及所比较的价格和数量。"],["涨价必然提高总收益","用相关区间的弹性判断，或直接计算两期 P × Q。"],["总收益增加，利润必然增加","计算总成本变动再判断。"],["必需品总是完全无弹性","现实中的必需品往往仍会对价格变化作出反应。"]])}`);
  const terms = section("vocabulary", "Vocabulary", "双语词汇", `
    <div class="screen-terms">${table(["English","中文"], vocabulary)}</div>
    <div class="print-only print-terms">${table(["English","中文"],vocabulary.slice(0,7))}${table(["English","中文"],vocabulary.slice(7))}</div>`);
  return goals + intro + calculation + types + factors + revenue + applications + terms;
}

function chapterNotes(selected = []) {
  const original = document.createElement("div");
  original.innerHTML = originalPedSections.map(({id,html}) =>
    `<section class="lesson-section original-lesson" id="${id}">${html}</section>`).join("");

  const interactive = document.createElement("div");
  interactive.innerHTML = condensedChapterNotes(selected);
  const take = selector => interactive.querySelector(selector);
  original.querySelector('[data-original-tool="calculator"]').replaceWith(take("#calculator"));
  original.querySelector('[data-original-tool="revenue"]').replaceWith(take("#revenue-tool"));
  const types = original.querySelector("#types");
  types.append(take("#demand-tool"),take(".print-figures"),take(".slope-explanation"));
  const revenue = original.querySelector("#revenue");
  revenue.append(take(".revenue-print"));
  const goals = take("#goals");
  const glossary = document.createElement("div");
  glossary.id = "vocabulary";
  glossary.innerHTML = `<h3>Key Vocabulary 核心词汇</h3>${table(["English","中文"],vocabulary)}`;
  goals.insertBefore(glossary,goals.querySelector(".resources"));
  return goals.outerHTML + original.innerHTML;
}
