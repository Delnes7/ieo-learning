const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname,"../docs/assets/study-sync.js"),"utf8");
const {studyFromEvents,canUseLesson} = vm.runInNewContext(source + "\n({studyFromEvents,canUseLesson})");
const quizzes = {practice:{questions:[{answer:2},{answer:1}]}};
function event(event_id,minute,kind,item,value) {
  return {
    event_id, lesson_id:1, kind, item,
    occurred_at:`2026-11-29T00:0${minute}:00Z`,
    checked:kind === "attempt" ? null : value,
    answers:kind === "attempt" ? value : null
  };
}

test("A delayed offline change cannot undo a later change on another device", () => {
  const result = studyFromEvents([
    event("new",4,"goal","1",false),
    event("other",2,"goal","4",true),
    event("old-offline",1,"goal","1",true)
  ],quizzes);
  assert.deepEqual(Array.from(result.state.goals),[4]);
});

test("A delayed first attempt is preserved without restoring questions since corrected", () => {
  const result = studyFromEvents([
    event("retake",4,"attempt","practice",[2,1]),
    event("earlier-offline",1,"attempt","practice",[0,1])
  ],quizzes);
  assert.equal(result.state.attempts.practice.id,"retake");
  assert.equal(result.state.attempts.practice.score,2);
  assert.equal(Object.keys(result.state.errors).length,0);
  assert.deepEqual(Array.from(result.submissions,entry => entry.score),[1,2]);
});

test("Only verified accounts and the matching lesson release can open a lesson", () => {
  const releases = [{student_id:"student",lesson_id:1,unlocked:true}];
  const student = {user:{id:"student"},isStudent:true,isTeacher:false,accessChecked:true,releases};
  assert.equal(canUseLesson({...student,user:null}),false);
  assert.equal(canUseLesson({...student,accessChecked:false}),false);
  assert.equal(canUseLesson({...student,releases:[]}),false);
  assert.equal(canUseLesson({...student,user:{id:"other"}}),false);
  assert.equal(canUseLesson(student,2),false);
  assert.equal(canUseLesson(student),true);
  assert.equal(canUseLesson({...student,isStudent:false,isTeacher:true,releases:[]}),true);
});
