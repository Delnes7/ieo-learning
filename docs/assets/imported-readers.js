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
    section { scroll-margin-top: 5rem; }
    .formula { background: #f1ebfa; overflow-x: auto; }
    input[type=checkbox] { accent-color: var(--blue); }
    @media screen and (max-width: 600px) {
      table { display: block; max-width: 100%; overflow-x: auto; }
    }
    @media print {
      .handout-page, header { background: white; color: var(--ink); }
      header .small { color: var(--muted); }
      main { padding: 0; }
    }`;
  const page = document.createElement('div');
  page.className = `day${String(day).padStart(2,'0')}-page handout-page`;
  page.innerHTML = handout.markup;
  root.append(base,page);
  handout.initialize(root);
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
  const list = importedHandoutSection(container,importedHandouts[day].listId);
  if (!list) return;
  for (const [index,checkbox] of [...list.querySelectorAll('input')].entries()) {
    checkbox.checked = goals.includes(index + importedGoalOffset);
  }
  list.onchange();
}
