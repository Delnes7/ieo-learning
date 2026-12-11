// Visibility is independent of graded work. Never queue or replay old heartbeats.
function createPresence(client, config, root) {
  const page = crypto.randomUUID();
  let revision = 0, session = null, info = null;
  let reporting = false, watching = false, suspended = false;
  let latest = new Map(), status = "loading", request = 0;
  const seenFormat = new Intl.DateTimeFormat("zh-CN", {
    year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"
  });

  // Use the already issued access token: awaiting a fresh session on pagehide
  // can stall when iPadOS suspends the browser. No token is written to storage.
  async function rpc(name, body, keepalive = false) {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try {
      const result = await fetch(config.url + "/rest/v1/rpc/" + name, {
        method:"POST", keepalive, signal:controller.signal, cache:"no-store",
        headers:{apikey:config.key,Authorization:"Bearer " + session.access_token,"Content-Type":"application/json"},
        body:JSON.stringify(body)
      });
      if (!result.ok) throw new Error("Presence unavailable");
      if (name !== "ieo_report_presence") return await result.json();
    } finally { clearTimeout(timeout); }
  }

  function report(visible) {
    if (!session?.access_token || !navigator.onLine) return;
    rpc("ieo_report_presence",{p_page:page,p_revision:++revision,p_visible:visible},!visible)
      .catch(()=>{}); // Next visible heartbeat retries. Expiry covers a missed pagehide.
  }

  function paint() {
    for (const box of root.querySelectorAll("[data-presence]")) {
      const row = latest.get(box.dataset.presence);
      const badge = box.querySelector("[data-online]");
      const state = status !== "ready" ? status : !row ? "empty" : row.online ? "online" : "offline";
      badge.dataset.online = state;
      badge.textContent = {loading:"正在检测",error:"状态未知",empty:"暂无记录",online:"在线",offline:"离线"}[state];
      box.querySelector("[data-seen]").textContent = row
        ? "最后在线 " + seenFormat.format(new Date(row.last_seen))
        : status === "error" ? "暂时无法获取在线状态" : status === "ready" ? "尚无在线记录" : "正在获取在线状态…";
    }
  }

  // Only request history for expanded cards. Never persist it on the device.
  const historyRequests = new WeakMap();
  const timeFormat = new Intl.DateTimeFormat("zh-CN",{
    month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"
  });
  function formatTime(value,estimated) {
    return (estimated ? "约 " : "") + timeFormat.format(new Date(value));
  }
  async function loadHistory(card) {
    const output = card.querySelector("[data-intervals]");
    const token = {};
    historyRequests.set(card,token);
    if (!watching) {
      output.textContent = "暂时无法读取记录，请联网后重试。";
      return;
    }
    const valid = ()=>watching && card.open && card.isConnected && historyRequests.get(card)===token;
    try {
      const rows = await rpc("ieo_presence_history",{p_student:card.dataset.history});
      if (!valid()) return;
      if (!rows.length) {
        output.textContent = "暂无记录。学生首次打开学习页后开始记录。";
        return;
      }
      const list = document.createElement("ol");
      for (const row of rows) {
        const item = document.createElement("li");
        const label = document.createElement("span");
        label.className = "presence-badge";
        label.dataset.state = row.online ? "online" : "offline";
        label.textContent = row.online ? "在线" : "离线";
        const period = document.createElement("span");
        const start = formatTime(row.started_at,row.estimated_start);
        const end = row.ended_at ? formatTime(row.ended_at,row.estimated_end) : "现在";
        const from = document.createElement("span");
        const to = document.createElement("span");
        from.textContent = start;
        to.textContent = "至 " + end;
        period.className = "presence-period";
        period.append(from," ",to);
        if (row.clipped) period.append("（仅显示近 72 小时）");
        item.append(label,period);
        list.append(item);
      }
      const scroll = output.scrollTop;
      output.replaceChildren(list);
      output.scrollTop = scroll;
    } catch {
      if (valid()) output.textContent = "暂时无法读取记录，稍后会自动重试。";
    }
  }
  root.addEventListener("toggle",event=>{
    const card = event.target;
    if (!card.matches?.("[data-history]")) return;
    if (card.open) loadHistory(card);
    else {
      historyRequests.delete(card);
      card.querySelector("[data-intervals]").textContent = "正在读取记录…";
    }
  },true);

  async function poll() {
    if (!watching) return;
    for (const card of root.querySelectorAll("[data-history][open]")) loadHistory(card);
    const id = ++request;
    try {
      const rows = await rpc("ieo_student_presence",{});
      if (id !== request) return;
      latest = new Map(rows.map(row=>[row.student_id,row]));
      status = "ready";
    } catch {
      if (id !== request) return;
      status = "error";
    }
    paint();
  }

  function update(next = info) {
    info = next;
    const active = Boolean(session?.access_token && session.user.id === info?.user?.id &&
      !suspended && !document.hidden && navigator.onLine);
    const student = active && info.isStudent;
    if (student !== reporting) {
      reporting = student;
      report(student);
    }
    const teacher = active && info.isTeacher && root.dataset.view === "teacher";
    if (teacher !== watching) {
      watching = teacher;
      request++;
      status = navigator.onLine ? "loading" : "error";
      if (watching) poll();
      else for (const card of root.querySelectorAll("[data-history][open]")) loadHistory(card);
    }
    if (info?.isTeacher && root.dataset.view === "teacher") {
      if (!navigator.onLine) status = "error";
      paint();
    }
  }

  client.auth.onAuthStateChange((_event,next)=>{
    if (session?.user.id !== next?.user.id) {
      if (reporting) report(false);
      reporting = watching = false;
      request++;
      latest.clear();
      status = "loading";
    }
    session = next;
    update();
  });
  document.addEventListener("visibilitychange",()=>update());
  window.addEventListener("pagehide",()=>{ suspended = true; update(); });
  window.addEventListener("pageshow",()=>{ suspended = false; update(); });
  window.addEventListener("offline",()=>update());
  window.addEventListener("online",()=>update());
  root.addEventListener("click",event=>{
    if (event.target.closest("#sync-now")) poll();
  });
  setInterval(()=>{ if (reporting && !document.hidden) report(true); },20000);
  setInterval(()=>{ if (watching && !document.hidden) poll(); },10000);
  return {update};
}
