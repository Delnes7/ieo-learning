const test=require('node:test'),assert=require('node:assert/strict');
const m=require('../docs/assets/expanded-models.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('Supplied interaction examples: demand, elasticity, market, surplus, policy and externalities',()=>{
 let r=m.ped({p1:20,p2:25,q1:100,q2:60});close(r.ped,-1.6);close(r.tr1,2000);close(r.tr2,1500);assert.equal(m.ped({p1:0,p2:25,q1:100,q2:60}),null);assert.equal(m.ped({p1:20,p2:20,q1:100,q2:60}).ped,null);
 for(const p of [6,10,18])close(m.revenue({p,e:1}).tr,1000);for(const e of [.5,1,2])close(m.revenue({p:10,e}).q,100);
 close(m.elastic({x1:5000,x2:6000,q1:20,q2:26}).value,1.5);close(m.elastic({x1:100,x2:125,q1:100,q2:110}).value,.4);close(m.elastic({x1:100,x2:80,q1:100,q2:130}).value,-1.5);
 const base={d:0,s:0,p:15,p1:20,p2:25,q1:100,q2:110};r=m.market(base);close(r.pe,20);close(r.qe,60);close(r.qd,70);close(r.qs,50);close(r.pes,.4);r=m.market({...base,d:20,s:-20});close(r.pe,30);close(r.qe,60);
 r=m.surplus({a:60,b:0});close(r.q,30);close(r.p,30);close(r.cs,450);close(r.ps,450);r=m.surplus({a:80,b:20});close(r.cs,450);close(r.ps,450);
 r=m.policy({mode:'tax',amount:4,price:15});close(r.pc,22);close(r.pp,18);close(r.q,56);close(r.fiscal,224);r=m.policy({mode:'subsidy',amount:4,price:15});close(r.pc,18);close(r.pp,22);close(r.q,64);close(r.fiscal,256);assert.equal(m.policy({mode:'ceiling',amount:0,price:15}).gap,20);assert.equal(m.policy({mode:'ceiling',amount:0,price:25}).binding,false);
 for(const mode of ['production','consumption']){r=m.external({mode,c:16});close(r.qs,mode==='production'?40:60);close(r.dwl,80);}assert.equal(m.external({mode:'production',c:0}).qs,50);
});
test('Supplied interaction examples: costs, growth, employment and personal finance',()=>{
 let r=m.cost({fc:10,price:12,q0:0,q1:1,q2:2,q3:3,q4:4,vc0:0,vc1:5,vc2:11,vc3:20,vc4:34});assert.deepEqual(r.rows.map(x=>x.profit),[-10,-3,3,6,4]);assert.deepEqual(r.best,[3]);assert.equal(r.rows[0].ac,null);
 r=m.scale({q1:1000,q2:2000,c1:20000,c2:34000});close(r.ac1,20);close(r.ac2,17);close(r.change,-15);close(m.scale({q1:1,q2:2,c1:100,c2:250}).change,25);
 r=m.gdp({c:500,i:150,g:200,x:100,m:120,nf:-20,base:10,now:12,q:110});close(r.gdp,830);close(r.gnp,810);close(r.nominal,1320);close(r.real,1100);close(r.deflator,120);
 r=m.adas({d:0,s:0,potential:60});close(r.y,50);close(r.p,50);close(r.gap,-10);r=m.adas({d:16,s:0,potential:50});close(r.y,60);close(r.p,58);r=m.adas({d:0,s:16,potential:50});close(r.y,40);close(r.p,58);
 r=m.growth({a:1000,b:1030,pop1:100,pop2:105,potential:1000});close(r.percapita,(1030/105/10-1)*100);close(m.growth({a:800,b:840,pop1:1,pop2:1,potential:1000}).growth,5);close(m.growth({a:800,b:920,pop1:1,pop2:1,potential:1000}).gap,-8);
 let u={e:900,u:100,inactive:200,move:20,action:'none'};close(m.unemployment(u).rate,10);close(m.unemployment({...u,action:'exit'}).rate,80/980*100);close(m.unemployment({...u,action:'employed'}).rate,8);
 r=m.inflation({base:200,prior:220,current:231});close(r.priorCPI,110);close(r.currentCPI,115.5);close(r.inflation,5);assert.equal(m.inflation({base:0,prior:220,current:231}),null);
 r=m.budget({income:1200,expenses:950,target:300,assets:3500,debt:1000,cash:500,repay:100});close(r.balance,250);close(r.targetGap,-50);close(r.net,2500);close(r.netAfter,2500);
 r=m.interest({principal:1000,rate:5,years:2,frequency:1,inflation:5});close(r.simple,1100);close(r.compound,1102.5);close(m.interest({principal:2000,rate:6,years:1,frequency:2,inflation:0}).compound,2121.8);close(m.interest({principal:1000,rate:3,years:1,frequency:1,inflation:5}).realReturn,(1.03/1.05-1)*100);
 r=m.loans({pa:1200,ma:105,na:12,fa:0,pb:1200,mb:60,nb:24,fb:0,income:1800,essential:1300,existing:200});close(r.costA,60);close(r.costB,240);r=m.loans({pa:1200,ma:350,na:12,fa:30,pb:1200,mb:60,nb:24,fb:0,income:1800,essential:1300,existing:200});close(r.balanceA,-50);
 r=m.pacing({questions:40,minutes:60,oldRate:3,newRate:5});close(r.seconds,90);close(r.points,2);
});
test('Remaining supplied review, policy and CPI cases',()=>{
 let r=m.inflationBasket({q1:1,b1:100,o1:110,n1:115.5,q2:2,b2:50,o2:55,n2:57.75});close(r.base,200);close(r.priorCPI,110);close(r.currentCPI,115.5);close(r.inflation,5);
 r=m.inflation({base:100,prior:108,current:111.24});close(r.previousInflation,8);close(r.inflation,3);
 assert.equal(m.policyScenario({scenario:'demand',choice:'spending'}).direction,'AD 右移');assert.equal(m.policyScenario({scenario:'cost',choice:'rate'}).direction,'AD 左移');assert.equal(m.policyScenario({scenario:'skills',choice:'training'}).direction,'改善技能匹配');
 let market=m.market({d:20,s:-20,p:20,p1:20,p2:25,q1:100,q2:110});assert.ok(market.pe>20);close(m.taxBurden({tax:5,consumer:3}),2);assert.equal(m.socialTrade({msc:50,msb:40}),false);
 close(m.gdp({c:300,i:100,g:150,x:60,m:80,nf:0,base:10,now:10,q:1}).gdp,530);close(m.purchasingPower({nominal:4,inflation:5}),(1.04/1.05-1)*100);close(m.interest({principal:1000,rate:5,years:2,frequency:1,inflation:0}).compound,1102.5);
 close(m.budget({income:2000,expenses:1700,target:0,assets:5000,debt:1200,cash:2000,repay:0}).net,3800);assert.equal(m.ped({p1:100,p2:110,q1:100,q2:95}).classification,'缺乏弹性');assert.ok(m.adas({d:8,s:0,potential:50}).y>50);
});
test('Undefined and invalid inputs never produce misleading classifications or non-finite outputs',()=>{
 assert.equal(m.ped({p1:20,p2:25,q1:100,q2:100}).classification,'完全无弹性');
 assert.equal(m.elastic({x1:10,x2:10,q1:10,q2:12}).value,null);
 assert.equal(m.market({d:21,s:0,p:15,p1:20,p2:25,q1:100,q2:110}),null);
 assert.equal(m.surplus({a:40,b:40}),null);
 assert.equal(m.unemployment({e:0,u:0,inactive:100,move:0,action:'none'}).rate,null);
 assert.equal(m.budget({income:100,expenses:50,target:10,assets:1000,debt:500,cash:50,repay:60}),null);
 assert.equal(m.interest({principal:1000,rate:5,years:1.5,frequency:1,inflation:5}),null);
 assert.equal(m.purchasingPower({nominal:3,inflation:-100}),null);
 assert.equal(m.pacing({questions:0,minutes:60,oldRate:3,newRate:5}),null);
});
