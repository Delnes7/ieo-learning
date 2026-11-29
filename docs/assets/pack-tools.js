const toolMoney = n => formatNumber(n);
const ratio = (a,b) => b === 0 ? "未定义" : formatNumber(a/b);
const indexChange = (a,b) => b === 0 ? "未定义" : percent((a-b)/b*100);

function marketModel(wedge = 0,shift = 0) {
  const demand = q => 50+shift-.5*q;
  const supply = q => 10+.5*q;
  const quantity = Math.max(0,40+shift-wedge);
  return {demand,supply,quantity,price:demand(quantity),seller:supply(quantity)};
}

const packTools = {
  2: {title:"YED / XED 计算器",intro:"选择不同分母，比较三种弹性；保留变化率的正负号。分母为零时对应比率无定义。",
    fields:[["需求量变化 %",-50,50,1,6],["收入变化 %",-30,30,1,10],["相关品价格变化 %",-30,30,1,12],["本商品价格变化 %",-30,30,1,-10]],
    calculate:([q,i,p,own])=>[["需求价格弹性 PED",ratio(q,own)],["需求收入弹性 YED",ratio(q,i)],["需求交叉弹性 XED",ratio(q,p)]]},
  3: {title:"市场均衡实验",intro:"模型 Qd = 100 − 2P + d，Qs = 20 + 2P + s。分别调整需求、供给和市场价格，比较均衡与短缺或过剩。",
    fields:[["需求变动 d",-10,10,1,0],["供给变动 s",-10,10,1,0],["市场价格 P",10,35,1,15]],chart:"source-equilibrium",
    calculate:([d,s,p])=>{const equilibriumPrice=(80+d-s)/4, equilibriumQuantity=100-2*equilibriumPrice+d, qd=100-2*p+d,qs=20+2*p+s,gap=qd-qs;return [["均衡价格",toolMoney(equilibriumPrice)],["均衡数量",toolMoney(equilibriumQuantity)],["市场需求量",toolMoney(qd)],["市场供给量",toolMoney(qs)],["市场状态",gap>0?`短缺 ${toolMoney(gap)}`:gap<0?`过剩 ${toolMoney(-gap)}`:"恰好均衡"]];}},
  4: {title:"剩余面积",intro:"需求 P = 50 + 移动量 − 0.5Q，供给 P = 10 + 0.5Q。比较两块三角形面积。",
    fields:[["需求截距变化",-12,12,1,0]],chart:"surplus",
    calculate:([a])=>{const m=marketModel(0,a),cs=.5*m.quantity*(m.demand(0)-m.price),ps=.5*m.quantity*(m.price-m.supply(0));return [["消费者剩余",toolMoney(cs)],["生产者剩余",toolMoney(ps)],["总剩余",toolMoney(cs+ps)]];}},
  5: {title:"税楔与税负",intro:"直线模型 Pᵈ = 50 − 0.5Q，Pˢ = 10 + 0.5Q。两条曲线斜率绝对值相同。",
    fields:[["单位税",0,20,1,6]],chart:"tax",
    calculate:([t])=>{const m=marketModel(t);return [["消费者价",toolMoney(m.price)],["生产者实收",toolMoney(m.seller)],["税后销量",toolMoney(m.quantity)],["政府税收",toolMoney(t*m.quantity)],["无谓损失",toolMoney(.5*t*(40-m.quantity))]];}},
  6: {title:"外部成本实验",intro:"增加固定的边际外部成本，比较原市场均衡和社会最优。",
    fields:[["边际外部成本",0,20,1,10]],chart:"externality",
    calculate:([t])=>[["市场数量","40"],["社会最优数量",toolMoney(marketModel(t).quantity)],["过度生产",toolMoney(t)]]},
  7: {title:"成本、收益和保本",intro:"假设单位可变成本与售价恒定。保本产量向上取到下一件整件商品。",
    fields:[["固定成本",0,400,5,120],["单位可变成本",0,20,.5,3],["单价",0,25,.5,8],["产量",0,160,1,40]],
    calculate:([f,v,p,q])=>[["总成本",toolMoney(f+v*q)],["平均成本",ratio(f+v*q,q)],["利润",toolMoney(p*q-f-v*q)],["保本产量",p>v?toolMoney(Math.ceil(f/(p-v))):f===0?"0":"无法达到"]]},
  8: {title:"长期平均成本",intro:"修改两个可行规模的总成本。单位成本的高低不一定和总成本同方向。",
    fields:[["Q=100 时总成本",400,1500,25,900],["Q=200 时总成本",800,3000,25,1400]],
    calculate:([a,b])=>[["小规模 LRAC",toolMoney(a/100)],["大规模 LRAC",toolMoney(b/200)],["两个观测点",a/100===b/200?"单位成本相同":a/100>b/200?"平均成本下降":"平均成本上升"]]},
  9: {title:"GDP 计算器",intro:"依次改变 C、I、G、X、M 和平减指数，观察名义 GDP 与实际 GDP。",
    fields:[["消费 C",0,900,10,400],["投资 I",0,300,5,100],["政府购买 G",0,300,5,120],["出口 X",0,300,5,80],["进口 M",0,300,5,70],["GDP 平减指数",75,160,1,105]],
    calculate:([c,i,g,x,m,p])=>[["名义 GDP",toolMoney(c+i+g+x-m)],["实际 GDP",toolMoney((c+i+g+x-m)/p*100)]]},
  10: {title:"AD–AS 冲击实验",intro:"用简化直线比较需求和成本冲击。纵轴是总体价格水平 P，横轴 Y 是实际产出。",
    fields:[["总需求截距变化",-15,15,1,0],["成本冲击（SRAS 截距变化）",-10,20,1,0]],chart:"macro",
    calculate:([a,c])=>{const q=80+a-c;return [["短期实际产出 Y",toolMoney(q)],["价格水平 P",toolMoney(100+a-.5*q)],["相对潜在产出 80",toolMoney(q-80)]];}},
  11: {title:"实际增长率和人均增长率",intro:"比较两期实际 GDP 与人口，再查看总量和人均增长是否一致。",
    fields:[["旧实际 GDP",100,400,1,200],["新实际 GDP",100,400,1,212],["旧人口",10,40,1,20],["新人口",10,40,1,21]],
    calculate:([a,b,p,q])=>[["实际 GDP 增长",indexChange(b,a)],["人均实际 GDP 增长",indexChange(b/q,a/p)]]},
  12: {title:"劳动力市场计算器",intro:"把未就业但积极求职的人与退出劳动力的人分开。劳动年龄人口在本实验中固定为 1,250。",
    fields:[["就业人数",0,1000,10,900],["失业人数",0,250,10,100]],
    calculate:([e,u])=>[["劳动力",toolMoney(e+u)],["失业率",e+u?percent(u/(e+u)*100):"未定义"],["参与率",percent((e+u)/1250*100)]]},
  13: {title:"通胀与实际工资",intro:"用 CPI 变化精确调整名义工资，再和课上的近似法比较。",
    fields:[["旧 CPI",95,150,1,120],["新 CPI",95,160,1,126],["名义工资增速 %",-10,20,.5,3]],
    calculate:([a,b,w])=>[["通胀率",indexChange(b,a)],["实际工资增速",percent(((1+w/100)/(b/a)-1)*100)]]},
  15: {title:"月预算计算器",intro:"将储蓄目标作为一笔计划流出。试着加入一笔意外费用。",
    fields:[["到手收入",0,2400,10,1200],["必需支出",0,1800,10,780],["弹性支出",0,800,10,240],["计划储蓄",0,600,10,120],["意外费用",0,300,10,0]],
    calculate:([i,e,f,s,x])=>[["月结余",toolMoney(i-e-f-s-x)],["预算状态",i===e+f+s+x?"收支平衡":i>e+f+s+x?"有结余":"有缺口"]]},
  16: {title:"单利与复利计算器",intro:"统一本金、标称年利率与期限，只改变计息频率。",
    fields:[["本金",100,5000,100,1000],["年利率 %",0,15,.25,5],["年数",1,20,1,2],["每年复利次数",1,12,1,1]],
    calculate:([p,r,n,m])=>[["单利终值",toolMoney(p*(1+r/100*n))],["复利终值",toolMoney(p*(1+r/100/m)**(n*m))],["有效年利率",percent(((1+r/100/m)**m-1)*100)]]},
  17: {title:"贷款总还款",intro:"假设每期付款相同；手续费为单独支出。题中比较均为教学假设。",
    fields:[["净到手本金",100,3000,25,1000],["每期付款",10,400,1,110],["付款期数",1,36,1,10],["单独手续费",0,300,5,20]],
    calculate:([p,a,n,f])=>[["总现金流出",toolMoney(a*n+f)],["总流出减净到手额",toolMoney(a*n+f-p)]]}
};

