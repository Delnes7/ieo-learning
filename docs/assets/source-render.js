// Source handouts remain verbatim; these helpers only add structure and notation.
for (const [key,handout] of Object.entries(sourceHandouts)) {
  const row = calendar[Number(key)-1];
  row[0] = handout.zh;
  row[1] = handout.en;
  row[2] = handout.meta.split(' · ')[1] || row[2];
}

function sourceNotation(html) {
  const numerator = {'%ΔQd':'%ΔQ<sub>d</sub>','%ΔQs':'%ΔQ<sub>s</sub>','%ΔP':'%ΔP','%Δincome':'%Δincome'};
  // The source has a few inline elasticity ratios; preserve the same variables
  // while rendering their numerator and denominator as a readable fraction.
  return formatLessonMath(html.replace(/(%ΔQd|%ΔQs)\s*\/\s*(%ΔP|%Δincome)/g,(_,top,bottom)=>
    `<span class="inline-frac"><span>${numerator[top]}</span><span>${numerator[bottom]}</span></span>`));
}
function sourceNotes(id,{teacher=false}={}) {
  const handout = sourceHandouts[id];
  if (!handout) return '';
  return handout.sections.map(({id:anchor,title,html})=>
    `<section id="${anchor}" class="lesson-section source-handout"><h2>${title}</h2>${sourceNotation(html)}</section>`).join('') +
    (teacher ? `<section class="lesson-section teacher-source-answer"><details><summary>教师用：查看本课自检答案</summary><p>建议学生独立完成自学检测后再核对。</p>${handout.teacherAnswers}</details></section>` : '');
}
function sourceToc(id) {
  return sourceHandouts[id].sections.map(({id:anchor,title})=>[anchor,title]);
}
