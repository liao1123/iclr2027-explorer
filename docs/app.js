"use strict";

const PAGE = 50;
const STATUS_LABEL = { active: "有效投稿", withdrawn: "已撤稿", desk_rejected: "Desk Reject" };
const DECISION_STATUS = { Accept: "accept", "Conditional Accept": "conditional_accept", Reject: "reject" };

const state = {
  tags: new Set(),
  q: "",
  area: "",
  status: "accept",
  mode: "and",
  sort: "num",
  tagFilter: "",
};

let META = null;
let P = [];
let results = [];
let rendered = 0;
let lastCounts = null;
let lastGroupCounts = null;
const collapsed = new Set();
const absCache = new Map();
const lists = new Map();

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => n.toLocaleString("en-US");
const hue = (gi) => Math.round((gi * 360) / META.groups.length);
const isPinned = (i) => META.tags[i].zh.includes("（全部");
const paperUrl = (id, path = "forum") => `https://openreview.net/${path}?id=${encodeURIComponent(id)}`;

async function loadJSON(file) {
  const response = await fetch(`data/${file}?v=${META.version}`);
  if (!response.ok) throw new Error(`${file} (HTTP ${response.status})`);
  return response.json();
}

async function loadStatus(status) {
  // A status switch can finish before a previous request. Only render the current selection.
  lists.set(status, null);
  try {
    const files = META.lists[status] || [];
    const parts = await Promise.all(files.map((file) => loadJSON(`lists/${file}`)));
    const papers = parts.flat().map((r) => ({
      i: r[8], id: r[0], num: r[1], title: r[2], kw: r[3], area: r[4], status: r[5], tags: r[6], decision: r[7],
      // Exclude English words from umbrella labels so they cannot match every paper in a group.
      hay: (r[2] + " \u0001 " + r[3] + " \u0001 " +
        r[6].map((t) => META.tags[t].zh.replace(/[A-Za-z0-9]+/g, " ")).join(" \u0001 ")).toLowerCase(),
    }));
    if (papers.length !== META.counts[status] ||
        papers.some((p) => (DECISION_STATUS[p.decision] || META.statuses[p.status]) !== status)) {
      throw new Error("论文状态或数量与索引不符");
    }
    lists.set(status, papers);
  } catch (err) {
    lists.delete(status);
    if (state.status === status) {
      $("#count").textContent = "论文加载失败";
      $("#sentinel").innerHTML = '<button class="link" id="retry">重新加载</button>';
      $("#retry").onclick = () => update(false);
    }
    console.error(err);
    return;
  }
  if (state.status === status) update(false);
}

async function init() {
  META = await fetch("data/meta.json", { cache: "no-cache" }).then((r) => r.json());
  META.tagIndex = new Map(META.tags.map((t, i) => [t.id, i]));
  META.counts = { ...META.statusCounts };
  $("#stats").textContent = `共 ${fmt(META.total)} 篇 · ${META.groups.length} 个大类 · ${META.tags.length} 个细分标签`;
  if (META.snapshot) {
    for (const [decision, status] of Object.entries(DECISION_STATUS)) {
      META.counts[status] = META.decisionCounts[decision] || 0;
    }
    $("#stats").textContent += ` · 状态截至 ${META.snapshot.date}`;
    $("#snapshot").href = META.snapshot.url;
    $("#snapshot").textContent = `标题与评审结果快照（${META.snapshot.date}）`;
  } else {
    const first = $('input[value="accept"]');
    first.value = "active";
    first.nextElementSibling.textContent = STATUS_LABEL.active;
  }
  for (const input of $$('input[name="status"]')) {
    const label = input.closest("label");
    label.hidden = META.counts[input.value] === undefined;
    if (!label.hidden) label.querySelector(".n").textContent = fmt(META.counts[input.value]);
  }
  $("#status-options").disabled = false;
  $("#built").textContent = `${META.snapshot ? "，" : ""}页面生成于 ${META.built}`;
  $("#area").insertAdjacentHTML("beforeend",
    META.areas.map((a, i) => `<option value="${i}">${esc(a)}</option>`).join(""));

  setupControls();
  readHash();
  update(false);
  window.addEventListener("hashchange", () => { readHash(); update(false); });
}

