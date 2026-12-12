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
