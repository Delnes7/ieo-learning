const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const names=['practice','course','day02-handout','day02-homework','day03-handout','day03-assessments','day04-handout','day04-assessments','day05-handout','day05-assessments','day06-handout','day06-assessments','lesson-packs','packs-micro','packs-macro','packs-finance','packs-review','expanded-handouts','expanded-render','study-sync'];
const source=names.map(name=>fs.readFileSync(path.join(__dirname,`../docs/assets/${name}.js`),'utf8')).join('\n');
const api=vm.runInNewContext(source+'\n({quizzes,packAssessments,studyFromEvents,expandedHandouts})',{window:{}});
test('Expanded events decode independently without changing legacy quizzes or goal indices',()=>{
 for(const day of [1,2,20]){
  const groups=day===1?api.quizzes:api.packAssessments(day),correct=groups.expanded_application.questions[0].answer;
  assert.ok(!Object.keys(groups).includes('expanded_application'));
  const events=[{lesson_id:day,kind:'goal',item:'1',checked:true,occurred_at:'2026-01-01T00:00:00Z',event_id:'a'},{lesson_id:day,kind:'goal',item:'80',checked:true,occurred_at:'2026-01-01T00:00:01Z',event_id:'b'},{lesson_id:day,kind:'attempt',item:'expanded_application',answers:[correct],occurred_at:'2026-01-01T00:00:02Z',event_id:'c'}];
  const state=api.studyFromEvents(events,groups,day).state;
  assert.deepEqual(Array.from(state.goals),[1,80]);assert.equal(state.attempts.expanded_application.score,1);
 }
});