const QUOTES = /[“”„‟「」『』]/g;

// Quoted text is one phrase; an unclosed quote runs to the end so phrases match while being typed.
function parseQuery(q) {
  const out = [];
  for (const m of q.toLowerCase().replace(QUOTES, '"').matchAll(/"([^"]*)(?:"|$)|([^\s"]+)/g)) {
    const t = (m[1] ?? m[2]).trim().replace(/\s+/g, " ");
    if (t) out.push({ t, phrase: m[1] !== undefined });
  }
  return out;
}
const tokenize = (q) => parseQuery(q).map((x) => x.t);

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
// Latin tokens must start at a word boundary ("rl" must not match "world", "rsi" not "adversarial");
// CJK text has no word boundaries, so CJK tokens match anywhere. Spaces and hyphens are interchangeable.
const tokenSource = (t) => (CJK.test(t[0]) ? "" : "(?<![a-z0-9])") +
  t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s-]+");
const matchers = (q) => tokenize(q).map((t) => new RegExp(tokenSource(t), "i"));
const looseWords = (q) => parseQuery(q).filter((x) => !x.phrase).map((x) => x.t);

function matchesArea(p) {
  return state.area === "" || p.area === Number(state.area);
}

function tagMatch(p) {
  if (!state.tags.size) return true;
  if (state.mode === "and") {
    for (const t of state.tags) if (!p.tags.includes(t)) return false;
    return true;
  }
  for (const t of state.tags) if (p.tags.includes(t)) return true;
  return false;
}

function sortResults() {
  const ms = matchers(state.q);
  const byNum = (a, b) => a.status - b.status || a.num - b.num;
  if (state.sort === "rel" && ms.length) {
    const loose = looseWords(state.q);
    const whole = loose.length > 1 ? new RegExp(tokenSource(loose.join(" ")), "i") : null;
    const score = (p) => ms.reduce((s, m) => s + (m.test(p.title) ? 2 : 1), 0) +
      (whole ? (whole.test(p.title) ? 10 : whole.test(p.hay) ? 5 : 0) : 0);
    for (const p of results) p._s = score(p);
    results.sort((a, b) => b._s - a._s || byNum(a, b));
  } else if (state.sort === "num_desc") {
    results.sort((a, b) => a.status - b.status || b.num - a.num);
  } else if (state.sort === "title") {
    results.sort((a, b) => a.title.localeCompare(b.title, "en"));
  } else {
    results.sort(byNum);
  }
}

function update(push = true) {
  if (push) writeHash();
  if (!lists.has(state.status)) loadStatus(state.status);
  P = lists.get(state.status);
  $("#export").disabled = !P;
  if (!P) {
    results = [];
    rendered = 0;
    for (const sel of ["#groups", "#overview", "#list", "#tag-suggest", "#search-hint", "#active-filters", "#sentinel"]) {
      $(sel).replaceChildren();
    }
    META.areas.forEach((name, i) => { $("#area").options[i + 1].textContent = name; });
    $("#count").textContent = "加载论文中…";
    return;
  }
  const ms = matchers(state.q);
  const base = P.filter((p) => ms.every((m) => m.test(p.hay)));
  const tagged = base.filter(tagMatch);
  const areaCounts = new Int32Array(META.areas.length);
  for (const p of tagged) areaCounts[p.area]++;
  const options = $("#area").options;
  META.areas.forEach((name, i) => { options[i + 1].textContent = `${name}（${fmt(areaCounts[i])}）`; });
  results = tagged.filter(matchesArea);
  sortResults();

  const src = state.mode === "and" ? results : base.filter(matchesArea);
  const counts = new Int32Array(META.tags.length);
  const groupCounts = new Int32Array(META.groups.length);
  const seen = new Int32Array(META.groups.length).fill(-1);
  for (const p of src) {
    for (const t of p.tags) {
      counts[t]++;
      const g = META.tags[t].g;
      if (seen[g] !== p.i) { seen[g] = p.i; groupCounts[g]++; }
    }
  }
  lastCounts = counts;
  lastGroupCounts = groupCounts;

  renderSidebar();
  renderActiveFilters();
  renderOverview();
  $("#count").textContent = `${fmt(results.length)} 篇`;
  $("#list").innerHTML = "";
  rendered = 0;
  renderMore();
}

