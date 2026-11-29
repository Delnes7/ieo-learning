function mixQuestions(selection) {
  return selection.flatMap(([day,...indices]) => indices.map(index => practiceQuestion(day,index)));
}

registerPack(18,`
Use a mixed diagnostic to identify knowledge gaps. ~ 用混合诊断找出尚未掌握的点。
Explain why each corrected answer is right. ~ 订正时能解释正确答案成立的理由。
Connect a GDP change to AD and labour-market outcomes. ~ 把 GDP 变化同 AD 和劳动力市场联系起来。

Diagnostic quiz ~ 诊断小测
Mechanism ~ 传导机制
Percentage point ~ 百分点
Opportunity cost ~ 机会成本

15 min: Use the mixed practice as a closed-book diagnostic. ~ 15 分钟闭卷做综合诊断。
20 min: Categorise each miss into concept, graph, denominator, or speed. ~ 20 分钟按概念、图像、分母和时间分类。
15 min: Reteach the two most frequent categories, then assign the spaced homework. ~ 15 分钟补习错误最多的两类，然后布置间隔作业。

Micro link ~ 微观串联
Start with the shock, move the appropriate curve, label equilibrium, then discuss price, quantity or welfare. ~ 先找冲击、移动相应曲线、标均衡，再讨论价格、数量或福利。
A rise in demand from a substitute's higher price shifts demand; a rise in the product's own price moves along a given demand curve. ~ 替代品涨价使本品需求曲线移动；本品自身涨价通常沿本品需求曲线移动。

Macro link ~ 宏观补充
Falling investment shifts AD left. With sticky prices and wages in the short run, lower output may weaken hiring. Real GDP is a production measure; employment is a separate labour-market measure. ~ 投资下降使 AD 左移。若短期存在价格与工资黏性，产出下跌可能抑制招聘。实际 GDP 与就业是不同指标。

Worked diagnostic ~ 诊断例题
Unemployment rises from 5% to 6%. It rises by 1 percentage point or by 20% relative to the initial rate; the two statements answer different questions. ~ 失业率从 5% 到 6%，增加 1 个百分点，相对原值增长 20%。先看题目问哪种口径。
`,`
Unemployment moves from 5% to 6%. Change in percentage points? ~ 失业率从 5% 到 6%，变了多少个百分点？ | +1 percentage point ~ +1 个百分点 | +20 percentage points ~ +20 个百分点 | −1 percentage point ~ −1 个百分点 | +6 percentage points ~ +6 个百分点 | Subtract the rates in percent directly. ~ 百分点差用 6−5。
What is the opportunity cost of an hour of study? ~ 学习一小时的机会成本是什么？ | Value of the best alternative forgone ~ 放弃的最佳替代活动的价值 | Sum of every alternative ~ 所有替代活动之和 | Always zero ~ 恒为零 | Hourly GDP growth ~ 一小时 GDP 增长 | Focus on the next-best alternative. ~ 看最优的被放弃选项。
`);
lessonPacks[18].assessment = {
  warmup:mixQuestions([[2,1],[9,2],[15,2]]),
  practice:mixQuestions([[2,3],[3,2],[4,3],[5,5],[6,5],[9,0],[10,3],[11,3],[12,5],[13,7],[15,0],[16,1]]),
  homework:mixQuestions([[2,5],[4,8],[6,8],[7,5],[9,9],[11,5],[12,2],[13,6],[14,4],[17,0]])
};

