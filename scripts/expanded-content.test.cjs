const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),test=require('node:test');
const {marked}=require('./vendor/marked.cjs');
const root=path.join(__dirname,'../materials/expanded-lessons'),ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../docs/assets/expanded-handouts.js'),'utf8')+';this.data=expandedHandouts',ctx);
const clean=s=>s.replace(/<[^>]*>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCharCode(parseInt(n,16))).replace(/\s+/g,'');
test('All 21 expanded handouts retain source headings, narrative, tables, figures and application questions',()=>{
 let imageCount=0,formulaCount=0;
 for(let id=1;id<=21;id++){
  const n=String(id).padStart(2,'0'),original=fs.readFileSync(path.join(root,`Day_${n}_Handout.md`),'utf8');
  const beforeQuiz=original.replace(/^### 应用选择题 Application MCQ[\s\S]*?<!-- IEO_QUIZ:[^ ]+ -->/m,'');
  const item=ctx.data[id],html=item.sections.map(s=>s.html).join(''),plain=clean(html);
  const headings=[...original.matchAll(/^#{1,2} (.+)$/gm)].map(x=>x[1]);
  assert.deepEqual(Array.from(item.sections,s=>s.title),headings,`day ${id}: headings`);
  const imageNames=[...original.matchAll(/!\[[^\]]*\]\(\.\.\/assets\/([^ )]+\.svg)\)/g)].map(x=>x[1]);
  for(const image of imageNames){assert.ok(html.includes(`assets/expanded/${image}`),image);assert.ok(fs.existsSync(path.join(__dirname,'../docs/assets/expanded',image)),image);}imageCount+=imageNames.length;
  const formulas=[...original.matchAll(/\$\$[\s\S]*?\$\$/g)].length;assert.equal((html.match(/class="katex-display"/g)||[]).length,formulas,`day ${id}: math`);formulaCount+=formulas;
  const tokens=marked.lexer(beforeQuiz);for(const token of tokens){
   if(token.type==='paragraph'&&!token.text.includes('$')&&!token.text.includes('![')){
    const expected=clean(marked.parseInline(token.text));if(expected.length>4)assert.ok(plain.includes(expected),`day ${id}: ${token.text.slice(0,35)}`);
   }
   if(token.type==='table')for(const cell of [...token.header,...token.rows.flat()]){const expected=clean(marked.parseInline(cell.text));if(expected)assert.ok(plain.includes(expected),`day ${id}: table cell ${cell.text}`);}
  }
  assert.ok(original.includes(item.quiz.question_zh),`day ${id}: application question`);
  assert.ok(original.includes(item.quiz.question_en),`day ${id}: English question`);
  for(const option of item.quiz.options){assert.ok(original.includes(option.en),`day ${id}: option ${option.id}`);if(option.zh)assert.ok(original.includes(option.zh),`day ${id}: option ${option.id} translation`);}
  assert.equal((html.match(/data-expanded-quiz=/g)||[]).length,1,`day ${id}: quiz`);
  assert.equal((html.match(/data-expanded-lab=/g)||[]).length,id===1?2:1,`day ${id}: labs`);
 }
 assert.equal(imageCount,45);assert.equal(formulaCount,26);
});