const isUmbrella = (i) => isPinned(i) || Boolean(META.tags[i].children);
const byCount = (a, b) => lastCounts[b] - lastCounts[a] || META.tags[b].count - META.tags[a].count;

// One group's tags as rows: each umbrella tag followed by its indented sub-tags (which may live in
// another group), then the group's remaining tags under an "其他" label.
function groupLayout(gi) {
  const g = META.groups[gi];
  const rows = [];
  const placed = new Set();
  const umbrellas = g.tags.filter(isUmbrella);
  for (const u of umbrellas) {
    rows.push({ i: u, level: 0, umbrella: true });
    placed.add(u);
    for (const c of (META.tags[u].children || []).slice().sort(byCount)) {
      rows.push({ i: c, level: 1, foreign: META.tags[c].g !== gi });
      if (META.tags[c].g === gi) placed.add(c);
    }
  }
  const rest = g.tags.filter((i) => !placed.has(i)).sort(byCount);
  if (rest.length && umbrellas.some((u) => META.tags[u].children)) rows.push({ label: "其他" });
  for (const i of rest) rows.push({ i, level: 0 });
  return rows;
}

const groupShort = (gi) => META.groups[gi].zh.split(/与|、| \/ /)[0].trim();
const fromLabel = (i) => `<span class="from" title="属于「${esc(META.groups[META.tags[i].g].zh)}」大类">· ${esc(groupShort(META.tags[i].g))}</span>`;

function sidebarRow(r) {
  if (r.label) return `<li class="sublabel">${esc(r.label)}</li>`;
  const t = META.tags[r.i], n = lastCounts[r.i];
  const cls = ["tag", state.tags.has(r.i) && "on", !n && "zero", r.umbrella && "pinned"].filter(Boolean).join(" ");
  return `<li class="lvl${r.level}"><button class="${cls}" data-tag="${r.i}" title="${esc(t.en)}"><span class="name">${esc(t.zh)}${r.foreign ? fromLabel(r.i) : ""}</span><span class="n">${fmt(n)}</span></button></li>`;
}

function renderSidebar() {
  if (!P) return;
  const f = state.tagFilter.trim().toLowerCase();
  $("#groups").innerHTML = META.groups.map((g, gi) => {
    const rows = f
      ? g.tags.filter((i) => `${META.tags[i].zh} ${META.tags[i].en} ${META.tags[i].id}`.toLowerCase().includes(f))
          .sort(byCount).map((i) => ({ i, level: 0, umbrella: isUmbrella(i) }))
      : groupLayout(gi);
    if (!rows.length) return "";
    const open = f || !collapsed.has(g.id);
    return `<div class="group${open ? " open" : ""}" style="--hue:${hue(gi)}">
      <button class="ghead" data-group="${g.id}"><span class="caret"></span>${esc(g.zh)}<span class="muted en">${esc(g.en)}</span><span class="n">${fmt(lastGroupCounts[gi])}</span></button>
      <ul>${rows.map(sidebarRow).join("")}</ul></div>`;
  }).join("") || `<p class="muted" style="padding:12px">没有匹配的标签</p>`;
}

