const day02GoalOffset = 90;
const day02Sections = [
  ['goals','学习目标'], ['review','昨日知识连接'], ['yed','需求收入弹性'],
  ['income','商品分类与实验'], ['xed','需求交叉弹性'], ['relationship','商品关系与实验'],
  ['comparison','三种弹性辨析'], ['summary','知识总结']
];

function mountDay02Handout(container, goals = [], onGoalChange) {
  const reader = container.querySelector('[data-day02-handout]');
  if (!reader || reader.shadowRoot) return;
  const root = reader.attachShadow({mode:'open'});
  const base = document.createElement('style');
  base.textContent = day02Styles + `
    :host { display: block; min-width: 0; --ink: #2a2140; --blue: #5e3fa2; --bg: #faf8fd; --line: #e3ddec; }
    .day02-page { background: var(--bg); border-radius: 14px; }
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
      .day02-page, header { background: white; color: var(--ink); }
      header .small { color: var(--muted); }
      main { padding: 0; }
    }`;
  const page = document.createElement('div');
  page.className = 'day02-page';
  page.innerHTML = day02Markup;
  root.append(base,page);
  initializeDay02Handout(root);
  const goalList = root.getElementById('goalslist');
  for (const [index,checkbox] of [...goalList.querySelectorAll('input')].entries()) {
    checkbox.addEventListener('change',()=>onGoalChange?.(index + day02GoalOffset,checkbox.checked));
  }
  updateDay02Goals(container,goals);
}

function day02HandoutSection(container, anchor) {
  return container.querySelector('[data-day02-handout]')?.shadowRoot?.getElementById(anchor);
}

function updateDay02Goals(container, goals) {
  const list = day02HandoutSection(container,'goalslist');
  if (!list) return;
  for (const [index,checkbox] of [...list.querySelectorAll('input')].entries()) {
    checkbox.checked = goals.includes(index + day02GoalOffset);
  }
  list.onchange();
}
