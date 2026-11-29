const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const scripts = ["practice","course","lesson-packs","packs-micro","packs-macro","packs-finance","packs-review"];
const source = scripts.map(name=>readFileSync(path.join(__dirname,`../docs/assets/${name}.js`),"utf8")).join("\n");
const course = vm.runInNewContext(source + "\n({calendar,lessonPacks,packAssessments,videoAssignments})",{window:{}});

test("Every scheduled day has usable material and all assessments have valid items", () => {
  assert.equal(course.calendar.length,22);
  for (let id=2; id<=22; id++) {
    const pack = course.lessonPacks[id];
    assert.ok(pack && pack.goals.length >= 3 && pack.sections.length >= 2 && pack.teacher.length >= 2,id);
    if (course.calendar[id-1][2] === "自学") assert.ok(course.videoAssignments[id]?.[1].startsWith("https:"),id);
    const groups = course.packAssessments(id);
    const seen = new Set();
    for (const key of ["warmup","practice","homework"]) {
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
    if (id < 22) assert.equal(groups.homework.questions.length,10,id);
  }
  assert.equal(course.packAssessments(20).practice.questions.length,30);
  assert.equal(course.packAssessments(20).practice.timer,45);
  assert.equal(course.packAssessments(21).practice.questions.length,16);
});
