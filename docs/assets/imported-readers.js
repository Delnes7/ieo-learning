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
    sections:[
      ['cs','消费者剩余'], ['ps','生产者剩余'], ['ts','总剩余'], ['dwl','配置效率']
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
    .day04-page { color: var(--ink); }
    .day04-page section { padding: clamp(12px, 4vw, 24px); border: 1px solid var(--line); }
    .day04-page h2 { border-color: var(--line); }
    .day04-page .metric { background: #f1ebfa; }
    .day04-page input[type=range] { accent-color: var(--blue); }
    .day04-page .grid { grid-template-columns: repeat(auto-fit, minmax(105px, 1fr)); }
    .formula { background: #f1ebfa; overflow-x: auto; }
    input[type=checkbox] { accent-color: var(--blue); }
    @media screen and (max-width: 600px) {
      table { display: block; max-width: 100%; overflow-x: auto; }
    }
    @media print {
      .handout-page, header { background: white; color: var(--ink); }
      header .small { color: var(--muted); }
      main { padding: 0; }
      .day04-page input[type=range] { display: none; }
      .day04-page .formula, .day04-page svg { break-inside: avoid; }
    }`;
  const page = document.createElement('div');
  page.className = `day${String(day).padStart(2,'0')}-page handout-page`;
  page.innerHTML = handout.markup;
  root.append(base,page);
  handout.initialize(root);
  if (!handout.listId) return;
  const goalList = root.getElementById(handout.listId);
  for (const [index,checkbox] of [...goalList.querySelectorAll('input')].entries()) {
    checkbox.addEventListener('change',()=>onGoalChange?.(index + importedGoalOffset,checkbox.checked));
  }
  updateImportedGoals(container,day,goals);
}

function importedHandoutSection(container, anchor) {
  return container.querySelector('[data-imported-handout]')?.shadowRoot?.getElementById(anchor);
}

function updateImportedGoals(container, day, goals) {
  const {listId} = importedHandouts[day];
  if (!listId) return;
  const list = importedHandoutSection(container,listId);
  if (!list) return;
  for (const [index,checkbox] of [...list.querySelectorAll('input')].entries()) {
    checkbox.checked = goals.includes(index + importedGoalOffset);
  }
  list.onchange();
}