registerPack(19,`
Select two weak topics using the error record. ~ 用错题记录挑选两个薄弱专题。
Reconstruct a graph or formula without notes. ~ 合上资料重画图或重写公式。
Check that a correction transfers to a changed scenario. ~ 用变式检验订正是否能迁移。

Error pattern ~ 错误模式
Transfer question ~ 迁移变式
Retrieval practice ~ 主动回忆
Checking rule ~ 检验规则

5 min: Review the student's wrong-answer topics and choose two priorities. ~ 5 分钟在教师端核对错题主题，选两个重点。
25 min: Rebuild the mechanism together, then ask a changed scenario without hints. ~ 25 分钟重建机制后让她无提示做变式。
10 min: Recheck and write a one-line rule to apply on the mock. ~ 10 分钟复测，写一条模考时可用的检查规则。

Choose your route ~ 专项选择
A: Graphs. Redraw a tax wedge or an AD–AS shock from memory and compare labels with the relevant unlocked lesson. ~ A 图像：从记忆重画税楔或 AD–AS 冲击，再去对照已解锁课的坐标与标签。
B: Ratios. Write five denominators: elasticity base, GDP growth base, unemployment rate, participation rate and compound period. ~ B 比率：写出弹性基期、增长基期、失业率、参与率及复利期数的对应分母或口径。
C: Finance. Draw a cash-flow timeline and distinguish principal, fees and ending balance. ~ C 理财：画现金流时间线，区分本金、费用和终值。

Worked correction ~ 订正示范
A student says a tax revenue rectangle is all lost welfare. Ask where payment goes. It is a transfer; the triangle measures gains from trades no longer made. ~ 若把税收矩形认作全部福利损失，问钱流到哪里。税款是转移，三角形才衡量没发生的交易收益。

Exit standard ~ 退出标准
Answer two fresh questions in the same theme, then explain the mechanism aloud without reading the answer key. ~ 同专题做对两道新题，并能合上答案用自己的话说出机制。
`,`
Which evidence shows a concept has transferred? ~ 哪项最能说明知识已迁移？ | Solve a changed scenario and justify it ~ 做出变式并解释 | Copy the answer key ~ 抄答案 | Recall only the option letter ~ 只记选项字母 | Repeat the label of the chapter ~ 复述章名 | Use a new situation to test the rule. ~ 用不同情境检验是否真正理解。
`);
lessonPacks[19].assessment = {
  warmup:mixQuestions([[18,0,1],[8,5]]),
  practice:mixQuestions([[3,6,8],[5,6],[6,1],[10,8],[11,4],[12,6],[13,9],[16,5],[17,8]]),
  homework:mixQuestions([[2,6],[4,6],[5,8],[6,9],[7,6],[10,4],[12,9],[14,9],[15,5],[17,6]])
};

