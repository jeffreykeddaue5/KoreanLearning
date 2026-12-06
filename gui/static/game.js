// Review game: 어제의 실수. Claude checks each typed fix (POST /api/review/judge); nothing else calls Claude.
// The server parses progress/daily/<date>.md (GET /api/review) and saves results
// (POST /api/review/result → gui/state/review-<date>.json); the next grammar
// session uses the misses as follow-up targets (session.md).
// Audio only plays when the 🔊 button is pressed.
// One round (2026-11-25): type the fix for a real error; Claude judges it (2026-11-26, no string check).

let G = null;

async function startGame(day, then = null) {
  const r = await (await fetch("/api/review" + (day ? "?date=" + day : ""))).json();
  if (!r.total) { if (then) return then(); alert("No mistakes logged for that day."); return; }
  G = { date: r.date, total: r.total, r1: r.round1, r2: r.round2, queue: [], i: 0,
        score: 0, streak: 0, best: 0, results: [], replay: null, mode: "main", key: null, then };
  for (const s of ["start", "chat"]) $(s).hidden = true;
  $("game").hidden = false;
  $("gTitle").textContent = `어제의 실수 · ${r.date.slice(5)}`;
  updateScore();
  gStage(`<div class="gq">${r.round1.length ? `${r.round1.length} quick picks + ` : ""}${r.round2.length} fixes from ${r.date}</div>
    <div class="gres"><div class="big">고쳐 보세요</div>
      <div class="why">Quick picks first, then type a few fixes. Any correct fix counts, there's a free 💡 hint, and you get a second try.</div></div>
    <div class="gbtns"><button class="primary" id="gGo">Start (Enter)</button></div>`);
  $("gGo").onclick = () => runQueue(buildQueue());
  G.key = (e) => { if (e.key === "Enter") runQueue(buildQueue()); };
}

function buildQueue() {
  return [...G.r1.map((it) => ({ it, round: 1 })), ...G.r2.map((it) => ({ it, round: 2 }))];
}

function runQueue(q) { G.queue = q; G.i = 0; next(); }

function next() {
  audio.pause();   // never let a replay run into the next question
  if (G.i >= G.queue.length) return endScreen();
  const { it, round } = G.queue[G.i];
  $("gFill").style.width = (100 * G.i / G.queue.length) + "%";
  round === 1 ? showPick(it) : showFix(it);
}

function tags(it) {
  return `<span class="tag">${esc(it.type)}</span>${it.recurring ? '<span class="tag" title="Recurring mistake">🔁</span>' : ""}`;
}
function counter(round) {
  const n = G.queue.filter((x, j) => j <= G.i && x.round === round).length;
  const t = G.queue.filter((x) => x.round === round).length;
  return `${G.mode === "replay" ? "Replay" : "Fix"} · ${n}/${t}`;
}

// ---------- round 1: pick ----------
function showPick(it) {
  const right = it.alts[0] || it.better;
  const opts = Math.random() < 0.5 ? [[it.said, false], [right, true]] : [[right, true], [it.said, false]];
  const q = it.natural ? "Which sounds more natural?" : "Which one is right?";
  gStage(`<div class="gq">${counter(1)} · ${q} ${tags(it)}</div>
    <div class="gtimer" id="gT"></div>
    <div class="gchoices">${opts.map(([s], k) => `<button class="gchoice" data-k="${k}"><kbd>${k ? "→" : "←"}</kbd>${esc(s)}</button>`).join("")}</div>
    <div id="gOut"></div>`);
  const t0 = Date.now();
  requestAnimationFrame(() => requestAnimationFrame(() => $("gT").classList.add("go")));
  let done = false;
  const pick = (k) => {
    if (done) return;
    done = true;
    const ok = opts[k][1], fast = Date.now() - t0 <= 5000;
    document.querySelectorAll(".gchoice").forEach((b, j) => b.classList.add(opts[j][1] ? "right" : (j === k ? "wrong" : "x")));
    $("gT").style.visibility = "hidden";
    record(it, 1, ok ? "right" : "wrong", ok ? 10 + (fast ? 5 : 0) : 0);
    $("gOut").innerHTML = resultBox(ok ? `✔${fast ? " · fast +5" : ""}` : "✏️", it) + nextBtn();
    G.say = clean(right);   // no auto-play: only the 🔊 button (asked 2026-11-20)
    bindNext();
  };
  document.querySelectorAll(".gchoice").forEach((b) => (b.onclick = () => pick(Number(b.dataset.k))));
  G.key = (e) => {
    if (e.key === "ArrowLeft" || e.key === "1") pick(0);
    if (e.key === "ArrowRight" || e.key === "2") pick(1);
  };
}

