const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const source = readFileSync(join(__dirname, '../docs/assets/visual-lessons.js'), 'utf8');
const data = vm.runInNewContext(source + '\n({visualLessons, visualMath, visualGraph, formatLessonMath})');

test('Every published follow-up lesson has a tailored visual explanation and worked steps', () => {
  for (let day = 2; day <= 6; day++) {
    const lesson = data.visualLessons[day];
    assert.ok(lesson.lead && lesson.tip, `day ${day}`);
    assert.equal(lesson.compare.length, 2, `day ${day}`);
    assert.ok(lesson.chain.length >= 3 && lesson.example.length >= 2, `day ${day}`);
    if (day <= 17 && ![10,14].includes(day)) assert.ok(lesson.formulas.length, `day ${day}`);
    for (const formula of lesson.formulas) {
      const rendered = data.visualMath(formula);
      assert.match(rendered, /<math\s/);
      if (formula.top) assert.match(rendered, /<mfrac>/);
      if (formula.power || formula.compound) assert.match(rendered, /<msup>/);
    }
    if (lesson.chart) assert.match(data.visualGraph(lesson.chart), /<svg[^>]+role="img"/);
  }
  assert.equal(data.formatLessonMath('Qd = Qs; (1+r)^(mt)'), 'Q<sub>d</sub> = Q<sub>s</sub>; (1+r)<sup>mt</sup>');
});
