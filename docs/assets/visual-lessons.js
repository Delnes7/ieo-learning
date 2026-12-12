// Short, visual teaching sequences complement each day's full notes and exercises.
// Formulas use native MathML, so they work offline and in the print layout.
const visualLessons = {
  2: {
    lead:"同一家奶茶店，顾客收入变了，或者隔壁咖啡涨价了，都会影响奶茶销量。我们要先问：到底是谁变了？",
    compare:[["YED 看收入","顾客收入变化 → 看同一种商品的需求量"],["XED 看另一种商品","咖啡价格变化 → 看奶茶的需求量"]],
    chain:["收入上升 20%","水果盒需求量上升 30%","YED 为正 → 在这一收入范围内属于正常品"],
    formulas:[{name:"需求收入弹性 YED",top:"需求量变化百分比",bottom:"收入变化百分比"},{name:"需求交叉弹性 XED",top:"A 的需求量变化百分比",bottom:"B 的价格变化百分比"}],
    example:["先找分子：水果盒需求量增加 30%。","再找分母：收入增加 20%。","30% ÷ 20% = 1.5；正号表示收入和需求量同方向变化。"],
    tip:"YED 和 XED 不能随意去掉负号：负 YED 与负 XED 描述的是不同关系。"
  },
  3: {
    lead:"面包店一天最多烤 100 个面包。涨价后，如果烤箱还有空位，店家更容易多生产；如果烤箱全满，短期就难以增产。",
    compare:[["需求量大于供给量","买家想买的比卖家愿卖的多：短缺"],["供给量大于需求量","卖家愿卖的比买家想买的多：过剩"]],
    chain:["把需求量与供给量写成方程","令两者相等，求均衡价格","代回任一方程，求均衡数量"],
    formulas:[{name:"供给价格弹性 PES",top:"供给量变化百分比",bottom:"价格变化百分比"}],
    example:["设需求 Qd = 100 − 2P，供给 Qs = 20 + 2P。","令 100 − 2P = 20 + 2P，得到 P = 20。","代回：Qd = 60，Qs = 60，因此均衡数量是 60。"],chart:"market",tip:"价格改变造成沿曲线移动；生产成本改变可能使整条供给曲线移动。"
  },
  4: {
    lead:"一本书你最多愿意付 50 元，实际只付 30 元。你没有收到 20 元现金，但这笔交易对你而言仍多出了 20 元的价值。",
    compare:[["消费者剩余 CS","最高愿付价 − 实际支付价"],["生产者剩余 PS","实际收到的价格 − 最低愿售价格"]],
    chain:["先标出成交价格和数量","价格线上方、需求线下方：CS","价格线下方、供给线上方：PS"],
    formulas:[{name:"直线三角形的面积",top:"底 × 高",bottom:"2"}],
    example:["假设成交数量 40，需求截距 50，成交价 30。","CS 的底是 40，高是 50 − 30 = 20。","CS = ½ × 40 × 20 = 400；只对已成交的数量计算。"],chart:"surplus",tip:"生产者剩余通常还没有扣除固定成本，因此不一定等于利润。"
  },
  5: {
    lead:"一瓶饮料加征 2 元单位税，买家多付的钱一定是 2 元吗？不一定：卖家实际收到的钱也可能下降。",
    compare:[["买家支付价","购买时实际付出的价格"],["卖家实收价","扣除单位税后，卖家收到的价格"]],
    chain:["征收单位税","买家支付价与卖家实收价之间出现税楔","交易量可能减少；税收为单位税 × 税后交易量"],
    formulas:[{name:"单位税",lhs:"税楔",op:"=",rhs:"买家支付价 − 卖家实收价"},{name:"税收收入",lhs:"税收",op:"=",rhs:"单位税 × 税后交易量"}],
    example:["若消费者支付 12 元，卖家收到 10 元，税楔是 2 元。","如果税后卖出 80 件，政府税收是 2 × 80 = 160 元。","要判断双方各承担多少，还需要与税前价格比较。"],tip:"名义上由谁缴税，不一定决定最终由谁承担经济负担。"
  },
  6: {
    lead:"一家工厂生产时排烟，自己支付原料与工资，但附近居民也要承担清洁和健康方面的损失。居民承担的部分是否进入了工厂的成本？",
    compare:[["私人成本 MPC","生产者自己承担的额外成本"],["社会成本 MSC","私人成本 + 给他人带来的额外成本"]],
    chain:["生产带来未计入私人成本的损害","社会边际成本高于私人边际成本","市场产量可能高于社会最优产量"],
    formulas:[{name:"负生产外部性",lhs:"MSC",op:"=",rhs:"MPC + MEC"}],
    example:["多生产一件，工厂多花 10 元，周围居民多承担 3 元损失。","这件商品的边际外部成本 MEC 是 3 元。","社会边际成本是 10 + 3 = 13 元。"],tip:"是否采取干预还要考虑信息、执行成本和政策可能带来的副作用。"
  },
};

