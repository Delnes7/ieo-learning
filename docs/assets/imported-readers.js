const importedGoalOffset = 90;
const importedHandouts = {
  2: {
    markup:day02Markup,styles:day02Styles,initialize:initializeDay02Handout,
    listId:'goalslist',goalCount:6,sections:[
      ['goals','学习目标'], ['review','昨日知识连接'], ['yed','需求收入弹性'],
      ['income','商品分类与实验'], ['xed','需求交叉弹性'], ['relationship','商品关系与实验'],
      ['comparison','三种弹性辨析'], ['summary','知识总结']
    ]
  },
  3: {
    markup:day03Markup,styles:day03Styles,initialize:initializeDay03Handout,
    listId:'goallist',goalCount:7,sections:[
      ['goals','学习目标'], ['pes','供给价格弹性'], ['types','五种供给弹性'],
      ['factors','影响因素'], ['equilibrium','市场均衡'], ['shifts','供需曲线移动'],
      ['math','计算均衡'], ['summary','易错点与总结']
    ]
  },
  4: {
    markup:day04Markup,styles:day04Styles,initialize:initializeDay04Handout,
    listId:'sec0',goalCount:7,
    aliases:{cs:'sec1',ps:'sec4',ts:'sec7',dwl:'sec9'},
    sections:[
      ['sec0','学习目标'], ['sec1','消费者剩余'], ['sec2','消费者剩余与需求曲线'],
      ['sec3','图解消费者剩余'], ['sec4','生产者剩余'], ['sec5','生产者剩余与供给曲线'],
      ['sec6','图解生产者剩余'], ['sec7','总剩余'], ['sec8','图解总剩余'],
      ['sec9','资源配置效率'], ['sec10','无谓损失'], ['sec11','市场价格变化与剩余'],
      ['sec12','常见错误'], ['sec14','知识导图']
    ]
  },
  5: {
    markup:day05Markup,styles:day05Styles,initialize:initializeDay05Handout,
    listId:'goal-list',goalCount:8,
    sections:[
      ['s0','学习目标'], ['s1','为什么政府要干预市场？'], ['s2','税收的类型'],
      ['s3','间接税如何影响市场？'], ['s4','税负分配'], ['s5','税收收入与经济福利'],
      ['s6','什么是补贴？'], ['s7','补贴与福利'], ['s8','最高限价'], ['s9','最低限价'],
      ['s10','价格管制与福利实验'], ['s11','政策比较与解题顺序'], ['s12','常见错误'], ['s14','知识导图']
    ]
  },
  6: {
    markup:day06Markup,styles:day06Styles,initialize:initializeDay06Handout,
    listId:'goal-list',goalCount:7,
    sections:[
      ['s0','学习目标'], ['s1','市场失灵'], ['s2','私人、外部与社会成本收益'],
      ['s3','四种外部性'], ['s4','社会最优与无谓损失'], ['s5','纠正外部性'],
      ['s6','其他市场失灵'], ['s7','常见错误'], ['s9','知识导图']
    ]
  }
};

function mountImportedHandout(container, day, goals = [], onGoalChange) {
  const handout = importedHandouts[day];
  const reader = container.querySelector('[data-imported-handout]');
  if (!reader || reader.shadowRoot) return;
  const root = reader.attachShadow({mode:'open'});
  const base = document.createElement('style');
  base.textContent = handout.styles + `
    :host { display: block; min-width: 0; --ink: #2a2140; --blue: #5e3fa2; --bg: #faf8fd; --line: #e3ddec; }
    .handout-page { background: var(--bg); border-radius: 14px; }
    header { background: #251b42; color: white; border-radius: 14px 14px 0 0; }
    header .small { color: #ded2f1; }
    main { display: block; padding: clamp(12px, 4vw, 28px); }
    nav { display: none; }
    section, h2[id] { scroll-margin-top: 5rem; }
    .day06-page { color: var(--ink); overflow-wrap: anywhere; }
    .day06-page :is(input,progress) { accent-color: var(--blue); }
    .day06-page select { max-width: 100%; }
    .day04-page { color: var(--ink); }
    .day04-page section { padding: clamp(12px, 4vw, 24px); border: 1px solid var(--line); }
    .day04-page h2 { border-color: var(--line); }
    .day04-page .metric { background: #f1ebfa; }
    .day04-page input[type=range], .day05-page input[type=range] { accent-color: var(--blue); }
    .formula { background: #f1ebfa; overflow-x: auto; }
    input[type=checkbox] { accent-color: var(--blue); }
    @media screen and (max-width: 600px) {
      table { display: block; max-width: 100%; overflow-x: auto; }
    }
    @media print {
      .handout-page, header { background: white; color: var(--ink); }
      header .small { color: var(--muted); }
      main { padding: 0; }
      .day04-page input[type=range], .day05-page input[type=range], .day05-page button { display: none; }
      .day06-page :is(input[type=range],button) { display: none; }
      .day06-page :is(svg,.formula,.stats,tr) { break-inside: avoid; }
      .day06-page :is(h1,h2,h3) { break-after: avoid; }
      .day05-page :is(h1,h2,h3) { break-after: avoid; }
      .day05-page :is(svg,.formula,.stats5) { break-inside: avoid; }
      .day04-page .formula, .day04-page svg { break-inside: avoid; }
    }`;
  const page = document.createElement('div');
  page.className = `day${String(day).padStart(2,'0')}-page handout-page`;
  page.innerHTML = handout.markup;
  root.append(base,page);
  handout.initialize(root);
  if (!handout.listId) return;
  const goalList = root.getElementById(handout.listId);
  for (const [index,checkbox] of [...goalList.querySelectorAll('input[type=checkbox]')].entries()) {
    checkbox.addEventListener('change',()=>onGoalChange?.(index + importedGoalOffset,checkbox.checked));
  }
  updateImportedGoals(container,day,goals);
}

function importedHandoutSection(container, anchor, day) {
  const id = importedHandouts[day]?.aliases?.[anchor] ?? anchor;
  return container.querySelector('[data-imported-handout]')?.shadowRoot?.getElementById(id);
}

function updateImportedGoals(container, day, goals) {
  const {listId} = importedHandouts[day];
  if (!listId) return;
  const list = importedHandoutSection(container,listId);
  if (!list) return;
  for (const [index,checkbox] of [...list.querySelectorAll('input[type=checkbox]')].entries()) {
    checkbox.checked = goals.includes(index + importedGoalOffset);
  }
  list.onchange();
}