// ---------- round 2: type the fix ----------
function showFix(it) {
  gStage(`<div class="gq">${counter(2)} · Fix the underlined part ${tags(it)}</div>
    ${it.question ? `<div class="gctxq">Q. ${esc(it.question)}</div>` : ""}
    <div class="gsaid">${markSaid(it)}</div>
    <input class="gans" id="gIn" placeholder="just the fixed part is fine · Enter = check · empty Enter = show answer" autocomplete="off">
    <div class="gbtns"><button id="gHint" type="button">💡 Hint (free)</button></div>
    <div id="gHintBox" class="why" hidden>${esc(hintOf(it))}</div>
    <div id="gOut"></div>`);
  G.tries = 0;
  $("gHint").onclick = () => { $("gHintBox").hidden = false; $("gHint").remove(); $("gIn").focus(); };
  armInput(it);
}
// The reason, without the corrected words in it (so it's a hint, not the answer).
function hintOf(it) {
  let h = it.why || "";
  for (const a of it.alts || []) for (const w of clean(a).split(/\s+/)) if (w.length >= 2 && !(it.said || "").includes(w)) h = h.split(w).join("___");
  return `${it.type ? it.type + " · " : ""}${h}`;
}
function armInput(it) {
  const input = $("gIn");
  input.disabled = false;
  input.focus();
  G.key = null;
  input.onkeydown = (e) => {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    input.onkeydown = null;
    input.disabled = true;
    check(it, input.value.trim());
  };
}

// Claude judges the answer (POST /api/review/judge, asked 2026-11-26): any correct, natural fix
// counts, not just the saved wording. No string matching.
async function check(it, ans) {
  if (!ans) return showResult(it, ans, "wrong", { note: "", fixed: "" });
  $("gOut").innerHTML = `<div class="gres"><div class="big">… Claude is checking</div></div>`;
  let j;
  try {
    const r = await fetch("/api/review/judge", { method: "POST",
      body: JSON.stringify({ question: it.question || "", full: it.ctx || it.full || "", said: it.said,
                             better: it.better, why: it.why, answer: ans }) });
    j = await r.json();
    if (j.error) throw new Error(j.error);
  } catch (e) {
    return showResult(it, ans, "unchecked", { note: String(e.message || e), fixed: "" });
  }
  // Second try (2026-12-06): a first miss shows what to change + the hint, then lets them type again.
  if (j.verdict !== "right" && G.tries === 0) {
    G.tries = 1;
    if ($("gHintBox")) $("gHintBox").hidden = false;
    if ($("gHint")) $("gHint").remove();
    $("gOut").innerHTML = `<div class="gres"><div class="big">${j.verdict === "close" ? "≈ Almost" : "Not yet"} · one more try</div>
      ${j.note ? `<div class="why">${esc(j.note)}</div>` : ""}</div>`;
    $("gIn").value = ans;
    return armInput(it);
  }
  // "close" counts as fixed: the main point is right.
  showResult(it, ans, j.verdict === "close" ? "right" : j.verdict, j, G.tries);
}

function showResult(it, ans, res, j, tries = 0) {
  const head = { right: tries ? "✔ 맞아요 · 2nd try" : "✔ 맞아요", close: "≈ Close", wrong: ans ? "Here's the fix" : "Answer",
                 unchecked: "? Couldn't check" }[res];
  record(it, 2, res === "unchecked" ? "self" : res, res === "right" ? (tries ? 7 : 10) : 0);
  const extra = (j.fixed && res !== "right" ? `<div class="gdiff">${diffHtml(ans, j.fixed)}</div>` : "") +
    (j.note ? `<div class="why">${esc(j.note)}</div>` : "");
  $("gOut").innerHTML = resultBox(head, it, extra, true) +
    `<div class="gbtns"><button class="primary" id="gNext">Next (Enter)</button>${ans && res !== "right" ? '<button id="gHad">I had it ✔</button>' : ""}</div>`;
  G.say = clean(res === "right" ? ans : (j.fixed || it.fixed || it.alts[0] || it.better));
  if ($("gHad")) $("gHad").onclick = () => {
    const last = G.results[G.results.length - 1];
    last.result = "self";
    G.score += 10; G.streak += 1; G.best = Math.max(G.best, G.streak);
    updateScore();
    $("gHad").remove();
  };
  bindNext();
}

// ---------- shared ----------
// No " / " lists (asked 2026-11-29): the whole fixed answer if logged, else each alternative on its own line.
function betterHtml(it, allAlts) {
  const alts = it.alts.length ? it.alts : [it.better];
  const main = it.fixed || alts[0];
  const more = allAlts ? alts.filter((a) => !main.includes(clean(a))) : [];
  return `${esc(main)} <button class="replay" title="Play again" onclick="play(G.say)">🔊</button>` +
    more.map((a) => `<div class="alt">also OK: ${esc(a)}</div>`).join("");
}
// A few sentences around the mistake with it underlined (asked 2026-12-03: not the whole answer).
// The server finds `marks` (fuzzy, so a half-fixed log row still underlines the right words).
// Never print the logged snippet under it: that snippet can be the answer itself.
function markSaid(it) {
  const text = it.ctx || it.full || it.said, marks = it.marks || [];
  if (!marks.length) return esc(text);
  let html = "", at = 0;
  for (const [a, b] of marks) { html += esc(text.slice(at, a)) + `<u>${esc(text.slice(a, b))}</u>`; at = b; }
  return html + esc(text.slice(at));
}
function resultBox(head, it, extra = "", allAlts = false) {
  return `<div class="gres"><div class="big">${head}</div>${extra}
    <div class="better">${betterHtml(it, allAlts)}</div>
    <div class="why">${esc(it.why)} <span class="dim">· ${esc(it.block)}</span></div></div>`;
}
function nextBtn() { return `<div class="gbtns"><button class="primary" id="gNext">Next (Enter)</button></div>`; }
function bindNext() {
  const go = () => { G.i += 1; next(); };
  $("gNext").onclick = go;
  setTimeout(() => { G.key = (e) => { if (e.key === "Enter") go(); }; }, 150);  // not the same Enter
}

