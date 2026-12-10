// ===== 블로그 설정 =====
const CATEGORIES = {
  // daily: { name: "일상", color: "yellow" },  // 일상 숨김 (2026-11-18)
  lesson: { name: "수업", color: "blue" },
  // article: { name: "기사", color: "orange" },  // 기사 숨김 → 오늘의 회화 (2026-11-19)
  conversation: { name: "회화", color: "orange" },  // 이번 주 회화: our own, every Monday (make_conversation.py, 2026-11-30)
  podcast: { name: "팟캐스트", color: "green" },  // 주간 팟캐스트 노트 (2026-11-24; menu name 팟캐스트 since 2026-11-30)
  // weekly: { name: "주간 정리", color: "green" },  // 주간 정리 숨김 → 오늘의 실수 (2026-11-18)
};
// 카테고리 색 (style.css의 .ac-*)
const acOf = (key) => (CATEGORIES[key] ? `ac-${CATEGORIES[key].color}` : "");
// A post can set its own `color` (asked 2026-12-06: 녹음 메모 purple, 팟캐스트 green).
const acPost = (p) => (p.color ? `ac-${p.color}` : acOf(p.category));
const HOME_POSTS_PER_CATEGORY = 5;
const SITE_TITLE = "일지";

const content = document.getElementById("content");
const allPosts = [];

// 글 파일(posts/*.js)에서 호출한다. 글의 id는 파일 이름이 된다.
function post(data) {
  const file = document.currentScript.src.split("/").pop();
  const id = decodeURIComponent(file.replace(/\.js$/, ""));
  allPosts.push({ id, tags: [], content: [], ...data });
}

// list.js에 있는 글 파일을 순서대로 불러온다. 없는 파일은 건너뛴다.
function loadPosts() {
  return Promise.all(POST_FILES.map((name) => new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = `posts/${name}.js`;
    s.async = false;
    s.onload = resolve;
    s.onerror = () => {
      console.warn(`글 파일을 찾을 수 없음: posts/${name}.js`);
      resolve();
    };
    document.head.appendChild(s);
  })));
}

// 초안이 아닌 글만, 최신 글부터
function visiblePosts() {
  return allPosts
    .filter((p) => !p.draft)
    .filter((p) => p.category in CATEGORIES) // 숨긴 카테고리(일상, 주간 정리)의 글은 안 보인다 (2026-11-18)
    .sort((a, b) => normDate(b.date).localeCompare(normDate(a.date)));
}

