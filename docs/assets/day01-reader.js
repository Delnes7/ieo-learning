// The original script only queries its document. The shadow root gives it the
// same DOM methods while keeping its styles, IDs and controls inside the handout.
const day01ThemeUrl = new URL('day01-theme.css?v=day01-html', document.currentScript.src).href;
const day01LegacyAnchors = {
  calculator: 'calc',
  'demand-tool': 'types',
  'revenue-tool': 'revenue',
  'expanded-lab-day-01': 'calc',
  'expanded-lab-day-01-revenue': 'revenue',
  experiment: 'calc'
};

function day01Anchor(anchor) {
  if (!anchor) return '';
  if (Object.hasOwn(day01LegacyAnchors, anchor)) return day01LegacyAnchors[anchor];
  const current = expandedHandouts[1].sections.find(section => section.id === expandedAnchor(1,anchor));
  if (!current) return anchor;
  const previousSections = {
    '01':'intro', '02':'calc', '03':'types', '04':'factors', '05':'revenue',
    '学习目标':'goals', '核心词汇':'goals', '分步骤例题':'calc', '常见错误':'apply',
    '本课总结':'summary', '随堂检测':'quiz'
  };
  return previousSections[current.title.split(/\s/)[0]] || anchor;
}

Object.defineProperty(quizzes, 'day01_handout_check', {value:{
  name:'讲义自学检测',en:'Handout quick check',time:'',intro:'',questions:
    day01HandoutQuestions.map(([en,zh,options,answer,explanation])=>({en,zh,options,answer,explanation}))
}});

function mountDay01Handout(container, onSubmit) {
  const reader = container.querySelector('[data-day01-handout]');
  if (!reader || reader.shadowRoot) return;
  const root = reader.attachShadow({mode:'open'});
  const base = document.createElement('style');
  base.textContent = day01Styles;
  const theme = document.createElement('link');
  theme.rel = 'stylesheet';
  theme.href = day01ThemeUrl;
  const page = document.createElement('div');
  page.className = 'day01-page';
  page.innerHTML = day01Markup;
  root.append(base,theme,page);
  initializeDay01Handout(root);
  if (onSubmit) root.getElementById('grade').addEventListener('click',()=>{
    const choices = day01HandoutQuestions.map((_,index)=>root.querySelector(`input[name="q${index}"]:checked`));
    if (choices.every(Boolean)) onSubmit(choices.map(choice=>Number(choice.value)));
  });
  root.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    const target = link && root.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({block:'start'});
  });
}

function day01HandoutSection(container, anchor) {
  return container.querySelector('[data-day01-handout]')?.shadowRoot?.getElementById(day01Anchor(anchor));
}