function record(it, round, result, pts) {
  const ok = result === "right";
  if (G.mode === "replay") {
    G.replay.push({ id: it.id, round, said: it.said, better: it.better, type: it.type, result });
    return;
  }
  G.results.push({ id: it.id, round, said: it.said, better: it.better, type: it.type, why: it.why, recurring: it.recurring, result });
  G.score += pts;
  G.streak = ok ? G.streak + 1 : 0;
  G.best = Math.max(G.best, G.streak);
  updateScore();
}

function updateScore() {
  $("gScore").innerHTML = `${G.score} pts${G.streak >= 2 ? ` · <span class="streak">🔥 ${G.streak}</span>` : ""}`;
}

function endScreen() {
  $("gFill").style.width = "100%";
  G.key = null;
  const misses = G.results.filter((r) => r.result === "wrong" || r.result === "close");
  const n = (round, ok) => G.results.filter((r) => r.round === round && (!ok || r.result === "right" || r.result === "self")).length;
  save(misses);
  const replayDone = G.mode === "replay";
  const rp = replayDone ? `<p>Replay: ${G.replay.filter((r) => r.result === "right").length}/${G.replay.length} right</p>` : "";
  gStage(`<div class="gres"><div class="big">🎉 ${G.score} pts · best streak ${G.best}</div>
      <p>${n(2, true)}/${n(2)} fixed${n(1) ? ` · ${n(1, true)}/${n(1)} picks` : ""}</p>${rp}</div>
    ${misses.length ? `<div class="gq">Practise again later (${misses.length}): they come back in today's session as follow-ups, nothing lost</div>
      <div>${misses.map((m) => `<div class="gmiss">${m.recurring ? "🔁 " : ""}<span class="said">${esc(m.said)}</span> → <span class="better">${esc(m.better.split(" / ")[0])}</span><div class="why">${esc(m.why)}</div></div>`).join("")}</div>`
      : `<div class="gq">No misses. 완벽해요!</div>`}
    <div class="gbtns">${misses.length && !replayDone ? `<button class="primary" id="gReplay">Replay misses (${misses.length})</button>` : ""}
      <button id="gDone" ${misses.length && !replayDone ? "" : 'class="primary"'}>${G.then ? "Start session →" : "Done"}</button></div>`);
  if ($("gReplay")) $("gReplay").onclick = () => {
    G.mode = "replay"; G.replay = [];
    const ids = new Set(misses.map((m) => m.id));
    const q = buildQueue().filter((x) => ids.has(x.it.id)).sort(() => Math.random() - 0.5);
    runQueue(q);
  };
  $("gDone").onclick = quitGame;
  G.key = (e) => { if (e.key === "Enter") ($("gReplay") || $("gDone")).click(); };
}

function save(misses) {
  fetch("/api/review/result", { method: "POST", body: JSON.stringify({
    date: G.date, score: G.score, best_streak: G.best, results: G.results,
    misses: misses.map((m) => ({ said: m.said, better: m.better, type: m.type })),
    replay: G.replay }) });
}

function quitGame() { const then = G && G.then; G = null; $("game").hidden = true; then ? then() : showStart(); }

function gStage(html) { $("gStage").innerHTML = html; }

// "3D 모델링 [쓰리디]" → "3D 모델링": drop notes in brackets for audio and checking.
function clean(s) { return s.replace(/\(.*?\)|\[.*?\]/g, "").replace(/\s+/g, " ").trim(); }

// Character diff: <del> = only in your answer, <ins> = missing from it.
function diffHtml(a, b) {
  const m = a.length, n = b.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, out = "";
  while (i < m && j < n) {
    if (a[i] === b[j]) { out += esc(a[i]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out += `<del>${esc(a[i++])}</del>`;
    else out += `<ins>${esc(b[j++])}</ins>`;
  }
  while (i < m) out += `<del>${esc(a[i++])}</del>`;
  while (j < n) out += `<ins>${esc(b[j++])}</ins>`;
  return `you: ${out}`;
}

$("gQuit").onclick = quitGame;
document.addEventListener("keydown", (e) => {
  if (!G || $("game").hidden || !G.key || e.isComposing) return;
  if (document.activeElement && document.activeElement.id === "gIn") return;
  G.key(e);
});
