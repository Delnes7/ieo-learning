const calendar = [
  ["需求价格弹性", "Price Elasticity of Demand", "自学"],
  ["需求收入弹性与交叉弹性", "Income & Cross Elasticity of Demand", "辅导"],
  ["供给价格弹性与市场均衡", "Supply Elasticity & Market Equilibrium", "辅导"],
  ["消费者与生产者剩余", "Consumer & Producer Surplus", "辅导"],
  ["政府干预、税收与补贴", "Government Intervention, Taxes & Subsidies", "辅导"],
  ["外部性与市场失灵", "Externalities & Market Failure", "辅导"],
  ["企业成本、收益及利润", "Costs, Revenue & Profit", "自学"],
  ["规模经济与微观综合小测", "Economies of Scale & Micro Review", "自学"],
  ["GDP 与收入循环", "GDP & Circular Flow of Income", "辅导"],
  ["总需求与总供给模型", "Aggregate Demand & Aggregate Supply", "辅导"],
  ["经济增长", "Economic Growth", "辅导"],
  ["失业", "Unemployment", "辅导"],
  ["通货膨胀", "Inflation", "辅导"],
  ["宏观政策目标及基础政策", "Macroeconomic Objectives & Policies", "自学"],
  ["个人预算、资产与负债", "Budgeting, Assets & Liabilities", "自学"],
  ["储蓄、单利与复利", "Saving, Simple & Compound Interest", "辅导"],
  ["信用、贷款及个人理财", "Credit, Loans & Personal Finance", "辅导"],
  ["综合小测、知识补充", "Mixed Quiz & Knowledge Review", "辅导"],
  ["薄弱知识专项训练", "Targeted Practice", "辅导"],
  ["完整模拟考试", "Full Mock Exam", "辅导"],
  ["官方模拟（待确认）、错题复习", "Official Mock (TBC) & Error Review", "自学"],
  ["正式比赛", "Competition Day", "比赛"]
];

const objectives = [
  ["Define PED using precise economic language.", "用准确的经济学语言定义 PED。"],
  ["Calculate PED from percentage changes or initial and new values.", "使用百分比变化或变化前后的数据计算 PED。"],
  ["Classify demand using the absolute value of PED.", "用 PED 的绝对值判断需求弹性类型。"],
  ["Recognise five demand patterns and distinguish slope from elasticity.", "辨认五种弹性情形，并区分斜率与弹性。"],
  ["Explain five determinants of PED with examples.", "结合例子解释影响 PED 的五个因素。"],
  ["Predict and calculate how a price change affects total revenue.", "判断并计算价格变化对总收益的影响。"],
  ["Apply PED to pricing and taxation, and distinguish revenue from profit.", "把 PED 应用于定价和税收，并区分收益和利润。"]
];

const vocabulary = [
  ["Price elasticity of demand (PED)", "需求价格弹性"],
  ["Responsiveness", "反应程度"],
  ["Quantity demanded", "需求量"],
  ["Price elastic demand", "富有价格弹性的需求"],
  ["Price inelastic demand", "缺乏价格弹性的需求"],
  ["Unit elastic demand", "单位弹性需求"],
  ["Perfectly elastic demand", "完全弹性需求"],
  ["Perfectly inelastic demand", "完全无弹性需求"],
  ["Substitute goods", "替代品"],
  ["Necessities", "必需品"],
  ["Luxuries", "奢侈品"],
  ["Proportion of income", "占收入的比例"],
  ["Total revenue (TR)", "总收益"]
];

function question(en, zh, options, answer, explanation, hint) {
  return { en, zh, options, answer, explanation, hint };
}

const warmup = [
  question("What does ceteris paribus mean?", "Ceteris paribus 是什么意思？",
    [["All other relevant factors are held constant.", "保持其他相关因素不变。"], ["All factors are changing.", "所有因素都在变化。"], ["Prices are fixed forever.", "价格永远固定。"], ["Markets always clear.", "市场总会出清。"]],
    0, "其他条件保持不变，才能单独分析某个因素的影响。 Holding other factors constant isolates one relationship.", "想想如何单独研究价格。"),
  question("A good’s own price falls. What happens along its ordinary demand curve?", "某商品自身价格下跌。沿通常的需求曲线会发生什么？",
    [["Quantity demanded falls.", "需求量下降。"], ["The whole demand curve shifts right.", "整条需求曲线右移。"], ["Quantity demanded rises.", "需求量上升。"], ["The supply curve shifts left.", "供给曲线左移。"]],
    2, "自己的价格变化使经济主体沿需求曲线移动。 A lower own price raises quantity demanded along the curve.", "回忆需求定律。"),
  question("Which pair is most likely to be substitutes?", "哪一对商品最有可能是替代品？",
    [["Printers and ink cartridges", "打印机和墨盒"], ["Two similar brands of bottled water", "两个相似品牌的瓶装水"], ["Cars and fuel", "汽车和燃油"], ["Left and right shoes", "左脚鞋和右脚鞋"]],
    1, "替代品满足相似需求，消费者可从一个产品转向另一个。 Substitutes meet similar needs.", "可以只选其中哪一个？")
];

