// Rebuild the browser-ready source from the preserved Markdown and SVG files.
// Set MARKED_MODULE to a CommonJS-compatible marked installation if necessary.
const fs = require('node:fs');
const path = require('node:path');
const {marked} = require(process.env.MARKED_MODULE || 'marked');
const root = path.join(__dirname,'../materials/source-handouts');
const output = path.join(__dirname,'../docs/assets/source-handouts.js');
const entries = {};
const days = fs.readdirSync(root).map(name=>name.match(/^Day_(\d+)_Handout\.md$/))
  .filter(Boolean).map(match=>Number(match[1])).sort((a,b)=>a-b);
for (const day of days) {
  const n=String(day).padStart(2,'0');
  const text=fs.readFileSync(path.join(root,`Day_${n}_Handout.md`),'utf8');
  const header=text.match(/^# Day \d+ — (.+)\n## (.+)\n([^\n]+)/);
  if (!header) throw Error(`Unexpected header for day ${n}`);
  const parts=text.slice(header[0].length).trim().split(/^### /m).filter(Boolean);
  const sections=parts.map((part,i)=>{
    const pos=part.indexOf('\n');
    const title=part.slice(0,pos).trim();
    let html=marked.parse(part.slice(pos+1));
    html=html.replace(/<img src="(Day_\d+_diagram\.svg)" alt="([^"]*)">/g,(_,name,alt)=>{
      const svg=fs.readFileSync(path.join(root,name),'utf8').trim();
      if (/<(?:script|foreignObject|image)\b|\son\w+\s*=|(?:href|src)\s*=|<!DOCTYPE/i.test(svg)) throw Error(`Unsafe SVG: ${name}`);
      return `<figure class="source-figure">${svg}<figcaption>${alt}</figcaption></figure>`;
    });
    if (html.includes('<img ')) throw Error(`Unexpected image in day ${n}`);
    return {id:`source-${day}-${i+1}`,title,html};
  });
  entries[day]={en:header[1],zh:header[2],meta:header[3],sections};
}
const answers=fs.readFileSync(path.join(root,'Teacher_Quick_Check_Answers.md'),'utf8').split(/^## Day /m).slice(1);
for(const block of answers){const day=Number(block.slice(0,2));entries[day].teacherAnswers=marked.parse(block.slice(block.indexOf('\n')+1));}
if(Object.values(entries).some(item=>!item.teacherAnswers))throw Error('Missing teacher answers');
fs.writeFileSync(output,`// Generated from materials/source-handouts; do not edit by hand.\nconst sourceHandouts = ${JSON.stringify(entries,null,2)};\n`);
console.log(`Imported ${days.length} complete handouts and teacher answer sets.`);
