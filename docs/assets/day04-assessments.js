// Transcribed from the supplied Day 04 pretest and homework PDFs.
const day04Pretest = [
  {"source":3,"en":"Price rises from $20 to $25 and quantity supplied rises from 80 to 100. What is PES?","zh":"价格从20美元升至25美元，供给量从80增至100。PES是多少？","options":[["0.5",""],["1",""],["1.25",""],["2",""]],"answer":1,"explanation":"价格和供给量都增加了 25%，所以 PES = 25% ÷ 25% = 1。"},
  {"source":3,"en":"Which change makes short-run supply more elastic?","zh":"哪项变化使短期供给更富有弹性？","options":[["Less inventory","库存减少"],["Longer production time","生产周期延长"],["More spare capacity","闲置产能增加"],["Less mobile labour","劳动力流动性降低"]],"answer":2,"explanation":"闲置产能增加时，企业可以较快提高产量，短期供给更容易响应价格变化。"},
  {"source":3,"en":"At a price of $12, Qd = 90 and Qs = 60. What exists?","zh":"价格为12美元时，需求量90，供给量60。市场存在什么？","options":[["A shortage of 30","短缺30"],["A surplus of 30","过剩30"],["A shortage of 150","短缺150"],["Equilibrium","均衡"]],"answer":0,"explanation":"在这个价格，需求量大于供给量，短缺 90 − 60 = 30。"},
  {"source":3,"en":"Demand and supply both increase. What must happen?","zh":"需求与供给同时增加，什么一定发生？","options":[["Price rises","价格上涨"],["Price falls","价格下降"],["Quantity falls","数量减少"],["Quantity rises","数量增加"]],"answer":3,"explanation":"需求和供给都右移，两者都推高均衡数量。价格的方向取决于两种变化的相对幅度。"},
  {"source":3,"en":"Qd = 120 − 3P and Qs = 20 + 2P. Find equilibrium.","zh":"求市场均衡。","options":[["P = 10, Q = 90",""],["P = 20, Q = 60",""],["P = 25, Q = 45",""],["P = 30, Q = 30",""]],"answer":1,"explanation":"令 120 − 3P = 20 + 2P，得 P = 20。代入任一方程得 Q = 60。"},
  {"source":2,"en":"Income falls by 5%. YED is −0.8. Estimate demand change.","zh":"收入下降5%，YED为−0.8。估算需求变化。","options":[["−4%",""],["−6.25%",""],["+4%",""],["+6.25%",""]],"answer":2,"explanation":"需求量变化约为 −0.8 × (−5%) = +4%。"},
  {"source":3,"en":"Supply falls and demand rises. What is certain?","zh":"供给减少且需求增加，什么可以确定？","options":[["Price rises","价格上涨"],["Quantity rises","数量增加"],["Price falls","价格下降"],["Quantity falls","数量减少"]],"answer":0,"explanation":"供给减少使供给曲线左移，需求增加使需求曲线右移。两者都推高均衡价格，均衡数量的方向不确定。"}
];
const day04Homework = [
  {"source":4,"en":"A buyer is willing to pay $45 and pays $32. Find consumer surplus.","zh":"买家愿付45美元，实际支付32美元。求消费者剩余。","options":[["$77",""],["$32",""],["$13",""],["$45",""]],"answer":2,"explanation":"消费者剩余 = 支付意愿 − 实际支付 = 45 − 32 = 13 美元。"},
  {"source":4,"en":"Three units have willingness to pay of $15, $11 and $7. Price is $9. Find total CS.","zh":"三件商品支付意愿分别为15、11、7美元，价格为9美元。求总消费者剩余。","options":[["$8",""],["$6",""],["$10",""],["$33",""]],"answer":0,"explanation":"只购买支付意愿高于 9 美元的前两件，所以总消费者剩余 = (15 − 9) + (11 − 9) = 8 美元。"},
  {"source":4,"en":"A seller accepts at least $18 and receives $25. Find producer surplus.","zh":"卖家最低接受18美元，实际收到25美元。求生产者剩余。","options":[["$43",""],["$18",""],["$25",""],["$7",""]],"answer":3,"explanation":"生产者剩余 = 实际收到的价格 − 最低接受价格 = 25 − 18 = 7 美元。"},
  {"source":4,"en":"A linear demand curve intercepts the price axis at $30. Equilibrium price is $10 and quantity is 80. Find CS.","zh":"直线需求曲线价格轴截距30美元，均衡价格10美元，数量80。求消费者剩余。","options":[["$1600",""],["$800",""],["$400",""],["$1200",""]],"answer":1,"explanation":"需求曲线与价格线之间的三角形面积是 ½ × 80 × (30 − 10) = 800 美元。"},
  {"source":4,"en":"A linear supply curve intercepts the price axis at $4. Equilibrium price is $16 and quantity is 50. Find PS.","zh":"直线供给曲线价格轴截距4美元，均衡价格16美元，数量50。求生产者剩余。","options":[["$600",""],["$400",""],["$300",""],["$100",""]],"answer":2,"explanation":"价格线与供给曲线之间的三角形面积是 ½ × 50 × (16 − 4) = 300 美元。"},
  {"source":4,"en":"With unchanged demand, supply increases in a competitive market. What happens to CS?","zh":"竞争市场中需求不变，供给增加。消费者剩余如何变化？","options":[["Increases","增加"],["Decreases","减少"],["Always zero","始终为零"],["Cannot be determined","无法确定"]],"answer":0,"explanation":"供给右移使均衡价格降低、成交量增加，需求曲线下方、成交价上方的消费者剩余面积扩大。"},
  {"source":4,"en":"Which statement about producer surplus is correct?","zh":"关于生产者剩余，哪项正确？","options":[["It equals revenue","等于总收益"],["It always equals profit","始终等于利润"],["It is below demand and above price","位于需求曲线下方、价格上方"],["It equals revenue minus variable cost in the standard competitive model","标准竞争模型中等于收益减可变成本"]],"answer":3,"explanation":"标准竞争模型中，生产者剩余等于总收益减可变成本。再扣除固定成本才得到利润。"},
  {"source":4,"en":"Demand is P = 40 − Q and supply is P = 10 + Q. Find total surplus at equilibrium.","zh":"需求为P = 40 − Q，供给为P = 10 + Q。求均衡总剩余。","options":[["$112.5",""],["$225",""],["$450",""],["$375",""]],"answer":1,"explanation":"令 40 − Q = 10 + Q，得 Q = 15。均衡总剩余是两条曲线之间的三角形面积，½ × 15 × (40 − 10) = 225 美元。"},
  {"source":4,"en":"In the market in question 8, only 10 units are traded with efficient allocation. Find deadweight loss.","zh":"第8题市场中仅交易10件，且交易分配有效率。求无谓损失。","options":[["$50",""],["$12.5",""],["$25",""],["$100",""]],"answer":2,"explanation":"有效率的交易量为 15。交易 10 件时，边际收益与边际成本的差为 30 − 20 = 10。遗漏交易对应的三角形面积为 ½ × (15 − 10) × 10 = 25 美元。"},
  {"source":4,"en":"Demand increases while supply is unchanged. Which statement is necessarily true for standard upward supply and downward demand?","zh":"需求增加而供给不变，标准向上供给与向下需求曲线下哪项一定正确？","options":[["Producer surplus increases","生产者剩余增加"],["Consumer surplus decreases","消费者剩余减少"],["Price decreases","价格下降"],["Total surplus stays unchanged","总剩余不变"]],"answer":0,"explanation":"需求右移使均衡价格和成交量都上升。供给曲线不变，成交价下方、供给曲线上方的生产者剩余面积扩大。"}
];