function renderActiveFilters() {
  const items = [];
  for (const i of state.tags) {
    items.push(`<button class="afilter" data-rm-tag="${i}" style="--hue:${hue(META.tags[i].g)}">${esc(META.tags[i].zh)}</button>`);
  }
  if (state.q) items.push(`<button class="afilter" data-rm="q">搜索：${esc(state.q)}</button>`);
  if (state.area !== "") items.push(`<button class="afilter" data-rm="area">${esc(META.areas[Number(state.area)])}</button>`);
  if (items.length > 1) items.push(`<button class="afilter clear" data-rm="all">清除全部</button>`);
  $("#active-filters").innerHTML = items.join("");

  const parts = parseQuery(state.q);
  const loose = parts.filter((x) => !x.phrase).map((x) => x.t);
  const phrases = parts.filter((x) => x.phrase).map((x) => `“${esc(x.t)}”`);
  $("#search-hint").innerHTML = loose.length > 1
    ? `按 ${loose.length} 个词分别匹配（需同时出现，顺序不限；按相关度排序时完整包含词组的排在前面）。` +
      `<button class="link" data-phrase>改为整体词组搜索 “${esc(loose.join(" "))}”</button>`
    : phrases.length ? `词组匹配：${phrases.join("、")}（空格与连字符视为相同）` : "";

  const ms = matchers(state.q);
  const matches = ms.length
    ? META.tags.map((t, i) => i).filter((i) => !state.tags.has(i) &&
        ms.every((m) => m.test(`${META.tags[i].zh} ${META.tags[i].en} ${META.tags[i].id}`)))
    : [];
  $("#tag-suggest").innerHTML = "";
  if (matches.length) {
    // Clicking a suggestion clears the text query and applies the chosen tag.
    const counts = new Int32Array(META.tags.length);
    for (const p of P) {
      if (!matchesArea(p) || (state.mode === "and" && !tagMatch(p))) continue;
      for (const t of p.tags) counts[t]++;
    }
    $("#tag-suggest").innerHTML =
      `<span class="muted">匹配的标签（点击改为按标签筛选）：</span>` + matches.slice(0, 10).map((i) =>
        `<button class="chip" data-suggest="${i}" style="--hue:${hue(META.tags[i].g)}" title="${esc(META.tags[i].en)}">${esc(META.tags[i].zh)} · ${fmt(counts[i])}</button>`
      ).join("");
  }
}

function renderOverview() {
  if (state.tags.size || state.q || results.length <= PAGE) { $("#overview").innerHTML = ""; return; }
  $("#overview").innerHTML = `<a class="trends-banner" href="trends.html"><strong>投稿规律</strong>
    <span>基于全部 ${fmt(META.statusCounts.active)} 篇有效投稿，查看关键词排行、研究方向和投稿时间线</span><span class="go">查看 →</span></a>` +
  META.groups.map((g, gi) => {
    const rows = groupLayout(gi);
    const max = Math.max(1, ...rows.filter((r) => r.i !== undefined && !r.umbrella).map((r) => lastCounts[r.i]));
    return `<div class="ocard" style="--hue:${hue(gi)}">
      <h3>${esc(g.zh)}<span class="n">${fmt(lastGroupCounts[gi])} 篇</span></h3>
      ${rows.map((r) => r.label ? `<div class="osub">${esc(r.label)}</div>` :
        `<button class="obar lvl${r.level}${r.umbrella ? " umbrella" : ""}" data-tag="${r.i}" title="${esc(META.tags[r.i].en)}">
        <span class="fill" style="width:${Math.min(100, (100 * lastCounts[r.i]) / max)}%"></span>
        <span>${esc(META.tags[r.i].zh)}${r.foreign ? fromLabel(r.i) : ""}</span>
        <span class="n">${fmt(lastCounts[r.i])}</span></button>`).join("")}
    </div>`;
  }).join("");
}

function highlight(text, toks) {
  if (!toks.length) return esc(text);
  const re = new RegExp("(" + toks.map(tokenSource).join("|") + ")", "gi");
  return text.split(re).map((s, k) => (k % 2 ? `<mark>${esc(s)}</mark>` : esc(s))).join("");
}

