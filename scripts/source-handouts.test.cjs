const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const root=path.join(__dirname,'../materials/source-handouts');
const context={};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../docs/assets/source-handouts.js'),'utf8')+'\nthis.handouts=sourceHandouts',context);
const normal=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,'');
test('Imported handouts retain the provided section text, figures, questions and teacher answers',()=>{
 for(let day=1;day<=21;day++){
  const n=String(day).padStart(2,'0'), source=fs.readFileSync(path.join(root,`Day_${n}_Handout.md`),'utf8');
  const pieces=source.split(/^### /m).slice(1), handout=context.handouts[day];
  assert.equal(handout.sections.length,pieces.length,`day ${n}`);
  pieces.forEach((piece,i)=>{
   const [heading,...lines]=piece.split('\n'), section=handout.sections[i];
   assert.equal(section.title,heading.trim(),`day ${n} section ${i}`);
   const text=normal(section.html.replace(/<\/?[A-Za-z][^>]*>/g,''));
   for(let line of lines){
    line=line.trim();if(!line)continue;
    if(line.startsWith('![')){const caption=line.match(/^!\[(.*?)\]/)?.[1];assert.ok(section.html.includes('<svg') && text.includes(normal(caption)),`day ${n} figure`);continue;}
    line=line.replace(/^\d+\.\s*/, '').replace(/\*\*/g,'');
    assert.ok(text.includes(normal(line)),`day ${n}: missing ${line.slice(0,35)}`);
   }
  });
  assert.ok(handout.teacherAnswers.includes('<li>'),`day ${n} answers`);
 }
});