const day04PreviousQuestions = ([['WTP=30, P=18. CS? / 消费者剩余？',['12','18','48','30'],0],['WTA=8, P=15. PS? / 生产者剩余？',['23','7','8','15'],1],['Demand intercept 40, P=25, Q=15. CS? / 消费者剩余？',['225','150','112.5','375'],2],['Supply increases, demand unchanged. CS? / 供给增加，需求不变，CS？',['Falls 下降','Unchanged 不变','Zero 为零','Rises 增加'],3],['MB > MC at current quantity. / 当前边际收益大于边际成本。',['Increase output 增产','Decrease output 减产','No change 不变','Cannot tell 无法判断'],0]]).map(([stem,options,answer]) => [
  ...stem.split(" / "), options.map(option=>option.split(/ (?=\p{Script=Han})/u)), answer
]);

const day04PreviousExplanations = [
  "消费者剩余是支付意愿减实际价格，30 − 18 = 12。",
  "生产者剩余是实际收到的价格减最低接受价格，15 − 8 = 7。",
  "消费者剩余的三角形面积为 ½ × 15 × (40 − 25) = 112.5。",
  "需求曲线不变时，供给增加使均衡价格下降、成交量增加，消费者剩余扩大。",
  "边际收益大于边际成本时，增加产量可增加总剩余。"
];