registerPack(20,`
Complete a 30-question timed practice paper. ~ 完成 30 道题的限时综合模拟。
Pace the paper and mark uncertainty during the first pass. ~ 第一轮控制节奏，标记不确定题。
Use the score and error types to plan the final review. ~ 用成绩和错误类型安排最后复习。

Timed mock ~ 限时模拟
First pass ~ 第一轮作答
Review pass ~ 检查轮
Mixed coverage ~ 综合覆盖

Before: Set aside 45 minutes and keep notes closed. ~ 开始前预留 45 分钟，合上资料。
During: Spend about 30 min on confident items, then return to marked items for 10 min. ~ 正式做题时先花约 30 分钟做有把握的题，再用 10 分钟返回标记题。
After: Use 5 min to check omissions. Review errors after submission in a separate session. ~ 最后 5 分钟检查漏题，交卷后另用时间订正。

Paper structure ~ 模拟卷结构
This original practice paper mixes microeconomics, macroeconomics and personal finance. It uses one correct answer per item. ~ 本站原创练习卷混合微观、宏观和个人理财，每题有一个正确答案。
Timing and length are chosen for this preparation session. Follow the actual contest's own instructions on competition day. ~ 题量与时长是本次备考设置，正式比赛按主办方通知执行。

After submission ~ 交卷后
Use three categories: knowledge gap, calculation or graph error, and pacing or careless reading. Choose one action for each repeated category. ~ 错题分为知识缺口、图表或计算错误、时间或审题错误。对反复出现的类型定一条行动。
`,`
What is the purpose of an initial fast pass? ~ 首轮快速作答的目的是什么？ | Secure confident items and flag uncertain ones ~ 拿稳确定题并标记不确定题 | Ignore all remaining questions ~ 忽略所有剩余题 | Read the answer key first ~ 先读答案 | Spend all time on the first hard item ~ 时间都花首道难题 | Reserve time for harder items after the first pass. ~ 首轮结束后留时间处理难题。
`);
lessonPacks[20].assessment = {
  warmup:mixQuestions([[20,0],[2,0],[12,0]]),
  practice:lines(`
Income falls 4%, and demand for a café lunch falls 10%. Find YED. ~ 收入降 4%，咖啡馆午餐购买量降 10%。YED？ | 2.5 | 0.4 | −2.5 | −0.4 | Both changes are negative; the ratio is +2.5. ~ (−10%)÷(−4%)=2.5。
A metro fare rises and bikeshare use increases. Which shift explains the bikeshare result? ~ 地铁涨价，共享单车使用增加。单车市场哪条曲线变化？ | Demand shifts right ~ 需求右移 | Movement along demand due to own price ~ 自身价格引起沿需求曲线移动 | Supply shifts left ~ 供给左移 | Demand shifts left ~ 需求左移 | Metro and bikeshare act as substitutes in this example. ~ 地铁是替代品，涨价使单车需求右移。
At P = 16, Qd = 78 and Qs = 52. How much unmet demand exists? ~ P=16，需求量 78、供给量 52，超额需求多少？ | 26 | 130 | 52 | −26 | Demand exceeds supply by 26. ~ 78−52=26。
Qd = 96 − 4P, Qs = 12 + 2P. Find Q at equilibrium. ~ Qd=96−4P，Qs=12+2P。均衡数量？ | 40 | 14 | 28 | 56 | Equating the two gives P=14 and Q=40. ~ 联立得 P=14，代回得 Q=40。
The demand intercept is 72, price is 48 and 36 units trade on a straight demand curve. Find CS. ~ 直线需求截距 72、价格 48、交易 36，消费者剩余？ | 432 | 864 | 1296 | 1728 | Half times 36 times 24. ~ ½×36×(72−48)=432。
Before a tax P=14; after it Pc=17 and Pp=12. What share of the wedge is borne by buyers? ~ 税前价 14，税后买方付17、卖方收12，买方分担比例？ | 60% | 40% | 17% | 20% | Buyers bear 3 of the 5-unit wedge. ~ 买方多付3，总税楔5。
A unit subsidy of 4 raises trade from 60 to 75 units. Government outlay? ~ 单位补贴4，销量由60增至75，政府花费？ | 300 | 240 | 60 | 19 | Government pays on all 75 traded units. ~ 补贴覆盖75个成交单位。
MPB=90−Q, MPC=30+Q and MEC=12. What is the efficient quantity? ~ MPB=90−Q，MPC=30+Q，MEC=12。社会最优量？ | 24 | 30 | 36 | 48 | Solve 90−Q=42+Q. ~ 把外部成本加到MPC后联立。
A beekeeper provides pollination to neighbours without payment. How could the market outcome compare with efficiency? ~ 养蜂人无偿为邻居授粉。私人市场结果与效率相比？ | Too little pollination-producing activity ~ 产生活动的数量偏低 | Always exactly efficient ~ 必然有效 | Too much because MSC is higher ~ 因MSC更高而数量过多 | All output must be banned ~ 所有产出都应禁止 | Third-party marginal benefits are omitted. ~ 私人决策遗漏邻居收益。
A firm pays 180 fixed and 4 per unit, charging 10. What is profit at Q=45? ~ 固定成本180，单位可变成本4，单价10。Q=45时利润？ | 90 | 270 | 450 | −90 | 450−180−180=90. ~ 先算收益与两类成本。
A firm's output doubles from 150 to 300 while long-run TC rises from 1050 to 1800. What happens to LRAC? ~ 长期产量150到300，总成本1050到1800，LRAC如何？ | Falls from 7 to 6 ~ 由7降到6 | Rises from 7 to 12 ~ 由7升到12 | Falls from 14 to 6 ~ 由14降到6 | It stays at 7 ~ 仍为7 | Divide each total cost by its own quantity. ~ 每期总成本除以各自产量。
A binding ceiling redistributes some gains to buyers, but some transactions cease. What measures net welfare loss? ~ 有效上限转移部分收益给买方，也使部分交易取消。净福利损失用什么衡量？ | Forgone trade surplus ~ 未成交的交易剩余 | Every dollar saved by buyers ~ 买方省下的所有钱 | The entire seller revenue ~ 卖方全部收益 | The ceiling price alone ~ 只用上限价格 | Transfers and lost gains are distinct. ~ 识别转移与已经消失的净收益。
C=480, I=90, G=140, X=62 and M=72. GDP? ~ C=480，I=90，G=140，X=62，M=72，GDP？ | 700 | 844 | 710 | 680 | 480+90+140+62−72=700. ~ 进口从已计入的支出中扣除。
Nominal GDP is 864 and the deflator 108. Real GDP? ~ 名义GDP 864、平减指数108，实际GDP？ | 800 | 933.12 | 756 | 972 | 864÷108×100=800. ~ 用基期指数100换回实际值。
Imports rise and other planned injections and leakages are unchanged. What is the direct flow effect? ~ 进口增加而其他计划注入漏出不变。直接收入循环效应？ | Leakages increase ~ 漏出增加 | Injections increase ~ 注入增加 | Saving must fall by exactly the same amount ~ 储蓄必等额下跌 | All production becomes foreign ~ 所有生产变国外 | Imports withdraw demand from home production. ~ 进口支出流向境外生产。
Higher government purchases and higher energy costs occur together. What is the robust short-run price prediction in simple AD–AS? ~ 政府购买和能源成本同时上升。简化AD–AS下短期价格可判断什么？ | Price level rises ~ 价格水平上升 | Price level falls ~ 价格水平下降 | Real GDP must rise ~ 实际GDP必上升 | Real GDP must fall ~ 实际GDP必下降 | AD right and SRAS left both raise prices; output depends on shift sizes. ~ AD右移和SRAS左移都推高价格，产出方向不确定。
Potential output is 500 and actual is 475. Gap as a share of potential? ~ 潜在产出500、实际475，相对潜在缺口？ | −5% | +5% | −25% | −4.75% | (475−500)÷500 = −5%. ~ 以潜在产出为分母。
Real GDP rises 8% and population 2%. Approximately exact growth per person? ~ 实际GDP涨8%，人口增2%，人均实际增长率约多少？ | 5.88% | 10% | 6.25% | 4% | 1.08÷1.02−1 ≈ 5.88%. ~ 不能把百分数相除为4。
An economy moves closer to capacity without adding resources. What is the best interpretation? ~ 经济更接近满产、资源量不增。最佳解释？ | Recovery using spare capacity ~ 利用闲置产能的复苏 | Necessarily faster potential growth ~ 潜在增长必加快 | Guaranteed rightward LRAS shift ~ LRAS必右移 | No increase in actual GDP is possible ~ 实际GDP不可能上升 | Actual output may rise on unchanged capacity. ~ 既有产能下实际产出可以增长。
Of 900 working-age people, 630 work and 45 actively seek work. Unemployment rate? ~ 劳动年龄900人，就业630、积极求职45。失业率？ | 6.67% | 5% | 7.14% | 25% | 45÷(630+45) ≈ 6.67%. ~ 分母是675名劳动力。
Laid-off workers need months of retraining for new digital jobs. Main unemployment category? ~ 下岗工人需要数月培训才能胜任数字岗位，主要类型？ | Structural ~ 结构性 | Seasonal ~ 季节性 | Demand-deficient by definition ~ 按定义需求不足 | Frictional only ~ 仅摩擦性 | The jobs and skills do not match. ~ 岗位与技能错配。
CPI moves from 112 to 119. Inflation? ~ CPI从112升到119，通胀率？ | 6.25% | 7% | 5.88% | 19% | 7÷112=6.25%. ~ 增量除基期。
If nominal pay rises 6% and prices 4%, what is exact real-pay growth to two decimals? ~ 名义工资涨6%、物价涨4%，实际工资精确增长率保留两位？ | 1.92% | 2.00% | 10.00% | −1.89% | 1.06÷1.04−1≈1.92%. ~ 使用增长因子相除。
A central bank tries to cool strong consumption by changing rates. Which chain is consistent? ~ 央行用利率给旺盛消费降温。哪条链合理？ | Higher rate → dearer borrowing → weaker AD ~ 加息→信贷更贵→AD走弱 | Higher rate → cheaper imports in all cases → AD rises automatically ~ 加息→进口必便宜→AD自动升 | Lower rate → borrowing always stops ~ 降息→借款必停止 | Higher rate → skills immediately rise ~ 加息→技能即时提升 | Interest-sensitive demand can cool. ~ 对利率敏感的需求可能下降。
Which policy is most directly suited to low occupational mobility caused by skills mismatch? ~ 哪项最直接处理技能错配造成的职业流动率低？ | Retraining and placement support ~ 再培训和就业匹配 | Fuel demand stimulus only ~ 仅刺激燃油需求 | Raising all sales taxes ~ 普遍加销售税 | Change the CPI base year ~ 改CPI基年 | Skills and placement address the specific barrier. ~ 政策针对技能源及匹配问题。
Assets are 2,700 and outstanding debts 1,460. Net worth? ~ 资产2,700、欠款1,460。净资产？ | 1240 | 4160 | 1460 | −1240 | Assets minus debts. ~ 2,700−1,460=1,240。
Income is 1,450. Expenses are 920 essential, 260 flexible and 180 planned saving. What remains after an extra bill of 110? ~ 收入1,450，必需920、弹性260、储蓄180，另付账单110后余额？ | −20 | 20 | 90 | 200 | 1450−920−260−180−110=−20. ~ 形成20的现金缺口。
What is the compound ending balance of 800 at 5% annually for two years? ~ 800按5%年复利两年，终值？ | 882 | 880 | 840 | 82 | 800 × 1.05² = 882. ~ 第二年基于840计息。
One offer pays simple interest of 6% for three years on 1,500. What is the interest alone? ~ 本金1,500，年单利6%、三年，利息本身？ | 270 | 1770 | 90 | 286.52 | 1500×.06×3=270. ~ 只问利息，分开本金。
A loan yields net cash 1,200 and requires 12 payments of 108 plus a separate fee of 24. Total cash outflow above the net cash received? ~ 净到手1,200，分12期各付108、另付费24，总流出超过到手多少？ | 120 | 96 | 1320 | 24 | 12×108+24−1200=120. ~ 先加总全部流出再减净到手。
`).map((line,index)=>readPackQuestion(index+23,line)),
  homework:mixQuestions([[3,5],[4,4],[5,9],[7,8],[8,6],[9,5],[11,8],[12,7],[16,8],[17,3]])
};