function normDate(d) {
  return String(d || "").replace(/[-/]/g, ".");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// ===== 본문 블록 =====
function figure(inner, caption) {
  return `<figure>${inner}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
}

// ===== 이번 주 회화 (make_conversation.py → one "talk" block), reorganized 2026-11-30 =====
// 오늘 step (with only the audio that step needs) → 대화 (view: 모두 · 한국어 가리기 · 영어만) → 역할 연습 → 단어 → 문법 · 패턴 (folded)
const TALK_MODES = [["all", "모두"], ["hide", "한국어 가리기"], ["en", "영어만"]];
function renderTalk(t) {
  const today = ymd(new Date());
  const step = t.ladder.find((s) => s.date === today);
  const A = t.audio || {};
  const play = (src, label) => src ? `<button class="play wide" data-src="${src}">▶ ${label}</button>` : "";
  const stepAudio = { 1: [[A.slow, "천천히"], [A.all, "전체"]], 2: [[A.all, "전체"]], 3: [[A.all, "전체"]],
                      4: [[A.roleB, "내가 B"], [A.roleA, "내가 A"]], 5: [[A.all, "전체 (한 번만)"]] };
  const mode = step && step.step === 2 ? "hide" : step && step.step === 3 ? "en" : "all";
  const strip = t.ladder.map((s) => `<li class="${s.date === today ? "on" : s.date < today ? "past" : ""}" title="${escapeHtml(s.do)}">
      <span class="d">${s.day}</span><span class="n">${s.step}</span><span class="nm">${escapeHtml(s.name)}</span></li>`).join("");
  const todayBox = `
    <section class="talk-today">
      ${step ? `<div class="tt-head">오늘 · ${step.step}단계 <b>${escapeHtml(step.name)}</b></div>
        <p class="tt-do">${escapeHtml(step.do)}</p>
        <p class="tt-audio">${stepAudio[step.step].map(([src, l]) => play(src, l)).join("")}</p>`
      : `<div class="tt-head">주말: 쉬어요 · 월요일에 새 회화</div>`}
      <ol class="talk-strip">${strip}</ol>
      <details class="small"><summary>단계 설명 모두 보기</summary>
        <ul class="tt-all">${t.ladder.map((s) => `<li><b>${s.day} · ${s.step} ${escapeHtml(s.name)}</b> — ${escapeHtml(s.do)}</li>`).join("")}</ul></details>
    </section>`;
  const row = (l) => `
      <li><button class="play" data-src="${l.src.join(" ")}" title="듣기">▶</button>
        <span class="line-text"><span>${l.who ? `<span class="who">${escapeHtml(l.who)}</span>` : ""}<span class="ko">${escapeHtml(l.ko)}</span></span>
        ${l.en ? `<span class="en" title="눌러서 번역 보기">${escapeHtml(l.en)}</span>` : ""}</span></li>`;
  const dialogue = `
    <h4>대화</h4>
    <div class="talk-tools">${play(A.all, "전체")}${play(A.slow, "천천히")}
      <span class="talk-modes" role="group">${TALK_MODES.map(([k, l]) => `<button type="button" data-talkmode="${k}" aria-pressed="${k === mode}">${l}</button>`).join("")}</span></div>
    <ul class="lines talk-lines m-${mode}">${t.lines.map(row).join("")}</ul>`;
  const roles = `
    <h4>역할 연습 <span class="small">· 빈 곳에서 내가 말해요</span></h4>
    <p class="talk-tools">${play(A.roleB, "내가 B (A가 말해요)")}${play(A.roleA, "내가 A (B가 말해요)")}</p>`;
  const words = t.words.length ? `
    <h4>단어</h4>
    <ul class="talk-words">${t.words.map((w) => `<li><button class="play" data-src="${w.src.join(" ")}" title="듣기">▶</button>
      <span class="tw"><b>${escapeHtml(w.ko)}</b><span class="meaning">${escapeHtml(w.en)}</span></span></li>`).join("")}</ul>` : "";
  const gram = (g) => `
    <details class="talk-g"><summary><b>${escapeHtml(g.title.replace(/^듣기 패턴 · /, ""))}</b> <span class="small">— ${escapeHtml(g.meaning)}</span></summary>
      <p><b>Form:</b> ${escapeHtml(g.form)}</p>
      ${g.notes.map((n) => `<p>${n.startsWith("❌") ? "" : "✔ "}${escapeHtml(n)}</p>`).join("")}
      ${g.examples.length ? `<ul class="lines">${g.examples.map(row).join("")}</ul>` : ""}</details>`;
  const gs = t.grammar.filter((g) => g.kind !== "listen"), ls = t.grammar.filter((g) => g.kind === "listen");
  const grammar = `
    ${gs.length ? `<h4>이번 주 문법 <span class="small">· 눌러서 펼치기</span></h4>${gs.map(gram).join("")}` : ""}
    ${ls.length ? `<h4>듣기 패턴 <span class="small">· 계절 클립에서</span></h4>${ls.map(gram).join("")}` : ""}`;
  return `<div class="talk">${todayBox}${dialogue}${roles}${words}${grammar}</div>`;
}

function renderBlock(b) {
  if (typeof b === "string") return `<p>${b}</p>`;
  if (b.heading) return `<h4>${b.heading}</h4>`;
  // fold: a tap-to-open section (2026-11-30, 팟캐스트 earlier versions): { fold: "summary", open?: true, content: [...] }
  if (b.fold) return `<details class="fold"${b.open ? " open" : ""}><summary>${b.fold}</summary><div class="fold-body">${(b.content || []).map(renderBlock).join("\n")}</div></details>`;
  if (b.quote) return `<blockquote>${b.quote}</blockquote>`;
  if (b.image) {
    return figure(
      `<a href="${b.image}" target="_blank"><img src="${b.image}" alt="${escapeHtml(b.caption || "")}" loading="lazy"></a>`,
      b.caption);
  }
  if (b.video) {
    // gif: true 이면 GIF처럼 소리 없이 자동 반복 재생
    const attrs = b.gif ? "autoplay loop muted playsinline" : "controls";
    return figure(`<video src="${b.video}" ${attrs}></video>`, b.caption);
  }
  if (b.audio) return figure(`<audio src="${b.audio}" controls preload="none"></audio>`, b.caption);
  // listen: [로컬 mp3, 예비 링크] — 앞의 것이 없으면 다음 것을 재생
  if (b.listen) {
    const sources = b.listen.map((s) => `<source src="${s}" type="audio/mpeg">`).join("");
    return figure(`<audio controls preload="none">${sources}</audio>`, b.caption);
  }
  // lines: 한 줄씩 ▶ 듣기 + 한국어 + 번역(눌러야 보임)
  if (b.lines) {
    const row = (l) => `
      <li>${l.src ? `<button class="play" data-src="${l.src.join(" ")}" title="듣기">▶</button>` : ""}
        <span class="line-text"><span>${l.who ? `<span class="who">${escapeHtml(l.who)}</span>` : ""}<span class="ko">${escapeHtml(l.ko)}</span></span>
        ${l.en ? `<span class="en" title="눌러서 번역 보기">${escapeHtml(l.en)}</span>` : ""}</span></li>`;
    const list = `<ul class="lines">${b.lines.map(row).join("")}</ul>`;
    // hide: true → 한국어 숨기기 button (ladder step 2), Korean blurred until tapped
    return b.hide ? `<p class="hide-tools"><button type="button" class="ko-toggle">한국어 숨기기</button></p>${list}` : list;
  }
  if (b.talk) return renderTalk(b.talk);
  // ladder: Mon–Fri steps of the week's 회화, today's step highlighted (read-only)
  if (b.ladder) {
    const today = ymd(new Date());
    return `<ol class="ladder">${b.ladder.map((s) => `
      <li class="${s.date === today ? "ld-today" : s.date < today ? "ld-past" : ""}"><b>${s.day} · ${s.step}단계 ${escapeHtml(s.name)}</b>${s.date === today ? " <span class=\"small\">· 오늘</span>" : ""}
        <span class="small">${escapeHtml(s.do)}</span></li>`).join("")}</ol>`;
  }
  if (b.youtube) {
    return figure(
      `<div class="yt"><iframe src="https://www.youtube.com/embed/${b.youtube}" allowfullscreen></iframe></div>`,
      b.caption);
  }
  if (b.gallery) {
    const imgs = b.gallery
      .map((src) => `<a href="${src}" target="_blank"><img src="${src}" loading="lazy"></a>`)
      .join("");
    return figure(`<div class="gallery">${imgs}</div>`, b.caption);
  }
  if (b.html) return b.html;
  return "";
}

// ===== 목록용 조각 =====
function excerpt(p) {
  if (p.summary) return p.summary;
  const first = p.content.find((b) => typeof b === "string") || "";
  const text = first.replace(/<[^>]+>/g, "");
  return text.length > 110 ? text.slice(0, 110) + "..." : text;
}

function mediaBadges(p) {
  const has = (key) => p.content.some((b) => typeof b === "object" && b[key]);
  let out = "";
  if (has("image") || has("gallery")) out += '<span class="badge">사진</span>';
  if (has("video") || has("youtube")) out += '<span class="badge">영상</span>';
  if (has("audio") || has("listen") || has("lines")) out += '<span class="badge">음성</span>';
  return out;
}

function tagLinks(p) {
  return p.tags
    .map((t) => `<a class="tag${/^[-~#0-9]/.test(t) ? " grammar" : ""}" href="#/tag/${encodeURIComponent(t)}">#${t}</a>`)
    .join(" ");
}

function postMeta(p) {
  const cat = CATEGORIES[p.category];
  const catLink = cat ? `<a class="cat" href="#/category/${p.category}">${cat.name}</a>` : "";
  return `<p class="meta">[${normDate(p.date)}] ${catLink} ${tagLinks(p)}</p>`;
}

function postItem(p) {
  const cover = p.cover
    ? `<a href="#/post/${p.id}"><img class="cover" src="${p.cover}" alt="" loading="lazy"></a>`
    : "";
  return `
    <article class="post ${acPost(p)}">
      ${cover}
      ${postMeta(p)}
      <h3><a href="#/post/${p.id}">${p.title}</a> ${mediaBadges(p)}</h3>
      <p>${excerpt(p)}</p>
      <a class="more" href="#/post/${p.id}">→ 계속 읽기</a>
    </article>`;
}

// 제목만 한 줄씩 (홈의 지난 글, 2026-11-19)
function titleItem(p) {
  const date = p.category === "podcast" ? "" : `<span class="small">${normDate(p.date).slice(5)}</span> `;  // podcast titles carry the week (2026-12-06)
  return `<li class="${p.color ? acPost(p) + " tinted" : ""}">${date}<a href="#/post/${p.id}">${p.title}</a> ${mediaBadges(p)}</li>`;
}

function listBox(title, posts, footer = "", cls = "", compact = false) {
  const body = !posts.length
    ? '<p class="small">아직 글이 없습니다.</p>'
    : compact
      ? `<ul class="title-list">${posts.map(titleItem).join("")}</ul>`
      : posts.map(postItem).join("");
  return `
    <section class="box ${cls}">
      <div class="box-title">${title}</div>
      <div class="box-body">${body}${footer}</div>
    </section>`;
}

// ===== 화면 =====
// ===== 오늘 패널: 써먹을 표현 + 오늘의 문법 · 기분 · 날씨 (data/today.js) =====
// 접혀 있을 때는 제목 한 줄만 보이고, 누르면 펼쳐진다. 한국어 줄은 누르면 영어가 보인다.

// 오늘 항목. 없으면 오늘 전의 마지막 항목 (목록이 밀려도 빈칸이 안 되게).
function todayEntry() {
  const days = (typeof TODAY !== "undefined" && TODAY.days) || {};
  const today = ymd(new Date());
  if (days[today]) return { ...days[today], date: today, stale: false };
  const before = Object.keys(days).filter((d) => d < today).sort().pop();
  return before ? { ...days[before], date: before, stale: true } : null;
}

// 한국어 한 줄 + 흐린 영어
function ko(text, en, cls = "") {
  if (!text) return "";
  return `<p class="hint ${cls}">${esc(text)}${en ? `<span class="meaning">${esc(en)}</span>` : ""}</p>`;
}

// 날씨: Open-Meteo (키 필요 없음). 한 번만 가져온다.
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=38.85&longitude=-77.30" +
  "&current=temperature_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
  "&timezone=America%2FNew_York&forecast_days=1";
let weatherPromise = null;
function loadWeather() {
  if (!weatherPromise) {
    weatherPromise = fetch(WEATHER_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => ({
        now: Math.round(j.current.temperature_2m),
        max: Math.round(j.daily.temperature_2m_max[0]),
        min: Math.round(j.daily.temperature_2m_min[0]),
        rain: j.daily.precipitation_probability_max[0] ?? 0,
        code: j.daily.weather_code[0],
      }))
      .catch(() => null);
  }
  return weatherPromise;
}

const WEATHER_KIND = {
  sun: { icon: "☼", art: "\\  |  /\n— ☼ —" },
  cloud: { icon: "☁", art: "  .--.\n(    )." },
  rain: { icon: "☂", art: "' , ' , '\n , ' , ' ," },
  snow: { icon: "❄", art: "* . * . *\n . * . * ." },
  fog: { icon: "≋", art: "≋≋≋≋≋≋≋\n ≋≋≋≋≋≋" },
  storm: { icon: "ϟ", art: "  .--.\n(  ϟ  )." },
};
function weatherKind(w) {
  const c = w.code;
  if (c >= 95) return "storm";
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "snow";
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return "rain";
  if (c === 45 || c === 48) return "fog";
  return c <= 1 ? "sun" : "cloud";
}
// 날씨 종류에 맞는 표현을 날마다 돌아가면서 하나
function weatherPhrase(w, kind) {
  const bank = (typeof TODAY !== "undefined" && TODAY.weather) || {};
  const list = (w.max <= 5 && (kind === "sun" || kind === "cloud") && bank.cold) || bank[kind] || bank.cloud || [];
  if (!list.length) return null;
  const day = Math.floor(new Date(ymd(new Date())) / 86400000);
  return list[day % list.length];
}

// 한국어 한 줄 + 영어 (흐리지 않게, 설명용)
function koPlain(text, en, cls = "") {
  if (!text) return "";
  return `<p class="${cls}">${esc(text)}${en ? `<span class="en">${esc(en)}</span>` : ""}</p>`;
}

function fillWeather() {
  const peek = document.getElementById("peek-weather");
  const body = document.getElementById("today-weather");
  if (!body && !peek) return;
  loadWeather().then((w) => {
    if (!w) {
      if (body) body.innerHTML = ko("날씨를 못 불러왔어요.", "Couldn't load the weather.", "small");
      if (peek) peek.textContent = "";
      return;
    }
    const kind = weatherKind(w);
    const p = weatherPhrase(w, kind);
    if (peek) peek.textContent = `${WEATHER_KIND[kind].icon} ${w.now}°C`;
    if (!body || !document.body.contains(body)) return;
    body.innerHTML = `
      <pre class="rain">${esc(WEATHER_KIND[kind].art)}</pre>
      ${p ? `<div class="today-sub">
        <p class="small">날씨 표현</p>
        ${ko(`「${p.phrase}」`, p.en, "phrase")}
        ${ko(p.note, p.meaning, "small")}
      </div>` : ""}`;
  });
}

// 오늘의 패턴 (S.patterns from progress/patterns.md, 2026-11-30): today's 1–2 patterns, else the next planned day
function patternDay() {
  const P = S.patterns;
  if (!P || !P.plan) return null;
  const today = ymd(new Date());
  const date = P.plan[today] ? today : Object.keys(P.plan).filter((d) => d > today).sort()[0];
  if (!date) return null;
  return { date, isToday: date === today, list: P.plan[date].map((id) => P.bank[id]).filter(Boolean) };
}
const ownedMark = (b) => /^owned/.test(b.status || "") ? "내 패턴 ✓" : `힌트 없이 ${Math.min(b.no_hint || 0, 3)}/3`;
function patternBox(b) {
  return `
    <div class="pattern">
      ${ko(b.frame, b.meaning, "big-phrase")}
      ${b.shape ? `<h4>이렇게 대답해요</h4><p class="pat-shape">${esc(b.shape)}</p>` : ""}
      ${b.examples.length ? `<h4>예</h4>${b.examples.map((x) => `<p class="example">${esc(x)}</p>`).join("")}` : ""}
      <p class="small">${esc(b.from || "")} · ${ownedMark(b)}</p>
    </div>`;
}

function grammarOf(p) {
  return p && p.grammar ? (S.grammar || []).find((x) => x.n === p.grammar) || { n: p.grammar, point: "" } : null;
}

// 홈: 오늘 페이지로 가는 한 줄
function todayLink() {
  const d = todayEntry();
  const m = d && d.mood;
  const pd = patternDay();
  const peek = [
    pd && pd.list[0] ? `「${esc(pd.list[0].frame)}」` : "",
    (mistakeDays()[0] || {}).story ? "📖 오늘의 글" : "",
  ].filter(Boolean).join(" · ");
  return `
    <a class="box today-link ac-orange" href="#/today">
      <div class="box-title">▼ 오늘 <span class="title-link">패턴 · 오늘의 글 »</span></div>
      <div class="box-body"><p class="today-peek">${peek}</p></div>
    </a>`;
}

function dayLabel(date) {
  const dt = new Date(date + "T00:00");
  return `${dt.getMonth() + 1}/${dt.getDate()} (${"일월화수목금토"[dt.getDay()]})`;
}
function allDays() {
  return (typeof TODAY !== "undefined" && TODAY.days) || {};
}
// 이번 주 날짜: TODAY.week ("2026-11-07 ~ 2026-11-11") 범위
function weekDates() {
  const [from, to] = ((typeof TODAY !== "undefined" && TODAY.week) || "").split("~").map((x) => x.trim());
  return Object.keys(allDays()).sort().filter((x) => (!from || x >= from) && (!to || x <= to));
}

// 오늘 페이지 (#/today)
function viewToday() {
  const d = todayEntry();
  const m = d && d.mood;
  const pd = patternDay();

  const phraseHtml = pd ? `
    <div class="box ac-orange">
      <div class="box-title">▼ ${pd.isToday ? "오늘의 패턴" : `다음 패턴 · ${dayLabel(pd.date)}`} <span class="small">· 오늘 GUI 대답은 전부 이 패턴으로</span></div>
      <div class="box-body today-phrase">${pd.list.map(patternBox).join("")}</div>
    </div>` : "";

  const moodHtml = m ? `
    <div class="box ac-orange">
      <div class="box-title">▼ 오늘의 기분</div>
      <div class="box-body today-center">
        <p class="face">${esc(m.face)}</p>
        ${ko(m.word, m.meaning, "mood-word")}
        ${ko(m.sentence, m.sentence_en, "small")}
      </div>
    </div>` : "";

  const weatherHtml = `
    <div class="box ac-orange">
      <div class="box-title">▼ 오늘 날씨</div>
      <div class="box-body today-center" id="today-weather"><p class="small">불러오는 중...</p></div>
    </div>`;

  const P = S.patterns || { plan: {}, bank: {} };
  const rows = Object.keys(P.plan || {}).sort().slice(-7).map((date) => `<tr class="${date === ymd(new Date()) ? "today" : ""}">
      <th>${dayLabel(date)}</th><td>${P.plan[date].map((id) => `「${esc((P.bank[id] || {}).frame || id)}」`).join("<br>")}</td></tr>`).join("");
  const owned = Object.values(P.bank || {}).filter((b) => /^owned/.test(b.status || ""));

  return {
    title: "오늘",
    html: `
      <div class="today-page" id="today-page">
        ${phraseHtml}
        ${storyBox(mistakeDays()[0], "today")}
        ${rows ? `<div class="box ac-orange">
          <div class="box-title">▼ 패턴 계획</div>
          <div class="box-body">
            <table class="sched today-week">${rows}</table>
            <p class="small">내 패턴 (힌트 없이 3번): ${owned.length ? owned.map((b) => `「${esc(b.frame)}」`).join(" · ") : "아직 없어요"}</p>
          </div>
        </div>` : ""}
        <p class="today-foot small">
          <button type="button" class="en-toggle" id="en-toggle">영어 모두 보기</button>
          흐린 영어는 누르면 (마우스를 올려도) 보여요
        </p>
      </div>`,
    after: () => {
      const page = document.getElementById("today-page");
      const btn = document.getElementById("en-toggle");
      btn.addEventListener("click", () => {
        const on = page.classList.toggle("show-en");
        btn.textContent = on ? "영어 숨기기" : "영어 모두 보기";
      });

      // 기분 · 날씨 panels removed 2026-12-05 (replaced by 📖 오늘의 글)
    },
  };
}

// 홈 맨 위: 이번 주 요약
function weekSummary() {
  const w = S.week;
  if (!w) return "";
  const cd = lessonCountdown();
  const nw = w.new.filter((g) => g.n);
  return `
    <div class="box ac-blue">
      <div class="box-title">▼ 이번 주 <a class="title-link" href="#/week">전체 보기 »</a></div>
      <div class="box-body week-mini">
        <p><b>${cd ? cd.label : ""}</b> 다음 수업 · <span class="bar">${bar(w.blocks.done, w.blocks.planned)}</span> ${w.blocks.done}/${w.blocks.planned}</p>
        <p>${w.light ? "가벼운 주: 새 문법 없이 복습해요" :
          "새 문법: " + nw.map((g) => `<a href="#/grammar/${g.n}">#${g.n} ${esc(g.form)}</a> <span class="small">${esc(g.meaning)}</span>`).join(" · ")}</p>
      </div>
    </div>`;
}

// 홈: 오늘 → 오늘 기사 → 오늘의 실수 (할 일 · 단어는 오른쪽), 아래는 "이번 주" (매주 바뀌는 것), 맨 아래는 지난 글
function sectionHead(title, note) {
  return `<h2 class="home-section">${title} <span class="small">${note}</span></h2>`;
}

// ===== 홈 위쪽: 오늘 할 일 + 이번 주 한눈에 (2026-11-26) =====
// 읽기 전용: 상태는 weeks/ 계획의 ☑/☐에서 (build_data.py), 사이트에서는 아무것도 바꾸지 않는다.
const BLOCK_KO = [
  [/^anki/i, "Anki", "anki"], [/^lesson-intake/i, "수업 정리", "etc"], [/^lesson review/i, "수업 복습", "grammar"],
  [/^weekly test|^weekly check/i, "주간 테스트", "grammar"], [/^grammar/i, "문법", "grammar"],
  [/^mistakes drill/i, "실수 연습", "grammar"], [/^listening/i, "듣기", "listen"],
  [/^podcast/i, "녹음 · 팟캐스트", "record"], [/^recording/i, "녹음", "record"],
  [/^회화$/, "회화", "talk"], [/^homework/i, "숙제", "grammar"],
];
const STATE_MARK = { done: "✓", todo: "○", skip: "–", note: "·" };
// Plain names for plan blocks (asked 2026-11-30: "make these steps simpler and easier to read").
// The plan files keep their English (the skills read them); the site shows icon · Korean name · a few words.
const LISTEN_STEP = { 1: "listen, no transcript", 2: "check the transcript", 3: "find speech patterns", 4: "shadowing", 5: "final listen (%)" };
const POD_V = { 1: "weekend plans (short)", 2: "record the story", 3: "fix it + re-record", 4: "tell it with no notes" };
const TALK_STEP = { 1: "shadow", 2: "Korean hidden", 3: "English only", 4: "role play", 5: "make it yours" };
const DAY_EN = { Mon: "Mon", Tue: "Tue", Wed: "Wed", Thu: "Thu", Fri: "Fri", Sat: "Sat", Sun: "Sun" };
function niceBlock(raw) {
  let t = raw.replace(/🖥️/g, "").trim();
  const opt = /^optional:?\s*/i.test(t) || /optional/i.test(raw);
  t = t.replace(/^optional:?\s*[☐☑]?\s*/i, "");
  const late = (t.match(/^\((\w{3})\)\s*/) || [])[1];
  t = t.replace(/^\(\w{3}\)\s*/, "");
  const gui = /🖥️/.test(raw);
  const paren = (t.match(/\(([^)]*)\)/) || [])[1] || "";
  let icon = "•", name = t, detail = "", m;
  if (/^anki/i.test(t)) { icon = "🃏"; name = "Anki"; }
  else if ((m = t.match(/^grammar:\s*(.*)/i))) {
    icon = "💬"; name = "Grammar";
    detail = /^new/i.test(m[1]) ? "new question set" : /weekend|longer/i.test(m[1]) ? "weekend story" : "review";
  } else if (/^listening/i.test(t)) {
    icon = "🎧"; name = "Listening";
    if ((m = t.match(/step (\d)/i))) detail = `step ${m[1]} · ${LISTEN_STEP[m[1]] || ""}`;
    else detail = /no transcript/i.test(t) ? "re-listen, no transcript (5 min)" : "re-listen with transcript (5 min)";
  } else if ((m = t.match(/^podcast v(\d)/i))) { icon = "🎙"; name = `Podcast v${m[1]}`; detail = POD_V[m[1]] || ""; }
  else if (/^recording/i.test(t)) {
    icon = "🎙"; name = "1-min memo";
    const q = paren.split("→")[0].trim();
    detail = /[가-힣]/.test(q) ? q : "one of this week's questions";
  } else if ((m = t.match(/^회화:\s*step (\d)/))) { icon = "🗣"; name = "회화"; detail = `step ${m[1]} · ${TALK_STEP[m[1]] || ""}`; }
  else if (/^회화 recording/.test(t)) { icon = "🗣"; name = "회화 recording"; }
  else if (/^weekly (test|check)/i.test(t)) { icon = "💬"; name = "Weekly test"; detail = "week's questions + 5 homework sentences"; }
  else if (/^lesson review|^lesson prep/i.test(t)) { icon = "💬"; name = "Lesson review"; detail = "last lesson's words + fixes"; }
  else if (/^lesson-intake/i.test(t)) { icon = "📝"; name = "Lesson intake"; }
  else if ((m = t.match(/^lesson (\d\d:\d\d)/i))) { icon = "📚"; name = `Lesson ${m[1]}`; }
  else if (/^mistakes drill/i.test(t)) { icon = "✏️"; name = "Mistakes drill"; }
  else if (/^homework/i.test(t)) { icon = "📝"; name = "Homework"; }
  const extra = [gui ? "GUI" : "", late ? `done ${DAY_EN[late] || late}` : "", opt ? "optional" : ""].filter(Boolean).join(" · ");
  return { icon, name, detail, extra, opt };
}
const niceHtml = (b) => { const n = niceBlock(b.text);
  return `${n.icon} <b>${esc(n.name)}</b>${n.detail ? ` <span class="nb-d">${esc(n.detail)}</span>` : ""}${n.extra ? ` <span class="small">(${esc(n.extra)})</span>` : ""}`; };
// "podcast v1: my month + weekend plans (1–2 min) 🖥️" → {label, detail, cat, short}
function blockInfo(b) {
  let t = b.text.replace(/🖥️/g, "").trim();
  let optional = false;
  if (/^optional:?\s*/i.test(t)) { optional = true; t = t.replace(/^optional:?\s*[☐☑]?\s*/i, ""); }
  if (/^\(\w{3}\)\s*/.test(t)) t = t.replace(/^\(\w{3}\)\s*/, "");
  const [head, ...rest] = t.split(":");
  const more = rest.join(":").trim();
  const hit = BLOCK_KO.find(([re]) => re.test(head.trim()));
  const ver = (head.match(/\b(v\d|step \d)\b/) || [])[0] || "";
  const label = hit ? hit[1] + (ver && !more.startsWith(ver) ? ` · ${ver}` : "") : head.trim();
  const short = (more.replace(/\s*\(.*?\)/g, "").split(/[,·]/)[0] || ver || "").trim();
  return { label, detail: more, cat: hit ? hit[2] : "etc", short: shortKo(head.trim(), short),
    optional: optional || /optional/i.test(b.text) || /^mistakes drill/i.test(head.trim()), state: b.state };
}
// 표 칸용 아주 짧은 이름
function shortKo(head, s) {
  if (/^recording/i.test(head)) return "1분 메모";
  if (/^회화/.test(head)) return /new/i.test(s) ? "새 회화" : s.replace(/step (\d)/i, "$1단계");
  if (/^weekly test|^weekly check/i.test(head)) return "테스트";
  if (/^lesson review/i.test(head)) return "수업 복습";
  if (/^mistakes drill/i.test(head)) return "실수 연습";
  if (/^listening/i.test(head) && /clip once more/i.test(s)) return "다시 듣기";
  if (/^grammar/i.test(head)) return /^new/i.test(s) ? "새 세트" : /^weekend/i.test(s) ? "주말" : "복습";
  return s.length > 12 ? s.slice(0, 11) + "…" : s;
}
function scheduleRow(date) {
  return ((S.week && S.week.schedule) || []).find((d) => d.date === date);
}
function realBlocks(row) {
  return row ? row.blocks.filter((b) => b.state !== "note") : [];
}

function todayPlan() {
  const today = ymd(new Date());
  const row = scheduleRow(today);
  const blocks = realBlocks(row).map((b) => ({ ...blockInfo(b), text: b.text }));
  const main = blocks.filter((b) => !b.optional);
  const done = main.filter((b) => b.state === "done").length;
  const items = blocks.map((b) => `
    <li class="tp-row tp-${b.state}${b.optional ? " tp-opt" : ""}">
      <span class="tp-mark">${STATE_MARK[b.state] || "·"}</span>
      <span class="tp-text">${niceHtml(b)}</span>
    </li>`).join("");
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const next = realBlocks(scheduleRow(ymd(tomorrow))).map((b) => ({ ...blockInfo(b), text: b.text })).filter((b) => !b.optional);
  const cd = lessonCountdown();
  return `
    <section class="box ac-blue today-plan">
      <div class="box-title">▣ 오늘 할 일 <span class="small">· ${done} / ${main.length} 끝${cd ? ` · 다음 수업 ${cd.label}` : ""}</span></div>
      <div class="box-body">
        ${row ? `<p class="bar tp-bar">${bar(done, main.length, 20)}</p><ul class="tp-list">${items}</ul>` : '<p class="small">오늘 계획이 없어요.</p>'}
        ${next.length ? `<p class="small tp-next">내일: ${next.map((b) => { const n = niceBlock(b.text); const st = (n.detail.match(/^(step \d)/) || [])[1]; return esc(n.name + (st ? " " + st : /re-listen/.test(n.detail) ? " (re-listen)" : "")); }).join(" · ")}</p>` : ""}
        <p class="small tp-note">계획 파일(weeks/)에서 읽어요. 끝난 것은 세션이 끝나면 ✓가 돼요.</p>
      </div>
    </section>`;
}

// 이번 주 한눈에: 날짜 × (Anki · 문법 · 듣기 · 녹음) — 표시만, 체크 칸 없음
function weekGlance() {
  const sched = (S.week && S.week.schedule) || [];
  if (!sched.length) return "";
  const today = ymd(new Date());
  const cats = [["anki", "Anki"], ["grammar", "문법"], ["listen", "듣기"], ["record", "녹음"], ["talk", "회화"]];
  const head = sched.map((r) => `<th class="${r.date === today ? "wg-today" : ""}">${"일월화수목금토"[new Date(r.date + "T00:00").getDay()]} ${r.date.slice(5).replace("-", "/")}${r.date === today ? " · 오늘" : ""}${r.blocks.some((b) => /^lesson \d/.test(b.text)) ? " · 수업" : ""}</th>`).join("");
  const body = cats.map(([key, name]) => `<tr><th class="wg-cat">${name}</th>${sched.map((r) => {
    const bs = realBlocks(r).map(blockInfo).filter((b) => b.cat === key);
    const cell = bs.map((b) => `<span class="wg-${b.state}${b.optional ? " wg-opt" : ""}">${STATE_MARK[b.state]} ${esc(key === "anki" ? (b.optional ? "선택" : "") : (b.label.match(/\b(v\d)\b/) || [])[1] || b.short)}</span>`).join("<br>");
    return `<td class="${r.date === today ? "wg-today" : ""}">${cell || '<span class="wg-none">–</span>'}</td>`;
  }).join("")}</tr>`).join("");
  return `
    <section class="box ac-blue">
      <div class="box-title">▣ 이번 주 한눈에 <span class="small">· ✓ 끝 · ○ 남음 · – 없음</span> <a class="title-link" href="#/week">계획 »</a></div>
      <div class="box-body wg-wrap"><table class="wg">${"<tr><th></th>" + head + "</tr>" + body}</table>
</div>
    </section>`;
}

// 읽을 것: 오늘의 패턴 · 이번 주 회화 · 어제 실수 (짧게)
function todayPhraseCard() {
  const pd = patternDay();
  const m = (todayEntry() || {}).mood;
  if (!pd || !pd.list.length) return todayLink();
  return `
    <a class="box today-link ac-orange" href="#/today">
      <div class="box-title">▼ ${pd.isToday ? "오늘의 패턴" : `다음 패턴 · ${dayLabel(pd.date)}`} <span class="title-link">예 · 오늘의 글 »</span></div>
      <div class="box-body">${pd.list.map((b) => `<p class="today-peek"><b>${esc(b.frame)}</b></p><p class="small">${esc(b.examples[0] || b.meaning)}</p>`).join("")}
      </div>
    </a>`;
}

function viewHome() {
  const posts = visiblePosts();
  const today = ymd(new Date());
  let html = sectionHead(`오늘 · ${dayLabel(today)}`, "매일 바뀌어요");
  html += todayPlan();
  html += `<div class="home-grid">${todayPhraseCard()}${todayArticle(posts)}</div>`;
  html += mistakesMini(3);
  html += previewMini();
  html += weekGlance();

  html += sectionHead("이번 주", "수요일 수업 후 바뀌어요");
  html += weekSummary() + listenLink();
  const lesson = posts.find((p) => p.category === "lesson");
  if (lesson) html += listBox("▣ 이번 수업", [lesson], `<p class="all"><a href="#/category/lesson">→ 지난 수업 전체 보기</a></p>`, acOf("lesson"));

  html += sectionHead("지난 글", "");
  for (const [key, cat] of Object.entries(CATEGORIES)) {
    const inCat = posts.filter((p) => p.category === key && p !== lesson && !(key === "conversation" && p === posts.find((x) => x.category === "conversation")));
    const more = `<p class="all"><a href="#/category/${key}">→ 전체 보기 (${posts.filter((p) => p.category === key).length})</a></p>`;
    html += listBox(`▣ ${cat.name}`, inCat.slice(0, HOME_POSTS_PER_CATEGORY), more, acOf(key), true);
  }
  return { title: "", html, after: fillWeather };
}

// 오늘 할 일: 이번 주 계획의 오늘 줄 (☑ 끝 · ☐ 남음 · – 건너뜀)
function todayTodo() {
  const w = S.week;
  const today = ymd(new Date());
  const row = w && (w.schedule || []).find((d) => d.date === today);
  const icon = { done: "☑", todo: "☐", skip: "–", note: "🕘" };
  // "grammar: new #59, #60" → "grammar · new #59, #60", 긴 설명은 뺀다
  const name = (t) => {
    const [head, ...rest] = t.replace(/\s*\(.*?\)/g, "").split(": ");
    const more = rest.join(": ").trim();
    return more && more.length <= 24 ? `${head} · ${more}` : head;
  };
  const items = row ? row.blocks.map((b) => `<li class="todo-${b.state}">${icon[b.state] || "·"} ${esc(name(b.text))}</li>`).join("") : "";
  const left = row ? row.blocks.filter((b) => b.state === "todo").length : 0;
  return `
    <section class="box ac-blue">
      <div class="box-title">▣ 오늘 할 일 ${row ? `<span class="small">· ${left ? `${left}개 남음` : "다 했어요 ✔"}</span>` : ""}</div>
      <div class="box-body">${items ? `<ul class="todo-list">${items}</ul>` : '<p class="small">오늘 계획이 없어요.</p>'}</div>
    </section>`;
}

// 오늘 고정한 Anki 단어 + 오늘 복습 수
function pinnedBox() {
  const a = S.anki || {};
  const words = ((a.pinned || {}).date === ymd(new Date()) && a.pinned.words) || [];
  return `
    <section class="box ac-green">
      <div class="box-title">▣ 오늘의 단어 <span class="small">· Anki ${a.reviewed_today || 0}장 복습</span> <a class="title-link" href="#/cards">카드 »</a></div>
      <div class="box-body">${words.length
        ? `<ul class="pin-list">${words.map((w) => `<li class="hint" title="${esc(w.example || "")}"><b>${esc(w.word)}</b> <span class="meaning">${esc(w.meaning)}</span></li>`).join("")}</ul>`
        : '<p class="small">오늘 고정한 단어가 없어요.</p>'}</div>
    </section>`;
}

// 이번 주 회화 (월요일에 새로, 월–금 녹음) + 오늘 단계
function todayArticle(posts) {
  const p = posts.find((x) => x.category === "conversation");
  if (!p) return "";
  const ladder = ((p.content || []).find((b) => b.ladder) || {}).ladder || [];
  const step = ladder.find((s) => s.date === ymd(new Date()));
  return `
    <a class="box today-link ${acOf("conversation")}" href="#/post/${p.id}">
      <div class="box-title">▼ 이번 주 회화${step ? ` · 오늘 ${step.step}단계 ${esc(step.name)}` : ""} <span class="title-link">${esc((p.tags || [])[0] || "")} · 듣기 »</span></div>
      <div class="box-body"><p class="today-peek"><b>${p.title}</b></p><p class="small">${esc(p.summary || "")}</p></div>
    </a>`;
}

// ===== 오늘의 실수 (data/study.js의 daily_mistakes, progress/daily/*.md에서) =====
// ✏️ 틀린 문장 → 고친 문장 (종류 · 어디서), 💡 맞지만 더 자연스러운 말
const MISTAKE_TYPES = ["시제", "조사", "어휘", "어순", "문법", "맞춤법", "존댓말"];

// 카드 하나: 왼쪽 = 내가 한 말 → 고친 말 (크게), 오른쪽 = 이유 · 어디서 + 예) 새 예문 (2026-11-24)
// ▸ 전체 문장 (2026-11-28): the question + the whole answer, the snippet marked, then the whole fixed answer
function markIn(full, part) {
  const plain = (x) => String(x || "").replace(/<[^>]+>/g, "");
  const p = plain(part).split(" / ")[0].replace(/[…]+/g, "").trim();
  const i = p.length > 1 ? full.indexOf(p) : -1;
  return i < 0 ? full : full.slice(0, i) + "<mark>" + p + "</mark>" + full.slice(i + p.length);
}
function contextLine(r, ctx, nat) {
  const c = ctx && ctx[r.block];
  if (!c) return "";
  return `
      <details class="dm-ctx">
        <summary>▸ 전체 문장</summary>
        ${c.q ? `<p class="dm-q small">${c.q}</p>` : ""}
        <p class="dm-said">${nat ? "○" : "✗"} ${markIn(c.said, r.said)}</p>
        ${c.fixed ? `<p class="dm-better">${nat ? "★" : "✓"} ${markIn(c.fixed, r.better)}</p>` : ""}
      </details>`;
}

function mistakeCard(r, nat, ctx) {
  return `
    <li class="dm-card ${nat ? "nat" : "fix"}${r.top ? " top" : ""}${r.write ? " write" : ""}">
      <div class="dm-pair">${r.write || r.top ? `<span class="dm-badges">${r.write ? `<span class="dm-write">✍️ 써 보기 ${r.write}/3</span>` : ""}${r.top ? `<span class="dm-top">🔁 자주 틀려요</span>` : ""}</span>` : ""}
        <span class="dm-said">${nat ? "○" : "✗"} ${r.said}</span>
        <span class="dm-better">${nat ? "★" : "✓"} ${r.better}</span>
        <span class="dm-reveal">▸ ${nat ? "더 자연스럽게?" : "어떻게 고칠까?"} <span class="small">tap to check</span></span>
      </div>
      <div class="dm-side">
        <span class="dm-why small">${r.why || ""}${r.block ? ` <span class="dm-block">· ${esc(r.block)}</span>` : ""}</span>
        ${r.example ? `<span class="dm-ex">예) ${r.example}</span>` : ""}
        <button class="dm-say small" type="button" data-say="${esc(String(r.better || "").replace(/<[^>]+>/g, ""))}">🔊 듣고 따라 하기</button>
      </div>${contextLine(r, ctx, nat)}
    </li>`;
}

// 그룹: 종류 배지 + 설명 + 카드들
const TYPE_NOTE = { 시제: "tense", 조사: "particles", 어휘: "word choice", 어순: "word order", 문법: "grammar", 맞춤법: "spelling & spacing", 존댓말: "politeness" };
const NAT_KINDS = ["단어 선택", "표현", "더 정확하게"];
const NAT_NOTE = { "단어 선택": "a better word", 표현: "a better pattern", "더 정확하게": "say it more exactly", 기타: "more natural" };
function groupBy(rows, key, order) {
  const g = {};
  rows.forEach((r) => { const k = r[key] || "기타"; (g[k] = g[k] || []).push(r); });
  return Object.keys(g).sort((a, b) => g[b].length - g[a].length || (order.indexOf(a) + 99 * (order.indexOf(a) < 0)) - (order.indexOf(b) + 99 * (order.indexOf(b) < 0)))
    .map((k) => [k, g[k]]);
}
function mistakeGroup(name, note, rows, nat, ctx) {
  return `
    <div class="dm-group">
      <p class="dm-ghead"><span class="dm-tag ${nat ? "nat" : ""}" data-type="${esc(name)}" data-kind="${esc(name)}">${esc(name)} · ${rows.length}</span> <span class="small">${esc(note || "")}</span></p>
      <ul class="dm-cards">${rows.map((r) => mistakeCard(r, nat, ctx)).join("")}</ul>
    </div>`;
}

// 세션 노트 (GUI 마지막 화면): 한 줄 요약 + 접힌 상세
function notesLine(day) {
  const n = day.notes || [];
  if (!n.length) return "";
  return n.map((s) => `
    <details class="dm-notes">
      <summary>${esc(s.title)}${s.stats.length ? " · " + s.stats.map(([k, v]) => `${esc(k)} ${esc(v)}`).join(" · ") : ""} <span class="dm-open">▸ 세션 노트</span></summary>
      ${s.rows.length ? `<table class="dm-tn">${s.rows.map((c) => `<tr>${c.map((x, i) => `<td${i === 1 ? ' class="small"' : ""}>${esc(x)}</td>`).join("")}</tr>`).join("")}</table>` : ""}
      ${s.keep.map((k) => `<p class="dm-keep">Keep: ${k}</p>`).join("")}
      ${s.next ? `<p class="small">Next time: ${s.next}</p>` : ""}
    </details>`).join("");
}

// 📖 오늘의 글 (2026-12-05): a short paragraph written from the day's corrected mistakes (progress/daily, same
// file as 오늘의 실수, so the two stay in sync). Bold = a fixed part: tap it to see what you said and why.
function storyBox(day, where) {
  const st = day && day.story;
  if (!st) return "";
  let k = 0;
  const ko = esc(st.ko).replace(/\*\*(.+?)\*\*/g, (_, x) => `<button type="button" class="st-fix" data-k="${k++}">${x}</button>`);
  const panels = st.links.map((ids, i) => `<div class="st-why" data-k="${i}" hidden>${ids.map((j) => {
      const m = day.mistakes[j] || {};
      return `<p><span class="dm-said">✗ ${m.said}</span> → <span class="dm-better">✓ ${m.better}</span> <span class="small">${m.why || ""}</span></p>`;
    }).join("") || '<p class="small">(no matching fix)</p>'}</div>`).join("");
  const today = ymd(new Date());
  const when = day.date === today ? "오늘" : dayLabel(day.date);
  return `
    <div class="box ac-green st-box" data-where="${where}">
      <div class="box-title">▼ 📖 오늘의 글 <span class="small">· ${when} · 고친 문장으로 만든 글</span> <a class="title-link" href="#/mistakes">오늘의 실수 »</a></div>
      <div class="box-body">
        <p class="st-ko">${ko}</p>
        ${panels}
        ${st.en ? `<p class="st-en small" title="눌러서 번역 보기">${esc(st.en)}</p>` : ""}
        <p class="small">Bold = a part you fixed today · tap it to see what you said. Read it out loud once.</p>
      </div>
    </div>`;
}

// 🙈 Test mode (2026-12-05): fixes start covered; say the fix in your head, tap the card to check.
function quizBar(n) {
  return `<div class="dm-quizbar"><span class="small">🙈 Test yourself: fix each ✗ in your head, then tap the card · <b class="dm-count">0</b>/${n} checked</span>
    <button class="dm-quiztoggle" type="button">모두 보기</button></div>`;
}
function mistakeRows(day) {
  const fixes = groupBy(day.mistakes, "type", MISTAKE_TYPES);
  const nats = groupBy(day.natural, "kind", NAT_KINDS);
  return `<div class="dm-wrap quiz">
    ${notesLine(day)}
    ${quizBar(day.mistakes.length + day.natural.length)}
    ${day.mistakes.length ? `<h4 class="dm-h">✏️ 고쳤어요 <b>${day.mistakes.length}</b> <span class="small">wrong → right, grouped by type</span></h4>
      ${fixes.map(([k, rows]) => mistakeGroup(k, TYPE_NOTE[k], rows, false, day.context)).join("")}` : ""}
    ${day.natural.length ? `<h4 class="dm-h">💡 더 자연스러워요 <b>${day.natural.length}</b> <span class="small">already right → sounds more natural</span></h4>
      ${nats.map(([k, rows]) => mistakeGroup(k, NAT_NOTE[k], rows, true, day.context)).join("")}` : ""}
    </div>
    ${storyBox(day, "mistakes")}`;
}

function mistakeDays() {
  return (S.daily_mistakes || []);
}

// 홈: 오늘(없으면 가장 최근 날)의 실수
function mistakesBox(limit = 0) {
  const day0 = mistakeDays()[0];
  const day = day0 && limit ? { ...day0, mistakes: day0.mistakes.slice(0, limit), natural: day0.natural.slice(0, Math.max(2, limit - day0.mistakes.length)) } : day0;
  const today = ymd(new Date());
  const head = day ? (day.date === today ? "오늘" : dayLabel(day.date)) : "";
  return `
    <section class="box ac-mistake">
      <div class="box-title">▣ 오늘의 실수 ${day ? `<span class="small">· ${head}</span>` : ""} <a class="title-link" href="#/mistakes">전체 보기 »</a></div>
      <div class="box-body">${day ? mistakeRows(day) : '<p class="small">아직 없어요.</p>'}
        ${day0 && limit && (day0.mistakes.length + day0.natural.length > day.mistakes.length + day.natural.length)
          ? `<p class="all"><a href="#/mistakes">→ 나머지 ${day0.mistakes.length + day0.natural.length - day.mistakes.length - day.natural.length}개 더 보기</a></p>` : ""}</div>
    </section>`;
}

// 홈용 짧은 실수 목록: 한 줄에 하나 (틀린 말 → 고친 말)
function mistakesMini(n) {
  const day = mistakeDays()[0];
  if (!day) return "";
  const today = ymd(new Date());
  const y = new Date(); y.setDate(y.getDate() - 1);
  const when = day.date === today ? "오늘" : day.date === ymd(y) ? "어제" : "최근";   // 2026-11-30: no "어제" for older days
  // ✍️ the 3 to handwrite first, then 🔁 top (2026-12-10)
  const rank = (r) => (r.write ? r.write : r.top ? 10 : 20);
  const rows = [...day.mistakes].sort((a, b) => rank(a) - rank(b)).slice(0, n);
  const rest = day.mistakes.length + day.natural.length - rows.length;
  return `
    <section class="box ac-mistake">
      <div class="box-title">▣ ${when}의 실수 <span class="small">· ${dayLabel(day.date)} · ✏️ ${day.mistakes.length} · 💡 ${day.natural.length}</span> <a class="title-link" href="#/quiz">🎯 퀴즈</a> <a class="title-link" href="#/mistakes">전체 보기 »</a></div>
      <div class="box-body">${rows.some((r) => r.write) ? `<p class="small dm-write-tip">✍️ 손으로 써 보기: cover the fix, write it from memory, then one new sentence of your own each (out loud)</p>` : ""}<ul class="mm-list dm-wrap quiz">${rows.map((r) => `<li class="dm-card mini${r.top ? " top" : ""}${r.write ? " write" : ""}">${r.write ? `<span class="dm-write">✍️ ${r.write}</span> ` : ""}${r.top ? `<span class="dm-top">🔁</span> ` : ""}<span class="dm-said">✗ ${r.said}</span> → <span class="dm-better">✓ ${r.better}</span><span class="dm-reveal small">▸ tap to check</span></li>`).join("")}</ul>
        ${rest > 0 ? `<p class="all"><a href="#/mistakes">→ ${rest}개 더 보기</a></p>` : ""}</div>
    </section>`;
}

// ===== 내일 세션 (2026-12-05): the next GUI session's questions, from progress/preview.md =====
// Korean hidden (tap to show: the session plays it as listening practice); no answer frames.
function previewWhen(p) {
  const today = ymd(new Date());
  return p.date === today ? "오늘 세션" : "내일 세션";
}
function previewRound(r) {
  const rows = [["About", r.about], ["Follow-ups go toward", r.follow_ups], ["Think", r.think], ["Watch", r.watch], ["Word to try", r.word]]
    .filter(([, v]) => v).map(([k, v]) => `<tr><td class="small">${k}</td><td>${esc(v)}</td></tr>`).join("");
  return `
    <li class="pv-round">
      <div class="pv-head"><span class="pv-n">${esc(r.n)}</span>
        <button class="pv-ko" type="button" data-ko="${esc(r.ko)}">한국어 보기 <span class="small">tap</span></button></div>
      <table class="pv-table">${rows}</table>
    </li>`;
}
function previewMini() {
  const p = S.preview;
  if (!p) return "";
  return `
    <a class="box ac-blue" href="#/preview">
      <div class="box-title">▣ ${previewWhen(p)} · ${dayLabel(p.date)} <span class="title-link">전체 보기 »</span></div>
      <div class="box-body"><p class="small">${esc(p.kind)}</p>
        <ul class="mm-list">${p.rounds.map((r) => `<li>${esc(r.n)}. ${esc(r.about || "")}</li>`).join("")}</ul></div>
    </a>`;
}
function viewPreview() {
  const p = S.preview;
  return {
    title: "내일 세션",
    html: `
      <div class="box ac-blue">
        <div class="box-title">▼ ${p ? `${previewWhen(p)} · ${dayLabel(p.date)}` : "내일 세션"}</div>
        <div class="box-body">${p ? `
          <p><b>${esc(p.kind)}</b></p>
          ${p.patterns ? `<p class="small">Today's patterns (optional): ${esc(p.patterns)}</p>` : ""}
          <p class="small">The session opens with these questions in this order. Follow-ups depend on your answers. The Korean is hidden because the session plays it as listening practice; tap if you want to see it.</p>
          <ol class="pv-list">${p.rounds.map(previewRound).join("")}</ol>` : '<p class="small">아직 없어요. It\'s written at the end of each day\'s study run.</p>'}</div>
      </div>`,
  };
}

// #/mistakes: newest day open, older days as a compact row of chips (asked 2026-12-10: the stack was too tall)
function viewMistakes() {
  const days = mistakeDays();
  const [d0, ...older] = days;
  const chips = older.map((d) => {
    const [, m, dd] = d.date.split("-");
    const wd = "일월화수목금토"[new Date(d.date + "T12:00").getDay()];
    return `<button class="dm-day" type="button" data-day="${d.date}">${+m}/${+dd} ${wd} <span class="small">✏️${d.mistakes.length} 💡${d.natural.length}</span></button>`;
  }).join("");
  return {
    title: "오늘의 실수",
    html: `
      <div class="box ac-mistake">
        <div class="box-title">▼ 오늘의 실수 · 최근 2주 <a class="title-link" href="#/quiz">🎯 퀴즈 »</a></div>
        <div class="box-body">
          <p class="dm-quizcta"><a class="dm-quizbtn" href="#/quiz">🎯 퀴즈 시작 · 10문제</a> <span class="small">last 7 days, 🔁 repeats first · fix it, then check yourself</span></p>
          ${d0 ? `<p class="dm-dayhead"><span class="past-date">${dayLabel(d0.date)}</span> ✏️ ${d0.mistakes.length} · 💡 ${d0.natural.length}</p>${mistakeRows(d0)}` : '<p class="small">아직 없어요.</p>'}
          ${older.length ? `<p class="dm-dayslabel small">지난 날 · tap a day</p><div class="dm-days">${chips}</div><div id="dm-dayview"></div>` : ""}
        </div>
      </div>`,
  };
}

// ===== 🎯 퀴즈 (#/quiz, asked 2026-12-10): 10 cards from the last 7 days, self-checked (never string-matched).
// Reveal cards (✗ → say the fix) and fill-in-the-blank cards (from build_data's `blank`); 🔊 reads the fix.
// ✗ cards come back once at the end; the score counts first tries. Nothing is saved.
const QZ = { cards: [], i: 0, first: {}, again: [], phase: "main" };
function quizPool() {
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 7);
  const lim = ymd(cutoff);
  const rows = [];
  mistakeDays().filter((d) => d.date > lim).forEach((d) => {
    d.mistakes.forEach((r) => r.type !== "맞춤법" && rows.push({ ...r, date: d.date, nat: false }));
    d.natural.forEach((r) => rows.push({ ...r, date: d.date, nat: true }));
  });
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const pri = (r) => (r.top ? 0 : r.write ? 1 : r.nat ? 3 : 2);
  return shuffle(rows).sort((p, q) => pri(p) - pri(q)).slice(0, 10).sort(() => Math.random() - 0.5);
}
function plainText(x) { return String(x || "").replace(/<[^>]+>/g, ""); }
function quizCard(r, n, total) {
  const blank = r.blank && (QZ.phase === "again" || n % 3 !== 2);   // mostly blanks when there is one; some reveal cards
  const ask = blank
    ? `<p class="qz-ask">${esc(r.blank.before)} <span class="qz-blank">____</span> ${esc(r.blank.after)}</p>
       <p class="small">Fill the blank: what's the right form? <span class="dim">(you said: ${r.said})</span></p>`
    : `<p class="qz-ask">✗ ${r.said}</p><p class="small">${r.nat ? "Right, but say it more naturally." : "Fix it: say the correct sentence out loud."}</p>`;
  return `
    <div class="qz-card ${r.top ? "top" : ""}" data-n="${n}">
      <p class="qz-top small">${QZ.phase === "again" ? "↻ 다시" : `${n + 1}/${total}`} · ${dayLabel(r.date)}${r.top ? ' · <span class="dm-top">🔁 자주 틀려요</span>' : ""}${r.type ? ` · ${esc(r.type)}` : ""}</p>
      ${ask}
      <button class="qz-hint small" type="button">💡 힌트</button><p class="qz-why small" hidden>${r.why || "no hint"}</p>
      <button class="qz-show" type="button">정답 보기</button>
      <div class="qz-ans" hidden>
        <p class="qz-better">✓ ${blank ? `${esc(r.blank.before)} <b>${esc(r.blank.answer)}</b> ${esc(r.blank.after)}` : r.better}</p>
        ${r.example ? `<p class="small">예) ${r.example}</p>` : ""}
        <button class="dm-say small" type="button" data-say="${esc(plainText(r.better))}">🔊 듣고 따라 하기</button>
        <div class="qz-mark"><button class="qz-ok" type="button">알았어 ✔</button><button class="qz-no" type="button">몰랐어 ✗</button></div>
      </div>
    </div>`;
}
function quizRender() {
  const box = document.getElementById("qz");
  if (!box) return;
  const list = QZ.phase === "again" ? QZ.again : QZ.cards;
  if (!QZ.cards.length) { box.innerHTML = '<p class="small">No mistakes in the last 7 days. 🎉</p>'; return; }
  if (QZ.i >= list.length) {
    if (QZ.phase === "main" && QZ.again.length) {
      QZ.phase = "again"; QZ.i = 0;
      box.innerHTML = `<p class="qz-mid">${Object.values(QZ.first).filter(Boolean).length}/${QZ.cards.length} first try · ${QZ.again.length} coming back once more ↻</p><button class="qz-next" type="button">계속</button>`;
      return;
    }
    const ok = Object.values(QZ.first).filter(Boolean).length;
    box.innerHTML = `<p class="qz-score">${ok}/${QZ.cards.length} ✔</p>
      <p class="small">${ok === QZ.cards.length ? "Perfect! 완벽해요 👏" : "Counted on the first try. Missed ones are worth writing in your notebook ✍️"}</p>
      <button class="qz-restart" type="button">🎯 다시 하기 (새 10문제)</button> <a class="small" href="#/mistakes">오늘의 실수 »</a>`;
    return;
  }
  // 📋 dropdown + ◀ ▶ (2026-12-10, same as 단어 카드). Marks: ✔ / ✗ per card, · = not marked yet.
  const mark = (n) => QZ.phase === "again" ? "↻" : n in QZ.first ? (QZ.first[n] ? "✔" : "✗") : "·";
  const items = list.map((r, n) => `<li><button type="button" class="cl-go qz-go${n === QZ.i ? " on" : ""}" data-i="${n}"><span class="cl-n">${n + 1}</span> <span class="qz-st">${mark(n)}</span> ${r.blank ? `${esc(r.blank.before)} ___ ${esc(r.blank.after)}` : r.said}${r.top ? ' <span class="small">🔁</span>' : ""}</button></li>`).join("");
  const wasOpen = !!box.querySelector(".card-list[open]");
  box.innerHTML = `<details class="card-list qz-list"${wasOpen ? " open" : ""}><summary>📋 전체 목록 ${list.length}개 <span class="small">${Object.keys(QZ.first).length}/${QZ.cards.length} marked · tap to jump</span></summary><ol>${items}</ol></details>
    <div class="card-nav">
      <button class="qz-prev" type="button" aria-label="이전"${QZ.i === 0 ? " disabled" : ""}>◀</button>
      ${quizCard(list[QZ.i], QZ.i, list.length)}
      <button class="qz-nextcard" type="button" aria-label="다음">${QZ.i >= list.length - 1 ? "끝 ▶" : "▶"}</button>
    </div>
    <div class="qz-bar"><span style="width:${Math.round((QZ.i / list.length) * 100)}%"></span></div>
    <p class="small card-keys">← → 이동 · Space 정답 보기 · 1 몰랐어 · 2 알았어</p>`;
}
function quizGo(n) {
  const list = QZ.phase === "again" ? QZ.again : QZ.cards;
  if (n < 0) return;
  if (n >= list.length) {   // past the last card → results (unmarked cards just don't count)
    QZ.i = list.length;
  } else QZ.i = n;
  quizRender();
}
function quizMark(ok) {
  const box = document.getElementById("qz"), ans = box && box.querySelector(".qz-ans");
  if (!ans || ans.hidden) return;
  if (QZ.phase === "main") {
    QZ.first[QZ.i] = ok;
    const card = QZ.cards[QZ.i];
    QZ.again = QZ.again.filter((c) => c !== card);
    if (!ok) QZ.again.push(card);
  }
  quizGo(QZ.i + 1);
}
function quizKey(e) {
  if (!document.getElementById("qz")) return document.removeEventListener("keydown", quizKey);
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const box = document.getElementById("qz");
  if (e.key === "ArrowRight") { e.preventDefault(); quizGo(QZ.i + 1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); quizGo(QZ.i - 1); }
  else if (e.key === " ") { const b = box.querySelector(".qz-show:not([hidden])"); if (b) { e.preventDefault(); b.click(); } }
  else if (e.key === "1") quizMark(false);
  else if (e.key === "2") quizMark(true);
}
function quizStart() {
  QZ.cards = quizPool(); QZ.i = 0; QZ.first = {}; QZ.again = []; QZ.phase = "main";
  quizRender();
}
function viewQuiz() {
  return {
    title: "퀴즈",
    html: `
      <div class="box ac-mistake">
        <div class="box-title">▼ 🎯 실수 퀴즈 · 최근 7일 <a class="title-link" href="#/mistakes">오늘의 실수 »</a></div>
        <div class="box-body"><div id="qz"></div></div>
      </div>`,
    after() {
      quizStart();
      document.removeEventListener("keydown", quizKey);
      document.addEventListener("keydown", quizKey);
      const box = document.getElementById("qz");
      let x0 = null;
      box.addEventListener("touchstart", (e) => { if (e.target.closest(".qz-card")) x0 = e.touches[0].clientX; }, { passive: true });
      box.addEventListener("touchend", (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) quizGo(QZ.i + (dx < 0 ? 1 : -1));
      });
    },
  };
}

