const studyEventColumns = "student_id,event_id,lesson_id,kind,item,checked,answers,occurred_at,recorded_at";
const studyLesson = 1;

function emptyStudy() {
  return {goals:[], attempts:{}, drafts:{}, errors:{}, completed:false};
}

function compareStudyEvents(a,b) {
  return Date.parse(a.occurred_at) - Date.parse(b.occurred_at) || a.event_id.localeCompare(b.event_id);
}

function studyFromEvents(events, quizGroups) {
  const state = emptyStudy();
  const goals = new Set();
  const submissions = [];
  for (const event of [...events].sort(compareStudyEvents)) {
    if (event.lesson_id !== studyLesson) continue;
    if (event.kind === "goal") {
      if (event.checked) goals.add(Number(event.item));
      else goals.delete(Number(event.item));
    } else if (event.kind === "complete") {
      state.completed = event.checked;
    } else if (event.kind === "attempt" && Object.hasOwn(quizGroups,event.item)) {
      const group = quizGroups[event.item];
      if (!Array.isArray(event.answers) || event.answers.length !== group.questions.length) continue;
      let score = 0;
      group.questions.forEach((question,index) => {
        const id = `${event.item}-${index}`;
        const selected = event.answers[index];
        if (question.answer === selected) {
          score++;
          delete state.errors[id];
        } else {
          state.errors[id] = {key:event.item,index,selected};
        }
      });
      const attempt = {id:event.event_id,answers:event.answers,score,submittedAt:event.occurred_at};
      state.attempts[event.item] = attempt;
      submissions.push({...attempt,key:event.item});
    }
  }
  state.goals = [...goals].sort((a,b) => a-b);
  return {state,submissions};
}