registerPack(21,`
Use errors to plan a focused final review. ~ 根据错题制定最后的重点复盘。
Check formulas, graph shifts and units without notes. ~ 合上资料核对公式、图像移动和单位。
Complete a shorter timed rehearsal independently. ~ 独立完成一轮较短的计时复盘。

Error log ~ 错题记录
Checking routine ~ 检查流程
Graph shift ~ 曲线移动
Timed rehearsal ~ 计时复盘

Review yesterday's three most useful mistakes before starting. ~ 开始前先复盘昨天最值得重做的三道错题。
Finish with one formula card and a plan for pacing on exam day. ~ 结束时整理一页公式和考场节奏卡。

Plan A and fallback ~ 官方安排与备选
If an official mock is confirmed, follow the organiser's platform and timing. Use this original timed rehearsal when the official mock has not been confirmed. ~ 若官方模拟已确认，照主办方的平台和时间参加；官方安排未确认时，用本站原创计时复盘练习。
Official or practice, record only which skills to fix. Do not assume the format of the practice matches the official contest. ~ 无论做哪份，都记录要改进的技能。正式赛制以主办方为准。

Worked reconstruction ~ 复盘示范
When changing CPI 110 to 121, write the base before computing: (121 − 110) ÷ 110 = 10%. Then test the same step for GDP growth. ~ CPI 110 到 121，先写基期再计算：(121 − 110) ÷ 110 = 10%。换成 GDP 增长再验证同一检查步骤。
For every curve graph, label axes first, then draw the original curve, shift one curve and label the new equilibrium. ~ 画图时先标横纵轴，再画原曲线，移动一条并标新均衡。
`,`
What should you write when correcting a formula error? ~ 公式错误订正首先写什么？ | The variables, base and why it applies ~ 变量、基期及适用理由 | The correct letter only ~ 只写字母 | A guess at rank ~ 猜排名 | The opening time only ~ 只写开考时间 | State the rule before looking at another example. ~ 先把规则说明，再找变式。
`);
lessonPacks[21].assessment = {
  warmup:mixQuestions([[21,0],[8,0],[16,4]]),
  practice:mixQuestions([[2,9],[3,7],[4,9],[5,0],[6,3],[7,9],[8,4],[9,1],[10,6],[11,9],[12,4],[13,5],[14,3],[15,8],[16,7],[17,7]]),
  homework:mixQuestions([[2,8],[3,4],[4,5],[5,4],[6,7],[9,7],[10,5],[13,3],[15,6],[16,9]])
};

