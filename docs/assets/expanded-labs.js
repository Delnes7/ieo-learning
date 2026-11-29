// Shared form and chart components for the supplied lesson models.
const labFields = {
  1:{model:'ped',fields:[['p1','初始价格 P₁',20,0.01],['p2','新价格 P₂',25,0.01],['q1','初始需求量 Q₁',100,.01],['q2','新需求量 Q₂',60,0]],outputs:[['dp','价格变化','%'],['dq','需求量变化','%'],['ped','PED'],['classification','分类'],['tr1','原总收益'],['tr2','新总收益']]},
  2:{model:'elastic',fields:[['mode','选择弹性','income',['income:YED 收入弹性','cross:XED 交叉弹性']],['x1','原收入 / 相关品原价格',5000,.01],['x2','新收入 / 相关品新价格',6000,.01],['q1','A 的原需求量',20,.01],['q2','A 的新需求量',26,0]],outputs:[['dx','收入或相关品价格变化','%'],['dq','A 需求量变化','%'],['value','弹性（保留正负号）']],chart:'elastic'},
  3:{model:'market',fields:[['d','需求变动 d',0,-20,20],['s','供给变动 s',0,-20,20],['p','市场价格 P',15,10,30],['p1','PES 初始价格',20,.01],['p2','PES 新价格',25,.01],['q1','PES 初始供给量',100,.01],['q2','PES 新供给量',110,0]],outputs:[['pe','均衡价'],['qe','均衡量'],['qd','市场需求量'],['qs','市场供给量'],['gap','需求量减供给量（正：短缺；负：过剩）'],['pes','PES']],chart:'market'},
  4:{model:'surplus',fields:[['a','需求价格截距 a',60,40,100],['b','供给价格截距 b',0,0,30]],outputs:[['p','均衡价格'],['q','均衡数量'],['cs','消费者剩余'],['ps','生产者剩余'],['total','总剩余']],chart:'surplus'},
  5:{model:'policy',fields:[['mode','政策模式','tax',['tax:单位税','subsidy:单位补贴','ceiling:最高限价','floor:最低限价']],['amount','单位税 / 补贴',4,0,12],['price','限价',15,10,30]],outputs:[['pc','消费者价格'],['pp','生产者实收'],['q','税或补贴后数量'],['fiscal','税收或补贴成本'],['binding','限价是否有约束'],['quantity','实际成交量'],['gap','缺口']],chart:'policy'},
  6:{model:'external',fields:[['mode','外部性','production',['production:负生产外部性','consumption:正消费外部性']],['c','边际外部成本或收益',16,0,24]],outputs:[['qm','市场数量'],['qs','社会最优数量'],['dwl','无谓损失']],chart:'external'},
  7:{model:'cost',fields:[['fc','固定成本 FC',10,0],...Array.from({length:5},(_,i)=>[['q'+i,`第 ${i+1} 行产量`,i,0],['vc'+i,`第 ${i+1} 行总可变成本`,[0,5,11,20,34][i],0],['p'+i,`第 ${i+1} 行售价`,12,0]]).flat()],outputs:[]},
  8:{model:'scale',fields:[['q1','原产量',1000,.01],['c1','原总成本',20000,.01],['q2','新产量',2000,.01],['c2','新总成本',34000,0]],outputs:[['ac1','原长期平均成本'],['ac2','新长期平均成本'],['change','平均成本变化','%'],['classification','规模判断']]},
  9:{model:'gdp',fields:[['c','消费 C',500,0],['i','投资 I',150,0],['g','政府购买 G',200,0],['x','出口 X',100,0],['m','进口 M',120,0],['nf','净国外要素收入',-20],['base','基期单价',10,0],['now','当期单价',12,0],['q','当期数量',110,0]],outputs:[['gdp','GDP'],['gnp','GNP'],['nominal','名义 GDP（单商品）'],['real','实际 GDP（单商品）'],['deflator','GDP 平减指数']]},
  10:{model:'adas',fields:[['d','AD 截距变化 d',0,-20,20],['s','SRAS 截距变化 s',0,-20,20],['potential','潜在产出 Y*',50,40,80]],outputs:[['y','均衡实际产出'],['p','均衡价格水平'],['gap','实际产出 − 潜在产出']],chart:'adas'},
  11:{model:'growth',fields:[['a','初期实际 GDP',800,.01],['b','末期实际 GDP',840,0],['pop1','初期人口',100,.01],['pop2','末期人口',105,.01],['potential','末期潜在产出',1000,.01]],outputs:[['growth','实际 GDP 增长率','%'],['percapita','人均实际 GDP 增长率','%'],['gap','产出缺口','%']],chart:'growth'},
  12:{model:'unemployment',fields:[['e','就业人数',900,0],['u','失业人数',100,0],['inactive','劳动力以外人数',200,0],['move','转移人数',20,0],['action','人员变化','none',['none:不转移','employed:失业转就业','exit:失业转非劳动力']]],outputs:[['e','就业'],['u','失业'],['inactive','非劳动力'],['rate','失业率','%']]},
  13:{model:'inflationBasket',fields:[['q1','商品 A 固定数量',1,0],['b1','A 基期价格',100,0],['o1','A 上期价格',110,0],['n1','A 本期价格',115.5,0],['q2','商品 B 固定数量',2,0],['b2','B 基期价格',50,0],['o2','B 上期价格',55,0],['n2','B 本期价格',57.75,0]],outputs:[['base','基期篮子成本'],['prior','上期篮子成本'],['current','本期篮子成本'],['priorCPI','上期 CPI'],['currentCPI','本期 CPI'],['previousInflation','上期通胀率','%'],['inflation','本期通胀率','%']],chart:'inflation'},
  15:{model:'budget',fields:[['income','可支配收入',1200,0],['essentialExpense','必要消费支出',700,0],['optionalExpense','可选消费支出',250,0],['target','储蓄目标',300,0],['assets','资产（含可用于还款的现金）',3500,0],['debt','负债',1000,0],['cash','资产中可用现金',500,0],['repay','现金偿还本金',100,0]],outputs:[['balance','实际现金流余额'],['targetGap','余额减储蓄目标'],['net','偿还前净资产'],['assetsAfter','偿还后资产'],['debtAfter','偿还后负债'],['netAfter','偿还后净资产']]},
  16:{model:'interest',fields:[['principal','本金 P',1000,.01],['rate','名义年利率 %',5,0,20],['years','整数年数',2,0,20,1],['frequency','每年复利次数',1,[1,2,4,12]],['inflation','通胀率 %',5,-100]],outputs:[['simple','单利终值'],['compound','复利终值'],['interest','复利利息'],['effectiveRate','有效年利率','%'],['realReturn','复利实际年回报率','%']],chart:'interest'},
  17:{model:'loans',fields:[['pa','A 净到手本金',1200,.01],['ma','A 月供',105,0],['na','A 期数',12,1,360,1],['fa','A 额外费用',0,0],['pb','B 净到手本金',1200,.01],['mb','B 月供',60,0],['nb','B 期数',24,1,360,1],['fb','B 额外费用',0,0],['income','月收入',1800,0],['essential','必要支出',1300,0],['existing','已有还款',200,0]],outputs:[['totalA','A 总流出'],['costA','A 总成本'],['balanceA','A 月供后余额'],['totalB','B 总流出'],['costB','B 总成本'],['balanceB','B 月供后余额']]},
  20:{model:'pacing',fields:[['questions','题数（按实际通知填写）',40,1,1000,1],['minutes','总分钟数（按实际通知填写）',60,.01],['oldRate','原增长率 %',3],['newRate','新增长率 %',5]],outputs:[['seconds','平均每题秒数'],['points','增长率变化（百分点）']]}
};
const labNumber = n => n===null?'未定义':typeof n==='boolean'?(n?'是':'否'):typeof n==='number'?(Number.isFinite(n)?new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(n):'未定义'):String(n);
function expandedLab(id, suffix='') {
  if (id===14) return `<div class="interactive expanded-lab"><h3>政策情境选择</h3><p>以下传导只是假设示意，效果取决于经济条件。</p><label>经济情境 <select data-policy-scenario><option value="demand">需求不足</option><option value="cost">成本上涨</option><option value="skills">技能错配</option></select></label><label>政策选择 <select data-policy-choice><option value="spending">提高政府支出</option><option value="rate">提高利率</option><option value="training">职业培训</option></select></label><p data-policy-result aria-live="polite"></p><svg class="expanded-lab-chart" viewBox="0 0 420 250" data-policy-chart role="img"></svg></div>`;
  if(id===18) return `<div class="interactive expanded-lab"><h3>先判断，再验证</h3><p>需求增加、供给减少时，均衡价格的方向是什么？</p><label>先选择方向<select data-review-prediction><option value="">请选择</option><option value="up">上升</option><option value="down">下降</option><option value="unclear">无法确定</option></select></label><button class="button secondary small" type="button" data-review-reveal>提交判断并查看思路</button><p data-review-feedback aria-live="polite"></p><details><summary>查看税收与外部性的复盘思路</summary><p>单位税 5，消费者多付 3，生产者承担 2。若 MSC = 50、MSB = 40，这一单位的社会成本大于收益。</p></details><label>选择复习实验 <select data-review-mode><option value="3">供需</option><option value="5">政策</option><option value="6">外部性</option></select></label><details><summary>作答后展开模型验证</summary><div data-review-lab></div></details></div>`;
  if(id===19) return `<div class="interactive expanded-lab"><h3>宏观与理财快速实验</h3><label>名义增长率 % <input type="number" data-real-nominal value="4" step="any"></label><label>通胀率 % <input type="number" data-real-inflation value="5" step="any"></label><output data-real-output aria-live="polite"></output><label>选择复习实验 <select data-review-mode><option value="9">GDP</option><option value="13">CPI</option><option value="12">失业</option><option value="16">复利</option><option value="10">AD–AS</option></select></label><div data-review-lab></div></div>`;
  if(id===21) return `<div class="interactive expanded-lab"><h3>闭卷回忆清单</h3>${[['微观：PED 为 −0.5 时，相关区间涨价对 TR 的影响？','缺乏弹性，涨价时 TR 通常上升。','#lesson'],['宏观：其他条件不变，AD 右移的短期影响？','短期均衡价格水平和产出通常上升。','#day/10'],['理财：资产 5000、负债 1200，净资产？','净资产为 3800。','#day/15']].map(([q,a,link],i)=>`<details><summary>${q}</summary><p>${a}</p><a href="${link}">回到相关课程</a><label>复习状态<select data-recall="${i}"><option value="pending">待判断</option><option value="mastered">已掌握</option><option value="review">需复习</option></select></label></details>`).join('')}<h4>考试准备清单</h4><ul class="expanded-exam-checklist">${['核实比赛时间和所在时区','核实平台登录、题目导航和计分规则','核实允许使用的设备与资料'].map((task,i)=>`<li><label><input type="checkbox" data-exam-check="${i}"> ${task}</label></li>`).join('')}</ul></div>`;
  const cfg=id===1&&suffix==='revenue'?{model:'revenue',fields:[['e','需求弹性绝对值',2,[.5,1,2]],['p','价格 P',10,6,18,.5]],outputs:[['q','需求量'],['tr','总收益']],chart:'revenue'}:labFields[id];
  if(!cfg)return `<div class="interactive expanded-lab"><p>该实验尚在制作；请先使用正文例题。</p></div>`;
  const fieldMarkup = id===7 ? costTableFields(cfg.fields) : cfg.fields.map(labFieldMarkup).join('');
  return `<form class="interactive expanded-lab" data-lab="${id}" data-model="${cfg.model}" ${cfg.chart?`data-chart="${cfg.chart}"`:''}><h3>动手实验</h3><p>模型为假设教学示意，非真实数据。改变数字后，结果会自动更新。</p><div class="expanded-lab-fields">${fieldMarkup}</div><button type="reset" class="button secondary small">重置</button><p data-lab-error role="status"></p><div class="result-grid" data-lab-result aria-live="polite"></div>${cfg.chart?'<svg class="expanded-lab-chart" viewBox="0 0 420 250" role="img" aria-label="模型曲线与计算结果示意图"></svg><p class="expanded-chart-caption" data-chart-caption></p>':''}${id===8?`<div class="expanded-market-cases"><h4>市场结构情境</h4>${[['很多厂商、同质产品、进入容易','完全竞争'],['唯一卖家，进入壁垒高','垄断'],['许多厂商、差异化产品、进入较容易','垄断竞争'],['少数厂商，定价时相互关注','寡头']].map(([q,a])=>`<details><summary>${q}：是什么市场结构？</summary><p>${a}</p></details>`).join('')}</div>`:''}${id===20?'<label>能否返回已答题目？<select data-can-return><option value="yes">允许返回</option><option value="no">不能返回</option></select></label><p data-pacing-advice></p><label data-phase-control>学习计时方式<select data-clock-phase><option value="total">全程</option><option value="35">第一遍 35 分钟</option><option value="15">第二遍 15 分钟</option><option value="10">最后检查 10 分钟</option></select></label><div class="actions"><button type="button" class="button secondary small" data-clock-start>开始 / 暂停</button><button type="button" class="button secondary small" data-clock-reset>重置计时</button><output data-clock aria-live="polite">未开始</output></div><label>错因记录（保存在本设备）<textarea data-mistakes rows="3"></textarea></label>':''}</form>`;
}
function labFieldMarkup([key,label,value,min,max,step='any']) {
  if (Array.isArray(min)) {
    const options = min.map(option=>{
      const [id,caption] = String(option).split(':');
      return `<option value="${id}" ${String(value)===id?'selected':''}>${caption||id}</option>`;
    });
    return `<label>${label}<select name="${key}">${options.join('')}</select></label>`;
  }
  const minAttr = min===undefined ? '' : `min="${min}"`;
  const maxAttr = max===undefined ? '' : `max="${max}"`;
  const numeric = `<input name="${key}" type="number" value="${value}" ${minAttr} ${maxAttr} step="${step}">`;
  const slider = min===undefined || max===undefined ? '' :
    `<input type="range" data-range-for="${key}" aria-label="${label}滑块" ${minAttr} ${maxAttr} step="${step}" value="${value}">`;
  return `<label>${label}${numeric}${slider}</label>`;
}
function costTableFields([fixedCost,...inputs]) {
  const rows = Array.from({length:5}, (_,index)=>{
    const cells = inputs.slice(index*3,index*3+3).map(([key,label,value])=>
      `<td><input name="${key}" aria-label="${label}" type="number" value="${value}" min="0" step="any"></td>`);
    return `<tr><th scope="row">${index+1}</th>${cells.join('')}</tr>`;
  });
  return labFieldMarkup(fixedCost)+`<div class="expanded-cost-inputs">
    <table><thead><tr><th scope="col">行</th><th scope="col">产量</th><th scope="col">总可变成本</th><th scope="col">售价</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table></div>`;
}
function drawExpandedChart(svg,kind,v,r) {
  if(kind==='growth') {
    const max=Math.max(v.a,v.b,v.potential)*1.1,Y=value=>210-value/max*180;
    svg.innerHTML=`<rect width="420" height="250" fill="#fff"/><path d="M44 20 V210 H386" fill="none" stroke="#655d70" stroke-width="1.5"/><line x1="270" y1="${Y(v.potential)}" x2="350" y2="${Y(v.potential)}" stroke="#b15748" stroke-dasharray="5 4"/><line x1="100" y1="${Y(v.a)}" x2="310" y2="${Y(v.b)}" stroke="#6240a3" stroke-width="3"/><circle cx="100" cy="${Y(v.a)}" r="4" fill="#6240a3"/><circle cx="310" cy="${Y(v.b)}" r="4" fill="#6240a3"/><text x="48" y="16">实际 GDP</text><text x="83" y="230">初期 ${labNumber(v.a)}</text><text x="275" y="230">末期 ${labNumber(v.b)}</text><text x="50" y="${Y(v.potential)-6}">末期潜在产出 ${labNumber(v.potential)}</text>`;
    svg.setAttribute('aria-label','紫线连接输入的初期和末期实际 GDP；红色虚线表示输入的末期潜在产出。两个点不足以判断经济周期。');return;
  }
  if(kind==='inflation') {
    const levels=[100,r.priorCPI,r.currentCPI],rates=[r.previousInflation,r.inflation],max=Math.max(...levels)*1.1;
    const Y=x=>110-x/max*75;
    svg.innerHTML=`<rect width="420" height="250" fill="#fff"/><path d="M44 25 V110 H370 M44 135 V215 H370" fill="none" stroke="#655d70" stroke-width="1.5"/><polyline points="80,${Y(levels[0])} 200,${Y(levels[1])} 320,${Y(levels[2])}" fill="none" stroke="#6240a3" stroke-width="3"/>${levels.map((x,i)=>`<circle cx="${[80,200,320][i]}" cy="${Y(x)}" r="4" fill="#6240a3"/><text x="${[80,200,320][i]-10}" y="${Y(x)-8}">${labNumber(x)}</text>`).join('')}<text x="45" y="18">CPI 指数</text><text x="45" y="130">通胀率（%）</text><text x="85" y="165">上期：${labNumber(rates[0])}%</text><text x="230" y="165">本期：${labNumber(rates[1])}%</text><text x="70" y="235">基期</text><text x="190" y="235">上期</text><text x="310" y="235">本期</text>`;
    svg.setAttribute('aria-label',`CPI 从 100 变为 ${labNumber(r.priorCPI)}、${labNumber(r.currentCPI)}；两期通胀率分别为 ${labNumber(rates[0])}%、${labNumber(rates[1])}%。`);return;
  }
  if(kind==='elastic') {
    const shift=r.dq===0?0:r.dq>0?45:-45;
    svg.innerHTML=`<rect width="420" height="250" fill="#fff"/><path d="M44 20 V214 H386" fill="none" stroke="#655d70" stroke-width="1.5"/><path d="M90 45 L270 200" stroke="#aaa1b4" stroke-width="2" stroke-dasharray="6 5"/><path d="M${90+shift} 45 L${270+shift} 200" stroke="#6240a3" stroke-width="3"/><text x="48" y="18">价格 P</text><text x="335" y="239">数量 Q</text><text x="80" y="230">虚线：原需求；实线：方向示意</text>`;
    svg.setAttribute('aria-label',`A 的需求曲线${shift>0?'右移':shift<0?'左移':'不移动'}；位移距离仅为示意，不代表实际数量。`);return;
  }
  if(kind==='interest') {
    const years=Math.max(v.years,1),max=Math.max(r.simple,r.compound,v.principal)*1.08;
    const X=t=>44+t/years*330,Y=a=>214-a/max*184;
    const line=values=>values.map(([x,y])=>`${X(x)},${Y(y)}`).join(' ');
    const annual=Array.from({length:v.years+1},(_,t)=>[t,v.principal*(1+v.rate/100*t)]);
    const compound=Array.from({length:v.years+1},(_,t)=>[t,v.principal*(1+v.rate/100/v.frequency)**(v.frequency*t)]);
    svg.innerHTML=`<rect width="420" height="250" fill="#fff"/><path d="M44 20 V214 H386" fill="none" stroke="#655d70" stroke-width="1.5"/><polyline points="${line(annual)}" fill="none" stroke="#26785e" stroke-width="3"/><polyline points="${line(compound)}" fill="none" stroke="#6240a3" stroke-width="3"/><text x="48" y="18">余额</text><text x="340" y="239">年数</text><text x="80" y="230">绿色：单利　紫色：复利</text>`;
    svg.setAttribute('aria-label','单利和复利账户余额随年份变化的示意图。');return;
  }
  const maxQ=kind==='revenue'?Math.ceil(expandedModels.revenue({p:6,e:v.e}).q/50)*50:kind==='adas'?100:kind==='external'?100:kind==='surplus'?60:130;
  const maxP=kind==='revenue'?22:kind==='adas'?110:kind==='external'?110:kind==='surplus'?110:80;
  const X=q=>44+q/maxQ*330,Y=p=>214-p/maxP*184;
  const path=(fn,colour,dash='')=>{let segments=[],part=[];for(let i=0;i<=200;i++){const q=maxQ*i/200,p=fn(q);if(p>=0&&p<=maxP)part.push(`${X(q).toFixed(1)},${Y(p).toFixed(1)}`);else if(part.length){segments.push(part.join(' '));part=[];}}if(part.length)segments.push(part.join(' '));return segments.map(points=>`<polyline points="${points}" fill="none" stroke="${colour}" stroke-width="2.4" ${dash?'stroke-dasharray="6 5"':''}/>`).join('')};
  const dot=(q,p,colour,label)=>`<circle cx="${X(q)}" cy="${Y(p)}" r="4.5" fill="${colour}"/><text x="${X(q)+6}" y="${Y(p)-6}">${label}</text>`;
  const poly=(points,color)=>`<polygon points="${points.map(([q,p])=>`${X(q)},${Y(p)}`).join(' ')}" fill="${color}" opacity=".27"/>`;
  let plot='',desc='';
  if(kind==='market'){
    plot+=path(q=>(100-q)/2,'#9e96aa',true)+path(q=>(q-20)/2,'#a3b7ae',true)+path(q=>(100+v.d-q)/2,'#6240a3')+path(q=>(q-20-v.s)/2,'#26785e');
    plot+=`<line x1="${X(0)}" y1="${Y(v.p)}" x2="${X(Math.max(r.qd,r.qs))}" y2="${Y(v.p)}" stroke="#b15748" stroke-dasharray="4 3"/>`+dot(60,20,'#9e96aa','E₀')+dot(r.qe,r.pe,'#33214e','E₁')+dot(r.qd,v.p,'#6240a3','Qd')+dot(r.qs,v.p,'#26785e','Qs');
    desc='紫色需求、绿色供给；虚线为原曲线，红色水平线为市场价格。';
  } else if(kind==='surplus'){
    plot+=poly([[0,v.a],[0,r.p],[r.q,r.p]],'#9e82ce')+poly([[0,v.b],[0,r.p],[r.q,r.p]],'#70b989')+path(q=>v.a-q,'#6240a3')+path(q=>v.b+q,'#26785e')+dot(r.q,r.p,'#33214e','E');desc='紫色区域为 CS，绿色区域为 PS。';
  } else if(kind==='adas'){
    plot+=path(y=>90-.8*y,'#aa9fba',true)+path(y=>10+.8*y,'#a4b7ae',true)+path(y=>90-.8*y+v.d,'#6240a3')+path(y=>10+.8*y+v.s,'#26785e');
    plot+=`<line x1="${X(v.potential)}" y1="${Y(0)}" x2="${X(v.potential)}" y2="${Y(maxP)}" stroke="#b15748" stroke-dasharray="4 3"/>`+dot(50,50,'#9e96aa','E₀')+dot(r.y,r.p,'#33214e','E₁');desc='紫色 AD、绿色 SRAS、红色虚线为潜在产出；浅色虚线为原曲线。';
  } else if(kind==='policy'){
    plot+=path(q=>(100-q)/2,'#6240a3')+path(q=>(q-20)/2,'#26785e');
    if(v.mode==='tax'||v.mode==='subsidy')plot+=path(q=>(q-20)/2+(v.mode==='tax'?v.amount:-v.amount),'#b15748',true)+dot(r.q,r.pc,'#6240a3','Pc')+dot(r.q,r.pp,'#26785e','Pp');
    else plot+=`<line x1="${X(0)}" y1="${Y(v.price)}" x2="${X(110)}" y2="${Y(v.price)}" stroke="#b15748" stroke-dasharray="4 3"/>`+dot(r.qd,v.price,'#6240a3','Qd')+dot(r.qs,v.price,'#26785e','Qs');
    desc='紫色需求、绿色供给；红色虚线为政策后的供给或限价。';
  } else if(kind==='external'){
    const benefit=q=>90-.8*q,cost=q=>10+.8*q;
    plot+=v.mode==='production'?poly([[r.qs,benefit(r.qs)],[50,benefit(50)],[50,cost(50)+v.c]],'#d99553'):poly([[50,benefit(50)],[50,benefit(50)+v.c],[r.qs,cost(r.qs)]],'#d99553');
    plot+=path(benefit,'#6240a3')+path(cost,'#26785e')+path(v.mode==='production'?q=>cost(q)+v.c:q=>benefit(q)+v.c,'#b15748',true);
    plot+=dot(50,50,'#33214e','市场')+dot(r.qs,v.mode==='production'?benefit(r.qs):cost(r.qs),'#b15748','社会最优');desc=v.mode==='production'
      ? '紫色 MPB 与 MSB 重合，绿色为 MPC，红色为 MSC。橙色为无谓损失。'
      : '紫色为 MPB，绿色 MPC 与 MSC 重合，红色为 MSB。橙色为无谓损失。';
  } else if(kind==='revenue'){
    plot+=poly([[0,0],[r.q,0],[r.q,r.p],[0,r.p]],'#79b993')+path(q=>10*(100/Math.max(q,.01))**(1/v.e),'#6240a3')+dot(r.q,r.p,'#33214e','P × Q');desc='矩形面积表示总收益；横轴需求量、纵轴价格。';
  }
  svg.innerHTML=`<rect width="420" height="250" fill="#fff"/><path d="M44 20 V214 H386" fill="none" stroke="#655d70" stroke-width="1.5"/>${plot}<text x="8" y="20">${kind==='adas'?'价格水平':'价格 / 边际量'}</text><text x="350" y="239">${kind==='adas'?'实际产出':'数量 Q'}</text><text x="40" y="233">0</text><text x="29" y="34">${maxP}</text><text x="360" y="228">${maxQ}</text>`;
  svg.setAttribute('aria-label',desc);
}
function setupPacingClock(form) {
  const start = form.querySelector('[data-clock-start]');
  const reset = form.querySelector('[data-clock-reset]');
  const clock = form.querySelector('[data-clock]');
  const canReturn = form.querySelector('[data-can-return]');
  const phase = form.querySelector('[data-clock-phase]');
  const phaseControl = form.querySelector('[data-phase-control]');
  const advice = form.querySelector('[data-pacing-advice]');
  const minutesInput = form.elements.minutes;
  let remaining = null;
  let deadline = null;
  let timer = null;

  function stop() {
    clearInterval(timer);
    timer = null;
    deadline = null;
  }
  function show() {
    if (deadline!==null) remaining = Math.max(0, Math.ceil((deadline-Date.now())/1000));
    clock.textContent = remaining===null
      ? '未开始'
      : String(Math.floor(remaining/60))+':'+String(remaining%60).padStart(2,'0');
    if (remaining===0 || !form.isConnected) stop();
  }
  function syncStrategy() {
    const allowed = canReturn.value==='yes';
    phaseControl.hidden = !(allowed && Number(minutesInput.value)===60);
    if (phaseControl.hidden) phase.value = 'total';
    advice.textContent = allowed ? '60 分钟学习练习可选用 35 / 15 / 10 分钟分段。'
      : '不能返回时，按平均每题时间掌握节奏，作答后再进入下一题。';
  }
  start.addEventListener('click',()=>{
    if (timer!==null) {
      show();
      stop();
      return;
    }
    if (remaining===null || remaining===0) {
      const minutes = Number(phase.value==='total'?minutesInput.value:phase.value);
      if (!Number.isFinite(minutes) || minutes<=0) {
        clock.textContent = '请先填写有效分钟数';
        return;
      }
      remaining = Math.round(minutes*60);
    }
    deadline = Date.now()+remaining*1000;
    timer = setInterval(show,250);
    show();
  });
  function resetClock() {
    stop();
    remaining = null;
    show();
    syncStrategy();
  }
  reset.addEventListener('click',resetClock);
  canReturn.addEventListener('change',resetClock);
  phase.addEventListener('change',resetClock);
  minutesInput.addEventListener('input',resetClock);
  form.addEventListener('reset',()=>setTimeout(resetClock,0));
  syncStrategy();
}

