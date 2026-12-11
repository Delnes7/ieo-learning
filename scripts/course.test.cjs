const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const scripts = ["practice","course","day02-handout","day02-homework","day03-handout","day03-assessments","day04-handout","day04-assessments","day05-handout","day05-assessments","day06-handout","day06-assessments","lesson-packs","packs-micro","packs-macro","packs-finance","packs-review"];
const source = scripts.map(name=>readFileSync(path.join(__dirname,`../docs/assets/${name}.js`),"utf8")).join("\n");
const course = vm.runInNewContext(source + "\n({calendar,lessonPacks,packAssessments,videoAssignments,assessmentKey})",{window:{}});

test("Every scheduled day has usable material and all assessments have valid items", () => {
  assert.equal(course.calendar.length,22);
  for (let id=2; id<=22; id++) {
    const pack = course.lessonPacks[id];
    assert.ok(pack && pack.goals.length >= 3 && pack.sections.length >= 2 && pack.teacher.length >= 2,id);
    if (course.calendar[id-1][2] === "自学") assert.ok(course.videoAssignments[id]?.[1].startsWith("https:"),id);
    const groups = course.packAssessments(id);
    const seen = new Set();
    for (const key of Object.keys(groups)) {
      const group = groups[key];
      assert.ok(group.questions.length && group.time && group.name,`${id}/${key}`);
      for (const question of group.questions) {
        assert.ok(question.en && question.zh && question.explanation,`${id}/${key}`);
        assert.ok(question.answer >= 0 && question.answer < 4,`${id}/${key}`);
        assert.equal(new Set(question.options.map(option=>option.join("|"))).size,4,`${id}/${key}`);
        assert.ok(!seen.has(question.en),`Repeated in lesson ${id}: ${question.en}`);
        seen.add(question.en);
      }
    }
    if (id < 22) assert.equal((groups[course.assessmentKey(id,"homework")]).questions.length,10,id);
  }
  const day02 = course.packAssessments(2);
  assert.equal(day02.practice_yed_xed.questions.map(q=>q.answer).join(','),'0,1,2,3,0');
  assert.equal(day02.homework_yed_xed.questions.map(q=>q.answer).join(','),'2,0,3,1,2,0,1,3,2,0');
  assert.equal(day02.homework_yed_xed.questions[3].tableHeaders.join(','),'Product 商品,YED,PED');
  assert.equal(day02.homework_yed_xed.questions[4].figure,'day02-q05.png');
  assert.ok(!Object.keys(day02).includes('homework') && day02.homework.questions.length===10);
  const day03 = course.packAssessments(3);
  assert.deepEqual(Object.keys(day03),['warmup_elasticity','practice_pes_equilibrium','homework_pes_equilibrium']);
  assert.equal(day03.warmup_elasticity.questions.map(q=>q.answer).join(','),'2,0,1,3,2,0,3');
  assert.equal(day03.practice_pes_equilibrium.questions.map(q=>q.answer).join(','),'1,2,0,3,1');
  assert.equal(day03.homework_pes_equilibrium.questions.map(q=>q.answer).join(','),'1,2,3,0,2,1,3,0,2,1');
  assert.ok(day03.warmup.questions.length && day03.practice.questions.length && day03.homework.questions.length);
  assert.equal(day03.homework_pes_equilibrium.questions.filter(q=>q.figure).length,2);
  assert.equal(day03.homework_pes_equilibrium.questions.filter(q=>q.dataTable).length,2);
  const day04 = course.packAssessments(4);
  assert.deepEqual(Object.keys(day04),['warmup_pes_market','practice_surplus_full','homework_surplus']);
  assert.equal(day04.warmup_pes_market.questions.map(q=>q.answer).join(','),'1,2,0,3,1,2,0');
  assert.equal(day04.practice_surplus_full.questions.map(q=>q.answer).join(','),'1,2,0,3,1');
  assert.equal(day04.practice_surplus_full.questions[0].options[1][0],'$25');
  assert.equal(day04.practice_surplus.questions.map(q=>q.answer).join(','),'0,1,2,3,0');
  assert.deepEqual(Array.from(day04.practice_surplus.questions[3].options[3]),['Rises','增加']);
  assert.equal(day04.homework_surplus.questions.map(q=>q.answer).join(','),'2,0,3,1,2,0,3,1,2,0');
  assert.ok(day04.warmup.questions.length && day04.practice.questions.length && day04.homework.questions.length);
  const day06 = course.packAssessments(6);
  assert.deepEqual(Object.keys(day06),['warmup_surplus_policy','practice_externalities','homework_externalities']);
  assert.equal(day06.warmup_surplus_policy.questions.map(q=>q.answer).join(','),'1,2,0,3,1,2,0');
  assert.equal(day06.practice_externalities.questions.map(q=>q.answer).join(','),'0,2,1,3,0');
  assert.equal(day06.homework_externalities.questions.map(q=>q.answer).join(','),'2,0,3,1,2,0,3,1,2,0');
  assert.equal(day06.warmup_surplus_policy.questions[0].figure,'day06-pretest.png');
  assert.equal(day06.homework_externalities.questions[2].figure,'day06-homework.png');
  const day05 = course.packAssessments(5);
  assert.deepEqual(Object.keys(day05),['warmup_targeted','practice_intervention','homework_intervention']);
  assert.equal(day05.warmup_targeted.questions.map(q=>q.answer).join(','),'1,2,0,3,1,2,0');
  assert.equal(day05.warmup_targeted.questions[0].figure,'day05-targeted-market.png');
  assert.equal(day05.warmup_targeted.questions[1].figure,'day05-targeted-market.png');
  assert.equal(day05.warmup_welfare.questions.map(q=>q.answer).join(','),'0,1,2,3,0,1,2');
  assert.equal(day05.practice_intervention.questions.map(q=>q.answer).join(','),'1,2,0,3,1');
  assert.equal(day05.homework_intervention.questions.map(q=>q.answer).join(','),'2,0,1,3,0,2,1,3,2,0');
  assert.equal(day05.warmup_welfare.questions[2].figure,'day05-pretest-q03.png');
  assert.equal(day05.homework_intervention.questions[3].figure,'day05-homework-q04.png');
  assert.ok(day05.warmup.questions.length && day05.practice.questions.length && day05.homework.questions.length);
  assert.equal(course.packAssessments(20).practice.questions.length,30);
  assert.equal(course.packAssessments(20).practice.timer,45);
  assert.equal(course.packAssessments(21).practice.questions.length,16);
});