function packToolMarkup(id) {
  const config = packTools[id];
  if (!config) return "";
  return section("experiment","Interactive experiment",config.title,`
    <p>${config.intro}</p>
    <div class="tool-inputs">${config.fields.map(([label,min,max,step,value],i) => `
      <label><span>${label}<output for="pack-parameter-${i}">${value}</output></span>
      <input type="range" id="pack-parameter-${i}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join("")}</div>
    ${config.chart ? '<canvas class="plot" id="pack-diagram" width="680" height="335" role="img" aria-label="坐标图，数值见计算结果"></canvas>' : ""}
    <div class="result-grid" id="pack-result" aria-live="polite"></div>`);
}

function packToolGraph(canvas,kind,[first,second]) {
  if (kind === "source-equilibrium") {
    const graph = plot(canvas,{xLabel:"Q"});
    const {line,label,dot} = graph;
    const [d,s,p] = Array.from(document.querySelectorAll('[id^="pack-parameter-"]')).map(input=>Number(input.value));
    const qd = 100 - 2*p + d, qs = 20 + 2*p + s;
    const pe = (80+d-s)/4, qe = 100-2*pe+d;
    const pt = (q,price)=>[q/130,price/60];
    line([pt(0,(100+d)/2),pt(100+d,0)],"#623fa3",3);
    line([pt(20+s,0),pt(130,(110-s)/2)],"#26785e",3);
    label(...pt(92+d,8),"D","#623fa3");
    label(...pt(115,50-s/2),"S","#26785e");
    line([pt(0,pe),pt(qe,pe),pt(qe,0)],"#9b92a6",1.2,[4,4]);
    dot(...pt(qe,pe));
    line([pt(0,p),pt(Math.max(qd,qs),p)],"#b7564a",1.5,[5,4]);
    dot(...pt(qd,p),"#623fa3");
    dot(...pt(qs,p),"#26785e");
    return;
  }
  const graph = plot(canvas,{xLabel:kind==="macro"?"Y":"Q"});
  const {line,ctx,x,y,label,dot} = graph;
  const blue = "#623fa3", green = "#26785e", red = "#b7564a";
  const a = kind==="macro" ? first : ["surplus","equilibrium"].includes(kind) ? first : 0;
  const c = kind==="macro" ? second : 0;
  const shift = ["tax","externality"].includes(kind)?first:c;
  const maxQ = kind==="macro" ? 120 : 70;
  const maxP = kind==="macro" ? 130 : 80;
  const demand = q => (kind==="macro" ? 100 : 50)+a-.5*q;
  const supply = q => (kind==="macro" ? 20 : 10)+.5*q;
  const q = (kind==="macro" ? 80 : 40)+a-shift;
  const p = demand(q);
  const toPoint = (quantity,price) => [quantity/maxQ,price/maxP];
  const coords = points => points.map(([Q,P])=>toPoint(Q,P));
  function curve(f,color,text,dash=[]) {
    const end = Math.min(maxQ, f(maxQ)<0?Math.max(0,2*f(0)):maxQ);
    line(coords([[0,f(0)],[end,f(end)]]),color,3,dash);
    const qLabel = .88*end;
    label(...toPoint(qLabel,f(qLabel)+4),text,color);
  }
  function shade(points,color) {
    ctx.beginPath();
    coords(points).forEach(([Q,P],i)=>i?ctx.lineTo(x(Q),y(P)):ctx.moveTo(x(Q),y(P)));
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
  }
  if (kind==="surplus") {
    shade([[0,demand(0)],[q,p],[0,p]],"#c8b8ec99");
    shade([[0,p],[q,p],[0,supply(0)]],"#bfe5cfbb");
    label(...toPoint(q*.12,p+(demand(0)-p)*.28),"CS",blue);
    label(...toPoint(q*.12,p-(p-supply(0))*.32),"PS",green);
  }
  curve(demand,blue,kind==="macro"?"AD":"D");
  curve(supply,green,kind==="externality"?"MPC":kind==="macro"?"SRAS₀":"S");
  if (shift) curve(quantity=>supply(quantity)+shift,red,kind==="externality"?"MSC":kind==="macro"?"SRAS₁":"S + t",[7,4]);
  if (kind==="macro") line(coords([[80,0],[80,maxP*.94]]),ink,1.5,[5,5]);
  line(coords([[0,p],[q,p],[q,0]]),muted,1.4,[5,5]);
  dot(...toPoint(q,p));
  if (kind==="tax" && shift) {
    const ps=supply(q);
    line(coords([[0,ps],[q,ps],[q,p]]),red,1.6,[5,5]);
    dot(...toPoint(q,ps),red);
  }
}

function setupPackTools(id) {
  const config = packTools[id];
  if (!config || !document.getElementById("pack-result")) return;
  const inputs = config.fields.map((_,i) => document.getElementById(`pack-parameter-${i}`));
  function calculate() {
    const values = inputs.map(input => Number(input.value));
    inputs.forEach((input,i) => {input.previousElementSibling.querySelector("output").value = values[i];});
    document.getElementById("pack-result").innerHTML = config.calculate(values).map(([label,value]) =>
      `<div><span>${label}</span><strong>${value}</strong></div>`).join("");
    if (config.chart) packToolGraph(document.getElementById("pack-diagram"),config.chart,values);
  }
  inputs.forEach(input => input.addEventListener("input",calculate));
  calculate();
}
