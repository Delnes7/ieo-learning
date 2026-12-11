const lessonPacks = {};
const assessmentCache = new Map();
const paired = text => text.trim().split("~").map(part => part.trim());
const lines = text => text.trim().split("\n").map(line => line.trim()).filter(Boolean);

function readPackQuestion(id,line) {
  const [question,correct,wrong1,wrong2,wrong3,explanation,hint] = line.split("|").map(paired);
  return {en:question[0],zh:question[1],options:[correct,wrong1,wrong2,wrong3],answer:0,
    explanation:explanation.join(" / "),hint:hint?.[1] || "先用本课的定义或公式排除一个选项。",source:id};
}

function registerPack(id,lesson,questions) {
  const [goal,terms,teacher,...blocks] = lesson.trim().split(/\n\s*\n/);
  const bank = lines(questions).map(line=>readPackQuestion(id,line));
  lessonPacks[id] = {
    id,goals:lines(goal).map(paired),terms:lines(terms).map(paired),teacher:lines(teacher).map(paired),
    sections:blocks.map(block => {const [title,...body] = lines(block).map(paired); return {title,body};}),bank
  };
}

const videoAssignments = {
  7:["EconplusDal · Marginal and Average Cost Curves","https://www.youtube.com/watch?v=NCHQCLiZp-4","先根据讲义写出固定成本与可变成本，再用视频复习平均成本与边际成本。"],
  8:["EconplusDal · Economies and Diseconomies of Scale","https://www.youtube.com/watch?v=fXSL39eKksA","记录两种内部规模经济及一种规模不经济。"],
  14:["EconplusDal · Macroeconomics Year 1","https://www.econplusdal.com/videos/","在宏观课程中选 Fiscal Policy 与 Monetary Policy，分别写出一种政策工具。"],
  15:["Khan Academy · Balancing a budget","https://www.khanacademy.org/college-careers-more/financial-literacy/xa6995ea67a8e9fdd%3Abudgeting-and-saving/xa6995ea67a8e9fdd%3Abudgeting/v/balancing-a-budget-fin-lit","记录一个收入减少时调整预算的方法。"],
  21:["EconplusDal · Demand/Supply, Elasticity and Price Control Diagrams","https://www.econplusdal.com/videos/#diagram-videos","按今天错题选一段对应图像视频，再合上视频重画。"]
};

function rotateQuestion(question,position) {
  const shift = (question.source * 3 + position * 7) % 4;
  return {...question,options:[...question.options.slice(shift),...question.options.slice(0,shift)],answer:((question.answer ?? 0)-shift+4)%4};
}

const revisedAssessmentKeys = {
  2:{practice:"practice_yed_xed",homework:"homework_yed_xed"},
  3:{warmup:"warmup_elasticity",practice:"practice_pes_equilibrium",homework:"homework_pes_equilibrium"},
  4:{warmup:"warmup_pes_market",practice:"practice_surplus_full",homework:"homework_surplus"},
  5:{warmup:"warmup_targeted",practice:"practice_intervention",homework:"homework_intervention"},
  6:{warmup:"warmup_surplus_policy",practice:"practice_externalities",homework:"homework_externalities"}
};

function assessmentKey(id,key) {
  const keys = revisedAssessmentKeys[id];
  return keys && Object.hasOwn(keys,key) ? keys[key] : key;
}

