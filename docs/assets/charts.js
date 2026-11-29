const ink = "#34274d";
const purple = "#6947b7";
const muted = "#625773";
const formatNumber = (n, digits = 2) => new Intl.NumberFormat("zh-CN", {maximumFractionDigits: digits}).format(n);
const percent = n => `${n > 0 ? "+" : ""}${formatNumber(n)}%`;
const money = n => `¥${formatNumber(n)}`;

function plot(canvas, options = {}) {
  const ctx = canvas.getContext("2d");
  const {width, height} = canvas;
  const compact = options.compact || width < 480;
  const displayWidth = canvas.clientWidth;
  const fontSize = displayWidth > 0 && width >= 480 ? Math.min(30, Math.max(18, Math.round(13 * width / displayWidth))) : compact ? 17 : 18;
  const bounds = {left: compact ? 39 : 52, right: width - (compact ? 30 : 48), top: Math.max(23, fontSize * 1.12), bottom: height - Math.max(29, fontSize * 1.48)};
  const x = q => bounds.left + q * (bounds.right - bounds.left);
  const y = p => bounds.bottom - p * (bounds.bottom - bounds.top);
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  function line(points, color = purple, size = 3, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([q,p], index) => index ? ctx.lineTo(x(q),y(p)) : ctx.moveTo(x(q),y(p)));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function label(q,p,word,color = ink,align = "left") {
    ctx.fillStyle = color;
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(word,x(q),y(p));
  }
  function dot(q,p,color = purple) {
    ctx.beginPath();
    ctx.arc(x(q), y(p), compact ? 5.5 : 7, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = options.hero ? "#e2f1c3" : "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const grid = options.hero ? "#80905d45" : "#e6e0ef";
  const axes = options.hero ? "#403650" : "#746785";
  if (options.grid !== false) {
    for (let i=1; i<=5; i++) {
      line([[i/5,0],[i/5,1]],grid,1);
      line([[0,i/5],[1,i/5]],grid,1);
    }
  }
  line([[0,1.02],[0,0],[1.02,0]],axes,1.6);
  label(-.025,1.04,options.yLabel ?? "P",ink,"right");
  label(1.02,-.075,options.xLabel ?? "Q");
  label(-.026,-.075,"0",axes,"right");
  return {ctx,x,y,line,label,dot};
}

function heroPlot(canvas) {
  const {ctx,x,y,line,label,dot} = plot(canvas, {hero:true,compact:true});
  const a = [.35,.74];
  const b = [.67,.43];
  ctx.fillStyle = "#a9c87045";
  ctx.fillRect(x(0), y(b[1]), x(b[0])-x(0), y(0)-y(b[1]));
  line([[.14,.92],a,b,[.88,.3]],ink,3.6);
  for (const [q,p] of [a,b]) line([[0,p],[q,p],[q,0]],"#736285",1.25,[4,5]);
  dot(...a,ink);
  dot(...b,ink);
  label(.33,.84,"A");
  label(.70,.50,"B");
  label(.91,.31,"D");
}

function demandPlot(canvas,type,position) {
  const {line,dot,label} = plot(canvas);
  let q, p, path;
  if (type === 0) {
    q = .5;
    p = position;
    path = [[q,.08],[q,.92]];
  } else if (type === 4) {
    q = position;
    p = .56;
    path = [[.08,p],[.94,p]];
  } else {
    const exponent = [0,.5,1,2][type];
    const quantity = price => .36 * (.5 / price) ** exponent;
    const low = Math.max(.13, .5 * (.36 / .9) ** (1 / exponent));
    p = .90 - (position - .15) / .70 * (.90 - low);
    q = quantity(p);
    path = Array.from({length:80}, (_,i) => {
      const price = .94 - (.94-low) * i / 79;
      return [quantity(price),price];
    });
  }
  line([[0,p],[q,p],[q,0]],muted,1.4,[5,5]);
  line(path);
  dot(q,p);
  const [endQ,endP] = path.at(-1);
  label(Math.min(endQ+.035,.975),endP+.06,"D");
  return {q,p};
}

function slopePlot(canvas) {
  const {line,dot,label} = plot(canvas);
  const a = [.06,.91], mid = [.5,.5], b = [.94,.09];
  line([a,mid],"#6947b7",4);
  line([mid,b],"#26785e",4);
  line([[0,.5],mid,[.5,0]],muted,1.35,[5,5]);
  dot(...mid);
  label(.21,.84,"|PED| > 1");
  label(.52,.59,"|PED| = 1");
  label(.66,.19,"|PED| < 1");
}

function revenuePlot(canvas,exponent,price) {
  const {ctx,x,y,line,dot,label} = plot(canvas);
  const quantity = p => 100 * (p/10) ** (-exponent);
  const maxP = 20, maxQ = 320;
  const q = quantity(price);
  const pScaled = price/maxP, qScaled = q/maxQ;
  ctx.fillStyle = "#c0dea5aa";
  ctx.fillRect(x(0),y(pScaled),x(qScaled)-x(0),y(0)-y(pScaled));
  line([[0,pScaled],[qScaled,pScaled],[qScaled,0]],"#427254",1.6,[5,5]);
  line(Array.from({length:100}, (_,index) => {
    const p = 19 - index * 13.2 / 99;
    return [quantity(p)/maxQ,p/maxP];
  }));
  dot(qScaled,pScaled);
  label(-.016,pScaled,formatNumber(price),muted,"right");
  label(qScaled,-.075,formatNumber(q,1),muted,"center");
  label(qScaled*.5,pScaled*.54,"TR","#2e573b","center");
  return q;
}

function setupLessonCharts() {
  slopePlot(document.getElementById("slope-chart"));
  document.querySelectorAll(".print-demand").forEach(canvas => demandPlot(canvas,Number(canvas.dataset.curve),.5));
  revenuePlot(document.getElementById("print-revenue-10"),2,10);
  revenuePlot(document.getElementById("print-revenue-12"),2,12);

  const demandType = document.getElementById("curve-type");
  const demandPoint = document.getElementById("curve-point");
  function updateDemand() {
    const type = Number(demandType.value);
    demandPlot(document.getElementById("demand-chart"),type,Number(demandPoint.value)/100);
    const [value,en,zh,details,translation] = formats[type];
    document.getElementById("curve-description").innerHTML = `<strong>${zh} · ${value}</strong>${parallel(details,translation)}`;
  }
  demandType.addEventListener("change",updateDemand);
  demandPoint.addEventListener("input",updateDemand);
  updateDemand();

  const ids = ["p0","p1","q0","q1"];
  const inputs = ids.map(id => document.getElementById(id));
  const result = (label,value) => `<div><span>${label}</span><strong>${value}</strong></div>`;
  function updateCalculator() {
    const [p0,p1,q0,q1] = inputs.map(input => Number(input.value));
    inputs.forEach(input => { document.getElementById(`${input.id}-out`).value = input.id.startsWith("p") ? money(Number(input.value)) : input.value; });
    const price = (p1-p0)/p0, quantity = (q1-q0)/q0;
    const ped = quantity/price;
    const size = Math.abs(ped);
    const type = !price ? "价格未变，公式无法计算 PED。" :
      ped > 0 ? "价格和需求量同向变动，请检查是否符合其他条件不变的假设。" :
      size === 0 ? "完全无弹性" : Math.abs(size-1)<1e-10 ? "单位弹性" : size < 1 ? "缺乏弹性" : "富有弹性";
    document.getElementById("calc-results").innerHTML = result("价格变化",percent(price*100)) + result("需求量变化",percent(quantity*100)) + result("PED",price ? formatNumber(ped) : "未定义") + result("原总收益",money(p0*q0)) + result("新总收益",money(p1*q1)) + `<p>${type}</p>`;
  }
  inputs.forEach(input => input.addEventListener("input",updateCalculator));
  document.getElementById("calc-reset").addEventListener("click", () => {
    inputs.forEach(input => { input.value = input.defaultValue; });
    updateCalculator();
  });
  updateCalculator();

  const revenuePrice = document.getElementById("revenue-p");
  const revenueElasticity = document.getElementById("revenue-e");
  function updateRevenue() {
    const p = Number(revenuePrice.value);
    const q = revenuePlot(document.getElementById("revenue-chart"),Number(revenueElasticity.value),p);
    const tr = p * q;
    document.getElementById("revenue-price").value = money(p);
    document.getElementById("revenue-results").innerHTML = result("需求量 Q",formatNumber(q)) + result("总收益 TR",money(tr)) + result("相对 ¥1,000",percent(((tr-1000)/1000)*100));
  }
  revenuePrice.addEventListener("input",updateRevenue);
  revenueElasticity.addEventListener("change",updateRevenue);
  updateRevenue();
}