registerPack(22,`
Run through an exam-day checklist. ~ 完成正式比赛日检查。
Use a short warm-up only if helpful. ~ 如需要，做简短热身。
Record one improvement after the contest. ~ 比赛后记录一项改进。

Exam instructions ~ 比赛须知
Submission confirmation ~ 提交确认
Pacing ~ 作答节奏

Check the official event notice for start time, timezone, platform and permitted materials. ~ 对照主办方通知确认开考时间与时区、平台及允许携带的材料。
Leave enough time for a final submission check. ~ 给最后的提交确认留时间。

Before the contest ~ 比赛前
Check access, required identification, time and equipment in advance. Choose a quiet setting and use only permitted resources. ~ 提前检查登录、所需证件、时间和设备。准备安静环境，按正式要求使用允许的工具。
Rehearse one familiar formula if desired, then stop. This is a checklist day rather than a new lesson. ~ 如有需要，复述一个熟悉公式就够了。当天用清单做准备。

During and after ~ 比赛中与赛后
Read scoring and submission instructions before solving. Reserve time to return to marked questions and check the submission receipt. ~ 开做前阅读评分与提交说明，为标记题、未答题和提交确认留时间。
Afterwards, record what was hard and one strategy to improve. Follow the event rules on discussing or copying competition questions. ~ 赛后写下最难的部分和一条改进策略，按比赛规则处理题目讨论与复制。
`,`
Which source determines what materials are allowed? ~ 允许携带哪些材料，以什么为准？ | The organiser's formal instructions ~ 主办方正式说明 | An unrelated prep video ~ 无关备考视频 | Last month's homework ~ 上月作业 | A guessed rule ~ 猜测规则 | Read the rules specific to this event. ~ 以本场比赛规则为准。
What is worth checking before leaving the exam portal? ~ 离开考试平台前值得核对什么？ | Submission confirmation ~ 提交确认 | Whether the practice website changed colour ~ 练习网站是否变色 | The price of a textbook ~ 教材价格 | Whether classmates answered first ~ 同学是否先答完 | Make sure the platform registered submission. ~ 核实平台已登记交卷。
What is a concrete post-exam note? ~ 哪项是具体的赛后记录？ | One difficult skill and an action to improve it ~ 一个难点和一项改进动作 | Only a predicted ranking ~ 只猜名次 | Copying restricted items ~ 复制受限制的试题 | No record ~ 不记录 | One actionable observation aids later review. ~ 可行动的观察有助后续改进。
`);
lessonPacks[22].assessment = {
  warmup:mixQuestions([[3,0],[9,2],[16,0]]),
  practice:mixQuestions([[22,0,1]]),
  homework:mixQuestions([[22,2]])
};