function viewCategory(key) {
  const cat = CATEGORIES[key];
  if (!cat) return viewNotFound();
  const posts = visiblePosts().filter((p) => p.category === key);
  return {
    title: cat.name,
    // 팟캐스트: one title line per post, no summary/tags (asked 2026-12-06: "why is there so much text")
    html: listBox(`▣ ${cat.name} (${posts.length})`, posts, "", acOf(key), key === "podcast"),
  };
}

function viewTag(tag) {
  const posts = visiblePosts().filter((p) => p.tags.includes(tag));
  return { title: `#${tag}`, html: listBox(`▣ 태그: #${escapeHtml(tag)} (${posts.length})`, posts) };
}

function viewPost(id) {
  const posts = visiblePosts();
  const i = posts.findIndex((p) => p.id === id);
  if (i === -1) return viewNotFound();
  const p = posts[i];
  const newer = posts[i - 1];
  const older = posts[i + 1];
  const cat = CATEGORIES[p.category];
  return {
    title: p.title,
    html: `
      <article class="box post-full ${acPost(p)}">
        <div class="box-title">▣ ${cat ? cat.name : "글"}</div>
        <div class="box-body">
          ${postMeta(p)}
          <h2>${p.title}</h2>
          <div class="post-content">${p.content.map(renderBlock).join("\n")}</div>
          <div class="post-nav">
            <span>${older ? `<a href="#/post/${older.id}">« ${older.title}</a>` : ""}</span>
            <span>${newer ? `<a href="#/post/${newer.id}">${newer.title} »</a>` : ""}</span>
          </div>
          <p class="back"><a href="${cat ? `#/category/${p.category}` : "#/"}">↑ 목록으로</a></p>
        </div>
      </article>`,
  };
}

// ===== 단어 카드 =====
// 오늘 집중할 단어 (S.anki.focus, 최대 5개, 많이 틀린 순서). 누르면 뒤집힌다.
// 한→영: 단어를 보고 뜻을 떠올린다. 영→한: 뜻을 보고 한국어를 써 본다 (입력하면 맞는지 확인).
// "알아요"는 빼고 (오늘 하루 이 브라우저에 기억), "다시"는 맨 뒤로 보낸다.
// 단축키: Space 뒤집기 · 1 다시 · 2 알아요 · 입력칸에서 Enter = 확인

// 예문에서 단어를 굵게: 기본형에서 "다"를 떼고, 맞는 앞부분이 나올 때까지 줄여서 찾는다 (지겹다 → 지겨워요).
// 받침이 바뀌는 불규칙 (지겹 → 지겨워, 듣 → 들어)은 끝 글자의 받침을 뗀 형태로도 찾아본다.
function dropBatchim(s) {
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  if (c < 0 || c > 11171 || c % 28 === 0) return null;
  return s.slice(0, -1) + String.fromCharCode(0xac00 + c - (c % 28));
}

function boldWord(sentence, word) {
  const stem = word.replace(/다$/, "");
  // 한 글자만 남으면 어절 첫 글자일 때만 인정한다 (데우다 → "데워"는 OK, "그런데"는 아님)
  const find = (p, short) => {
    let i = sentence.indexOf(p);
    while (short && i > 0 && !/\s/.test(sentence[i - 1])) i = sentence.indexOf(p, i + 1);
    return i;
  };
  for (let n = stem.length; n >= 1; n--) {
    const part = stem.slice(0, n), short = n === 1;
    let i = find(part, short);
    if (i < 0 && dropBatchim(part)) i = find(dropBatchim(part), short);
    if (i < 0) continue;
    let j = i + n;
    while (j < sentence.length && !/[\s.,!?~]/.test(sentence[j])) j++;
    return escapeHtml(sentence.slice(0, i)) + `<b>${escapeHtml(sentence.slice(i, j))}</b>` + escapeHtml(sentence.slice(j));
  }
  return escapeHtml(sentence);
}

// 띄어쓰기 여러 칸·앞뒤 공백·마침표는 무시하고, 띄어쓰기 자체는 그대로 비교한다.
const normAnswer = (s) => s.normalize("NFC").trim().replace(/\s+/g, " ").replace(/[.!?~]+$/, "");

const cardStore = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 안 돼도 카드는 된다 */ }
  },
};

function speakKo(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  u.rate = 0.9;
  const voice = speechSynthesis.getVoices().find((v) => v.lang && v.lang.replace("_", "-").startsWith("ko"));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

// 단어 카드 (2026-12-10): only the 📌 top 20 pinned words of the last 7 days (the 오늘 집중 5 list is gone).
// ← → move through the cards, Space flips, 1 다시 / 2 알아요 mark and go on; 📋 dropdown = the full list to jump to.
function viewCards() {
  const pw = (S.anki && S.anki.pinned_week) || { date: "", days: 7, words: [] };
  const words = pw.words;
  const total = words.length;
  const title = `📌 고정한 단어 top ${total}`;
  const list = words.map((w, i) => `<li><button type="button" class="cl-go" data-i="${i}"><span class="cl-n">${i + 1}</span> <b>${escapeHtml(w.word)}</b> <span class="small">${escapeHtml(w.meaning)}</span>${w.pins > 1 ? ` <span class="badge">📌${w.pins}</span>` : ""}<span class="cl-ok">✓</span></button></li>`).join("");
  return {
    title,
    html: `
      <div class="box ac-green">
        <div class="box-title">▣ ${title} <span class="small">· 최근 ${pw.days}일 · 많이 고정한 순</span></div>
        <div class="box-body">
          <details class="card-list"><summary>📋 전체 목록 ${total}개 <span class="small">tap a word to jump</span></summary><ol>${list}</ol></details>
          <div class="card-top">
            <div class="card-mode" role="group" aria-label="방향">
              <button type="button" data-mode="ko">한 → 영</button>
              <button type="button" data-mode="en">영 → 한</button>
            </div>
            <span id="card-count" class="small"></span>
          </div>
          <div class="card-nav">
            <button id="card-prev" type="button" aria-label="이전">◀</button>
            <div id="card" class="card" role="button" tabindex="0" aria-live="polite"></div>
            <button id="card-next" type="button" aria-label="다음">▶</button>
          </div>
          <form id="card-type" class="card-type">
            <input id="card-input" type="text" size="1" lang="ko" autocomplete="off" autocapitalize="off" spellcheck="false"
                   placeholder="한국어로 써 보세요 (Enter)">
            <button type="submit">확인</button>
          </form>
          <div id="card-grade" class="card-grade">
            <button id="card-again" type="button">✕ 다시 <kbd>1</kbd></button>
            <button id="card-know" type="button">○ 알아요 <kbd>2</kbd></button>
          </div>
          <p class="small card-keys">← → 이동 · Space 뒤집기 · 1 다시 · 2 알아요</p>
        </div>
      </div>`,
    after() {
      const $c = (id) => document.getElementById(id);
      const card = $c("card"), count = $c("card-count"), grade = $c("card-grade");
      const typeForm = $c("card-type"), input = $c("card-input");
      const knownKey = "cards-known-pinned";
      let mode = cardStore.get("cards-mode", "ko");
      let i = 0, flipped = false, typed = null;

      const known = () => {
        const k = cardStore.get(knownKey, {});
        return k.date === pw.date ? k.words || [] : [];
      };
      const setKnown = (word, on) => {
        const ws = new Set(known());
        on ? ws.add(word) : ws.delete(word);
        cardStore.set(knownKey, { date: pw.date, words: [...ws] });
      };

      function badges(w) {
        const b = [];
        if (known().includes(w.word)) b.push(`<span class="badge good">○ 알아요</span>`);
        if (w.again) b.push(`<span class="badge bad">✕${w.again} 이번 주 틀림</span>`);
        if (w.trouble) b.push(`<span class="badge warn">trouble</span>`);
        if (w.pins > 1) b.push(`<span class="badge">📌${w.pins}</span>`);
        return b.length ? `<span class="card-badges">${b.join("")}</span>` : "";
      }
      const front = (w) => mode === "ko"
        ? `${badges(w)}<b>${escapeHtml(w.word)}</b>`
        : `${badges(w)}<span class="card-meaning big">${escapeHtml(w.meaning)}</span><small>한국어로?</small>`;
      function back(w) {
        let check = "";
        if (mode === "en" && typed !== null) {
          check = normAnswer(typed) === normAnswer(w.word)
            ? `<span class="card-check ok">✔ ${escapeHtml(typed)}</span>`
            : `<span class="card-check no">✕ ${escapeHtml(typed || "(빈칸)")}</span>`;
        }
        const speak = "speechSynthesis" in window && w.example
          ? `<button type="button" class="card-speak" aria-label="예문 듣기">🔊</button>` : "";
        return `${check}<b>${escapeHtml(w.word)}</b>` +
          `<span class="card-meaning">${escapeHtml(w.meaning)}</span>` +
          (w.example ? `<span class="card-ex">${boldWord(w.example, w.word)} ${speak}</span>` : "") +
          (w.translation ? `<small>${escapeHtml(w.translation)}</small>` : "") +
          (w.cf ? `<span class="card-cf">cf) ${escapeHtml(w.cf)}</span>` : "");
      }

      function show() {
        flipped = false; typed = null;
        grade.classList.remove("on");
        const k = known();
        count.textContent = total ? `${i + 1} / ${total} · 알아요 ${k.length}` : "";
        document.querySelectorAll(".cl-go").forEach((b) => {
          const w = words[+b.dataset.i];
          b.classList.toggle("on", +b.dataset.i === i);
          b.classList.toggle("ok", k.includes(w.word));
        });
        typeForm.hidden = !(mode === "en" && total);
        input.value = "";
        card.innerHTML = total ? front(words[i]) : "<b>아직 없어요</b><small>Anki에서 단어를 고정하면 (P) 여기에 나와요</small>";
        $c("card-prev").disabled = i === 0;
        $c("card-next").disabled = i >= total - 1;
        if (!typeForm.hidden && matchMedia("(hover: hover)").matches) input.focus();
      }
      function go(n) { if (!total) return; i = Math.max(0, Math.min(total - 1, n)); show(); }
      function flip() {
        if (!total) return;
        flipped = !flipped;
        grade.classList.toggle("on", flipped);
        typeForm.hidden = flipped || mode !== "en";
        card.innerHTML = flipped ? back(words[i]) : front(words[i]);
        if (flipped) card.focus();
      }
      function mark(ok) { if (!flipped) return; setKnown(words[i].word, ok); i < total - 1 ? go(i + 1) : show(); }

      function setMode(m) {
        mode = m;
        cardStore.set("cards-mode", m);
        document.querySelectorAll(".card-mode button").forEach((b) =>
          b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
        show();
      }

      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-speak")) { e.stopPropagation(); return speakKo(words[i].example); }
        flip();
      });
      typeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        typed = input.value;
        if (!flipped) flip();
        typed = null;
      });
      $c("card-prev").addEventListener("click", () => go(i - 1));
      $c("card-next").addEventListener("click", () => go(i + 1));
      $c("card-again").addEventListener("click", () => mark(false));
      $c("card-know").addEventListener("click", () => mark(true));
      document.querySelectorAll(".card-mode button").forEach((b) =>
        b.addEventListener("click", () => setMode(b.dataset.mode)));
      document.querySelectorAll(".cl-go").forEach((b) => b.addEventListener("click", () => {
        go(+b.dataset.i);
        b.closest("details").open = false;
        card.scrollIntoView({ block: "center" });
      }));

      function onKey(e) {
        if (!document.getElementById("card")) return document.removeEventListener("keydown", onKey);
        if (e.target === input || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === " " || (e.key === "Enter" && e.target === card)) { e.preventDefault(); flip(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
        else if (e.key === "1") mark(false);
        else if (e.key === "2") mark(true);
      }
      document.addEventListener("keydown", onKey);

      // swipe on phones
      let x0 = null;
      card.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      card.addEventListener("touchend", (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) { e.preventDefault(); go(i + (dx < 0 ? 1 : -1)); }
      });

      setMode(mode === "en" ? "en" : "ko");
    },
  };
}

// ===== 이번 주 =====
const BLOCK_ICON = { done: "☑", todo: "☐", skip: "–", note: "·" };
const DAY_KO = { Mon: "월", Tue: "화", Wed: "수", Thu: "목", Fri: "금", Sat: "토", Sun: "일" };

function viewWeek() {
  const w = S.week;
  if (!w) return { title: "이번 주", html: listBox("▣ 이번 주", [], "", "ac-blue") };
  const cd = lessonCountdown();
  const today = ymd(new Date());
  const rows = w.schedule.map((r) => `
      <tr class="${r.date === today ? "today" : ""}${r.optional ? " optional" : ""}">
        <th>${DAY_KO[r.day] || r.day}<br><span class="small">${r.date.slice(5).replace("-", ".")}</span></th>
        <td>${r.blocks.map((b) => `<span class="blk ${b.state}">${BLOCK_ICON[b.state]} ${niceHtml(b)}</span>`).join("")}</td>
      </tr>`).join("");
  const nw = w.new.filter((g) => g.n);
  const listen = S.listening;
  const box = (t, body) => `<div class="box ac-blue"><div class="box-title">${t}</div><div class="box-body page">${body}</div></div>`;
  let html = box(`▣ 이번 주 · ${normDate(w.start)} 수업 (${w.lesson}회) 다음 주`, `
      <p class="week-head"><span class="dday">${cd ? cd.label : ""}</span> ${cd ? cd.when : ""}</p>
      <p>진도 <span class="bar">${bar(w.blocks.done, w.blocks.planned, 20)}</span> ${w.blocks.done}/${w.blocks.planned}</p>
      <h4>새 문법</h4>
      ${w.light ? "<p>가벼운 주: 새 문법 없이 지난 3주 문법을 복습해요.</p>" :
        `<ul>${nw.map((g) => `<li><a href="#/grammar/${g.n}">#${g.n} ${esc(g.form)}</a> — ${esc(g.meaning)}</li>`).join("")}</ul>`}
      <h4>계획</h4>
      <table class="sched">${rows}</table>`);
  html += box("▣ 복습", `<p>${w.review}</p>`);
  if (listen) {
    html += box("▣ 이번 주 듣기", `
      <p><a href="${esc(listen.url)}" target="_blank" rel="noopener">${esc(listen.title)}</a> <span class="small">${esc(listen.channel)} · ${esc(listen.section || "")}</span></p>
      <p class="small">${esc(listen.progress || "")}${listen.result ? " · " + esc(listen.result) : ""}</p>
      <p><a href="#/listening">→ 듣기 페이지 (구간 재생 · 스크립트 · 한 줄 반복)</a></p>`);
  }
  if (w.words.length) html += box(`▣ 수업 단어 (${w.lesson}회)`, `<ul>${w.words.map((x) => `<li>${x}</li>`).join("")}</ul>`);
  if (w.questions.length) html += box("▣ 선생님께 물어볼 것", `<ol>${w.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>`);
  if (w.report) html += box("▣ 주간 리포트", `<p>${w.report.replace(/\n/g, "<br>")}</p>`);
  return { title: "이번 주", html };
}

// ===== 듣기 (#/listening, #/listening/<folder>) =====
// 이번 주 디디 클립을 YouTube에서 그 구간만 재생한다 (mp3는 공개 사이트에 올리지 않는다).
// 스크립트는 1단계(스크립트 없이 듣기)가 끝나기 전에는 숨기고, 그 뒤에는 눌러서 보기.
const STEP_NAMES = ["스크립트 없이 듣기", "스크립트로 확인", "말투 패턴", "따라 말하기"];
const STEP_TIPS = [
  "자막 없이 끝까지 들어요. 몇 % 알아들었는지 생각해 보세요.",
  "스크립트를 눌러서 보면서, 놓친 부분이 왜 안 들렸는지 확인해요.",
  "디디가 이야기를 시작하고, 잇고, 끝내는 말투를 찾아요.",
  "한 줄씩 🔁 반복: 0.75×로 따라 말하고, 1×로 한 번 더.",
];
const fmtTime = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const shortTitle = (c) => String(c.title || c.folder).split("|")[0].trim();
const allClips = () => S.clips || [];

function currentClip() {
  const cur = S.listening && allClips().find((c) => c.folder === S.listening.folder);
  return cur || allClips()[0] || null;
}

function stepIndex(c) {
  const i = (c.steps || []).indexOf(false);
  return i < 0 ? 4 : i;   // 0..3 = next step, 4 = all done
}

// 홈: 이번 주 듣기로 가는 한 줄
function listenLink() {
  const c = currentClip();
  if (!c) return "";
  const next = stepIndex(c);
  const state = next >= 4 ? "4단계 모두 완료 ✔" : `다음: ${next + 1}단계 ${STEP_NAMES[next]}`;
  return `
    <a class="box today-link ac-blue" href="#/listening">
      <div class="box-title">▼ 이번 주 듣기 <span class="title-link">${(c.steps || []).filter(Boolean).length}/4 단계 »</span></div>
      <div class="box-body"><p class="today-peek">🎧 ${esc(shortTitle(c))} <span class="small">(${esc(c.section)}) · ${state}</span></p></div>
    </a>`;
}

function viewListening(folder) {
  const c = folder ? allClips().find((x) => x.folder === folder) : currentClip();
  if (!c) {
    return { title: "듣기", html: `<div class="box ac-blue"><div class="box-title">▣ 듣기</div><div class="box-body"><p>아직 클립이 없어요.</p></div></div>` };
  }
  const next = stepIndex(c);
  const isCurrent = S.listening && S.listening.folder === c.folder;
  const ytLink = `${esc(c.url)}&t=${Math.floor(c.start)}s`;

  // 놓친 부분 → 그 시간에 시작하는 줄에 표시
  const why = {};
  const missedLine = new Set();
  for (const [a, b, , reason, ids] of c.missed || []) {
    let first = -1;
    if (ids && ids.length) {   // line numbers from the notes: exact
      ids.filter((i) => i >= 0 && i < c.lines.length).forEach((i) => { missedLine.add(i); if (first < 0) first = i; });
      if (first >= 0 && reason) why[first] = (why[first] ? why[first] + " / " : "") + reason;
      continue;
    }
    c.lines.forEach(([st], i) => {
      if (st >= a - 1.5 && st <= Math.max(a, b) + 1.5) {
        missedLine.add(i);
        if (first < 0) first = i;
      }
    });
    if (first < 0) {
      first = c.lines.findIndex(([st]) => st >= a - 1.5);
      if (first >= 0) missedLine.add(first);
    }
    if (first >= 0 && reason) why[first] = (why[first] ? why[first] + " / " : "") + reason;
  }
  const showMissed = c.steps[1];
  // step 4 (2026-11-30): 🗣 = shadowed, 🔎 = I looked something up in this line
  const shadowSet = new Set((c.shadowed || []).flatMap((x) => x.ids));
  const lookAt = {};
  (c.lookups || []).forEach((x) => x.ids.forEach((i) => { (lookAt[i] = lookAt[i] || []).push(x.expr); }));
  const lines = c.lines.map(([st, , text], i) => `
      <li class="ln${showMissed && missedLine.has(i) ? " missed" : ""}${shadowSet.has(i) ? " shadowed" : ""}" data-i="${i}">
        <button type="button" class="ln-time" data-seek="${i}">${fmtTime(st)}</button>
        <span class="ln-text">${shadowSet.has(i) ? '<span class="ln-mark" title="따라 했어요 (4단계)">🗣</span>' : ""}${lookAt[i] ? `<span class="ln-mark" title="찾아봤어요: ${esc(lookAt[i].join(", "))}">🔎</span>` : ""}${esc(text)}${lookAt[i] ? `<span class="ln-look">🔎 ${esc(lookAt[i].join(" · "))}</span>` : ""}${showMissed && why[i] ? `<span class="ln-why">${esc(why[i])}</span>` : ""}</span>
        <button type="button" class="ln-loop" data-loop="${i}" title="이 줄 반복">🔁</button>
      </li>`).join("");

  const chips = STEP_NAMES.map((name, i) => `<span class="step ${c.steps[i] ? "done" : i === next ? "next" : ""}">${c.steps[i] ? "✔" : i + 1} ${name}</span>`).join("");
  const scriptHidden = !c.steps[0];
  const box = (t, body, cls = "ac-blue") => `<div class="box ${cls}"><div class="box-title">${t}</div><div class="box-body page">${body}</div></div>`;

  let html = box(`▣ ${isCurrent ? "이번 주 듣기" : "지난 클립"} · ${esc(c.section)}`, `
      <p class="listen-title">🎧 <a href="${ytLink}" target="_blank" rel="noopener">${esc(shortTitle(c))}</a></p>
      <p class="small">${esc(c.channel || "")}${c.result ? ` · 알아들은 정도 ${esc(c.result)}` : ""}</p>
      <div class="steps">${chips}</div>
      ${next < 4 ? `<p class="step-tip"><b>${next + 1}단계</b> ${STEP_TIPS[next]}</p>` : `<p class="step-tip">4단계 모두 끝났어요. 처음부터 다시 들어 보세요.</p>`}
      <div class="player-wrap"><div id="yt-player"></div></div>
      <div class="player-bar">
        <button type="button" class="en-toggle" id="pl-play">▶ 재생</button>
        <button type="button" class="en-toggle" id="pl-back">↺ 5초</button>
        <span class="speeds">${[0.75, 1, 1.25].map((r) => `<button type="button" class="en-toggle speed${r === 1 ? " on" : ""}" data-rate="${r}">${r}×</button>`).join("")}</span>
        <span class="small" id="pl-status"></span>
      </div>
      <p class="small">재생이 안 되면 <a href="${ytLink}" target="_blank" rel="noopener">YouTube에서 열기</a> (${esc(c.section)} 구간)</p>`);

  html += box(`▣ 스크립트 (${c.lines.length}줄)`, `
      <p class="small">시간을 누르면 그 줄로 가요 · 🔁 그 줄만 반복 · 문장을 누르면 보여요${showMissed ? " · <span class=\"missed-key\">빨간 줄</span> = 놓친 부분" : ""}</p>
      ${scriptHidden ? `<p class="script-gate"><button type="button" class="en-toggle" id="script-show">그래도 스크립트 보기</button> <span class="small">1단계는 스크립트 없이 들어요</span></p>` : ""}
      <p class="script-tools"${scriptHidden ? " hidden" : ""}><button type="button" class="en-toggle" id="script-all">모두 보기</button></p>
      <ol class="lines blur"${scriptHidden ? " hidden" : ""} id="lines">${lines}</ol>`);

  const nums = (ids) => {   // [2, 3] → "2–3", [37] → "38" (1-based like the notes)
    const a = ids.map((i) => i + 1);
    return a.length > 1 && a[a.length - 1] - a[0] === a.length - 1 ? `${a[0]}–${a[a.length - 1]}` : a.join(", ");
  };
  if ((c.shadowed || []).length) {
    html += box("🗣 따라 한 줄 (4단계)", `<p class="small">스크립트에서 🗣 표시 · 줄 번호는 노트와 같아요</p><ul class="study-list">${c.shadowed.map((x) =>
      `<li><span class="tag">${nums(x.ids)}</span> ${esc(x.what)}</li>`).join("")}</ul>`);
  }
  if ((c.lookups || []).length) {
    html += box("🔎 찾아본 문법", `<p class="small">스크립트에서 🔎 표시</p><ul class="study-list">${c.lookups.map((x) =>
      `<li><span class="tag">${nums(x.ids)}</span> <b>${esc(x.expr)}</b><br><span class="small">${esc(x.meaning)}</span></li>`).join("")}</ul>`);
  }
  // 말투 패턴 (reorganized 2026-11-29): ★ my picks as cards in story order, then the rest by kind
  if (c.patterns && c.patterns.length) {
    const KIND = { Opener: "시작", Connector: "연결", Ending: "어미", Softener: "부드럽게", "Fillers & softeners": "부드럽게",
                   Aside: "혼잣말", "Reactions & asides": "반응", Reaction: "반응", Story: "이야기", Closer: "마무리" };
    const kindKo = (k) => KIND[k] || k;
    const picks = c.patterns.filter((x) => x.borrow);
    const rest = c.patterns.filter((x) => !x.borrow);
    const card = (x, n) => `
      <div class="pat-card">
        <div class="pat-head"><span class="pat-n">${n}</span><span class="tag">${esc(kindKo(x.kind))}</span><b>${esc(x.pattern)}</b></div>
        ${x.mine ? `<p class="pat-mine">🎙 ${esc(x.mine)}</p>` : ""}
        <p class="pat-clip">🎧 ${esc(x.sentence)}${x.en ? `<br><i>${esc(x.en)}</i>` : ""}</p>
        <p class="small">${esc(x.does)}</p>
      </div>`;
    if (picks.length) {
      html += box(`★ 이번 주 내 패턴 (${picks.length})`,
        `<p class="small">팟캐스트 v2 이야기 순서 · 🎙 내 문장 · 🎧 클립 문장</p>${picks.map((x, k) => card(x, k + 1)).join("")}`, "ac-yellow");
    }
    if (rest.length) {
      const kinds = [...new Set(rest.map((x) => kindKo(x.kind)))];
      html += box(picks.length ? `▣ 다른 말투 패턴 (${rest.length})` : "▣ 말투 패턴 (팟캐스트에 써 보기)",
        kinds.map((k) => `<p class="pat-kind">${esc(k)}</p>` + rest.filter((x) => kindKo(x.kind) === k)
          .map((x) => ko(`${x.pattern} · ${x.sentence}`, [x.en, x.does].filter(Boolean).join(" · "))).join("")).join("") +
        `<p class="small hover-tip">눌러서 뜻 보기</p>`);
    }
  }
  if (c.sentences.length) {
    html += box("▣ 문장", c.sentences.map((x) => ko(`${x.ko}${/^#/.test(x.n) ? "  " + x.n : ""}`, x.why)).join(""));
  }
  if (c.words.length) {
    html += box(`▣ 단어 (${c.words.length})`, c.words.map((w) => ko(`${w.word} · ${w.example}`, w.meaning)).join("") +
      `<p class="small hover-tip">눌러서 뜻 보기</p>`, "ac-green");
  }
  const others = allClips().filter((x) => x.folder !== c.folder);
  if (others.length || !isCurrent) {
    html += box("▣ 다른 클립", `<ul>${allClips().map((x) => `<li>${x.folder === c.folder ? "▶ " : ""}<a href="#/listening/${encodeURIComponent(x.folder)}">${esc(x.folder.slice(0, 10))} · ${esc(shortTitle(x))}</a> <span class="small">${esc(x.section)}${x.result ? " · " + esc(x.result) : ""}</span></li>`).join("")}</ul>`);
  }
  return { title: "듣기", html, after: () => setupListening(c) };
}

// YouTube IFrame API는 듣기 페이지를 열 때 한 번만 불러온다.
let ytPromise = null;
function loadYouTube() {
  if (!ytPromise) {
    ytPromise = new Promise((resolve) => {
      if (window.YT && window.YT.Player) return resolve(window.YT);
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.onerror = () => resolve(null);
      document.head.appendChild(tag);
    });
  }
  return ytPromise;
}

let listenTimer = null;
function setupListening(c) {
  clearInterval(listenTimer);
  const list = document.getElementById("lines");
  const status = document.getElementById("pl-status");
  const playBtn = document.getElementById("pl-play");
  let player = null;
  let loop = null;      // 반복 중인 줄 번호
  let nowLine = -1;

  const showScript = () => {
    list.hidden = false;
    document.querySelector(".script-tools").hidden = false;
    const gate = document.querySelector(".script-gate");
    if (gate) gate.remove();
  };
  const gateBtn = document.getElementById("script-show");
  if (gateBtn) gateBtn.addEventListener("click", showScript);
  document.getElementById("script-all").addEventListener("click", (e) => {
    const blurred = list.classList.toggle("blur");
    e.target.textContent = blurred ? "모두 보기" : "다시 가리기";
  });

  const setLoop = (i) => {
    loop = loop === i ? null : i;
    list.querySelectorAll(".ln").forEach((li) => li.classList.toggle("looping", Number(li.dataset.i) === loop));
    status.textContent = loop === null ? "" : `🔁 ${loop + 1}번 줄 반복 중 (🔁 다시 누르면 끝)`;
    if (loop !== null) seekLine(loop);
  };
  const seekLine = (i) => {
    if (!player) return;
    player.seekTo(c.start + c.lines[i][0], true);
    player.playVideo();
  };

  list.addEventListener("click", (e) => {
    const seek = e.target.closest("[data-seek]");
    const lp = e.target.closest("[data-loop]");
    if (seek) return seekLine(Number(seek.dataset.seek));
    if (lp) return setLoop(Number(lp.dataset.loop));
    const li = e.target.closest(".ln");
    if (li) li.classList.toggle("open");
  });

  playBtn.addEventListener("click", () => {
    if (!player) return;
    if (player.getPlayerState() === 1) player.pauseVideo();
    else player.playVideo();
  });
  document.getElementById("pl-back").addEventListener("click", () => {
    if (player) player.seekTo(Math.max(c.start, player.getCurrentTime() - 5), true);
  });
  document.querySelectorAll(".speed").forEach((b) => b.addEventListener("click", () => {
    if (!player) return;
    player.setPlaybackRate(Number(b.dataset.rate));
    document.querySelectorAll(".speed").forEach((x) => x.classList.toggle("on", x === b));
  }));

  loadYouTube().then((YT) => {
    if (!YT || !document.getElementById("yt-player")) {
      status.textContent = "플레이어를 불러올 수 없어요. YouTube에서 열어 주세요.";
      return;
    }
    player = new YT.Player("yt-player", {
      host: "https://www.youtube-nocookie.com",
      videoId: c.id,
      playerVars: { start: Math.floor(c.start), end: Math.ceil(c.end), playsinline: 1, rel: 0, cc_load_policy: 0, iv_load_policy: 3 },
      events: {
        onStateChange: (e) => { playBtn.textContent = e.data === 1 ? "❚❚ 멈춤" : "▶ 재생"; },
        onError: () => { status.textContent = "재생이 안 돼요. 아래 YouTube 링크로 열어 주세요."; },
      },
    });
    listenTimer = setInterval(() => {
      if (!document.getElementById("lines")) return clearInterval(listenTimer);   // 다른 페이지로 갔다
      if (!player || !player.getCurrentTime) return;
      const rel = player.getCurrentTime() - c.start;
      if (loop !== null) {
        const [st, en] = c.lines[loop];
        if (rel > en + 0.25 || rel < st - 1) player.seekTo(c.start + st, true);
      }
      let i = -1;
      for (let k = 0; k < c.lines.length && c.lines[k][0] <= rel + 0.1; k++) i = k;
      if (i !== nowLine) {
        nowLine = i;
        list.querySelectorAll(".ln.now").forEach((li) => li.classList.remove("now"));
        const li = list.querySelector(`.ln[data-i="${i}"]`);
        if (li) li.classList.add("now");
      }
    }, 200);
  });
}

// ===== 문법 =====
function levelBar(l) {
  return `<span class="lv lv${l}">${"▮".repeat(l)}${"▯".repeat(5 - l)}</span>`;
}

function viewGrammar(focus) {
  const pts = S.grammar || [];
  const today = ymd(new Date());
  const counts = [0, 1, 2, 3, 4, 5].map((l) => pts.filter((p) => p.level === l).length);
  const max = Math.max(1, ...counts);
  const names = ["새로/틀림", "힌트 있으면", "힌트 없이", "주간 테스트 통과", "또 통과", "완벽"];
  const chart = counts.map((n, l) => `
      <tr><th>${levelBar(l)}</th><td><span class="bar">${"█".repeat(Math.round((n / max) * 20)) || "·"}</span> ${n}</td>
      <td class="small">${names[l]}</td></tr>`).join("");
  const newOnes = new Set(((S.week && S.week.new) || []).map((g) => g.n));
  const rows = pts.map((p) => {
    const days = Math.round((new Date(p.next) - new Date(today)) / 86400000);
    const next = p.due ? '<span class="due">오늘</span>' : `D-${days}`;
    return `
      <tr id="g-${p.n}" class="${String(p.n) === focus ? "focus" : ""}">
        <td>${p.n}</td>
        <td>${esc(p.point)} ${newOnes.has(p.n) ? '<span class="badge">이번 주</span>' : ""}</td>
        <td>${levelBar(p.level)}</td>
        <td>${next}</td>
      </tr>`;
  }).join("");
  const solid = pts.filter((p) => p.level >= 3).length;
  return {
    title: "문법",
    html: `
      <div class="box ac-blue">
        <div class="box-title">▣ 문법 ${pts.length}개 · 레벨 3 이상 ${solid}개</div>
        <div class="box-body page">
          <table class="levels">${chart}</table>
          <p class="small">레벨은 복습할 때마다 올라가고 (틀리면 내려가요) 다음 복습 날짜가 정해져요: 1 · 3 · 7 · 14 · 30 · 60일.</p>
        </div>
      </div>
      <div class="box ac-blue">
        <div class="box-title">▣ 전체 목록</div>
        <div class="box-body">
          <table class="gtable"><tr><th>#</th><th>문법</th><th>레벨</th><th>복습</th></tr>${rows}</table>
        </div>
      </div>`,
  };
}

function viewNotFound() {
  return {
    title: "404",
    html: `
      <div class="box ac-red">
        <div class="box-title">!! 404 !!</div>
        <div class="box-body">
          <p>페이지를 찾을 수 없어요.</p>
          <p><a href="#/">→ 홈으로 돌아가기</a></p>
        </div>
      </div>`,
  };
}

// ===== 라우터 =====
// 주소 예: #/  #/category/daily  #/post/2026-10-20-rain-wires  #/tag/코딩
function route() {
  const [, view = "", arg = ""] = location.hash.split("/");
  const param = decodeURIComponent(arg);

  const views = {
    "": viewHome,
    category: () => viewCategory(param),
    tag: () => viewTag(param),
    post: () => viewPost(param),
    cards: viewCards,
    week: viewWeek,
    today: viewToday,
    preview: viewPreview,
    mistakes: viewMistakes,
    quiz: viewQuiz,
    grammar: () => viewGrammar(param),
    listening: () => viewListening(param),
  };
  const page = (views[view] || viewNotFound)();

  content.innerHTML = page.html;
  // 오른쪽 칸 (다음 수업, Anki, 자꾸 까먹는 단어 …)은 홈에서만 보인다
  document.getElementById("layout").classList.add("no-right"); // 오늘 할 일은 홈 본문으로 옮김 (2026-11-26)
  if (page.after) page.after();
  document.title = page.title ? `${page.title} :: ${SITE_TITLE}` : `${SITE_TITLE} :: 한국어 공부 일지`;

  // 메뉴 강조: 글 화면에서는 그 글의 카테고리를 강조한다
  let current = view ? `#/${view}${arg ? "/" + arg : ""}` : "#/";
  if (view === "grammar") current = "#/grammar";
  if (view === "listening") current = "#/listening";
  if (view === "cards") current = "#/cards";
  if (view === "quiz") current = "#/mistakes";
  if (view === "post") {
    const p = allPosts.find((x) => x.id === param);
    if (p) current = `#/category/${p.category}`;
  }
  document.querySelectorAll("#menu a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === current);
  });

  // 휴대폰에서는 본문이 왼쪽 메뉴 아래에 있어서, 카드는 바로 보이도록 본문까지 내려간다
  if (view === "cards") content.scrollIntoView();
  else if (view === "grammar" && param) {
    const row = document.getElementById(`g-${param}`);
    if (row) row.scrollIntoView({ block: "center" });
  } else window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
// 오른쪽: 오늘 할 일 + 오늘의 단어
const rightToday = document.getElementById("right-today");
// (2026-11-26) 오른쪽 칸은 안 쓴다: 오늘 할 일 → 홈 본문 todayPlan()
loadPosts().then(route);

// ===== ▶ 한 줄 듣기 (lines 블록) =====
// data-src="로컬 예비" — 로컬 파일이 없으면(GitHub Pages) 네이버 링크로 재생
const linePlayer = new Audio();
let playingBtn = null;
linePlayer.addEventListener("ended", () => playingBtn && playingBtn.classList.remove("on"));
document.addEventListener("click", (e) => {
  const sf = e.target.closest("button.st-fix");
  if (sf) {
    const box = sf.closest(".st-box"), p = box.querySelector(`.st-why[data-k="${sf.dataset.k}"]`);
    const open = p && p.hidden;
    box.querySelectorAll(".st-why").forEach((x) => (x.hidden = true));
    box.querySelectorAll(".st-fix.on").forEach((x) => x.classList.remove("on"));
    if (p && open) { p.hidden = false; sf.classList.add("on"); }
    return;
  }
  const se = e.target.closest(".st-en");
  if (se) { se.classList.toggle("show"); return; }
  const pk = e.target.closest("button.pv-ko");
  if (pk) {
    const on = pk.classList.toggle("shown");
    pk.innerHTML = on ? `${esc(pk.dataset.ko)} <span class="small">hide</span>` : '한국어 보기 <span class="small">tap</span>';
    return;
  }
  const say = e.target.closest("button.dm-say");
  if (say) { speakKo(say.dataset.say); return; }
  const day = e.target.closest("button.dm-day");
  if (day) {
    const view = document.getElementById("dm-dayview");
    const on = !day.classList.contains("on");
    document.querySelectorAll("button.dm-day.on").forEach((x) => x.classList.remove("on"));
    if (on) {
      day.classList.add("on");
      const d = mistakeDays().find((x) => x.date === day.dataset.day);
      view.innerHTML = d ? `<p class="dm-dayhead"><span class="past-date">${dayLabel(d.date)}</span> ✏️ ${d.mistakes.length} · 💡 ${d.natural.length}</p>${mistakeRows(d)}` : "";
    } else view.innerHTML = "";
    return;
  }
  if (e.target.closest("#qz")) {
    const t = e.target;
    const card = t.closest(".qz-card");
    if (t.closest(".qz-hint")) { card.querySelector(".qz-why").hidden = false; t.closest(".qz-hint").hidden = true; return; }
    if (t.closest(".qz-show")) {
      card.querySelector(".qz-ans").hidden = false; t.closest(".qz-show").hidden = true;
      const list = QZ.phase === "again" ? QZ.again : QZ.cards;
      speakKo(plainText(list[QZ.i].better));
      return;
    }
    const ok = t.closest(".qz-ok"), no = t.closest(".qz-no");
    if (ok || no) { quizMark(!!ok); return; }
    if (t.closest(".qz-prev")) { quizGo(QZ.i - 1); return; }
    if (t.closest(".qz-nextcard")) { quizGo(QZ.i + 1); return; }
    const go = t.closest(".qz-go");
    if (go) { quizGo(+go.dataset.i); return; }
    if (t.closest(".qz-next")) { quizRender(); return; }
    if (t.closest(".qz-restart")) { quizStart(); return; }
  }
  const qt = e.target.closest("button.dm-quiztoggle");
  if (qt) {
    const w = qt.closest(".dm-wrap");
    const on = w.classList.toggle("quiz");
    qt.textContent = on ? "모두 보기" : "다시 가리기";
    if (on) w.querySelectorAll(".dm-card.shown").forEach((c) => c.classList.remove("shown"));
    const n = w.querySelector(".dm-count"); if (n) n.textContent = on ? 0 : w.querySelectorAll(".dm-card").length;
    return;
  }
  const card = e.target.closest(".dm-wrap.quiz .dm-card");
  if (card && !e.target.closest("summary, a, button")) {
    card.classList.toggle("shown");
    const w = card.closest(".dm-wrap"), n = w.querySelector(".dm-count");
    if (n) n.textContent = w.querySelectorAll(".dm-card.shown").length;
    return;
  }
  const en = e.target.closest(".lines .en");
  if (en) { en.classList.toggle("show"); return; }
  const tm = e.target.closest("button[data-talkmode]");
  if (tm) {
    const ul = tm.closest(".talk").querySelector(".talk-lines");
    ul.className = `lines talk-lines m-${tm.dataset.talkmode}`;
    ul.querySelectorAll(".show").forEach((x) => x.classList.remove("show"));
    tm.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === tm)));
    return;
  }
  const tko = e.target.closest(".talk-lines.m-hide .ko, .talk-lines.m-en .ko");
  if (tko) { tko.classList.toggle("show"); return; }
  const tog = e.target.closest("button.ko-toggle");
  if (tog) {
    const ul = tog.parentElement.nextElementSibling;
    const on = ul.classList.toggle("ko-hidden");
    tog.textContent = on ? "한국어 보기" : "한국어 숨기기";
    return;
  }
  const ko = e.target.closest(".lines.ko-hidden .ko");
  if (ko) { ko.classList.toggle("show"); return; }
  const btn = e.target.closest("button.play");
  if (!btn) return;
  const srcs = btn.dataset.src.split(" ");
  let i = 0;
  if (playingBtn) playingBtn.classList.remove("on");
  playingBtn = btn;
  btn.classList.add("on");
  const tryNext = () => {
    if (i >= srcs.length) { btn.classList.remove("on"); return; }
    linePlayer.src = srcs[i++];
    linePlayer.play().catch(() => {});
  };
  linePlayer.onerror = tryNext;
  tryNext();
});