function packAssessments(id) {
  if (assessmentCache.has(id)) return assessmentCache.get(id);
  const {bank,assessment} = lessonPacks[id];
  const baseReview = lessonPacks[id-1]?.bank ?? bank;
  const earlierReview = lessonPacks[Math.max(2,id-2)]?.bank ?? bank;
  const priorWarmup = id===2 ? initialPackWarmup : [
    baseReview[0],baseReview[1],earlierReview[2] ?? earlierReview[0]
  ];
  const previousDayOne = [...quizzes.homework.questions,...quizzes.practice.questions].map(question => ({...question,source:1}));
  const spiral = [...(lessonPacks[id-1]?.bank.slice(3) ?? previousDayOne),...previousDayOne];
  const groups = assessment ?? {
    warmup:priorWarmup,
    practice:bank.slice(0,5),
    homework:[...bank.slice(5),...spiral].slice(0,10)
  };
  const result = Object.fromEntries(Object.entries(groups).map(([key,questions])=>{
    const names = {warmup:["课前测","Pre-class check","5–8 分钟"],practice:[calendar[id-1][2]==="自学"?"自学练习":"课堂练习","Practice","10–15 分钟"],homework:["课后作业","Homework","15–20 分钟"]};
    if (id===20 && key==="practice") names.practice = ["原创计时练习","Original timed practice","45 分钟（自编练习）"];
    if (id===21 && key==="practice") names.practice = ["计时复盘模拟","Timed review practice","25 分钟"];
    if (id===22) {
      names.warmup = ["赛前热身（可选）","Optional warm-up","5 分钟"];
      names.practice = ["比赛流程自检","Exam-day check","5 分钟"];
      names.homework = ["赛后复盘","Post-exam reflection","5 分钟"];
    }
    const [name,en,time] = names[key];
    return [key,{name,en,time,questions:questions.map(rotateQuestion),timer:key==="practice"?({20:45,21:25}[id]??0):0,
      intro:key==="warmup"?"先闭卷完成，标出不确定的题。":key==="homework"?"独立作答。订正时写出用到的概念、公式或判断依据。":id===20?"这是一组网站原有的自编计时练习，并非官方或全真试卷；实际考试规则以通知为准。":"先完成整组再查看解析。"}];
  }));
  const revised = revisedAssessmentKeys[id];
  if (revised) {
    for (const key of Object.keys(revised)) {
      Object.defineProperty(result,key,{value:{...result[key],name:result[key].name+"（旧版）"},enumerable:false});
    }
    if (revised.warmup) result[revised.warmup] = {
      name:"课前测",en:"Pretest",time:"10 分钟",
      intro:id===6 ? "剩余、无谓损失与政府干预 · 7 道单项选择题。" : id===3 ? "PED / YED / XED · 使用初始值法计算百分比变化。" : "每题选择一个答案。",
      questions:{3:day03Pretest,4:day04Pretest,5:day05Pretest,6:day06Pretest}[id]
    };
    const quickCheck = {2:day02Questions,3:day03Questions,4:day04Questions,5:day05Questions,6:day06Questions}[id];
    result[revised.practice] = {
      name:"自学练习",en:"Quick Check",time:"5 道单项选择题",
      intro:id===2 ? "独立完成以下5道自编题再提交；不替代今天的正式作业。" : "独立完成以下5道题再提交。",
      questions:quickCheck.map(([en,zh,options,answer,explanation])=>({source:id,en,zh,options,answer,explanation}))
    };
    result[revised.homework] = {
      name:"课后作业",en:"Homework",time:id>=4 ? "20 分钟" : "15–20 分钟",
      intro:{
        2:"需求弹性综合练习 · 10 道单项选择题。使用初始值法，除非题目另有说明。",
        3:"PES / Market Equilibrium · 使用初始值法计算百分比变化。",
        4:"每题选择一个答案。",
        5:"Choose ONE answer for each question. 每题选择唯一正确答案。",
        6:"Externalities & Market Failure · 外部性与市场失灵 · 10 道单项选择题。"
      }[id],
      questions:{2:day02Homework,3:day03Homework,4:day04Homework,5:day05Homework,6:day06Homework}[id]
    };
  }
  if (id===5) Object.defineProperty(result,"warmup_welfare",{value:{
    ...result[revised.warmup],name:"课前测（旧版综合题）",questions:day05PreviousPretest
  }});
  if (id===4) Object.defineProperty(result,"practice_surplus",{value:{
    ...result[revised.practice],name:"自学练习（旧讲义）",
    questions:day04PreviousQuestions.map(([en,zh,options,answer],index)=>({
      source:id,en,zh,options,answer,explanation:day04PreviousExplanations[index]
    }))
  }});
  assessmentCache.set(id,result);
  return result;
}

function practiceQuestion(source,key) { return lessonPacks[source].bank[key]; }

const initialPackWarmup = [
  {source:1,en:"What does demand elasticity measure?",zh:"需求弹性度量的是什么？",options:[["Responsiveness","反应程度"],["A price level","单一价格水平"],["Total cost","总成本"],["Units of currency","货币单位"]],explanation:"弹性是百分比变化之比，度量反应程度。",hint:"想想价格、收入与购买量的关系。"},
  {source:1,en:"Which change moves along an unchanged demand curve?",zh:"哪项变化引起沿原需求曲线移动？",options:[["Its own price","商品自身价格"],["Income","收入"],["Tastes","偏好"],["Population","人口"]],explanation:"商品自身价格变化引起需求量变动。",hint:"检查改变的是横纵轴变量还是背景条件。"},
  {source:1,en:"Quantity falls 10% after a 5% own-price rise. What is signed PED?",zh:"自身价格上升 5%，需求量下降 10%，带符号的 PED 是多少？",options:[["−2",""],["2",""],["−0.5",""],["0.5",""]],explanation:"PED = −10% ÷ 5% = −2。",hint:"需求量的变化率放在分子。"}
];