function formatLessonMath(text) {
  return text.replace(/\bQ([ds])\b/g,'Q<sub>$1</sub>')
    .replace(/\^\(([^)]+)\)|\^([a-zA-Z0-9]+)/g,(_, group, single)=>`<sup>${group || single}</sup>`);
}

function visualMath(formula) {
  const t = x => `<mtext>${x}</mtext>`;
  const label = formula.top ? `${formula.name} 等于 ${formula.top} 除以 ${formula.bottom}${formula.suffix || ""}` : formula.compound ? '每年计息 m 次的终值等于 P 乘以一加 r 除以 m 的 mt 次方' : `${formula.name} ${formula.lhs || "FV"} 等于 ${formula.rhs || "P 乘以一加 r 的 t 次方"}`;
  let inner;
  if (formula.top) inner = `${t(formula.name.replace(/.*\s/,' '))}<mo>=</mo><mfrac><mrow>${t(formula.top)}</mrow><mrow>${t(formula.bottom)}</mrow></mfrac>${formula.suffix ? `<mo>×</mo><mn>100</mn><mo>%</mo>` : ''}`;
  else if (formula.power) inner = '<mi>FV</mi><mo>=</mo><mi>P</mi><msup><mrow><mo>(</mo><mn>1</mn><mo>+</mo><mi>r</mi><mo>)</mo></mrow><mi>t</mi></msup>';
  else if (formula.compound) inner = '<mi>FV</mi><mo>=</mo><mi>P</mi><msup><mrow><mo>(</mo><mn>1</mn><mo>+</mo><mfrac><mi>r</mi><mi>m</mi></mfrac><mo>)</mo></mrow><mrow><mi>m</mi><mi>t</mi></mrow></msup>';
  else inner = `${t(formula.lhs)}<mo>=</mo>${t(formula.rhs)}`;
  return `<div class="visual-equation"><span class="visual-equation-name">${formula.name}</span><div class="visual-equation-body"><math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${label}">${inner}</math></div></div>`;
}

function visualGraph(kind) {
  if (!kind) return '';
  const macro = kind === 'macro', surplus = kind === 'surplus';
  const xLabel = macro ? '实际产出 Y' : '数量 Q', yLabel = macro ? '价格水平 P' : '价格 P';
  const dLabel = macro ? 'AD' : 'D 需求', sLabel = macro ? 'SRAS' : 'S 供给';
  const shaded = surplus ? '<path d="M62 40 L182 132 L62 132 Z" fill="#cab9eb" opacity=".75"/><path d="M62 132 L182 132 L62 224 Z" fill="#b8e2cc" opacity=".8"/><text x="87" y="110" fill="#533381">CS</text><text x="87" y="165" fill="#176848">PS</text>' : '';
  const description = surplus ? '需求线和供给线交点处的成交量与价格；上方紫色区域为消费者剩余，下方绿色区域为生产者剩余。' : macro ? '向下的总需求曲线与向上的短期总供给曲线相交，交点为短期均衡。' : '向下的需求曲线与向上的供给曲线相交，交点为市场均衡。';
  return `<figure class="visual-graph"><svg viewBox="0 0 340 270" role="img" aria-label="${description}" xmlns="http://www.w3.org/2000/svg">${shaded}<path d="M62 24 V224 H308" stroke="#51495f" stroke-width="2" fill="none"/><path d="M62 40 L282 208" stroke="#6543a3" stroke-width="3"/><path d="M62 224 L282 56" stroke="#23765e" stroke-width="3"/><path d="M62 132 H182 V224" stroke="#817a8d" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/><circle cx="182" cy="132" r="4" fill="#342755"/><text x="196" y="126" fill="#342755">均衡</text><text x="245" y="204" fill="#6543a3">${dLabel}</text><text x="250" y="53" fill="#23765e">${sLabel}</text><text x="8" y="20" fill="#51495f">${yLabel}</text><text x="235" y="255" fill="#51495f">${xLabel}</text></svg><figcaption>${description} 图为概念示意。</figcaption></figure>`;
}

function visualLesson(id) {
  const item=visualLessons[id];
  if (!item) return '';
  return section('visual-guide','See it step by step','先看懂，再做题',`
    <p class="visual-lead">${item.lead}</p>
    <div class="visual-compare">${item.compare.map(([title,text])=>`<div class="visual-card"><strong>${title}</strong><p>${text}</p></div>`).join('')}</div>
    ${visualGraph(item.chart)}
    <h3>把思路连起来</h3><div class="visual-chain">${item.chain.map((step,i)=>`${i ? '<span class="visual-arrow" aria-hidden="true">↓</span>' : ''}<div>${step}</div>`).join('')}</div>
    ${item.formulas.length ? `<h3>公式怎么写</h3>${item.formulas.map(visualMath).join('')}` : ''}
    <h3>${id>=20 ? '完成后怎么做' : '一起走一遍'}</h3><ol class="visual-example">${item.example.map(step=>`<li>${formatLessonMath(step)}</li>`).join('')}</ol>
    <p class="visual-tip"><strong>别忘了：</strong>${item.tip}</p>`);
}