const homework = [
  question("Price rises by 8% and quantity demanded falls by 4%. Find PED.", "价格上涨 8%，需求量下降 4%。求 PED。",
    [["−2",""],["+0.5",""],["−0.5",""],["−4",""]], 2, "PED = −4% ÷ 8% = −0.5，需求缺乏弹性。 Demand is inelastic.", "需求量变化率在分子。"),
  question("Price falls from ¥50 to ¥40, and sales rise from 120 to 150. Find PED using initial values.", "价格从 ¥50 降至 ¥40，销量从 120 增至 150。以初始值为基期求 PED。",
    [["−0.80",""],["−1.25",""],["+1.25",""],["−3.00",""]], 1, "销量增加 25%，价格下降 20%。PED = 25% ÷ (−20%) = −1.25。 Quantity rises 25% and price falls 20%.", "分母分别用 ¥50 和 120。"),
  question("A price changes, but quantity demanded stays exactly the same. Which curve illustrates this case?", "价格变化时，需求量完全不变。用什么曲线表示？",
    [["Horizontal demand curve","水平需求曲线"],["Downward straight line","向右下倾斜的直线"],["Rectangular hyperbola","等边双曲线"],["Vertical demand curve","垂直需求曲线"]], 3, "数量固定，图上所有的价格对应同一个横坐标。 A vertical curve holds quantity fixed at all prices.", "横轴是数量。"),
  question("Why is one milk-tea brand likely to have more elastic demand than the entire milk-tea category?", "为什么某一奶茶品牌的需求往往比奶茶整个品类的需求更富有弹性？",
    [["Buyers can switch to other brands.","消费者可以转买其他品牌。"],["Brand demand is always a vertical line.","品牌需求总是垂直线。"],["The category has no consumers.","整个品类没有消费者。"],["Price has no impact on brand choice.","价格对品牌选择没有影响。"]], 0, "市场定义较窄时，许多商品可以充当替代品。 A narrowly defined market usually has more close substitutes.", "考虑涨价后能转买什么。"),
  question("On a downward-sloping linear demand curve with two positive intercepts, where is point |PED| greater than 1?", "一条与两个正坐标轴相交、向下倾斜的直线需求曲线上，哪里的点弹性绝对值大于 1？",
    [["Below the midpoint","中点以下"],["Everywhere","整条曲线"],["Above the midpoint","中点以上"],["Only at the midpoint","仅中点"]], 2, "上半段 P/Q 较大，在线性需求曲线上 |dQ/dP| 固定，因此 |PED| > 1。 Point elasticity exceeds 1 above the midpoint.", "固定斜率乘以 P/Q。"),
  question("Demand is elastic throughout the relevant range. If a firm cuts its price, what happens to total revenue?", "在相关区间内需求都富有弹性。企业降价后总收益如何变化？",
    [["It falls.","下降。"],["It rises.","上升。"],["It is always zero.","总为零。"],["It equals total cost.","等于总成本。"]], 1, "降价带来的销量增加足以抵消单价减少，总收益上升。 Quantity rises enough to offset the lower price.", "TR = P × Q。"),
  question("Price goes from ¥10 to ¥12 and sales from 100 to 84. How does total revenue change?", "价格从 ¥10 涨到 ¥12，销量从 100 降到 84。总收益变化多少？",
    [["Falls by ¥8.","减少 ¥8。"],["Rises by ¥80.","增加 ¥80。"],["Stays the same.","不变。"],["Rises by ¥8.","增加 ¥8。"]], 3, "初始 TR = 1,000，新 TR = 1,008，增加 ¥8。 Compare the two P × Q values directly.", "直接计算两个时期的 P × Q。"),
  question("An indirect tax raises the consumer price of a good with price inelastic demand. What can PED alone suggest?", "间接税提高了某商品的消费者价格，而需求缺乏弹性。仅凭 PED 可以推断什么？",
    [["Quantity falls by a smaller percentage than price rises.","需求量降幅小于价格涨幅。"],["Consumers bear exactly 100% of the tax.","消费者承担恰好 100% 的税。"],["Quantity demanded increases.","需求量上升。"],["Government revenue cannot rise.","政府税收不可能增加。"]], 0, "需求缺乏弹性时，销量对价格反应较小。税负分配还要分析供给弹性。 Incidence also depends on supply elasticity.", "区分销量反应与税负分配。"),
  question("Income rises and movie admissions are a normal good. What happens at any given ticket price?", "收入上升，且电影票是正常品。在任一既定票价下会出现什么情况？",
    [["Move down along the demand curve.","沿需求曲线向下移动。"],["The supply curve shifts left.","供给曲线左移。"],["The demand curve shifts right.","需求曲线右移。"],["The demand curve shifts left.","需求曲线左移。"]], 2, "对正常品来说，收入上升使每一既定价格上的需求量增加，需求曲线右移。 Higher income raises demand for a normal good.", "复习题：收入属于非价格因素。"),
  question("You spend an hour studying PED. Your next-best alternative is playing basketball. What is the opportunity cost?", "你花一小时学习 PED，次优选择是打篮球。机会成本是什么？",
    [["Zero because no money is paid.","没有付钱，所以为零。"],["The value of the basketball time forgone.","放弃这段打篮球时间的价值。"],["The value of all other possible activities.","所有其他活动的价值总和。"],["The exam score gained.","由学习提高的考试分数。"]], 1, "机会成本是放弃的次优选择的价值。 Opportunity cost is the value of the next-best alternative forgone.", "复习题：关注次优选择。")
];

const quizzes = {
  warmup: {name: "课前复习", en: "Warm-up", questions: warmup, intro: "已完成原摸底小测的话，可以把这 3 题留到复习时做。", time: "3–5 分钟"},
  practice: {name: "自学练习", en: "Practice", questions: window.practiceQuestions, intro: "先独立完成后提交。遇到卡题可以打开提示。", time: "8–10 分钟"},
  homework_ped: {name: "课后作业", en: "Homework", questions: typeof day01Homework === "undefined" ? homework : day01Homework, intro: "10 道单项选择题 · 10 multiple-choice questions", time: "15–20 分钟"}
};

// Legacy results and later review sets keep using the original question order.
Object.defineProperty(quizzes, "homework", {value:{
  name:"旧版课后作业",en:"Previous homework",questions:homework,intro:"旧版作业记录。",time:"12–15 分钟"
}});