function setupExpandedLabs(container) {
  for(const form of container.querySelectorAll('[data-model]')) {
    const cfg=form.dataset.model==='revenue'?{model:'revenue',outputs:[['q','需求量'],['tr','总收益']]}:labFields[Number(form.dataset.lab)];
    const update=()=>{
      const values=Object.fromEntries([...new FormData(form)].map(([k,value])=>[k,['mode','action'].includes(k)?value:Number(value)]));
      if (cfg.model==='budget') values.expenses = values.essentialExpense + values.optionalExpense;
      const valid=[...form.querySelectorAll('input[type="number"]')].every(input=>input.value!==''&&input.validity.valid);
      const result=valid ? expandedModels[cfg.model](values) : null,error=form.querySelector('[data-lab-error]'),output=form.querySelector('[data-lab-result]'),chart=form.querySelector('svg');
      if(!result){error.textContent='输入超出范围或不符合条件，请检查数值、分母与数量。';output.innerHTML='';if(chart)chart.innerHTML='';return;}
      error.textContent='';
      output.innerHTML=cfg.outputs.filter(([key])=>result[key]!==undefined).map(([key,label,unit])=>`<div><span>${label}</span><strong>${labNumber(result[key])}${unit&&result[key]!==null?unit:''}</strong></div>`).join('');
      if(cfg.model==='elastic' && result.value!==null) output.insertAdjacentHTML('beforeend',`<p>${values.mode==='income'?(result.value>0?'正值：正常品':result.value<0?'负值：低档品':'零值：收入变化下需求不变'):(result.value>0?'正值：替代品':result.value<0?'负值：互补品':'零值：关系很弱或无反应')}</p>`);
      if(result.rows)output.innerHTML=`<div class="table-wrap"><table><thead><tr><th>Q</th><th>VC</th><th>TC</th><th>AC</th><th>MC</th><th>TR</th><th>AR</th><th>MR</th><th>利润</th></tr></thead><tbody>${result.rows.map(row=>`<tr${result.best.includes(row.q)?' class="expanded-best-output"':''}>${['q','vc','tc','ac','mc','tr','ar','mr','profit'].map(k=>`<td>${labNumber(row[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>最大利润对应产量：${result.best.join('、')}</p>`;
      if(chart){drawExpandedChart(chart,form.dataset.chart,values,result);form.querySelector('[data-chart-caption]').textContent=chart.getAttribute('aria-label');}
    };
    form.querySelectorAll('[data-range-for]').forEach(range=>{const input=form.elements[range.dataset.rangeFor];range.addEventListener('input',()=>{input.value=range.value});input.addEventListener('input',()=>{if(input.value!=='')range.value=input.value});});
    if (cfg.model==='pacing') setupPacingClock(form);
    form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(update,0));form.addEventListener('submit',e=>e.preventDefault());update();
  }
  for(const lab of container.querySelectorAll('.expanded-lab')){
    const scenario=lab.querySelector('[data-policy-scenario]'),choice=lab.querySelector('[data-policy-choice]');
    if(scenario&&choice){const update=()=>{let result=choice.value==='spending'?'政府购买增加可能使 AD 右移，但效果受时滞和财政空间限制。':choice.value==='rate'?'加息可能使 AD 左移，不会直接增加供给；可能压低产出。':'培训可能改善技能匹配和长期供给，但需要时间。';lab.querySelector('[data-policy-result]').textContent=`当前情境：${scenario.selectedOptions[0].textContent}。${result} 下图变动幅度只是方便观察的假设，不是政策预测。`;const values=expandedModels.policyScenario({scenario:scenario.value,choice:choice.value});drawExpandedChart(lab.querySelector('[data-policy-chart]'),'adas',values,expandedModels.adas(values))};scenario.addEventListener('change',update);choice.addEventListener('change',update);update();}
    const nominal=lab.querySelector('[data-real-nominal]'),inflation=lab.querySelector('[data-real-inflation]');if(nominal&&inflation){const update=()=>{const a=Number(nominal.value),b=Number(inflation.value);lab.querySelector('[data-real-output]').textContent=expandedModels.purchasingPower({nominal:a,inflation:b})===null?'通胀率必须大于 −100%。':`实际购买力变化约 ${labNumber(expandedModels.purchasingPower({nominal:a,inflation:b}))}%`};nominal.addEventListener('input',update);inflation.addEventListener('input',update);update();}
    const prediction=lab.querySelector('[data-review-prediction]'),reveal=lab.querySelector('[data-review-reveal]');if(prediction&&reveal)reveal.addEventListener('click',()=>{lab.querySelector('[data-review-feedback]').textContent=!prediction.value?'请先选择方向。':`${prediction.value==='up'?'判断正确。':'再想想两条曲线的作用方向。'} 两种变动都推动价格上涨；数量方向取决于移动幅度。`});
    const review=lab.querySelector('[data-review-mode]');if(review){const target=lab.querySelector('[data-review-lab]');const update=()=>{target.innerHTML=expandedLab(Number(review.value));setupExpandedLabs(target)};review.addEventListener('change',update);update();}
  }
}