function card(p, toks) {
  const st = META.statuses[p.status];
  const title = st === "withdrawn" && /^(?:-|n\/?a|title|paper|placeholder|withdrawn)?$/i.test(p.title)
    ? `#${p.num} · 撤稿后未提供标题` : p.title;
  const badge = p.decision
    ? `<span class="badge ${DECISION_STATUS[p.decision]}">${esc(p.decision)}</span>`
    : st !== "active" ? `<span class="badge ${st}">${STATUS_LABEL[st]}</span>` : "";
  const chips = p.tags.map((t) =>
    `<button class="chip${state.tags.has(t) ? " on" : ""}" data-tag="${t}" style="--hue:${hue(META.tags[t].g)}" title="${esc(META.tags[t].en)}">${highlight(META.tags[t].zh, toks)}</button>`
  ).join("");
  return `<li class="paper" data-i="${p.i}">
    <div class="ptitle"><a href="${paperUrl(p.id)}" target="_blank" rel="noopener">${highlight(title, toks)}</a>${badge}</div>
    <div class="pmeta"><span>#${p.num}</span><span>${esc(META.areas[p.area])}</span><a href="${paperUrl(p.id, 'pdf')}" target="_blank" rel="noopener">PDF</a></div>
    ${p.kw ? `<div class="kw">${highlight(p.kw, toks)}</div>` : ""}
    <div class="chips">${chips || '<span class="muted">（无细分标签）</span>'}</div>
    <details><summary>摘要</summary><div class="abs">加载中…</div></details>
  </li>`;
}

function renderMore() {
  const toks = tokenize(state.q);
  const next = results.slice(rendered, rendered + PAGE);
  $("#list").insertAdjacentHTML("beforeend", next.map((p) => card(p, toks)).join(""));
  rendered += next.length;
  $("#sentinel").textContent = rendered < results.length ? "加载中…" : results.length ? `已显示全部 ${fmt(results.length)} 篇` : "没有匹配的论文";
}

async function loadAbstract(i) {
  const shard = Math.floor(i / META.shardSize);
  if (!absCache.has(shard)) absCache.set(shard, loadJSON(`abs/${shard}.json`).catch((err) => {
    absCache.delete(shard);
    throw err;
  }));
  return (await absCache.get(shard))[i % META.shardSize];
}

function toggleTag(i) {
  if (state.tags.has(i)) state.tags.delete(i); else state.tags.add(i);
  update();
  window.scrollTo({ top: 0 });
}

function writeHash() {
  const h = new URLSearchParams();
  if (state.tags.size) h.set("t", [...state.tags].map((i) => META.tags[i].id).join(","));
  if (state.q) h.set("q", state.q);
  if (state.area !== "") h.set("a", state.area);
  if (state.mode !== "and") h.set("m", state.mode);
  if (state.sort !== "num") h.set("o", state.sort);
  if (state.status !== "accept") h.set("s", state.status);
  const s = h.toString();
  if (location.hash.slice(1) !== s) history.replaceState(null, "", s ? "#" + s : location.pathname + location.search);
}

function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  state.tags = new Set((h.get("t") || "").split(",").map((id) => META.tagIndex.get(id)).filter((i) => i !== undefined));
  state.q = h.get("q") || "";
  state.area = h.get("a") || "";
  // Old links could select several statuses. Keep the first one and the other filters.
  const scope = (h.get("s") || "").split(",")[0];
  const options = $$('input[name="status"]').filter((el) => !el.closest("label").hidden);
  const selected = options.find((el) => el.value === scope) || options[0];
  selected.checked = true;
  state.status = selected.value;
  state.mode = h.get("m") === "or" ? "or" : "and";
  state.sort = h.get("o") || "num";
  $("#q").value = state.q;
  $("#area").value = state.area;
  $("#mode").value = state.mode;
  $("#sort").value = state.sort;
}