function createStudySync(client, notify, options = {}) {
  const storage = options.storage ?? {
    get length() { return window.localStorage.length; },
    key(index) { return window.localStorage.key(index); },
    getItem(key) { return window.localStorage.getItem(key); },
    setItem(key,value) { window.localStorage.setItem(key,value); },
    removeItem(key) { window.localStorage.removeItem(key); }
  };
  const prefix = options.prefix ?? "ieo-study-v2";
  const isOnline = options.isOnline ?? (() => navigator.onLine);
  const clock = options.clock ?? (() => Date.now());
  const makeId = options.makeId ?? (() => crypto.randomUUID());
  let user = null;
  let account = null;
  let remote = [];
  let links = [];
  let status = client ? "loading" : "unavailable";
  let lastSync = null;
  let pendingRun = null;
  let rerun = false;
  let lastEventTime = 0;
  let usableStorage = true;
  const memory = new Map();

  const accountKey = (id,suffix) => `${prefix}:${id}:${suffix}`;
  function read(key,fallback) {
    if (memory.has(key)) return memory.get(key);
    try {
      const value = storage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      usableStorage = false;
      return fallback;
    }
  }
  function write(key,value) {
    try {
      storage.setItem(key,JSON.stringify(value));
      memory.delete(key);
    } catch {
      usableStorage = false;
      memory.set(key,value);
    }
  }
  function remove(key) {
    memory.delete(key);
    try { storage.removeItem(key); }
    catch { usableStorage = false; }
  }
  function queue(id) {
    const start = accountKey(id,"event:");
    const keys = new Set(memory.keys());
    try {
      for (let i=0; i<storage.length; i++) keys.add(storage.key(i));
    } catch { usableStorage = false; }
    return [...keys].filter(key => key?.startsWith(start)).map(key => read(key,null)).filter(Boolean);
  }
  function snapshot() {
    const queued = user ? queue(user.id) : [];
    const rows = new Map(remote.map(event => [event.event_id,event]));
    for (const event of queued) if (!rows.has(event.event_id)) rows.set(event.event_id,event);
    return {
      user, links, status, lastSync, usableStorage,
      events:[...rows.values()], queued:queued.length,
      isTeacher:Boolean(user && links.some(link => link.teacher_id === user.id)),
      isStudent:Boolean(user && links.some(link => link.student_id === user.id))
    };
  }
  function emit() { notify(snapshot()); }

  async function readAllEvents() {
    const events = [];
    const size = 500;
    for (let start=0; ; start+=size) {
      const {data,error} = await client.from("ieo_study_events").select(studyEventColumns)
        .order("recorded_at",{ascending:true}).order("event_id",{ascending:true})
        .range(start,start+size-1);
      if (error) throw error;
      events.push(...data);
      if (data.length < size) return events;
    }
  }

  function refresh() {
    if (!client || !account) return Promise.resolve();
    if (pendingRun) {
      rerun = true;
      return pendingRun;
    }
    if (!isOnline()) {
      status = "offline";
      emit();
      return Promise.resolve();
    }
    const current = account;
    const {id} = current;
    const run = async () => {
      status = "syncing";
      emit();
      try {
        const {data,error} = await client.from("ieo_teacher_students")
          .select("teacher_id,student_id,student_label");
        if (account !== current) return;
        if (error) throw error;
        links = data;
        const queued = queue(id);
        for (let start=0; start<queued.length && links.some(link => link.student_id === id); start+=100) {
          const {error:writeError} = await client.from("ieo_study_events").upsert(queued.slice(start,start+100),{
            onConflict:"student_id,event_id",ignoreDuplicates:true
          });
          if (account !== current) return;
          if (writeError) throw writeError;
        }
        const rows = await readAllEvents();
        if (account !== current) return;
        remote = rows;
        lastSync = new Date(clock()).toISOString();
        const visible = new Set(rows.map(event => event.event_id));
        for (const event of queued) {
          if (visible.has(event.event_id)) remove(accountKey(id,`event:${event.event_id}`));
        }
        const students = links.filter(link => link.teacher_id === id).map(link => link.student_id);
        const confidential = students.some(student => student !== id);
        if (!confidential) {
          write(accountKey(id,"snapshot"),{links,events:rows,lastSync});
        } else {
          remove(accountKey(id,"snapshot"));
        }
        status = "ready";
      } catch {
        if (account === current) status = isOnline() ? "error" : "offline";
      } finally {
        if (account === current) emit();
      }
    };
    pendingRun = run().finally(() => {
      pendingRun = null;
      if (rerun) {
        rerun = false;
        refresh();
      }
    });
    return pendingRun;
  }

  function setSession(nextUser) {
    if (user?.id === nextUser?.id && status !== "loading") return;
    user = nextUser;
    account = user ? {id:user.id} : null;
    const saved = user ? read(accountKey(user.id,"snapshot"),{}) : {};
    links = saved.links ?? [];
    remote = saved.events ?? [];
    lastSync = saved.lastSync ?? null;
    lastEventTime = 0;
    status = user ? "loading" : "guest";
    emit();
    refresh();
  }
  function record(kind,item,value) {
    if (!user || !links.some(link => link.student_id === user.id)) return;
    lastEventTime = Math.max(clock(),lastEventTime+1);
    const event = {student_id:user.id,event_id:makeId(),lesson_id:studyLesson,kind,item,
      checked:kind === "attempt" ? null : value,answers:kind === "attempt" ? value : null,
      occurred_at:new Date(lastEventTime).toISOString()};
    write(accountKey(user.id,`event:${event.event_id}`),event);
    emit();
    refresh();
  }

  return {
    snapshot, refresh, record,
    start() {
      if (!client) { emit(); return; }
      client.auth.onAuthStateChange((_name,session) => {
        // Supabase auth callbacks hold a lock. Run database reads after the callback returns.
        setTimeout(() => setSession(session?.user ?? null),0);
      });
    },
    signIn(email,password) { return client.auth.signInWithPassword({email,password}); },
    signOut() { return client.auth.signOut({scope:"local"}); },
    changePassword(password) { return client.auth.updateUser({password}); },
    readDrafts(id) { return read(accountKey(id,"drafts"),{}); },
    writeDrafts(id,drafts) { write(accountKey(id,"drafts"),drafts); }
  };
}