function exportCSV() {
  const rows = [["number", "title", "status", "primary_area", "tags", "keywords", "url", "decision"]];
  for (const p of results) {
    rows.push([p.num, p.title, META.statuses[p.status], META.areas[p.area],
      p.tags.map((t) => META.tags[t].zh).join("; "), p.kw, paperUrl(p.id), p.decision || ""]);
  }
  const csv = "\ufeff" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `iclr2027_${results.length}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function setupControls() {
  let timer;
  $("#q").addEventListener("input", (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = e.target.value.trim();
      if (state.q && state.sort === "num") { state.sort = "rel"; $("#sort").value = "rel"; }
      update();
    }, 200);
  });
  $("#area").addEventListener("change", (e) => { state.area = e.target.value; update(); });
  $("#mode").addEventListener("change", (e) => { state.mode = e.target.value; update(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; update(); });
  $("#status-options").addEventListener("change", (e) => {
    state.status = e.target.value;
    update();
  });
  $("#tagfilter").addEventListener("input", (e) => { state.tagFilter = e.target.value; renderSidebar(); });
  $("#expand-all").addEventListener("click", () => { collapsed.clear(); renderSidebar(); });
  $("#collapse-all").addEventListener("click", () => { META.groups.forEach((g) => collapsed.add(g.id)); renderSidebar(); });
  $("#export").addEventListener("click", exportCSV);

  $("#groups").addEventListener("click", (e) => {
    const g = e.target.closest("[data-group]");
    if (g) {
      const id = g.dataset.group;
      if (collapsed.has(id)) collapsed.delete(id); else collapsed.add(id);
      renderSidebar();
      return;
    }
    const t = e.target.closest("[data-tag]");
    if (t) toggleTag(Number(t.dataset.tag));
  });
  for (const sel of ["#list", "#overview"]) {
    $(sel).addEventListener("click", (e) => {
      const t = e.target.closest("[data-tag]");
      if (t) toggleTag(Number(t.dataset.tag));
    });
  }
  $("#search-hint").addEventListener("click", (e) => {
    if (!e.target.closest("[data-phrase]")) return;
    state.q = `"${state.q.replace(QUOTES, "").replace(/"/g, "").trim()}"`;
    $("#q").value = state.q;
    update();
  });
  $("#tag-suggest").addEventListener("click", (e) => {
    const b = e.target.closest("[data-suggest]");
    if (!b) return;
    state.tags.add(Number(b.dataset.suggest));
    state.q = "";
    $("#q").value = "";
    if (state.sort === "rel") { state.sort = "num"; $("#sort").value = "num"; }
    update();
  });
  $("#active-filters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.rmTag !== undefined) state.tags.delete(Number(b.dataset.rmTag));
    else if (b.dataset.rm === "q") { state.q = ""; $("#q").value = ""; }
    else if (b.dataset.rm === "area") { state.area = ""; $("#area").value = ""; }
    else if (b.dataset.rm === "all") { state.tags.clear(); state.q = ""; state.area = ""; $("#q").value = ""; $("#area").value = ""; }
    update();
  });
  $("#list").addEventListener("toggle", async (e) => {
    const d = e.target;
    if (d.tagName !== "DETAILS" || !d.open || d.dataset.loaded) return;
    d.dataset.loaded = "1";
    const i = Number(d.closest(".paper").dataset.i);
    const box = d.querySelector(".abs");
    try {
      box.innerHTML = highlight(await loadAbstract(i), tokenize(state.q));
    } catch {
      box.textContent = "摘要加载失败，请刷新重试。";
      delete d.dataset.loaded;
    }
  }, true);

  new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && rendered < results.length) renderMore();
  }, { rootMargin: "800px" }).observe($("#sentinel"));
}

init().catch((err) => {
  $("#stats").textContent = "数据加载失败：" + err.message;
  console.error(err);
});
