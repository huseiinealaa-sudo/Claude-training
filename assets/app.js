/* ============================================================
   تحدّي الإنجليزية — منهج A2 → B2
   المحرّك: التوجيه · المحتوى · الاختبارات · التكرار المتباعد
   ============================================================ */
"use strict";

const $ = s => document.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const AR = "٠١٢٣٤٥٦٧٨٩";
const n2 = n => String(n).replace(/\d/g, d => AR[+d]);
const DAY = 864e5;
/* اليوم بتوقيت الجهاز لا بتوقيت غرينتش، وإلّا انقلب التاريخ في الثالثة فجراً */
const dkey = t => { const d = t == null ? new Date() : new Date(t), p = x => String(x).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };
const today = () => dkey();
const dayAt = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dkey(d); };

/* ---- أيقونات الواجهة: خطٌّ واحد بسُمكٍ واحد ---- */
const I = (() => {
  const s = (d, f) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"' + (f ? ' data-fill="1"' : "") + ">" + d + "</svg>";
  return {
    play: s('<path d="M8 5.2v13.6L19 12z"/>', 1), pause: s('<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>', 1),
    next: s('<path d="M6 5.5v13l9-6.5zM16 5.5h2.4v13H16z"/>', 1), prev: s('<path d="M18 5.5v13L9 12zM5.600 5.500H8v13H5.600z"/>', 1),
    spk: s('<path d="M4 9.500v5h3.400L12 18.700V5.300L7.400 9.500z"/><path d="M15.600 9.200a4 4 0 0 1 0 5.600M18.200 6.700a7.600 7.600 0 0 1 0 10.600"/>'),
    mic: s('<rect x="9" y="3.500" width="6" height="10.500" rx="3"/><path d="M5.600 11.500a6.400 6.400 0 0 0 12.800 0M12 18v2.800"/>'),
    set: s('<path d="M4 7h9.500M18.500 7H20M4 17h1.500M10.500 17H20"/><circle cx="16" cy="7" r="2.400"/><circle cx="8" cy="17" r="2.400"/>'),
    back: s('<path d="M9.500 5.500 16 12l-6.500 6.500"/>'), go: s('<path d="M14.500 5.500 8 12l6.500 6.500"/>'),
    flame: s('<path d="M12.300 3.200c.6 3.600 4.900 5.300 4.900 10a5.200 5.200 0 0 1-10.400 0c0-2 .9-3.300 2-4.300.2 1.500.9 2.300 1.700 2.600-.4-3 .3-6 1.800-8.300z"/>'),
    lock: s('<rect x="5.500" y="11" width="13" height="9" rx="2"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'),
    ok: s('<path d="m5 12.700 4.500 4.500L19 7.500"/>'), x: s('<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>'),
    loop: s('<path d="M4.500 11.500V10a4 4 0 0 1 4-4H19l-2.700-2.700M19.500 12.500V14a4 4 0 0 1-4 4H5l2.700 2.700"/>'),
    cards: s('<rect x="4" y="7.500" width="12.500" height="12.500" rx="2"/><path d="M8.500 4H18a2 2 0 0 1 2 2v9.500"/>'),
    fix: s('<path d="M6 3.500h8.500L18.500 8v12.500H6z"/><path d="m9.200 14 2 2 3.800-4"/>'),
    words: s('<path d="M5 5.500A1.500 1.500 0 0 1 6.500 4H19v13H7a2 2 0 0 0-2 2z"/><path d="M5 19a2 2 0 0 0 2 2h12v-4M9 8.500h6"/>'),
    down: s('<path d="M12 4v11m-4.500-4.200L12 15.300l4.500-4.500M5 19.500h14"/>'), up: s('<path d="M12 15.500V4.500M7.500 8.700 12 4.200l4.500 4.500M5 13.500v6h14v-6"/>'),
    bin: s('<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7"/>'), add: s('<path d="M12 5.500v13M5.500 12h13"/>'),
    swap: s('<path d="M7 4.500v15m0 0-3-3m3 3 3-3M17 19.500v-15m0 0-3 3m3-3 3 3"/>')
  };
})();


/* ============================================================
   ١) الحالة والتخزين
   ============================================================ */
const KEY = "en-course-v2";
const OLD = "en-a2-b2-progress-v1";

let S = {
  srs: {},      // { itemId: {box, due, seen, miss} }
  done: {},     // { "unit-01/3": {score, at} }
  tests: {},    // { "unit-01": {score, passed, at} }
  errors: [],   // [{id, q, a, unit, at}]
  streak: { last: "", count: 0, best: 0 },
  daily: { date: "", items: 0 },
  rate: 1,
  /* أُضيفت في النسخة ٣ — كلّها اختياريّة، والحالة القديمة تُكمَل بقيمها الافتراضيّة */
  voices: { f: "", m: "", main: "f" },   // voiceURI لصوت المرأة والرجل ("" = الأفضل تلقائيّاً)
  show: 0,      // نصّ الحوار: ٠ ظاهر · ١ بلا ترجمة · ٢ مخفيّ (استماع أعمى)
  goal: 30,     // هدف اليوم بالدقائق
  log: {},      // { "2026-11-25": {sec, les, rev, hit} }
  mine: {},     // مفرداتي: { word: {w, ar, ctx, unit, at} }
  theme: "auto", // auto · light · calm · classic — خاصٌّ بالجهاز، لا يُنقل في الدمج
  /* أُضيفت في النسخة ٥ */
  nat: 1,       // ١ الصوت المسجَّل · ٠ صوت الجهاز
  speed: 1,     // سرعة الاستماع: ١ بطيئة · ٢ متوسطة · ٣ طبيعيّة
  heard: {},    // { "unit-01/3/1": {s: أعلى سرعةٍ فُهم بها, n: مرّات} }
  qz: {}        // تمارين لم تكتمل: { "unit-01/7/0": {i, r, ord, at} }
};

/* النسخ السابقة كانت تضيف أسئلة التمارين إلى التكرار، ولا شاشةَ تعرضها: تُنظَّف */
const isCard = id => !/\/q\d+$/.test(id);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const p = JSON.parse(raw); if (p && typeof p === "object") Object.assign(S, p); }
    else migrate();
  } catch (e) { /* تخزين محجوب أو تالف — نكمل بحالة نظيفة */ }
  if (!S.srs) S.srs = {};
  if (!S.errors) S.errors = [];
  if (!S.tests) S.tests = {};
  if (!S.done) S.done = {};
  if (!S.streak) S.streak = { last: "", count: 0, best: 0 };
  if (!S.voices || typeof S.voices !== "object") S.voices = { f: "", m: "", main: "f" };
  if (!S.log || typeof S.log !== "object") S.log = {};
  if (!S.mine || typeof S.mine !== "object") S.mine = {};
  if (![0, 1, 2].includes(S.show)) S.show = 0;
  if (!(S.goal > 0)) S.goal = 30;
  if (!THEMES[S.theme]) S.theme = "auto";
  if (![1, 2, 3].includes(S.speed)) S.speed = 1;
  if (!S.heard || typeof S.heard !== "object") S.heard = {};
  if (!S.qz || typeof S.qz !== "object") S.qz = {};
  Object.keys(S.srs).forEach(k => { if (!isCard(k)) delete S.srs[k]; });
}

/* ---- المظهر ----
   auto يتبع مظهر الجهاز: ورقيّ نهاراً، ليليّ هادئ ليلاً.
   المنطق نفسه مكرّرٌ في مقتطف <head> كي يُطبَّق قبل الرسم الأوّل. */
const THEMES = {
  auto:    ["تلقائي", "ورقيّ نهاراً، هادئ ليلاً — يتبع جهازك", ["#f7f4ee", "#151a26"]],
  light:   ["ورقيّ فاتح", "للنهار والقراءة الطويلة", ["#f7f4ee", "#ffffff"]],
  calm:    ["ليليّ هادئ", "للّيل والإضاءة الخافتة", ["#151a26", "#232a3b"]],
  classic: ["الكلاسيكيّ", "البنفسجيّ الأوّل", ["#2a3866", "#372a73"]]
};
const DARKQ = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
function themeNow() {
  const t = THEMES[S.theme] ? S.theme : "auto";
  return t === "auto" ? (DARKQ && DARKQ.matches ? "calm" : "light") : t;
}
function applyTheme() {
  const t = themeNow(), r = document.documentElement;
  if (t === "classic") delete r.dataset.theme; else r.dataset.theme = t;
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = { light: "#f7f4ee", calm: "#141924", classic: "#1f2747" }[t];
}
if (DARKQ) {
  const onSys = () => { if (S.theme === "auto") applyTheme(); };
  try { DARKQ.addEventListener("change", onSys); } catch (e) { try { DARKQ.addListener(onSys); } catch (e2) {} }
}
/* ننقل تقدّم النسخة الأولى بدل أن يضيع */
function migrate() {
  try {
    const old = JSON.parse(localStorage.getItem(OLD) || "null");
    if (!old || !old.known) return;
    let n = 0;
    Object.keys(old.known).forEach(id => {
      S.srs[id] = { box: 2, due: Date.now() + 3 * DAY, seen: 1, miss: 0 };
      n++;
    });
    if (n) {
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}   /* نثبّته فوراً لئلّا يضيع */
      setTimeout(() => toast("نُقل تقدّمك السابق: " + cnt(n, "بطاقة", "بطاقتان", "بطاقات") + " إلى المراجعة."), 1200);
    }
  } catch (e) {}
}
let saveT = null;
let sealed = false;                                          // بعد استعادة نسخةٍ لا نكتب فوقها قبل إعادة التحميل
const flush = () => { if (!saveT || sealed) return; clearTimeout(saveT); saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function save() { clearTimeout(saveT); saveT = setTimeout(flush, 150); }
/* إغلاق التطبيق بعد لمسةٍ أخيرة لا يضيّعها */
addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });

/* السلسلة اليوميّة */
function touchStreak() {
  const t = today();
  if (S.streak.last === t) return;
  S.streak.count = S.streak.last === dayAt(-1) ? S.streak.count + 1 : 1;
  S.streak.last = t;
  S.streak.best = Math.max(S.streak.best || 0, S.streak.count);
  save();
}
/* ما تُظهره الشعلة: سلسلةٌ انقطعت يوماً كاملاً صارت صفراً */
const streakNow = () => S.streak.last === today() || S.streak.last === dayAt(-1) ? S.streak.count : 0;

/* سجلّ النشاط اليوميّ — منه يُحسب هدف اليوم ورسم الأسبوع */
function logDay() {
  const k = today();
  if (!S.log[k]) {
    S.log[k] = { sec: 0, les: 0, rev: 0, ear: 0 };
    const keys = Object.keys(S.log).sort();
    keys.slice(0, Math.max(0, keys.length - 90)).forEach(x => delete S.log[x]);   // نحتفظ بتسعين يوماً
  }
  return S.log[k];
}
const dayMin = k => Math.floor(((S.log[k] || {}).sec || 0) / 60);

/* الوقت يُحسب حين تكون فعلاً في التطبيق: لمسةٌ خلال الدقيقة والنصف الأخيرة، أو صوتٌ يُنطق */
let lastAct = Date.now();
["pointerdown", "touchstart", "keydown", "scroll"].forEach(e =>
  document.addEventListener(e, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  if (document.hidden) return;
  const busy = (typeof speechSynthesis !== "undefined" && speechSynthesis.speaking) || (DECK && DECK.state === "play");
  if (Date.now() - lastAct > 90000 && !busy) return;
  const L = logDay();
  L.sec += 15;
  if (!L.hit && L.sec >= S.goal * 60) { L.hit = 1; toast("بلغت هدف اليوم: " + n2(S.goal) + " دقيقة."); }
  save();
  const g = document.querySelector(".goal");
  if (g) paintGoal(g);
}, 15000);

/* ============================================================
   ٢) التكرار المتباعد
   ============================================================ */
const IVL = [0, 1, 3, 7, 16, 35, 75];          // بالأيّام
const dueNow = () => Object.keys(S.srs).filter(k => S.srs[k].due <= Date.now() && isCard(k));

function grade(id, g) {                         // 0=أعِدها · 1=صعبة · 2=سهلة
  const c = S.srs[id] || { box: 0, seen: 0, miss: 0 };
  c.seen++;
  if (g === 0) { c.box = 0; c.miss++; c.due = Date.now() + 6e5; }
  else if (g === 1) { c.box = Math.max(1, c.box); c.due = Date.now() + Math.max(1, IVL[c.box] / 2) * DAY; }
  else { c.box = Math.min(c.box + 1, IVL.length - 1); c.due = Date.now() + IVL[c.box] * DAY; }
  S.srs[id] = c; save();
}
function seed(id) { if (!S.srs[id]) { S.srs[id] = { box: 0, due: Date.now(), seen: 0, miss: 0 }; save(); } }

/* ============================================================
   ٣) صوت الجهاز — البديل حين لا تسجيل، مع معالجة قيود سفاري
   ============================================================ */
const speechOK = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let ready = false, keep = null;

/* ---- الأصوات: الواجهة البرمجيّة لا تخبرنا بجنس الصوت، فنعرفه من اسمه ----
   أسماء أصوات آبل وغوغل ومايكروسوفت الإنجليزيّة المعروفة. */
const V_F = /^(samantha|ava|allison|susan|zoe|nicky|karen|moira|tessa|serena|kate|martha|catherine|fiona|veena|victoria|kathy|joelle|noelle|stephanie|sandy|shelley|flo|grandma|google us english|google uk english female|microsoft (aria|jenny|zira|michelle|ana|emma|sonia|libby|natasha|clara|hazel|susan))/i;
const V_M = /^(aaron|alex|fred|tom|evan|nathan|daniel|arthur|oliver|gordon|lee|rishi|junior|ralph|reed|rocko|eddy|grandpa|google uk english male|microsoft (guy|david|mark|andrew|brian|christopher|eric|roger|steffan|ryan|william|thomas|george))/i;
/* الأصوات الهزليّة في آبل لا تصلح للتعليم، والقديمة تبقى آخر الخيارات */
const V_JUNK = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical)\b/i;
const V_OLD = /^(fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

let VOICES = { f: [], m: [], all: [] };
function vScore(v) {
  let s = /^en[-_]US/i.test(v.lang) ? 6 : /^en[-_](GB|CA|AU|IE|NZ)/i.test(v.lang) ? 3 : 1;
  if (/enhanced|premium|neural|natural/i.test(v.name + " " + (v.voiceURI || ""))) s += 5;
  if (V_OLD.test(v.name)) s -= 6;
  return s;
}
const vGender = v => V_F.test(v.name) ? "f" : V_M.test(v.name) ? "m" : null;
function pickVoice() {
  if (!speechOK) return;
  const list = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) && !V_JUNK.test(v.name));
  if (!list.length) return;
  const had = VOICES.all.length;
  const by = (a, b) => vScore(b) - vScore(a);
  VOICES = {
    all: list.slice().sort(by),
    f: list.filter(v => vGender(v) === "f").sort(by),
    m: list.filter(v => vGender(v) === "m").sort(by)
  };
  if (!had && location.hash === "#/settings") viewSettings();   // وصلت الأصوات بعد فتح الإعدادات
}
if (speechOK) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

/* الصوت المختار لجنسٍ ما: اختيارك في الإعدادات أوّلاً، ثمّ الأفضل المتاح */
function chosen(g) {
  const want = S.voices && S.voices[g];
  if (want) { const v = VOICES.all.find(x => x.voiceURI === want); if (v) return v; }
  return VOICES[g][0] || null;
}
/* صوت الأمثلة والمفردات والقراءة */
function mainVoice() {
  const g = S.voices.main === "m" ? "m" : "f";
  return chosen(g) || chosen(g === "f" ? "m" : "f") || VOICES.all[0] || null;
}

/* ---- أسماء المتحاورين في المنهج وجنسها ---- */
const NAME_F = new Set(["maya", "hana", "yara", "dana", "layla", "rana", "lina", "nour", "nadia", "dina", "sara", "rania", "hind", "salma"]);
const NAME_M = new Set(["omar", "karim", "sami", "rami", "nabil", "zain", "jad", "sam", "yusuf", "hadi", "tariq", "tarek", "aziz", "faris"]);
function nameGender(sp) {
  const k = String(sp || "").toLowerCase().replace(/^dr\.?\s+/, "").trim();
  return NAME_F.has(k) ? "f" : NAME_M.has(k) ? "m" : null;
}

/* يوزّع الأصوات على متحاوري حوارٍ واحد: لكلٍّ جنسُه، والأدوار العامّة
   (Doctor, Agent, Host…) تأخذ جنساً مخالفاً لمحاورها. وإن تكرّر الجنس
   أخذ الثاني صوتاً آخر، أو الصوتَ نفسه بطبقةٍ مختلفة إن لم يوجد غيره. */
function castVoices(lines) {
  const sps = [...new Set(lines.map(l => l.sp))];
  const g = {};
  sps.forEach(s => { g[s] = nameGender(s); });
  const known = sps.map(s => g[s]).filter(Boolean);
  let nx = known.length ? (known[0] === "f" ? "m" : "f") : "f";
  sps.forEach(s => { if (!g[s]) { g[s] = nx; nx = nx === "f" ? "m" : "f"; } });

  const used = { f: 0, m: 0 }, cast = {};
  sps.forEach(s => {
    const gg = g[s], k = used[gg]++;
    const first = chosen(gg);
    const cand = first ? [first].concat(VOICES[gg].filter(v => v !== first)) : [];
    let v = null, pitch = 1;
    if (cand.length) {
      v = cand[k % cand.length];
      if (k >= cand.length) pitch = gg === "f" ? 1.15 : 0.88;
    } else {
      /* لا صوت لهذا الجنس على الجهاز: نستعير الآخر ونغيّر الطبقة ليتميّز المتكلّمان */
      const other = chosen(gg === "f" ? "m" : "f");
      const neutral = VOICES.all.filter(x => !vGender(x));
      v = neutral[k] || other || VOICES.all[0] || null;
      if (!neutral[k]) pitch = gg === "m" ? 0.72 : 1.3;
    }
    cast[s] = { g: gg, v, pitch, rec: VOX.voiceOf(s) || (gg === "f" ? "h" : "m") };
  });
  return cast;
}

function mkUtter(text, o) {
  o = o || {};
  const u = new SpeechSynthesisUtterance(plain(text));
  const v = o.v !== undefined ? o.v : mainVoice();
  u.lang = (v && v.lang) || "en-US";
  if (v) u.voice = v;
  u.rate = o.rate || SPEED[S.speed].dev || 1;
  u.pitch = o.pitch || 1;
  return u;
}
/* سفاري يوقف النطق الطويل بصمت؛ نوقظه كلّ ثماني ثوانٍ */
function keepAlive() {
  clearInterval(keep);
  keep = setInterval(() => {
    if (speechSynthesis.speaking) { try { speechSynthesis.resume(); } catch (e) {} }
    else clearInterval(keep);
  }, 8000);
}

function unlock() {
  if (ready || !speechOK) return;
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); ready = true; pickVoice(); } catch (e) {}
}
["touchend", "pointerdown", "keydown"].forEach(e => document.addEventListener(e, unlock, { once: true, passive: true }));

const plain = h => VOX.tidy(h);

/* ينطق جملةً ويُحَلّ عند انتهائها بمدّتها الفعليّة بالملّي ثانية.
   سفاري قد لا يطلق onend أحياناً، فمهلةٌ احتياطيّة سخيّة تمنع التعليق. */
function speakP(text, o) {
  return new Promise(res => {
    if (!speechOK) { setTimeout(() => res(0), 500); return; }
    let fin = false, fb = null;
    const t0 = Date.now(), me = { end: () => end() };
    const end = () => { if (fin) return; fin = true; clearTimeout(fb); if (PLAY === me) PLAY = null; res(Date.now() - t0); };
    PLAY = me;
    let u;
    try { unlock(); u = mkUtter(text, o); } catch (e) { end(); return; }
    u.onend = end; u.onerror = end;
    fb = setTimeout(end, Math.max(4000, plain(text).length * 95 / (u.rate || 1) + 2500));
    try { speechSynthesis.speak(u); keepAlive(); } catch (e) { end(); }
  });
}

/* ============================================================
   ٣أ) الصوت المسجَّل — تسجيلاتٌ طبيعيّة لكلّ ما يُنطق، بثلاث سرعات
   كلّ مقطعٍ ملفٌّ صغير يُجلب مرّةً ثمّ يبقى على الجهاز (sw.js، ذاكرة en-audio-1).
   وما لم يُنزَّل بعدُ ولا اتّصال يُنطق بصوت الجهاز بدلاً منه.
   ============================================================ */
const SPEED = {                       // الاسم · معدّل صوت الجهاز البديل · السكتة بين الجمل
  1: { name: "بطيئة",  dev: 0.72, gap: 560 },
  2: { name: "متوسطة", dev: 0.86, gap: 320 },
  3: { name: "طبيعية", dev: 1,    gap: 130 }
};
const AUDIO_CACHE = "en-audio-1";
const AU = typeof Audio !== "undefined" ? new Audio() : null;
if (AU) { AU.preload = "auto"; AU.setAttribute("playsinline", ""); }

/* صمتٌ بطولٍ محدّد: نشغّله بدل المؤقّت كي لا يعلّق iOS التشغيل حين تُطفأ الشاشة */
const SIL = {};
function silence(ms) {
  ms = Math.max(40, Math.round(ms / 20) * 20);
  if (SIL[ms]) return SIL[ms];
  const n = Math.round(ms * 8), b = new Uint8Array(44 + n), v = new DataView(b.buffer);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true);
  v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
  return SIL[ms] = URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}

/* iOS لا يسمح بالصوت قبل لمسة؛ نفتح القفل بأوّل لمسةٍ ثمّ يبقى مفتوحاً للعنصر نفسه */
let AUok = false;
function unlockAudio() {
  if (AUok || !AU || PLAY || !AU.paused) return;            // جملةٌ موقوفةٌ مؤقّتاً لا يُستبدل بها الصمت
  try {
    AU.src = silence(40);
    const p = AU.play();
    if (p && p.then) p.then(() => { AUok = true; }, () => {}); else AUok = true;
  } catch (e) {}
}
["touchend", "pointerup", "click", "keydown"].forEach(e => document.addEventListener(e, unlockAudio, { capture: true, passive: true }));

/* المقاطع المجلوبة: معرّف ← عنوانٌ محلّيّ. نُبقي آخر مئةٍ وستّين */
const CLIPS = new Map(), WAIT = new Map();
function clipURL(id) {
  if (CLIPS.has(id)) { const u = CLIPS.get(id); CLIPS.delete(id); CLIPS.set(id, u); return Promise.resolve(u); }
  if (WAIT.has(id)) return WAIT.get(id);
  const p = (async () => {
    const r = await fetch(VOX.url(id));
    if (!r.ok) throw new Error("لا تسجيل");
    const u = URL.createObjectURL(await r.blob());
    CLIPS.set(id, u);
    if (CLIPS.size > 160) { const [k, old] = CLIPS.entries().next().value; CLIPS.delete(k); URL.revokeObjectURL(old); }
    return u;
  })();
  WAIT.set(id, p);
  p.then(() => WAIT.delete(id), () => WAIT.delete(id));
  return p;
}

let PLAY = null;                                     // التشغيل الجاري: { end }
function hush() {                                    // يُسكت كلّ شيء
  const p = PLAY; PLAY = null;
  if (AU) { try { AU.pause(); } catch (e) {} }
  if (speechOK) { try { speechSynthesis.cancel(); } catch (e) {} }
  if (p) p.end(0);
}
/* يشغّل عنواناً ويُحَلّ بمدّته، أو بـ null إن تعذّر، أو بـ 0 إن أوقفه غيره */
function playURL(u, rate) {
  return new Promise(res => {
    const t0 = Date.now(); let fin = false;
    const me = { au: 1, end: v => { if (fin) return; fin = true; if (PLAY === me) PLAY = null; AU.onended = AU.onerror = null; res(v); } };
    PLAY = me;
    AU.onended = () => me.end(Math.max(1, Math.round((AU.duration && isFinite(AU.duration) ? AU.duration * 1000 / (rate || 1) : Date.now() - t0))));
    AU.onerror = () => me.end(null);
    AU.src = u;
    AU.defaultPlaybackRate = AU.playbackRate = rate || 1;
    AU.preservesPitch = AU.webkitPreservesPitch = true;
    const p = AU.play();
    if (p && p.then) p.then(() => { AUok = true; }, () => {});
    if (p && p.catch) p.catch(e => { if (e && e.name === "AbortError") return; me.end(null); });
  });
}
const natural = () => !!(S.nat && AU);
/* يحدّد تسجيل نصٍّ ما بالسرعة الحاليّة: { id, rate } */
function clipOf(kind, text, voice, slow) {
  const p = VOX.pick(kind, S.speed);
  let sp = p.sp, rate = p.rate;
  if (slow) { if (VOX.REC[kind].includes(1)) { rate = sp === 1 ? .82 : 1; sp = 1; } else rate = .78; }
  return { id: VOX.id(kind, text, sp, voice), rate };
}
/* ينطق مقطعاً واحداً وينتظر انتهاءه: التسجيل أوّلاً، ثمّ صوت الجهاز */
async function utter(it) {
  const me = {};
  utter.cur = me;
  if (natural() && it.k) {
    const c = clipOf(it.k, it.text, it.v, it.slow);
    let u = null;
    try { u = await clipURL(c.id); } catch (e) {}
    if (utter.cur !== me) return 0;
    if (u) {
      const ms = await playURL(u, c.rate); if (ms !== null) return ms; if (utter.cur !== me) return 0;
      if (document.hidden && DECK && DECK.state === "play") { DECK.pause(); return 0; }   // منعه النظام والشاشة مطفأة: نقف هنا بدل أن نمضي صامتين
    }
  }
  const g = it.v ? VOX.genderOf(it.v) : S.voices.main === "m" ? "m" : "f";
  return speakP(it.text, { v: it.dv !== undefined ? it.dv : chosen(g) || mainVoice(), pitch: it.pitch || 1, rate: (it.slow ? .8 : 1) * SPEED[S.speed].dev });
}
const rest = ms => natural() && AUok ? playURL(silence(ms), 1) : new Promise(r => {
  const me = { end: v => { clearTimeout(t); if (PLAY === me) PLAY = null; r(v); } }; PLAY = me;
  const t = setTimeout(() => me.end(ms), ms);
});

/* يجلب مقاطع قادمة بهدوء كي تُسمع فور اللمس */
async function warm(items, n) {
  if (!natural()) return;
  const ids = [...new Set(items.filter(x => x.k).map(x => clipOf(x.k, x.text, x.v).id))].filter(id => !CLIPS.has(id)).slice(0, n || 40);
  const hash0 = location.hash;
  let i = 0;
  const lane = async () => { while (i < ids.length && location.hash === hash0) { const id = ids[i++]; try { await clipURL(id); } catch (e) { return; } } };
  await Promise.all([lane(), lane(), lane()]);
}

/* زرّ سمّاعةٍ مفرد: كلمة أو مثال أو سطر.  o: { k نوع المقطع، v صوت المتكلّم، slow } */
function say(text, btn, o) {
  o = o || {};
  const again = btn && btn.classList.contains("on");
  stopSeq();
  document.querySelectorAll(".spk.on").forEach(b => b.classList.remove("on"));
  if (again) return;
  if (!natural() && !speechOK) { toast("متصفّحك لا يدعم النطق الصوتيّ.", 1); return; }
  if (btn) btn.classList.add("on");
  lastAct = Date.now();
  utter({ k: o.k === undefined ? (/\s/.test(plain(text)) ? "ex" : "word") : o.k, text: plain(text), v: o.v, slow: o.slow, dv: o.dv, pitch: o.pitch })
    .then(() => { if (btn) btn.classList.remove("on"); });
}

/* ============================================================
   ٣ب) المشغّل المتسلسل — حوارٌ أو نصٌّ أو نموذج، مقطعاً بعد مقطع
   items: [{ k, text, v, el, gap, who }]   واحدٌ فقط يعمل في كلّ لحظة (DECK)
   ============================================================ */
let DECK = null;
function stopSeq() {
  const d = DECK;
  utter.cur = null;
  if (d) d.stop(); else hush();
}
class Deck {
  constructor(o) {
    Object.assign(this, { items: [], title: "", key: "", paint() {}, line() {}, turn: null, done() {} }, o);
    this.i = 0; this.state = "idle"; this.mode = "all"; this.role = null; this.tk = 0;
  }
  get on() { return this.state !== "idle"; }
  toggle(mode, role) {
    mode = mode || this.mode;
    const same = DECK === this && this.mode === mode && this.role === (role || null);
    if (same && this.state === "play") return this.pause();
    if (same && this.state === "pause") return this.resume();
    if (same && this.state === "turn") return this.stop();
    stopSeq();
    this.mode = mode; this.role = role || null; this.i = 0;
    this.run();
  }
  pause() {
    this.state = "pause";
    if (PLAY && PLAY.au) AU.pause();                      // نتوقّف في منتصف الجملة ونكمل منه
    else { this.tk++; hush(); this.held = true; }
    this.paint(); dock();
  }
  resume() {
    if (PLAY && PLAY.au && !this.held) { this.state = "play"; this.paint(); dock(); AU.play().catch(() => this.run()); return; }
    this.held = false; this.run();
  }
  jump(d) {
    const n = this.items.length;
    this.i = Math.max(0, Math.min(n - 1, this.i + d));
    utter.cur = null; this.tk++; hush();
    this.run();
  }
  at(i) { if (DECK !== this) { stopSeq(); this.mode = "all"; this.role = null; } this.i = i; this.jump(0); }
  stop() {
    this.tk++; this.state = "idle"; this.held = false; this.i = 0;
    if (DECK === this) DECK = null;
    utter.cur = null; hush();
    this.line(-1); this.paint(); dock();
  }
  async run() {
    const tk = ++this.tk, live = () => tk === this.tk;
    DECK = this; this.held = false; this.state = "play"; this.paint(); dock();
    if (natural()) nowPlaying(this);
    while (this.i < this.items.length && live()) {
      const it = this.items[this.i];
      this.line(this.i, it); dock(); lastAct = Date.now();
      warm(this.items.slice(this.i + 1, this.i + 5));
      if (this.mode === "role" && it.who === this.role) {
        this.state = "turn"; this.paint(); dock();
        await this.turn(it);
        if (!live()) return;
        this.state = "play"; this.paint(); this.i++; continue;
      }
      const ms = await utter(it);
      if (!live()) return;
      const last = this.i === this.items.length - 1;
      if (this.mode === "shadow") {
        const gap = Math.max(1500, Math.round((ms || 1200) * 1.15) + 600);
        this.line(this.i, it, gap);
        await rest(gap);
      } else if (!last) await rest(SPEED[S.speed].gap + (it.gap || 0) + (/\?["']?$/.test(it.text) ? 90 : 0));
      if (!live()) return;
      this.i++;
    }
    if (!live()) return;
    const mode = this.mode;
    this.stop();
    this.done(mode);
  }
}
/* شريطٌ سفليّ يبقى مع الاستماع مهما نزلت في الصفحة */
function dock() {
  let b = document.querySelector(".dock");
  const d = DECK;
  if (!d || !d.on) { if (b) b.remove(); document.body.classList.remove("docked"); return; }
  if (!b) {
    b = el("div", "dock"); b.setAttribute("role", "region"); b.setAttribute("aria-label", "المشغّل");
    const mk = (c, ic, lb, f) => { const x = el("button", "dk " + c, ic); x.type = "button"; x.setAttribute("aria-label", lb); x.addEventListener("click", f); return x; };
    const ctl = el("div", "dk-c");
    ctl.appendChild(mk("dk-prev", I.prev, "الجملة السابقة", () => DECK && DECK.jump(-1)));
    ctl.appendChild(mk("dk-play", I.pause, "إيقاف مؤقّت", () => DECK && (DECK.state === "turn" ? DECK.stop() : DECK.toggle(DECK.mode, DECK.role))));
    ctl.appendChild(mk("dk-next", I.next, "الجملة التالية", () => DECK && DECK.jump(1)));
    b.appendChild(ctl);
    const t = el("div", "dk-t", '<b></b><span></span><i class="dk-bar"><i></i></i>');
    b.appendChild(t);
    b.appendChild(mk("dk-sp", "", "غيّر السرعة", () => { setSpeed(S.speed % 3 + 1); }));
    b.appendChild(mk("dk-x", I.x, "أغلق المشغّل", () => DECK && DECK.stop()));
    document.body.appendChild(b); document.body.classList.add("docked");
  }
  const run = d.state === "play" || d.state === "turn";
  b.querySelector(".dk-play").innerHTML = run ? I.pause : I.play;
  b.querySelector(".dk-play").setAttribute("aria-label", run ? "إيقاف مؤقّت" : "تابع");
  b.querySelector(".dk-t b").textContent = d.title;
  b.querySelector(".dk-t span").textContent = (d.mode === "shadow" ? "ترديد، " : d.mode === "role" ? "دورك: " + d.role + "، " : "") + n2(d.i + 1) + " من " + n2(d.items.length);
  b.querySelector(".dk-bar i").style.width = ((d.i + 1) / d.items.length * 100) + "%";
  b.querySelector(".dk-sp").textContent = SPEED[S.speed].name;
}
/* شاشة القفل وسمّاعات البلوتوث */
function nowPlaying(d) {
  const m = navigator.mediaSession; if (!m || typeof MediaMetadata === "undefined") return;
  try {
    m.metadata = new MediaMetadata({ title: d.titleEn || d.title, artist: "تحدّي الإنجليزية", album: (ctx.U && ctx.U.title) || "" });
    const h = { play: () => DECK && DECK.resume(), pause: () => DECK && DECK.pause(), previoustrack: () => DECK && DECK.jump(-1), nexttrack: () => DECK && DECK.jump(1), stop: () => DECK && DECK.stop() };
    Object.keys(h).forEach(k => { try { m.setActionHandler(k, h[k]); } catch (e) {} });
  } catch (e) {}
}

/* ============================================================
   ٣ج) سلّم السرعة — تبدأ بطيئاً وتصعد كلّما فهمت
   S.heard[نصّ] = { s: أعلى سرعةٍ فهمتَه بها، n: مرّات الاستماع }
   ثلاثة نصوصٍ مفهومة بسرعةٍ ما ترفعك إلى التي تليها.
   ============================================================ */
const STEP = 3;
const passed = lv => Object.values(S.heard).filter(h => (h.s || 0) >= lv).length;
function setSpeed(v, quiet) {
  if (!SPEED[v]) return;
  const was = S.speed;
  S.speed = v; S.rate = SPEED[v].dev; save();
  document.querySelectorAll(".sp-seg button").forEach(b => { const on = +b.dataset.sp === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  if (DECK && DECK.on && was !== v) {                     // نعيد الجملة الحاليّة بالسرعة الجديدة
    const d = DECK;
    if (d.state === "play") d.jump(0); else { d.held = true; d.tk++; hush(); dock(); }
  } else dock();
  if (!quiet && DECK) toast("السرعة " + SPEED[v].name + "، نحو " + n2(VOX.WPM[v]) + " كلمة في الدقيقة");
}
function speedSeg() {
  const g = el("div", "seg sp-seg"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "السرعة");
  [1, 2, 3].forEach(v => {
    const b = el("button", S.speed === v ? "on" : "", SPEED[v].name);
    b.type = "button"; b.dataset.sp = v; b.setAttribute("aria-pressed", S.speed === v);
    b.addEventListener("click", () => setSpeed(v, 1));
    g.appendChild(b);
  });
  return g;
}
/* بعد كلّ استماعٍ كامل: كم فهمت؟ الجواب يقرّر الخطوة التالية */
function askHeard(host, deck) {
  host.innerHTML = "";
  const lv = S.speed, h = S.heard[deck.key] || (S.heard[deck.key] = { s: 0, n: 0 });
  h.n++; h.at = Date.now(); logDay().ear = (logDay().ear || 0) + 1; save();
  const p = el("div", "heard");
  p.appendChild(el("b", "", "كم فهمت بالسرعة ال" + SPEED[lv].name + "؟"));
  const r = el("div", "heard-r");
  const out = el("div", "heard-o"); out.hidden = true;
  const act = (label, f, cls) => { const b = el("button", "btn " + (cls || ""), label); b.type = "button"; b.addEventListener("click", f); return b; };
  const replay = v => { host.innerHTML = ""; setSpeed(v, 1); deck.toggle("all"); };
  const reply = a => {
    r.querySelectorAll("button").forEach((b, i) => { b.disabled = true; b.classList.toggle("on", i === a); });
    out.hidden = false; out.innerHTML = "";
    if (a === 0) {
      h.s = Math.max(h.s || 0, lv);
      const up = lv === S.speed && lv < 3 && passed(lv) >= STEP;
      save();
      if (up) { setSpeed(lv + 1, 1); out.appendChild(el("p", "", "فهمتَ " + n2(STEP) + " نصوصٍ بهذه السرعة، فصارت سرعتك <b>" + SPEED[lv + 1].name + "</b>. جرّب هذا النصّ بها الآن.")); out.appendChild(act("اسمعه بالسرعة ال" + SPEED[lv + 1].name, () => replay(lv + 1), "cta")); }
      else if (lv < 3) { out.appendChild(el("p", "", "ممتاز. اسمعه الآن أسرع قليلاً وهو لا يزال في أذنك.")); out.appendChild(act("اسمعه بالسرعة ال" + SPEED[lv + 1].name, () => replay(lv + 1), "cta")); }
      else out.appendChild(el("p", "", "هذه سرعة المتحدّث الأصليّ. انتقل إلى الأسئلة."));
    } else if (a === 1) {
      out.appendChild(el("p", "", "أعده بالسرعة نفسها والنصّ مخفيّ، وركّز على ما فاتك وحده."));
      out.appendChild(act("أعد الاستماع", () => replay(lv), "cta"));
    } else {
      out.appendChild(el("p", "", lv > 1 ? "انزل درجة، ثمّ عُد إلى هذه السرعة بعد أن يتّضح النصّ." : "اكشف النصّ واسمعه وأنت تقرأ، ثمّ أعده والنصّ مخفيّ."));
      out.appendChild(act(lv > 1 ? "اسمعه بالسرعة ال" + SPEED[lv - 1].name : "اسمعه مع النصّ", () => { if (lv === 1 && deck.reveal) deck.reveal(); replay(Math.max(1, lv - 1)); }, "cta"));
    }
  };
  ["أغلبه", "نصفه", "القليل"].forEach((t, i) => r.appendChild(act(t, () => reply(i))));
  p.appendChild(r); p.appendChild(out);
  host.appendChild(p);
  host.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
/* مقياسٌ كمقاييس الضغط: موضع الإبرة سرعتك الحاليّة */
function gaugeSVG(v) {
  const lo = 90, hi = 210, A = x => (210 - (x - lo) / (hi - lo) * 240) * Math.PI / 180;
  const P = (x, r) => [100 + r * Math.cos(A(x)), 100 - r * Math.sin(A(x))].map(n => n.toFixed(1)).join(" ");
  const arc = (a, b, r) => "M" + P(a, r) + "A" + r + " " + r + " 0 " + ((b - a) / (hi - lo) * 240 > 180 ? 1 : 0) + " 1 " + P(b, r);
  let t = "";
  for (let x = lo; x <= hi; x += 5) { const m = x % 30 === 0; t += '<path class="g-t' + (m ? " m" : "") + '" d="M' + P(x, 84) + "L" + P(x, m ? 73 : 79) + '"/>'; }
  [90, 120, 150, 180, 210].forEach(x => { const [a, b] = P(x, 62).split(" "); t += '<text x="' + a + '" y="' + (+b + 4) + '"' + ([120, 150, 180].includes(x) ? ' class="k"' : "") + ">" + n2(x) + "</text>"; });
  return '<svg class="gauge" viewBox="0 0 200 158" role="img" aria-label="سرعتك ' + n2(v) + ' كلمة في الدقيقة">' +
    '<path class="g-r" d="' + arc(lo, hi, 90) + '"/><path class="g-v" d="' + arc(lo, v, 90) + '"/>' + t +
    '<path class="g-n" d="M' + P(v, 47) + "L" + P(v, -14) + '"/><circle class="g-c" cx="100" cy="100" r="6.5"/></svg>';
}

/* ---- تنزيل صوت وحدةٍ كاملة للاستماع بلا إنترنت ---- */
const unitClipIds = U => [...new Set(VOX.unitClips(U).flatMap(c => VOX.REC[c.kind].map(sp => VOX.id(c.kind, c.text, sp, c.kind === "line" ? c.voice : ""))))];
async function storedCount(ids) {
  try { const c = await caches.open(AUDIO_CACHE), have = new Set((await c.keys()).map(r => r.url.split("/").pop())); return ids.filter(i => have.has(i + ".mp3")).length; } catch (e) { return 0; }
}
async function storeAll(ids, onp) {
  const c = await caches.open(AUDIO_CACHE);
  const have = new Set((await c.keys()).map(r => r.url.split("/").pop()));
  const todo = ids.filter(i => !have.has(i + ".mp3"));
  let n = ids.length - todo.length, bad = 0, k = 0; onp(n);
  const lane = async () => {
    while (k < todo.length) {
      const id = todo[k++], u = new URL(VOX.url(id), location.href).href;
      try { const r = await fetch(u); if (!r.ok) throw 0; if (!(await c.match(u))) await c.put(u, r); onp(++n); } catch (e) { bad++; if (!navigator.onLine) return; }
    }
  };
  await Promise.all([1, 2, 3, 4, 5, 6].map(lane));
  return bad;
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  /* التسجيل يستمرّ والشاشة مطفأة كأيّ مقطعٍ صوتيّ؛ أمّا صوت الجهاز والتدريب فيتوقّفان */
  if (DECK && DECK.state === "play" && DECK.mode === "all" && natural()) return;
  stopSeq();
  clearInterval(keep);
  document.querySelectorAll(".spk.on").forEach(b => b.classList.remove("on"));
});

function spkBtn(text, cls, label, o) {
  const b = el("button", "spk " + (cls || ""), I.spk + (label ? "<span>" + label + "</span>" : ""));
  b.type = "button"; b.setAttribute("aria-label", "استمع: " + plain(text).slice(0, 60));
  b.addEventListener("click", ev => { ev.stopPropagation(); say(text, b, o); });
  return b;
}

/* ============================================================
   ٣د) فحص النطق بالميكروفون — التعرّف على الكلام في سفاري
   يحكم على وضوح نطقك لا على لكنتك: هل فهم الجهاز كلماتك؟
   ============================================================ */
const SRC = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let REC = null;

const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const CONTR = {
  "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "he's": "he is", "she's": "she is",
  "it's": "it is", "that's": "that is", "what's": "what is", "there's": "there is", "here's": "here is", "let's": "let us",
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "can not", "cannot": "can not",
  "won't": "will not", "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
  "haven't": "have not", "hasn't": "has not", "hadn't": "had not", "couldn't": "could not", "wouldn't": "would not",
  "shouldn't": "should not", "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
  "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will", "he'll": "he will", "she'll": "she will",
  "i'd": "i would", "you'd": "you would", "we'd": "we would", "they'd": "they would",
  "gonna": "going to", "wanna": "want to", "gotta": "got to", "two": "to", "too": "to", "okay": "ok", "their": "there"
};
function toks(s) {
  return norm(plain(s)).replace(/[—–]/g, " ").replace(/-/g, " ").split(" ").filter(Boolean).flatMap(w => {
    w = w.replace(/^'+|'+$/g, "");
    if (!w) return [];
    if (/^\d+$/.test(w) && +w <= 20) w = NUMW[+w];
    return (CONTR[w] || w).split(" ").map(x => CONTR[x] || x).join(" ").split(" ");
  });
}
/* يطابق ما سمعه الجهاز بالجملة المطلوبة (أطول تتابعٍ مشترك)، ويعيد لكلّ كلمةٍ ظاهرة: أصابت أم فاتت */
function pronScore(target, heard) {
  const disp = plain(target).split(/\s+/).filter(Boolean);
  const tt = [], owner = [];
  disp.forEach((w, i) => toks(w).forEach(t => { tt.push(t); owner.push(i); }));
  const hh = toks(heard);
  const n = tt.length, m = hh.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i][j] = tt[i] === hh[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const hit = new Array(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (tt[i] === hh[j]) { hit[i] = true; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const okW = disp.map((_, k) => owner.every((o, x) => o !== k || hit[x]));
  return { disp, okW, score: n ? hit.filter(Boolean).length / n : 0, heard };
}
function paintPron(out, r) {
  const pct = Math.round(r.score * 100);
  const cls = r.score >= .85 ? "good" : r.score >= .6 ? "mid" : "low";
  const msg = r.score >= .85 ? "نطقٌ واضح" : r.score >= .6 ? "قريب — أعِد الكلمات المظلّلة" : "حاول ثانيةً، أبطأ وأوضح";
  out.innerHTML = '<div class="pc-sc ' + cls + '">' + msg + " · " + n2(pct) + "٪</div>" +
    '<div class="pc-w" dir="ltr">' + r.disp.map((w, k) => '<span class="' + (r.okW[k] ? "ok" : "miss") + '">' + esc(w) + "</span>").join(" ") + "</div>" +
    '<div class="pc-h">سمعتُ: <span dir="ltr">' + esc(r.heard || "—") + "</span></div>";
}
function hearMe(target, btn, out, keepSeq) {
  if (!SRC) { toast("فحص النطق يحتاج سفاري حديثاً مع تفعيل «الإملاء».", 1); return; }
  if (REC) {
    const was = btn.classList.contains("on");
    try { REC.abort(); } catch (e) {}
    REC = null;
    document.querySelectorAll(".mic.on").forEach(b => b.classList.remove("on"));
    if (was) return;
  }
  if (!keepSeq) stopSeq();          // في دورك من تمثيل الأدوار لا نوقف الحوار
  const r = new SRC(); REC = r;
  r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 3; r.continuous = false;
  btn.classList.add("on");
  out.hidden = false;
  out.innerHTML = '<div class="pc-wait">أسمعك، انطق الجملة الآن</div>';
  let got = false;
  r.onresult = e => {
    got = true;
    let best = null;
    for (const a of e.results[0]) { const m = pronScore(target, a.transcript); if (!best || m.score > best.score) best = m; }
    if (best) paintPron(out, best);
  };
  r.onerror = e => {
    got = true;
    const er = e && e.error;
    out.innerHTML = '<div class="pc-wait">' + (
      er === "not-allowed" || er === "service-not-allowed"
        ? "اسمح للتطبيق باستعمال الميكروفون، وفعّل «الإملاء» من: الإعدادات ← عام ← لوحة المفاتيح."
        : er === "no-speech" ? "لم أسمع شيئاً. اقترب من الميكروفون وحاول ثانيةً."
        : er === "aborted" ? "توقّف الاستماع."
        : "تعذّر التعرّف على الكلام الآن" + (er ? " (" + esc(er) + ")" : "") + ".") + "</div>";
  };
  r.onend = () => {
    btn.classList.remove("on");
    if (REC === r) REC = null;
    if (!got) out.innerHTML = '<div class="pc-wait">لم أسمع شيئاً. اضغط الميكروفون وانطق الجملة.</div>';
  };
  try { r.start(); } catch (e) { btn.classList.remove("on"); REC = null; out.innerHTML = '<div class="pc-wait">تعذّر تشغيل الميكروفون.</div>'; }
}
function micBtn(target, out, big) {
  const b = el("button", "mic" + (big ? " big" : ""), I.mic + (big ? "<span>انطقها وافحص</span>" : ""));
  b.type = "button"; b.setAttribute("aria-label", "انطق وافحص نطقك");
  b.addEventListener("click", ev => { ev.stopPropagation(); hearMe(target, b, out, big); });
  return b;
}

/* ============================================================
   ٤) تحميل المحتوى
   ============================================================ */
const cache = {};
async function get(name) {
  if (cache[name]) return cache[name];
  const r = await fetch("content/" + name + ".json", { cache: "no-cache" });
  if (!r.ok) throw new Error("تعذّر تحميل " + name);
  cache[name] = await r.json();
  return cache[name];
}
let COURSE = null;

/* ============================================================
   ٥) النصّ والإجابات
   ============================================================ */
/* نصّ المستخدم يدخل innerHTML، فلا بدّ من تهريبه */
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---- اتّجاه الكتابة ----
   فقرةٌ غالبُها إنجليزيّ تُعرض من اليسار. والعبارة الإنجليزيّة داخل سطرٍ عربيّ
   تُعزل وحدها، فلا تقفز النقطة أو القوس إلى الطرف الخطأ. */
const letters = (t, r) => (t.match(r) || []).length;
function dirOf(html) {
  const t = String(html).replace(/<span class=["']?n-ar["']?>[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, " ");
  const first = /[A-Za-z؀-ۿ]/.exec(t.replace(/[،؛؟]/g, ""));
  if (first && /[؀-ۿ]/.test(first[0])) return "rtl";             // يبدأ بالعربيّة فهو سطرٌ عربيّ مهما كثرت أمثلته
  return letters(t, /[A-Za-z]/g) > letters(t, /[؀-ۿ]/g) * 1.4 ? "ltr" : "rtl";
}
const LATIN = /[A-Za-z][A-Za-z0-9'’]*(?:(?:[ \-–/&+'’·]+|, |(?:…|\.{3}) ?|\. (?=[A-Z])|: (?=[a-z]))[A-Za-z0-9][A-Za-z0-9'’]*)*[?!…]*/g;
const ARABIC = /[؀-ۿ][؀-ۿ\s،؛]*[؀-ۿ]|[؀-ۿ]/g;
function isolate(root) {
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = [];
  while (tw.nextNode()) L.push(tw.currentNode);
  L.forEach(t => {
    const box = t.parentElement.closest("[dir],code");
    if (box && box !== root && box.tagName === "CODE") return;
    const rtl = !box || box.dir !== "ltr", rx = rtl ? LATIN : ARABIC;
    if (!(rtl ? /[A-Za-z]/ : /[؀-ۿ]/).test(t.nodeValue)) return;
    if (t.parentElement.tagName === "BDI") return;
    const f = document.createDocumentFragment(), v = t.nodeValue; let at = 0;
    v.replace(rx, (m, i) => {
      if (i > at) f.appendChild(document.createTextNode(v.slice(at, i)));
      const b = document.createElement("bdi"); b.dir = rtl ? "ltr" : "rtl"; b.textContent = m; f.appendChild(b);
      at = i + m.length; return m;
    });
    if (at < v.length) f.appendChild(document.createTextNode(v.slice(at)));
    t.parentNode.replaceChild(f, t);
  });
}
/* علامات الصواب والخطأ في الشرح: رموزٌ بلون الواجهة بدل الوجوه الملوّنة */
const marks = h => String(h).replace(/❌\s*/g, '<i class="mk no">✕</i> ').replace(/✅\s*/g, '<i class="mk yes">✓</i> ').replace(/⚠️?\s*/g, '<i class="mk warn">!</i> ');
const noEmoji = h => String(h).replace(/^(?:\p{Extended_Pictographic}|\uFE0F|\s)+/u, "");
/* يضع نصّاً غنيّاً في عنصرٍ باتّجاهه الصحيح.
   lines: يجعل كلّ سطرٍ (بين <br>) فقرةً لها اتّجاهها، فلا يجرّ المثال الإنجليزيّ شرحَه العربيّ إلى اليسار */
function flow(e, html, lines) {
  e.innerHTML = marks(html);
  if (lines) {
    let p = null, gap = false; const kids = [...e.childNodes]; e.textContent = "";
    kids.forEach(n => {
      if (n.nodeName === "BR") { if (p) p = null; else gap = true; return; }
      if (/^(TABLE|UL|OL|DIV|P)$/.test(n.nodeName) || (n.nodeType === 1 && n.classList.contains("n-ar"))) { e.appendChild(n); p = null; gap = false; return; }
      if (!p) { if (n.nodeType === 3 && !n.nodeValue.trim()) return; p = el("p", "ln" + (gap ? " gap" : "")); gap = false; e.appendChild(p); }
      p.appendChild(n);
    });
    e.querySelectorAll("p.ln").forEach(x => { x.dir = dirOf(x.innerHTML); });
  } else e.dir = dirOf(html);
  e.querySelectorAll(".n-ar").forEach(x => { x.dir = "rtl"; });
  e.querySelectorAll("li,td,p:not(.ln)").forEach(x => { if (!x.closest(".n-ar")) x.dir = dirOf(x.innerHTML); });
  isolate(e);
  return e;
}

const norm = s => String(s).toLowerCase()
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/[.,!?;:"]/g, "").replace(/\s+/g, " ").trim();

/* ---- مقارنة الإجابات المكتوبة ----
   نقبل كلّ صورةٍ مكافئة: الاختصار وأصله (I'm = I am)، والرقم وكتابته (30 = thirty)،
   والهجاء البريطانيّ والأمريكيّ، وعلامات الترقيم. أمّا القاعدة نفسها فلا نتساهل فيها. */
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const numWord = n => n < 20 ? ONES[n] : n < 100 ? TENS[n / 10 | 0] + (n % 10 ? " " + ONES[n % 10] : "") : n === 100 ? "one hundred" : String(n);
const SAME = {
  "cannot": "can not", "can't": "can not", "won't": "will not", "shan't": "shall not", "let's": "let us", "ok": "okay",
  "gonna": "going to", "wanna": "want to", "gotta": "got to", "lemme": "let me", "gimme": "give me",
  "practise": "practice", "practised": "practiced", "practising": "practicing", "learnt": "learned", "burnt": "burned", "dreamt": "dreamed", "spelt": "spelled",
  "grey": "gray", "programme": "program", "programmes": "programs", "theatre": "theater", "centre": "center", "towards": "toward", "mum": "mom",
  "dont": "do not", "doesnt": "does not", "didnt": "did not", "cant": "can not", "wont": "will not", "isnt": "is not", "arent": "are not", "wasnt": "was not", "werent": "were not",
  "havent": "have not", "hasnt": "has not", "hadnt": "had not", "couldnt": "could not", "wouldnt": "would not", "shouldnt": "should not", "mustnt": "must not",
  "im": "i am", "ive": "i have", "youre": "you are", "youve": "you have", "youll": "you will", "theyre": "they are", "theyve": "they have", "theyll": "they will", "weve": "we have", "lets": "let us"
};
const EITHER = {
  "its": ["its", "it is", "it has"], "id": ["id", "i would", "i had"], "ill": ["ill", "i will"], "were": ["were", "we are"], "well": ["well", "we will"],
  "thats": ["that is", "that has"], "whats": ["what is", "what has"], "theres": ["there is", "there has"], "heres": ["here is"], "hes": ["he is", "he has"], "shes": ["she is", "she has"],
  "youd": ["you would", "you had"], "theyd": ["they would", "they had"], "hed": ["he would", "he had"]
};
const US = w => w.replace(/^([a-z]{3,})is(e|es|ed|ing|er|ers|ation|ations)$/, "$1iz$2")
  .replace(/^(col|fav|behavi|neighb|hon|lab|hum|rum|flav|harb)our/, "$1or")
  .replace(/^(travel|cancel|model|label|fuel|level|signal|total)l(ed|ing|er|ers)$/, "$1$2");
function wordForms(w) {
  if (/^\d+$/.test(w)) return [+w <= 100 ? numWord(+w) : w];
  if (SAME[w]) return [SAME[w]];
  if (EITHER[w]) return EITHER[w];
  let m;
  if ((m = /^(.+)n't$/.exec(w))) return [m[1] + " not"];
  if ((m = /^(.+)'(re|ve|ll|m)$/.exec(w))) return [m[1] + " " + { re: "are", ve: "have", ll: "will", m: "am" }[m[2]]];
  if ((m = /^(.+)'d$/.exec(w))) return [m[1] + " would", m[1] + " had"];
  if ((m = /^(.+)'s$/.exec(w))) return [m[1] + " is", m[1] + " has", w];
  return [US(w)];
}
function forms(s) {
  const t = String(s).toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”"«»]/g, "").replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/[.,!?;:…()[\]/،؟]/g, " ").replace(/[—–-]/g, " ").replace(/\s+/g, " ").trim();
  let out = [""];
  t.split(" ").forEach(w => {
    w = w.replace(/^'+/, ""); if (!w) return;
    const a = wordForms(w);
    out = out.flatMap(o => a.map(x => o ? o + " " + x : x)).slice(0, 96);
  });
  return out;
}
/* «{a|b|}» في المحتوى: بدائل في موضعٍ واحد */
const expand = s => {
  const m = /\{([^{}]*)\}/.exec(s);
  return m ? m[1].split("|").flatMap(x => expand(s.slice(0, m.index) + x + s.slice(m.index + m[0].length))) : [s];
};
function match(given, accepted) {
  if (!norm(given)) return false;
  const G = new Set(forms(given));
  return [].concat(accepted).some(a => expand(a).some(x => forms(x).some(f => G.has(f))));
}
/* يبرز في الصواب ما خالفته الإجابة */
function diffAnswer(given, right) {
  const key = w => forms(w)[0], g = String(given).split(/\s+/).filter(Boolean).map(key), r = plain(right).split(/\s+/).filter(Boolean), k = r.map(key);
  const n = k.length, m = g.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = k[i] === g[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  if (!L[0][0]) return esc(plain(right));
  let i = 0, j = 0; const out = [];
  while (i < n) {
    if (j < m && k[i] === g[j]) { out.push(esc(r[i])); i++; j++; }
    else if (j < m && L[i][j + 1] >= L[i + 1][j]) j++;
    else { out.push("<mark>" + esc(r[i]) + "</mark>"); i++; }
  }
  return out.join(" ");
}

/* معرّف ثابت لكلّ عنصر قابل للمراجعة */
const itemId = (unit, d, b, i, it) => it && it.id ? it.id : unit + "/" + d + "/" + b + "/" + i;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ============================================================
   ٦) التوجيه
   ============================================================ */
const app = $("#app"), bar = $("#bar");
let ctx = {};

function go(h) { location.hash = h; }
function route() {
  const p = (location.hash || "#/").slice(2).split("/").filter(Boolean);
  window.scrollTo(0, 0);
  stopSeq();
  closeSheet();
  if (REC) { try { REC.abort(); } catch (e) {} REC = null; }
  if (!p.length) return viewHome();
  if (p[0] === "unit" && p[1]) return guard(p[1], () =>
    p[2] != null ? viewLesson(p[1], +p[2]) : viewUnit(p[1]));
  if (p[0] === "backup") return viewBackup();
  if (p[0] === "review") return viewReview();
  if (p[0] === "errors") return viewErrors();
  if (p[0] === "settings") return viewSettings();
  if (p[0] === "words") return viewWords();
  viewHome();
}
window.addEventListener("hashchange", route);

/* القفل يجب أن يُطبَّق هنا أيضاً، لا على البطاقة وحدها:
   من يكتب ‎#/unit/unit-20‎ في شريط العنوان يتخطّى بطاقةً مقفلة. */
async function guard(uid, show) {
  if (!COURSE) { try { COURSE = await get("course"); } catch (e) { return show(); } }
  const u = COURSE.units.find(x => x.id === uid);
  const lock = u && unitLock(u);
  if (!lock) return show();
  go("#/");
  setTimeout(() => toast(lock, 1), 260);
}

function topbar(title, sub, backTo, gear) {
  bar.innerHTML = "";
  const w = el("div", "bar-in");
  if (backTo != null) {
    const b = el("button", "back", I.back);
    b.type = "button"; b.setAttribute("aria-label", "رجوع");
    b.addEventListener("click", () => go(backTo));
    w.appendChild(b);
  }
  const t = el("div", "bar-t", "<b>" + title + "</b><span>" + (sub || "") + "</span>");
  isolate(t);
  w.appendChild(t);
  const k = streakNow();
  if (k > 0) {
    const safe = S.streak.last === today();
    const f = el("span", "flame" + (safe ? "" : " risk"), I.flame + "<b>" + n2(k) + "</b>");
    f.title = safe ? "سلسلتك: " + cnt(k, "يوم", "يومان", "أيّام", "يوماً") : "ادرس اليوم لتحفظ سلسلتك";
    f.setAttribute("aria-label", f.title);
    w.appendChild(f);
  }
  if (gear) {
    const g = el("button", "gear", I.set);
    g.type = "button"; g.setAttribute("aria-label", "الإعدادات");
    g.addEventListener("click", () => go("#/settings"));
    w.appendChild(g);
  }
  bar.appendChild(w);
}

/* ============================================================
   ٧) الشاشة الرئيسة
   ============================================================ */
/* ------------------------------------------------------------------
   قفل التسلسل: الوحدة لا تُفتح إلّا باجتياز اختبار الوحدة التي قبلها.
   تُستثنى المثبّتة (الصوتيّات وبنك المراجعة) لأنّها مرجعٌ لا تسلسل.
   تُعيد null إن كانت مفتوحة، أو رسالةً تشرح المطلوب بالضبط.
------------------------------------------------------------------ */
function unitLock(u) {
  if (!COURSE || u.pinned || u.n <= 1) return null;
  const prev = COURSE.units.find(x => x.n === u.n - 1);
  if (!prev || prev.status !== "ready") return null;
  const t = S.tests[prev.id];
  if (t && t.passed) return null;
  const nm = n2(prev.n) + ". " + prev.title;
  return t
    ? "اجتز اختبار «" + nm + "» — نتيجتك " + n2(Math.round(t.score * 100)) + "٪ وتحتاج ٨٠٪."
    : "أنجِز وحدة «" + nm + "» واجتز اختبارها أوّلاً.";
}
/* عدد أيّام الوحدة مكتوبٌ في course.json، فلا نحمّل الوحدات كلّها لنعرض النسب */
const dayCount = u => u.days || 7;
function unitDone(u) {
  let d = 0;
  for (let i = 1; i <= dayCount(u); i++) if (S.done[u.id + "/" + i]) d++;
  return d;
}
const unitPct = u => Math.round(unitDone(u) / dayCount(u) * 100);
const DAYNAME = ["قاعدة", "مفردات", "استماع", "قراءة", "لغة وظيفيّة", "كتابة", "اختبار الوحدة"];

/* الدرس التالي: أوّل وحدةٍ مفتوحة لم يُجتز اختبارها، وأوّل يومٍ لم يُنجز فيها */
function nextLesson() {
  const L = COURSE.units.filter(u => u.status === "ready" && !u.pinned).sort((a, b) => a.n - b.n);
  for (const u of L) {
    if (unitLock(u)) break;
    const t = S.tests[u.id];
    for (let i = 1; i <= dayCount(u); i++) if (!S.done[u.id + "/" + i] && !(t && t.passed)) return { u, d: i };
  }
  for (const u of L) { if (unitLock(u)) break; for (let i = 1; i <= dayCount(u); i++) if (!S.done[u.id + "/" + i]) return { u, d: i, back: 1 }; }
  return null;
}
const ring = (pct, label) => '<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16.500"/><circle class="v" cx="20" cy="20" r="16.500" pathLength="100" stroke-dasharray="' + pct + ' 100"/></svg><span>' + label + "</span>";

async function viewHome() {
  topbar("تحدّي الإنجليزية", "من A2 إلى B2", null, true);
  app.innerHTML = "";
  const w = el("div", "wrap home");
  if (!COURSE) {
    try { COURSE = await get("course"); }
    catch (e) { app.appendChild(offline("تعذّر تحميل المنهج", viewHome)); return; }
  }
  if (location.hash && location.hash !== "#/" && location.hash !== "#") return;

  /* ---- تابع من حيث توقّفت ---- */
  const nx = nextLesson();
  const c = el("section", "cont");
  if (nx) {
    const dn = unitDone(nx.u), tot = dayCount(nx.u);
    c.appendChild(el("div", "cont-u", "الوحدة " + n2(nx.u.n) + ": " + nx.u.title));
    c.appendChild(el("h1", "", (nx.back ? "أكمل ما فاتك: " : "") + (tot === 7 ? "اليوم " + n2(nx.d) + "، " + DAYNAME[nx.d - 1] : "اليوم " + n2(nx.d))));
    const steps = el("div", "cont-s");
    steps.setAttribute("role", "img"); steps.setAttribute("aria-label", "أنجزت " + n2(dn) + " من " + n2(tot));
    for (let i = 1; i <= tot; i++) steps.appendChild(el("i", S.done[nx.u.id + "/" + i] ? "on" : i === nx.d ? "now" : ""));
    c.appendChild(steps);
    const b = el("button", "btn cta go-next", (dn || Object.keys(S.done).length ? "تابع الدرس" : "ابدأ أوّل درس") + I.go);
    b.type = "button"; b.addEventListener("click", () => go("#/unit/" + nx.u.id + "/" + nx.d));
    c.appendChild(b);
  } else {
    c.appendChild(el("h1", "", "أتممت المنهج كلّه"));
    c.appendChild(el("div", "cont-u", "المراجعة والاستماع بالسرعة الطبيعيّة يحفظان ما بنيته."));
  }
  w.appendChild(c);

  /* ---- اليوم ---- */
  const due = dueNow().length, sess = el("section", "session");
  const gl = el("div", "goal"); paintGoal(gl); sess.appendChild(gl);
  const list = el("div", "rows");
  const row = (cls, icon, title, sub, on, off) => {
    const b = el("button", "row-i " + cls, icon + "<span><b>" + title + "</b><small>" + sub + "</small></span>" + I.go);
    b.type = "button"; b.disabled = !!off; b.addEventListener("click", on); list.appendChild(b); return b;
  };
  row("due" + (due ? "" : " zero"), I.cards, "المراجعة", due ? cnt(due, "كلمة", "كلمتان", "كلمات") + " حان موعدها" : "لا كلمات حان موعدها الآن", () => go("#/review"), !due);
  if (S.errors.length) row("errs", I.fix, "أخطاؤك", cnt(S.errors.length, "سؤال", "سؤالان", "أسئلة", "سؤالاً") + " للتصحيح", () => go("#/errors"));
  const nm = Object.keys(S.mine).length;
  row("mine-cta", I.words, "مفرداتي", nm ? cnt(nm, "كلمة", "كلمتان", "كلمات") + " التقطتها" : "المس أيّ كلمةٍ في حوارٍ أو نصّ لتحفظها هنا", () => go("#/words"));
  sess.appendChild(list);
  w.appendChild(sess);

  /* ---- سرعة فهمك ---- */
  w.appendChild(speedPanel(nx));
  w.appendChild(weekChart());

  /* ---- الوحدات ---- */
  for (const lv of COURSE.levels) {
    const hd = el("div", "lvl-head", "<h2>" + lv.title + '</h2><span dir="ltr">' + lv.cefr + "</span>");
    w.appendChild(hd);
    const ul = el("div", "units");
    COURSE.units.filter(u => u.level === lv.id).forEach(u => {
      const soon = u.status !== "ready", lock = soon ? null : unitLock(u);
      /* الرسالة المفصّلة تظهر على الوحدة التالية مباشرةً فقط — فهي الخطوة الوحيدة الممكنة */
      const next = lock && (() => { const pv = COURSE.units.find(x => x.n === u.n - 1); return pv && !unitLock(pv); })();
      const pct = unitPct(u), t = S.tests[u.id], fin = pct === 100 || (t && t.passed);
      const b = el("button", "unit" + (soon ? " soon" : "") + (lock ? " locked" : "") + (next ? " next" : "") + (u.pinned ? " pin" : "") + (fin && !lock ? " done" : "") + (nx && nx.u === u ? " now" : ""));
      b.type = "button";
      b.appendChild(el("span", "ico", u.n > 0 ? n2(u.n) : u.id === "bank" ? I.cards : I.spk));
      const m = el("span", "m", "<b>" + u.title + "</b><span>" + (next ? lock : u.grammar) + "</span>");
      isolate(m); b.appendChild(m);
      b.appendChild(el("span", "pct", soon ? "قريباً" : lock ? I.lock : fin ? I.ok : pct ? ring(pct, n2(pct) + "٪") : I.go));
      if (soon) b.addEventListener("click", () => toast("هذه الوحدة قيد الإعداد.", 1));
      else if (lock) b.addEventListener("click", () => toast(lock, 1));
      else b.addEventListener("click", () => go("#/unit/" + u.id));
      ul.appendChild(b);
    });
    w.appendChild(ul);
  }

  const bk = el("button", "btn full ghost bk-cta", I.swap + "انقل تقدّمك أو احفظ نسخةً منه");
  bk.type = "button"; bk.addEventListener("click", () => go("#/backup"));
  w.appendChild(bk);
  w.appendChild(el("footer", "", "تقدّمك محفوظٌ على هذا الجهاز وحده. خُذ نسخةً كلّما أنجزت وحدة."));
  app.appendChild(w);
}
/* العدد والمعدود: كلمة واحدة، كلمتان، ٣ كلمات، ١١ كلمة */
const cnt = (n, one, two, few, many) => n === 1 ? one + (/[ةى]$/.test(one) ? " واحدة" : " واحد") : n === 2 ? two : n2(n) + " " + (n % 100 >= 3 && n % 100 <= 10 ? few : many || one);

function offline(title, retry) {
  const w = el("div", "wrap"), e = el("div", "empty", "<h3>" + title + "</h3><p>تأكّد من اتّصالك بالإنترنت، ثمّ حاول ثانيةً.</p>");
  const b = el("button", "btn cta", "حاول ثانيةً"); b.type = "button"; b.addEventListener("click", () => { app.innerHTML = ""; retry(); });
  e.appendChild(b); w.appendChild(e); return w;
}

/* مقياس سرعة الفهم: الشيء الذي نقيسه في الاستماع */
function speedPanel(nx) {
  const lv = S.speed, n = Math.min(STEP, passed(lv)), top = passed(3) >= STEP;
  const p = el("section", "speed");
  p.appendChild(el("div", "sp-g", gaugeSVG(VOX.WPM[lv])));
  const t = el("div", "sp-t");
  t.appendChild(el("h2", "", "سرعة فهمك"));
  t.appendChild(el("p", "", top ? "تفهم الإنجليزيّة بسرعة المتحدّث الأصليّ."
    : lv === 3 ? "تتدرّب على سرعة المتحدّث الأصليّ. " + (n ? "فهمتَ " + n2(n) + " من " + n2(STEP) + " نصوص." : "بقي أن تفهم بها " + n2(STEP) + " نصوص.")
    : "تتدرّب على " + n2(VOX.WPM[lv]) + " كلمة في الدقيقة. " + (n ? "فهمتَ " + n2(n) + " من " + n2(STEP) : "افهم " + n2(STEP)) + " نصوص لتصعد إلى " + n2(VOX.WPM[lv + 1]) + "."));
  const d = el("div", "sp-d"); for (let i = 0; i < STEP; i++) d.appendChild(el("i", i < n ? "on" : "")); t.appendChild(d);
  /* أقرب حوارٍ مفتوح لم يُفهم بهذه السرعة */
  const L = COURSE.units.filter(u => u.status === "ready" && !u.pinned && !unitLock(u)).sort((a, b) => a.n - b.n);
  const it = L.find(u => !Object.keys(S.heard).some(k => k.startsWith(u.id + "/3/") && S.heard[k].s >= lv)) || L[L.length - 1];
  if (it) {
    const b = el("button", "btn ghost sp-go", "استمع إلى حوار الوحدة " + n2(it.n) + I.go);
    b.type = "button"; b.addEventListener("click", () => go("#/unit/" + it.id + "/3"));
    t.appendChild(b);
  }
  p.appendChild(t);
  return p;
}

/* شريط هدف اليوم — يُعاد رسمه كلّ ربع دقيقة ما دامت الرئيسة مفتوحة */
function paintGoal(g) {
  const m = dayMin(today()), pct = Math.min(100, Math.round(m / S.goal * 100));
  g.classList.toggle("hit", m >= S.goal);
  g.innerHTML = '<div class="goal-t"><h2>اليوم</h2><b>' +
    (m >= S.goal ? n2(m) + " دقيقة، بلغت هدفك" : n2(m) + " من " + n2(S.goal) + " دقيقة") +
    '</b></div><div class="goal-bar" role="progressbar" aria-label="هدف اليوم" aria-valuemin="0" aria-valuemax="' + S.goal +
    '" aria-valuenow="' + Math.min(m, S.goal) + '"><i style="width:' + pct + '%"></i></div>';
}

/* رسم الأسبوع: سلسلةٌ واحدة (دقائق كلّ يوم) بخطّ الهدف المتقطّع.
   لمس العمود يكتب قيمته في السطر أسفله. */
const WD = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
function weekChart() {
  const p = el("div", "panel week");
  p.appendChild(el("h2", "", "أسبوعك"));
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const k = dayAt(-i);
    days.push({ k, m: dayMin(k), d: new Date(k + "T12:00:00").getDay(), today: i === 0 });
  }
  const top = Math.max(S.goal, ...days.map(x => x.m)) * 1.08;
  const tot = days.reduce((a, x) => a + x.m, 0);
  const hits = days.filter(x => x.m >= S.goal).length;

  /* الزمن يجري من اليمين إلى اليسار كقراءتك: الأقدم يميناً واليوم يساراً */
  const plot = el("div", "wk-plot");
  const gl = el("div", "wk-goal");
  gl.style.bottom = (S.goal / top * 100) + "%";
  gl.appendChild(el("span", "", "الهدف " + n2(S.goal)));
  plot.appendChild(gl);
  const cap = el("div", "wk-cap");
  const capDef = tot ? "المجموع " + n2(tot) + " دقيقة، وبلغتَ الهدف في " + n2(hits) + " من ٧ أيّام" : "لم تدرس هذا الأسبوع بعد. يظهر وقت كلّ يومٍ هنا.";
  cap.textContent = capDef;
  days.forEach(x => {
    const lbl = WD[x.d] + (x.today ? " (اليوم)" : "") + ": " + n2(x.m) + " دقيقة";
    const c = el("button", "wk-col" + (x.today ? " now" : ""));
    c.type = "button"; c.title = lbl; c.setAttribute("aria-label", lbl);
    const bar2 = el("i", x.m >= S.goal ? "met" : "");
    bar2.style.height = (x.m ? Math.max(3, x.m / top * 100) : 0) + "%";
    c.appendChild(bar2);
    if (x.today && x.m) { const em = el("em", "", n2(x.m)); em.style.bottom = (Math.max(3, x.m / top * 100)) + "%"; c.appendChild(em); }
    c.addEventListener("click", () => {
      plot.querySelectorAll(".wk-col").forEach(z => z.classList.remove("sel"));
      c.classList.add("sel"); cap.textContent = lbl;
    });
    plot.appendChild(c);
  });
  p.appendChild(plot);
  const lab = el("div", "wk-lab");
  const SH = ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
  days.forEach(x => lab.appendChild(el("span", x.today ? "now" : "", SH[x.d])));
  p.appendChild(lab);
  p.appendChild(cap);
  return p;
}

/* ============================================================
   ٨) شاشة الوحدة
   ============================================================ */
async function viewUnit(id) {
  let U; try { U = await get(id); } catch (e) { app.innerHTML = ""; app.appendChild(offline("تعذّر تحميل الوحدة", () => viewUnit(id))); return; }
  topbar(U.title, U.subtitle, "#/");
  app.innerHTML = "";
  const w = el("div", "wrap");

  const p = el("section", "intro");
  if (U.intro) p.appendChild(flow(el("p"), U.intro));
  if (U.goals) {
    const ul = el("ul", "goals");
    U.goals.forEach(g => ul.appendChild(flow(el("li"), g)));
    p.appendChild(ul);
  }
  w.appendChild(p);

  const days = el("div", "days");
  U.days.forEach((d, i) => {
    const key = id + "/" + d.n, rec = S.done[key];
    /* اختبار الوحدة يحتاج إنجاز ما قبله */
    const locked = d.type === "test" && U.days.slice(0, i).some(x => !S.done[id + "/" + x.n]);
    const now = !rec && !locked && U.days.slice(0, i).every(x => S.done[id + "/" + x.n]);
    const b = el("button", "day" + (rec ? " done" : "") + (locked ? " locked" : "") + (now ? " now" : ""));
    b.type = "button";
    b.appendChild(el("span", "n", rec ? I.ok : locked ? I.lock : n2(d.n)));
    const m = el("span", "m", "<b>" + d.title + "</b><span>" + (d.subtitle || "") + "</span>"); isolate(m); b.appendChild(m);
    if (locked) b.addEventListener("click", () => toast("أنجِز أيّام الوحدة أوّلاً، أو ادخل اختبار التخطّي أسفل القائمة.", 1));
    else b.addEventListener("click", () => go("#/unit/" + id + "/" + d.n));
    days.appendChild(b);
  });
  w.appendChild(days);

  /* اختبار التخطّي: من يعرف المادة يدخل الاختبار مباشرةً، والنجاح بـ٨٠٪ يفتح ما بعدها.
     يظهر ما دام الاختبار لم يُجتز وأيّام الوحدة لم تكتمل. */
  const T = U.days.find(d => d.type === "test"), tr = S.tests[id];
  if (T && !(tr && tr.passed) && U.days.some(d => d !== T && !S.done[id + "/" + d.n])) {
    const sk = el("div", "note skip", "<h3>تعرف هذه المادة؟</h3><div>ادخل اختبار الوحدة مباشرةً. إن نلتَ ٨٠٪ فأكثر فُتحت الوحدة التالية دون المرور بالأيّام الستّة، وإن لم تنجح فلا خسارة.</div>");
    const sb = el("button", "btn full skip-btn", "ادخل اختبار التخطّي");
    sb.type = "button"; sb.addEventListener("click", () => go("#/unit/" + id + "/" + T.n));
    sk.appendChild(sb); w.appendChild(sk);
  }
  w.appendChild(offlinePanel(U));
  app.appendChild(w);
}
/* صوت الوحدة بلا إنترنت */
function offlinePanel(U) {
  const p = el("div", "note off");
  if (!S.nat || !("caches" in window)) { p.hidden = true; return p; }
  const ids = unitClipIds(U), st = el("div", "off-s", ""), b = el("button", "btn full off-b", I.down + "<span>نزّل صوت الوحدة</span>");
  b.type = "button";
  p.appendChild(el("h3", "", "الاستماع بلا إنترنت")); p.appendChild(st); p.appendChild(b);
  const say2 = n => {
    const all = n >= ids.length;
    st.textContent = all ? "صوت هذه الوحدة كلّه محفوظٌ على جهازك." : n ? "محفوظٌ منه " + n2(Math.round(n / ids.length * 100)) + "٪. والباقي يُحفظ كلّما استمعت، أو نزّله كلّه الآن." : "كلّ ما تسمعه يُحفظ على جهازك. ويمكنك تنزيل صوت الوحدة كلّه قبل أن تنقطع عن الإنترنت.";
    b.hidden = all;
  };
  storedCount(ids).then(say2);
  b.addEventListener("click", async () => {
    b.disabled = true;
    const bad = await storeAll(ids, n => { b.querySelector("span").textContent = "يُنزَّل… " + n2(Math.round(n / ids.length * 100)) + "٪"; });
    b.disabled = false; b.querySelector("span").textContent = bad ? "أكمل التنزيل" : "نزّل صوت الوحدة";
    storedCount(ids).then(say2);
    toast(bad ? "بقيت " + n2(bad) + " مقاطع. تأكّد من الاتّصال ثمّ أكمل." : "صار صوت الوحدة محفوظاً على جهازك.", bad ? 1 : 0);
  });
  return p;
}

/* ============================================================
   ٩) شاشة الدرس — عارض الكتل
   ============================================================ */
async function viewLesson(id, dn) {
  let U; try { U = await get(id); } catch (e) { app.innerHTML = ""; app.appendChild(offline("تعذّر تحميل الدرس", () => viewLesson(id, dn))); return; }
  const D = U.days.find(x => x.n === dn);
  if (!D) { go("#/unit/" + id); return; }

  topbar(D.title, U.title + "، اليوم " + n2(dn), "#/unit/" + id);
  app.innerHTML = "";
  const w = el("div", "wrap lesson");
  ctx = { unit: id, day: dn, U, D, sc: {}, quizzes: [] };

  D.blocks.forEach((b, bi) => w.appendChild(renderBlock(b, bi)));

  /* درس المفردات بلا تمارين مكتوبة: نبني له تمريناً من كلماته وأمثلته */
  if (D.type === "vocab" && !U.pinned && id !== "bank" && !D.blocks.some(b => b.type === "quiz")) {
    const vb = D.blocks.findIndex(b => b.type === "vocab");
    if (vb > -1) w.appendChild(rQuiz({ type: "quiz", title: "اختبر نفسك في كلمات اليوم", qs: vocabQuestions(D.blocks[vb].items, id, dn, vb) }, 100 + vb, { cards: 1 }));
  }

  /* زرّ الإنهاء */
  const fin = el("div", "finish");
  const already = S.done[id + "/" + dn];
  const btn = el("button", "btn ok full fin-b", already ? "أنهيتُ المراجعة" : "أنهيتُ هذا الدرس");
  btn.type = "button";
  btn.addEventListener("click", () => {
    /* لا يُحتسب درسٌ لم تُجب تمارينه — وإلّا صار زرّ الإنهاء بوّابة تخطٍّ */
    const left = ctx.quizzes.filter(q => ctx.sc[q.key] == null);
    if (left.length) {
      toast(D.type === "test" ? "أجب عن أسئلة الاختبار كلّها أوّلاً." : left.length === 1 ? "بقي تمرينٌ لم تكمله." : "بقيت " + n2(left.length) + " تمارين لم تكملها.", 1);
      left[0].node.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }
    const v = Object.values(ctx.sc), sc = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 1;
    let skipped = false, pass = true;
    if (D.type === "test") {
      pass = sc >= (D.pass || 0.8);
      skipped = U.days.some(x => x.n !== dn && !S.done[id + "/" + x.n]);
      const old = S.tests[id];
      if (pass || !(old && old.passed)) S.tests[id] = { score: sc, passed: pass, at: Date.now(), skip: skipped && pass ? 1 : 0 };
    }
    if (pass) S.done[id + "/" + dn] = { score: Math.max(sc, (S.done[id + "/" + dn] || {}).score || 0), at: Date.now() };
    logDay().les++; touchStreak(); save();
    stopSeq();
    lessonEnd(fin, { U, D, id, dn, sc, pass, skipped, quiz: v.length });
  });
  fin.appendChild(btn);
  w.appendChild(fin);
  app.appendChild(w);
  warm(VOX.unitClips(U, dn).filter(c => c.kind !== "word" || c.pos != null).map(c => ({ k: c.kind, text: c.text, v: c.kind === "line" ? c.voice : "" })), 70);
}

function lessonEnd(host, r) {
  topbar(r.D.title, r.U.title + "، اليوم " + n2(r.dn), "#/unit/" + r.id);
  host.innerHTML = "";
  const p = el("div", "end " + (r.pass ? "good" : "bad")), pct = n2(Math.round(r.sc * 100)) + "٪";
  const need = n2(Math.round((r.D.pass || .8) * 100)) + "٪";
  p.appendChild(el("h2", "", !r.pass ? "نتيجتك " + pct + "، والنجاح من " + need : r.skipped ? "اجتزت اختبار التخطّي بـ" + pct : r.D.type === "test" ? "اجتزت الوحدة بـ" + pct : "أنجزت الدرس"));
  p.appendChild(el("p", "", !r.pass ? "أخطاؤك محفوظةٌ في «أخطاؤك». راجعها، ثمّ أعد الاختبار متى شئت."
    : r.D.type === "test" || r.skipped ? "فُتحت الوحدة التالية."
    : (r.quiz ? "نتيجة تمارينك " + pct + ". " : "") + "سلسلتك " + cnt(streakNow(), "يوم", "يومان", "أيّام", "يوماً") + "."));
  const row = el("div", "end-r");
  const mk = (l, h, c) => { const b = el("button", "btn " + c, l); b.type = "button"; b.addEventListener("click", () => { if (location.hash === h) route(); else go(h); }); row.appendChild(b); return b; };
  const nx = COURSE && nextLesson();
  if (!r.pass) { mk("راجع أخطاءك", "#/errors", "cta"); mk("أعد الاختبار", "#/unit/" + r.id + "/" + r.dn, ""); }
  else if (nx && !(nx.u.id === r.id && nx.d === r.dn)) { mk((nx.u.id === r.id ? "الدرس التالي" : "ابدأ الوحدة " + n2(nx.u.n)) + I.go, "#/unit/" + nx.u.id + "/" + nx.d, "cta end-next"); mk("العودة إلى الوحدة", "#/unit/" + r.id, "ghost"); }
  else mk("العودة إلى الرئيسة", "#/", "cta");
  p.appendChild(row);
  host.appendChild(p);
  p.scrollIntoView({ block: "center", behavior: "smooth" });
}

function renderBlock(b, bi) {
  switch (b.type) {
    case "note":     return rNote(b);
    case "examples": return rExamples(b);
    case "pron":
    case "ear":      return rPron(b);
    case "vocab":    return rVocab(b, bi);
    case "dialogue": return rDialogue(b, bi);
    case "reading":  return rReading(b, bi);
    case "writing":  return rWriting(b, bi);
    case "watch":    return rWatch(b);
    case "quiz":     return rQuiz(b, bi);
    default:         return el("div");
  }
}
const blkHead = (ar, en) => { const h = el("div", "blk-h"); h.appendChild(flow(el("h2"), noEmoji(ar))); if (en) { const e = el("span", "blk-en", en); e.dir = "ltr"; h.appendChild(e); } return h; };

function rNote(b) {
  const d = el("div", "note");
  if (b.title) d.appendChild(flow(el("h3"), noEmoji(b.title)));
  d.appendChild(flow(el("div", "note-b"), b.html, 1));
  return d;
}

function rExamples(b) {
  const w = el("div");
  if (b.title) w.appendChild(blkHead(b.title));
  const L = el("div", "list");
  b.rows.forEach(r => {
    const x = el("div", "ex");
    const tools = el("div", "ln-tools");
    tools.appendChild(spkBtn(r.en, "", "", { k: "ex" }));
    const out = el("div", "pc-out"); out.hidden = true;
    if (SRC) tools.appendChild(micBtn(r.en, out));
    x.appendChild(tools);
    const t = el("div", "tx");
    t.appendChild(el("p", "ex-en", r.en));
    t.appendChild(flow(el("p", "ex-ar"), r.ar));
    t.appendChild(out);
    x.appendChild(t);
    L.appendChild(x);
  });
  w.appendChild(L);
  return w;
}

function rPron(b) {
  const w = el("div");
  if (b.title) w.appendChild(blkHead(b.title));
  if (b.hint) w.appendChild(flow(el("div", "blk-hint"), b.hint));
  const L = el("div", "list");
  /* الخانة التي لا نطق فيها (شرحٌ عربيّ مثل «z مجهورة») تُعرض بلا سمّاعة */
  const side = (txt, k, c) => {
    const s = el("div", "side" + (VOX.speakable(txt) ? "" : " mute"));
    if (VOX.speakable(txt)) s.appendChild(spkBtn(txt, "", "", { k }));
    const t = el("span", "w " + c); flow(t, txt); s.appendChild(t); return s;
  };
  b.rows.forEach(r => {
    const x = el("div", "pr");
    x.appendChild(side(r.w, "el", ""));
    x.appendChild(side(r.s, "er", "spoken"));
    if (r.ar) x.appendChild(flow(el("div", "pr-ar"), r.ar));
    L.appendChild(x);
  });
  w.appendChild(L);
  return w;
}

function rVocab(b, bi) {
  const w = el("div", "voc" + (S.hideAr ? " hid" : ""));
  w.appendChild(blkHead(b.title || "المفردات"));
  const sg = el("div", "seg");
  [["المعاني ظاهرة", 0], ["مخفيّة", 1]].forEach(([lb, v]) => {
    const x = el("button", (S.hideAr ? 1 : 0) === v ? "on" : "", lb); x.type = "button";
    x.addEventListener("click", () => { S.hideAr = v; save(); w.classList.toggle("hid", !!v); w.querySelectorAll(".rev").forEach(z => z.classList.remove("rev")); [...sg.children].forEach((z, i) => z.classList.toggle("on", i === v)); });
    sg.appendChild(x);
  });
  w.appendChild(sg);
  const L = el("div", "list");
  b.items.forEach((it, i) => {
    const id = itemId(ctx.unit, ctx.day, bi, i, it);
    seed(id);
    const x = el("div", "ex");
    x.appendChild(spkBtn(it.w, "", "", { k: "word" }));
    const t = el("div", "tx");
    const wd = el("p", "voc-w", "<b>" + it.w + "</b>" + (it.pos ? " <i>" + it.pos + "</i>" : "")); wd.dir = "ltr"; isolate(wd);
    t.appendChild(wd);
    t.appendChild(flow(el("p", "voc-ar"), it.ar));
    (it.ex || []).forEach(e => {
      const q = el("div", "voc-ex");
      q.appendChild(spkBtn(e.en, "sm", "", { k: "ex" }));
      const z = el("div", "tx"); z.appendChild(el("p", "ex-en", e.en)); z.appendChild(flow(el("p", "ex-ar"), e.ar)); q.appendChild(z);
      t.appendChild(q);
    });
    x.appendChild(t);
    x.addEventListener("click", ev => { if (!ev.target.closest(".spk")) x.classList.add("rev"); });
    L.appendChild(x);
  });
  w.appendChild(L);
  return w;
}

/* تمرينٌ من كلمات الدرس نفسها: سياقٌ ناقص، وسماعٌ ومعنى، وكتابةٌ من العربيّة */
function vocabQuestions(items, uid, dn, bi) {
  const L = items.map((it, i) => {
    const ex = (it.ex || []).find(e => /<b>[^<]+<\/b>/.test(e.en));
    return { it, id: itemId(uid, dn, bi, i, it), ex, hit: ex && /<b>([^<]+)<\/b>/.exec(ex.en)[1], fam: String(it.pos || "").split(/[ /(]/)[0] };
  });
  const pickN = (me, key, n) => {
    const v = key(me), seen = new Set([String(v).toLowerCase()]), out = [];
    const cand = shuffle(L.filter(x => x !== me && x.fam === me.fam)).concat(shuffle(L.filter(x => x !== me && x.fam !== me.fam)));
    for (const c of cand) { const k = key(c); if (!k || seen.has(String(k).toLowerCase())) continue; seen.add(String(k).toLowerCase()); out.push(k); if (out.length === n) break; }
    return out;
  };
  const ord = shuffle(L), qs = [];
  ord.filter(x => x.hit && x.ex.en.match(/<b>/g).length === 1).slice(0, 4).forEach(x => qs.push({
    t: "mcq", card: x.id, q: "<code dir=ltr>" + x.ex.en.replace(/<b>[^<]+<\/b>/, "_____") + "</code>", sub: x.ex.ar,
    opts: [x.hit].concat(pickN(x, y => y.hit, 3)), a: 0, why: "<b>" + x.it.w + "</b>: " + x.it.ar }));
  const rest1 = ord.filter(x => !qs.some(q => q.card === x.id));
  rest1.slice(0, 3).forEach(x => qs.push({
    t: "hear", card: x.id, k: "word", say: x.it.w, q: "استمع، ثمّ اختر المعنى:",
    opts: [x.it.ar].concat(pickN(x, y => y.it.ar, 3)), a: 0, why: "<b>" + x.it.w + "</b>: " + x.it.ar }));
  rest1.slice(3).filter(x => /^[A-Za-z' -]+$/.test(x.it.w)).slice(0, 3).forEach(x => qs.push({
    t: "gap", card: x.id, q: "اكتبها بالإنجليزيّة: «" + x.it.ar + "»", sub: "تبدأ هكذا: <bdi dir=ltr>" + x.it.w.split(" ").map(z => z[0] + "…").join(" ") + "</bdi>",
    a: [x.it.w], why: x.ex ? "<code dir=ltr>" + x.ex.en.replace(/<\/?b>/g, "") + "</code>" : "" }));
  return qs;
}

/* ------------------------------------------------------------------
   بطاقة المشغّل: زرٌّ واحد كبير، والسرعة، وظهور النصّ، والتدريب.
------------------------------------------------------------------ */
const SHOW = ["ظاهر", "بلا ترجمة", "مخفيّ"];
function playerCard(o) {
  const c = el("div", "plr");
  const top = el("div", "plr-t");
  const play = el("button", "plr-b play-all", I.play); play.type = "button"; play.setAttribute("aria-label", "استمع كاملاً");
  top.appendChild(play);
  const tt = el("div", "plr-n");
  tt.appendChild(flow(el("h2"), o.title));
  if (o.titleEn) { const e = el("span", "", o.titleEn); e.dir = "ltr"; tt.appendChild(e); }
  const bar2 = el("div", "plr-p", "<i></i>"), cnt = el("small", "", o.count || "");
  tt.appendChild(bar2); tt.appendChild(cnt);
  top.appendChild(tt); c.appendChild(top);
  const g = el("div", "plr-g"); c.appendChild(g);
  const row = (lb, node) => { g.appendChild(el("span", "plr-l", lb)); g.appendChild(node); };
  row("السرعة", speedSeg());
  if (o.show) {
    const vis = el("div", "seg vis");
    SHOW.forEach((lb, k) => {
      if (o.show === 2 && k === 1) return;
      const vb = el("button", S.show === k ? "on" : "", lb); vb.type = "button"; vb.dataset.show = k;
      vb.addEventListener("click", () => { S.show = k; save(); o.onShow(k); });
      vis.appendChild(vb);
    });
    row("النصّ", vis);
  }
  if (o.extra) row(o.extra.label, o.extra.node);
  const ask = el("div", "plr-ask"); c.appendChild(ask);
  return { c, play, ask, set(d) {
    const run = d.state === "play" || d.state === "turn";
    play.innerHTML = run ? I.pause : I.play; play.classList.toggle("on", run); play.setAttribute("aria-label", run ? "إيقاف مؤقّت" : d.state === "pause" ? "تابع" : "استمع كاملاً");
    bar2.firstChild.style.width = d.on ? ((d.i + 1) / d.items.length * 100) + "%" : "0";
    cnt.textContent = d.on ? n2(d.i + 1) + " من " + n2(d.items.length) : (o.count || "");
  } };
}

/* ------------------------------------------------------------------
   الحوار: لكلّ متكلّمٍ صوتُه، ويُشغَّل سطراً سطراً بأحد ثلاثة أوضاع:
     all    — الحوار كاملاً
     shadow — الترديد: يقول السطر ثمّ يصمت بقدر مدّته لتردّده أنت
     role   — تمثيل الدور: تؤدّي أنت أحد المتكلّمَين ويؤدّي التطبيق الآخر
   ومستوى ظهور النصّ (S.show) يحقّق «الاستماع الأعمى».
------------------------------------------------------------------ */
function rDialogue(b, bi) {
  const w = el("div", "dlg show" + S.show);
  const cast = castVoices(b.lines), sps = Object.keys(cast);
  const modes = el("div", "dlg-modes");
  const shBtn = el("button", "mode-b shadow-b", I.loop + "<span>ترديد</span>"); shBtn.type = "button"; modes.appendChild(shBtn);
  const roleBtns = {};
  sps.forEach(s => {
    const rb = el("button", "mode-b role-b g-" + cast[s].g, I.mic + "<span>دور <bdi dir=ltr>" + esc(s) + "</bdi></span>");
    rb.type = "button"; roleBtns[s] = rb; modes.appendChild(rb);
  });
  const P = playerCard({ title: b.titleAr || b.title, titleEn: b.titleAr ? b.title : "", count: n2(b.lines.length) + " جملة", show: 3,
    onShow: k => { w.className = "dlg show" + k; w.querySelectorAll(".vis button").forEach(x => x.classList.toggle("on", +x.dataset.show === k)); rows.forEach(r => r.x.classList.remove("rev")); },
    extra: { label: "تدرّب", node: modes } });
  w.appendChild(P.c);

  /* ---- الأسطر ---- */
  const list = el("div", "script");
  const rows = b.lines.map((l, i) => {
    const c = cast[l.sp];
    const x = el("div", "line g-" + c.g);
    const t = el("div", "tx");
    const sp = el("span", "sp", esc(l.sp)); sp.dir = "ltr"; t.appendChild(sp);
    const en = el("p", "dlg-en", l.en);
    wordify(en);
    t.appendChild(en);
    t.appendChild(flow(el("p", "dlg-ar"), l.ar));
    const out = el("div", "pc-out"); out.hidden = true;
    t.appendChild(out);
    t.addEventListener("click", ev => {
      if (ev.target.closest(".turn-box,.pc-out")) return;
      const hidden = (S.show > 0 && !x.classList.contains("rev")) || (x.classList.contains("turn") && !x.classList.contains("rev"));
      if (hidden) { x.classList.add("rev"); return; }
      const tw = ev.target.closest(".tw");
      if (tw) wordSheet(tw.textContent, { en: plain(l.en), ar: l.ar, k: "line", v: c.rec });
    });
    x.appendChild(t);
    const tools = el("div", "ln-tools");
    tools.appendChild(spkBtn(l.en, "", "", { k: "line", v: c.rec, dv: c.v, pitch: c.pitch }));
    if (SRC) tools.appendChild(micBtn(l.en, out));
    x.appendChild(tools);
    list.appendChild(x);
    return { x, t, out, l };
  });
  w.appendChild(list);
  w.appendChild(el("div", "blk-hint", "المس أيّ كلمةٍ إنجليزيّة لتعرف معناها وتحفظها. والسطر المخفيّ يظهر بلمسة."));

  const deck = new Deck({
    title: b.titleAr || b.title, titleEn: b.title, key: ctx.unit + "/" + ctx.day + "/" + bi,
    items: rows.map(r => { const c = cast[r.l.sp]; return { k: "line", text: plain(r.l.en), v: c.rec, dv: c.v, pitch: c.pitch, who: r.l.sp }; }),
    paint() {
      P.set(this);
      shBtn.classList.toggle("on", this.on && this.mode === "shadow");
      sps.forEach(s => roleBtns[s].classList.toggle("on", this.on && this.mode === "role" && this.role === s));
    },
    line(i, it, gap) {
      rows.forEach((r, k) => { if (k !== i) r.x.classList.remove("play", "shad", "turn"); });
      if (i < 0) { rows.forEach(r => { const tb = r.t.querySelector(".turn-box"); if (tb) tb.remove(); }); return; }
      const R = rows[i];
      R.x.classList.toggle("shad", !!gap);
      if (gap) { R.x.style.setProperty("--gap", gap + "ms"); return; }
      R.x.classList.add("play");
      P.set(this);
      try { R.x.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
    },
    turn: it => new Promise(res => {
      const R = rows[deck.i];
      PLAY = { end: () => { box.remove(); R.x.classList.remove("turn"); res(); } };
      R.x.classList.add("turn"); R.x.classList.remove("play");
      const box = el("div", "turn-box", '<div class="turn-h">دورك: قل الجملة بالإنجليزيّة</div>');
      const row = el("div", "turn-row");
      if (SRC) row.appendChild(micBtn(R.l.en, R.out, true));
      const go2 = el("button", "btn ok turn-ok", "قلتُها، تابع"); go2.type = "button";
      go2.addEventListener("click", ev => {
        ev.stopPropagation();
        if (REC) { try { REC.abort(); } catch (e) {} }
        R.x.classList.add("rev"); const p = PLAY; PLAY = null; if (p) p.end();
      });
      row.appendChild(go2); box.appendChild(row); R.t.appendChild(box);
    }),
    reveal() { const v = w.querySelector('.vis [data-show="0"]'); if (v) v.click(); },
    done(mode) {
      if (mode === "all") askHeard(P.ask, this);
      else if (mode === "role") toast("انتهى الحوار. جرّب الدور الآخر.");
    }
  });
  P.play.addEventListener("click", () => { P.ask.innerHTML = ""; deck.toggle(deck.on ? deck.mode : "all", deck.on ? deck.role : null); });
  const tr = (mode, role) => { if (deck.on && deck.mode === mode && deck.role === (role || null)) return deck.stop(); if (mode === "role") rows.forEach(r => r.x.classList.remove("rev")); deck.toggle(mode, role); };
  shBtn.addEventListener("click", () => tr("shadow"));
  sps.forEach(s => roleBtns[s].addEventListener("click", () => tr("role", s)));
  return w;
}

/* يحوّل كلّ كلمةٍ إنجليزيّة في العنصر إلى هدفٍ قابلٍ للّمس، دون أن يمسّ الوسوم */
function wordify(root) {
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (tw.nextNode()) nodes.push(tw.currentNode);
  nodes.forEach(t => {
    if (!/[A-Za-z]/.test(t.nodeValue)) return;
    const f = document.createDocumentFragment();
    t.nodeValue.split(/([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’]*)/).forEach((p, i) => {
      if (!p) return;
      if (i % 2) { const s = document.createElement("span"); s.className = "tw"; s.textContent = p; f.appendChild(s); }
      else f.appendChild(document.createTextNode(p));
    });
    t.parentNode.replaceChild(f, t);
  });
}

/* نصّ القراءة: يُسمع جملةً جملة وتُبرز الجملة المنطوقة */
function rReading(b, bi) {
  const w = el("div", "rd" + (S.show === 2 ? " hide" : ""));
  const parts = VOX.sentences(b.en), wc = plain(b.en).split(/\s+/).length;
  const P = playerCard({ title: b.titleAr || b.title, titleEn: b.titleAr ? b.title : "", count: n2(wc) + " كلمة", show: 2,
    onShow: k => { w.classList.toggle("hide", k === 2); w.querySelectorAll(".vis button").forEach(x => x.classList.toggle("on", (+x.dataset.show === 2) === (k === 2))); } });
  w.appendChild(P.c);
  const vis = P.c.querySelectorAll(".vis button"); if (S.show === 1) vis[0].classList.add("on");
  const rd = el("div", "rd-en"); rd.dir = "ltr";
  let para = el("p"); rd.appendChild(para);
  const sn = parts.map(s => {
    if (s.br) { para = el("p"); rd.appendChild(para); }
    const e = el("span", "snt", s.h); wordify(e); para.appendChild(e); para.appendChild(document.createTextNode(" "));
    return e;
  });
  rd.addEventListener("click", ev => {
    const s = ev.target.closest(".snt"); if (!s) return;
    if (w.classList.contains("hide") && !s.classList.contains("rev")) { s.classList.add("rev"); return; }
    const tw = ev.target.closest(".tw");
    if (tw) wordSheet(tw.textContent, { en: parts[sn.indexOf(s)].t, k: "sent", at: () => deck.at(sn.indexOf(s)) });
  });
  w.appendChild(rd);
  const deck = new Deck({
    title: b.titleAr || b.title, titleEn: b.title, key: ctx.unit + "/" + ctx.day + "/" + bi,
    items: parts.map((s, i) => ({ k: "sent", text: s.t, gap: parts[i + 1] && parts[i + 1].br ? 380 : 60 })),
    paint() { P.set(this); },
    line(i) {
      sn.forEach((s, k) => s.classList.toggle("play", k === i));
      if (i >= 0) { P.set(this); try { const r = sn[i].getBoundingClientRect(); if (r.top < 120 || r.bottom > innerHeight - 130) sn[i].scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} }
    },
    reveal() { const v = w.querySelector('.vis [data-show="0"]'); if (v) v.click(); },
    done(mode) { if (mode === "all") askHeard(P.ask, this); }
  });
  P.play.addEventListener("click", () => { P.ask.innerHTML = ""; deck.toggle("all"); });
  w.appendChild(el("div", "blk-hint", "المس أيّ كلمةٍ في النصّ لتعرف معناها وتحفظها مع جملتها."));
  if (b.keys) {
    const k = el("div", "keys");
    b.keys.forEach(p2 => { const x = el("div", "key"); const e = el("b", "", p2[0]); e.dir = "ltr"; x.appendChild(e); x.appendChild(flow(el("span"), p2[1])); k.appendChild(x); });
    w.appendChild(k);
  }
  if (b.ar) {
    const tg = el("button", "btn full ghost tr-b", "اعرض الترجمة العربيّة"); tg.type = "button";
    const ar = flow(el("div", "rd-ar"), b.ar); ar.hidden = true;
    tg.addEventListener("click", () => { ar.hidden = !ar.hidden; tg.textContent = ar.hidden ? "اعرض الترجمة العربيّة" : "أخفِ الترجمة العربيّة"; });
    w.appendChild(tg); w.appendChild(ar);
  }
  return w;
}

/* ============================================================
   ١١أ) مفرداتي — كلماتٌ تلتقطها أنت من الحوار والقراءة
   تدخل التكرار المتباعد بمعرّف "mine/<الكلمة>".
   ============================================================ */
const mineKey = w => VOX.wordKey(w);
let GLOSS = null;
/* المعنى نصٌّ، أو [الأصل، المعنى] للصيغ المصرّفة والمختصرة: went ← go */
const glAr = (G, k) => { const v = G[k]; return Array.isArray(v) ? v[1] : v || ""; };
const glBase = (G, k) => Array.isArray(G[k]) ? G[k][0] : "";
const glossary = async () => { if (!GLOSS) { try { GLOSS = await get("glossary"); } catch (e) { return {}; } } return GLOSS; };

function closeSheet() { document.querySelectorAll(".sheet-bg").forEach(x => x.remove()); }

/* التعبير الذي تقع فيه الكلمة إن كان من مفردات الوحدة (wind ضمن wind down) */
function phraseOf(k, sent) {
  if (!ctx.U || !sent) return null;
  const S1 = " " + forms(sent)[0] + " "; let best = null;
  ctx.U.days.forEach(d => d.blocks.forEach(b => {
    const L = b.type === "vocab" ? b.items.map(i => [i.w, i.ar, (i.ex || []).map(e => (/<b>([^<]+)<\/b>/.exec(e.en) || [])[1])]) : b.type === "reading" && b.keys ? b.keys.map(p => [p[0], p[1], []]) : [];
    L.forEach(([w, ar, alt]) => [w].concat(alt).filter(Boolean).forEach(f => {
      const t = forms(f)[0];
      if (t.split(" ").includes(forms(k)[0]) && S1.includes(" " + t + " ") && (!best || t.length > best.n)) best = { w, ar, n: t.length, one: !/ /.test(t) };
    }));
  }));
  return best;
}

async function wordSheet(word, c) {
  closeSheet();
  if (DECK && DECK.state === "play") DECK.pause();
  c = c || {};
  const k = mineKey(word); if (!k) return;
  const bg = el("div", "sheet-bg"), sh = el("div", "sheet");
  sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", "معنى الكلمة");
  bg.addEventListener("click", ev => { if (ev.target === bg) closeSheet(); });
  const hd = el("div", "sh-h");
  hd.appendChild(spkBtn(k, "", "", { k: "word" }));
  const ttl = el("b", "", esc(/^i($|')/.test(k) ? "I" + k.slice(1) : k)); ttl.dir = "ltr"; hd.appendChild(ttl);
  const x = el("button", "sh-x", I.x); x.type = "button"; x.setAttribute("aria-label", "إغلاق");
  x.addEventListener("click", closeSheet); hd.appendChild(x);
  sh.appendChild(hd);
  const mean = el("div", "sh-m"); sh.appendChild(mean);
  if (c.en) {
    const box = el("div", "sh-ctx"), re = new RegExp("(^|[^A-Za-zÀ-ÿ'])(" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![A-Za-zÀ-ÿ])", "i");
    box.appendChild(spkBtn(c.en, "sm", "", { k: c.k, v: c.v }));
    const t = el("div", "tx"), e = el("p", "sh-en", esc(c.en).replace(/&#39;/g, "'").replace(re, "$1<mark>$2</mark>")); e.dir = "ltr"; t.appendChild(e);
    if (c.ar) t.appendChild(flow(el("p", "ex-ar"), c.ar));
    box.appendChild(t); sh.appendChild(box);
  }
  const foot = el("div", "sh-f"); sh.appendChild(foot);
  bg.appendChild(sh); document.body.appendChild(bg);

  const G = await glossary(), ph = phraseOf(k, c.en), have = S.mine[k];
  const ar = (have && have.ar) || (ph && ph.one ? ph.ar : "") || glAr(G, k), base = glBase(G, k);
  mean.appendChild(ar ? flow(el("p", "sh-ar"), esc(ar)) : el("p", "sh-no", "لا معنى جاهزاً لهذه الكلمة. اكتب ما فهمته من الجملة."));
  if (base) { const p = el("p", "sh-ph", / /.test(base) ? "اختصار " : "أصلها "), z = el("b", "", esc(base)); z.dir = "ltr"; p.appendChild(z); mean.appendChild(p); }
  if (ph && !ph.one) { const p = el("p", "sh-ph"); p.appendChild(el("span", "", "هنا ضمن تعبير: ")); const b = el("b", "", esc(ph.w)); b.dir = "ltr"; p.appendChild(b); p.appendChild(flow(el("span"), ph.ar)); mean.appendChild(p); }

  if (have) {
    foot.appendChild(el("div", "sh-have", I.ok + "في مفرداتك، وتأتيك في المراجعة"));
    const rm = el("button", "btn full ghost", "أزلها من مفرداتي"); rm.type = "button";
    rm.addEventListener("click", () => { delete S.mine[k]; delete S.srs["mine/" + k]; save(); closeSheet(); toast("أُزيلت «" + k + "»."); });
    foot.appendChild(rm);
  } else {
    const inp = el("input", "inp sh-inp");
    inp.type = "text"; inp.placeholder = "المعنى بالعربيّة"; inp.dir = "rtl"; inp.value = ph && !ph.one ? ph.ar + " (" + ph.w + ")" : ar; inp.setAttribute("aria-label", "المعنى بالعربيّة");
    if (ar || ph) inp.hidden = true;
    foot.appendChild(inp);
    const row = el("div", "end-r");
    const ad = el("button", "btn cta sh-add", I.add + "احفظها في مفرداتي"); ad.type = "button";
    const add = () => {
      S.mine[k] = { w: k, ar: inp.value.trim(), ctx: c.en || "", ck: c.k || "", cv: c.v || "", unit: (ctx.U && ctx.U.title) || "", at: Date.now() };
      seed("mine/" + k); save(); closeSheet(); toast("حُفظت «" + k + "»، وستأتيك في المراجعة.");
    };
    ad.addEventListener("click", add);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") add(); });
    row.appendChild(ad);
    if (ar || ph) { const ed = el("button", "btn ghost sh-ed", "عدّل المعنى"); ed.type = "button"; ed.addEventListener("click", () => { inp.hidden = false; ed.remove(); inp.focus(); }); row.appendChild(ed); }
    foot.appendChild(row);
  }
}

function viewWords() {
  topbar("مفرداتي", "ما التقطتَه بنفسك", "#/");
  app.innerHTML = "";
  const w = el("div", "wrap");
  const ks = Object.keys(S.mine).sort((a, b) => S.mine[b].at - S.mine[a].at);
  if (!ks.length) {
    const e = el("div", "empty", "<h3>لا كلمات بعد</h3><p>المس أيّ كلمةٍ إنجليزيّة في حوارٍ أو نصّ قراءة: يظهر معناها ونطقها، وتحفظها هنا مع جملتها.</p>");
    const b = el("button", "btn cta", "افتح حوار الوحدة الأولى"); b.type = "button"; b.addEventListener("click", () => go("#/unit/unit-01/3")); e.appendChild(b);
    w.appendChild(e); app.appendChild(w); return;
  }
  w.appendChild(el("p", "lead", cnt(ks.length, "كلمة", "كلمتان", "كلمات") + " التقطتها. تأتيك في المراجعة مع كلمات المنهج."));
  const L = el("div", "list");
  ks.forEach(k => {
    const m = S.mine[k], x = el("div", "ex word-i");
    x.appendChild(spkBtn(m.w, "", "", { k: "word" }));
    const t = el("div", "tx");
    const e = el("p", "voc-w", "<b>" + esc(m.w) + "</b>"); e.dir = "ltr"; t.appendChild(e);
    const ar = el("p", "voc-ar"); t.appendChild(ar);
    if (m.ar) flow(ar, esc(m.ar)); else glossary().then(G => { if (glAr(G, k)) flow(ar, esc(glAr(G, k))); else { ar.textContent = "بلا معنى مكتوب"; ar.classList.add("none"); } });
    if (m.ctx) t.appendChild(el("p", "ex-en wctx", esc(m.ctx)));
    x.appendChild(t);
    const del = el("button", "sh-x", I.bin); del.type = "button"; del.setAttribute("aria-label", "احذف " + m.w);
    del.addEventListener("click", () => {
      const o = S.mine[k], r = S.srs["mine/" + k];
      delete S.mine[k]; delete S.srs["mine/" + k]; save(); viewWords();
      toast("حُذفت «" + k + "».", 0, ["تراجع", () => { S.mine[k] = o; if (r) S.srs["mine/" + k] = r; save(); viewWords(); }]);
    });
    x.appendChild(del);
    L.appendChild(x);
  });
  w.appendChild(L);
  app.appendChild(w);
}

/* ============================================================
   ١١ج) الإعدادات
   ============================================================ */
function viewSettings() {
  topbar("الإعدادات", "المظهر والصوت والهدف اليوميّ", "#/");
  app.innerHTML = "";
  const w = el("div", "wrap set");
  const sec = (title, sub) => { const s = el("section", "note"); s.appendChild(el("h3", "", title)); if (sub) s.appendChild(flow(el("div", "set-sub"), sub)); w.appendChild(s); return s; };
  const seg = (cls, opts, cur, on) => {
    const g = el("div", "seg " + cls);
    opts.forEach(([v, lb]) => { const b = el("button", v === cur ? "on" : "", lb); b.type = "button"; b.dataset.v = v; b.addEventListener("click", () => { on(v); save(); viewSettings(); }); g.appendChild(b); });
    return g;
  };

  /* ---- المظهر ---- */
  const tp = sec("المظهر"), tg = el("div", "th-grid");
  Object.keys(THEMES).forEach(k => {
    const [nm, sub, sw] = THEMES[k];
    const b2 = el("button", "th-opt" + (S.theme === k ? " on" : ""),
      '<span class="th-sw"><i style="background:' + sw[0] + '"></i><i style="background:' + sw[1] + '"></i></span>' +
      "<span><b>" + nm + "</b><small>" + sub + "</small></span>");
    b2.type = "button"; b2.dataset.theme = k; b2.setAttribute("aria-pressed", S.theme === k);
    b2.addEventListener("click", () => { S.theme = k; save(); applyTheme(); viewSettings(); });
    tg.appendChild(b2);
  });
  tp.appendChild(tg);

  /* ---- الصوت ---- */
  const vp = sec("الصوت", S.nat ? "تسجيلاتٌ طبيعيّة بأصواتٍ مختلفة للحوارات والنصوص والكلمات والأمثلة والإملاء. تُحفظ على جهازك كلّما سمعتها."
    : "يُنطق كلّ شيءٍ بصوت الجهاز. يعمل دائماً بلا إنترنت، لكنّه أقلّ وضوحاً.");
  vp.appendChild(seg("nat-seg", [[1, "الصوت الطبيعيّ"], [0, "صوت الجهاز"]], S.nat ? 1 : 0, v => { stopSeq(); S.nat = v; }));
  vp.appendChild(el("div", "vset-h", "السرعة"));
  const sg = speedSeg(); vp.appendChild(sg);
  const try1 = el("button", "btn ghost try-v", I.play + "جرّبها"); try1.type = "button";
  try1.addEventListener("click", () => say(S.nat ? "Hi! You must be the new designer. I'm Maya." : "Hi! I'm Maya. Nice to meet you.", try1, S.nat ? { k: "line", v: "h" } : { k: "" }));
  vp.appendChild(try1);
  vp.appendChild(el("div", "set-sub", "البطيئة نحو ١٢٠ كلمة في الدقيقة، والمتوسطة ١٥٠، والطبيعيّة ١٨٠. يرفعها التطبيق حين تفهم ثلاثة نصوصٍ بسرعتك الحاليّة."));

  /* ---- الهدف ---- */
  const gp = sec("هدف اليوم", "يُحتسب وقتك ما دمت تتفاعل مع التطبيق أو تستمع إليه.");
  gp.appendChild(seg("goal-seg", [10, 20, 30, 45, 60].map(m => [m, n2(m) + " د"]), S.goal, v => { S.goal = v; }));

  /* ---- فحص النطق ---- */
  sec("فحص النطق بالميكروفون", SRC
    ? "اضغط الميكروفون بجانب أيّ جملة وانطقها، فيبرز التطبيق الكلمات التي لم يلتقطها. يحتاج إذن الميكروفون وتفعيل «الإملاء» من: الإعدادات، عام، لوحة المفاتيح."
    : "غير متاح في هذا المتصفّح. على الآيباد والآيفون يعمل في سفاري مع تفعيل «الإملاء».");

  /* ---- أصوات الجهاز: البديل ---- */
  const dv = el("details", "note dev"); if (!S.nat) dv.open = true;
  dv.appendChild(el("summary", "", "أصوات الجهاز"));
  dv.appendChild(el("div", "set-sub", S.nat ? "تُستعمل بديلاً حين تنقطع عن الإنترنت قبل أن يُحفظ التسجيل." : "في الحوار يأخذ كلّ متكلّمٍ صوتَ جنسه."));
  if (!speechOK) dv.appendChild(el("div", "", "متصفّحك لا يدعم النطق الصوتيّ."));
  else if (!VOICES.all.length) {
    dv.appendChild(el("div", "", "لم تُحمَّل أصوات الجهاز بعد. المس الشاشة مرّةً وانتظر ثانيتين."));
    setTimeout(() => { pickVoice(); if (location.hash === "#/settings" && VOICES.all.length) viewSettings(); }, 1500);
  } else {
    const list = (g, title) => {
      const box = el("div", "vset");
      box.appendChild(el("div", "vset-h", title));
      const pool = VOICES[g].slice(0, 14);
      if (!pool.length) {
        box.appendChild(el("div", "vwarn", g === "m"
          ? "لا صوت رجلٍ على جهازك، فسيُستعمل صوتٌ آخر بطبقةٍ أخفض. نزّل صوتاً مثل <b dir=ltr>Evan</b> أو <b dir=ltr>Aaron</b> بالطريقة أدناه."
          : "لا صوت امرأةٍ على جهازك، فسيُستعمل صوتٌ آخر بطبقةٍ أعلى."));
        return box;
      }
      const ul = el("div", "vlist"), cur = chosen(g);
      const opt = (v, label, sub) => {
        const sel = v ? (S.voices[g] === v.voiceURI) : !S.voices[g];
        const it = el("div", "vopt" + (sel ? " on" : ""));
        const pick = el("button", "vpick", '<span class="dot"></span><span class="vn">' + label + "</span>" + (sub ? '<span class="vs">' + sub + "</span>" : ""));
        pick.type = "button"; pick.setAttribute("aria-pressed", sel);
        pick.addEventListener("click", () => { S.voices[g] = v ? v.voiceURI : ""; save(); viewSettings(); });
        it.appendChild(pick);
        const pv = v || cur;
        if (pv) it.appendChild(spkBtn(g === "f" ? "Hi! I'm Maya. Nice to meet you." : "Hi, I'm Omar. Good to meet you too.", "", "", { k: "", dv: pv }));
        ul.appendChild(it);
      };
      opt(null, "تلقائي", cur ? esc(cur.name) : "");
      pool.forEach(v => opt(v, esc(v.name), esc(v.lang) + (/enhanced|premium|neural|natural/i.test(v.name + " " + v.voiceURI) ? " · محسّن" : "")));
      box.appendChild(ul);
      return box;
    };
    dv.appendChild(list("f", "صوت المرأة"));
    dv.appendChild(list("m", "صوت الرجل"));
    dv.appendChild(el("div", "vset-h", "صوت الأمثلة والمفردات والقراءة"));
    dv.appendChild(seg("main-seg", [["f", "امرأة"], ["m", "رجل"]], S.voices.main || "f", v => { S.voices.main = v; }));
  }
  dv.appendChild(el("div", "set-sub", "لأصواتٍ أوضح: الإعدادات، تسهيلات الاستخدام، المحتوى المنطوق، الأصوات، الإنجليزيّة، ثمّ نزّل صوتاً «محسّناً» لامرأةٍ وآخر لرجل."));
  w.appendChild(dv);

  const bk = el("button", "btn full ghost", I.swap + "انقل تقدّمك أو احفظ نسخةً منه"); bk.type = "button";
  bk.addEventListener("click", () => go("#/backup"));
  w.appendChild(bk);
  app.appendChild(w);
}

/* ============================================================
   ١١ب) النسخة الاحتياطيّة — تقدّمك محفوظ على هذا الجهاز وحده
   ============================================================ */
function backupBlob() {
  let writes = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf("wr:") === 0) writes[k] = localStorage.getItem(k);
    }
  } catch (e) {}
  return JSON.stringify({ app: "en-course", v: 2, at: new Date().toISOString(), state: S, writes: writes });
}

/* ---- الدمج: يجمع تقدّم جهازين دون أن يمحو أحدهما الآخر ----
   A الحالة الحاليّة (تُعدَّل في مكانها) · B الواردة من الجهاز الآخر.
   كلّ قاعدةٍ ثابتة النتيجة: دمج الملفّ نفسه مرّتين لا يغيّر شيئاً،
   ولا يهمّ اتّجاه الإرسال. إعدادات الجهاز (الأصوات، المظهر، الهدف،
   السرعة) لا تُنقل، لأنّ لكلّ جهازٍ أصواته وشاشته. */
const dnum = d => Math.round(Date.parse(String(d) + "T00:00:00Z") / DAY);
function mergeState(A, B) {
  const r = { les: 0, tst: 0, srs: 0, words: 0, err: 0 };
  const obj = x => (x && typeof x === "object" && !Array.isArray(x)) ? x : {};

  /* الدروس: اتّحاد الجهازين؛ وإن وُجد الدرس فيهما فالأعلى درجة */
  Object.entries(obj(B.done)).forEach(([k, v]) => {
    const a = A.done[k];
    if (!a) { A.done[k] = v; r.les++; }
    else if ((v && v.score || 0) > (a.score || 0)) A.done[k] = v;
  });
  /* الاختبارات: المجتاز يغلب الراسب، ثمّ الأعلى درجة */
  Object.entries(obj(B.tests)).forEach(([k, v]) => {
    if (!v) return;
    const a = A.tests[k];
    if (!a) { A.tests[k] = v; if (v.passed) r.tst++; }
    else if (v.passed && !a.passed) { A.tests[k] = v; r.tst++; }
    else if (!!v.passed === !!a.passed && (v.score || 0) > (a.score || 0)) A.tests[k] = v;
  });
  /* سلّم السرعة: أعلى سرعةٍ فُهم بها كلّ نصّ */
  Object.entries(obj(B.heard)).forEach(([k, v]) => {
    if (!v) return;
    const a = A.heard[k] || (A.heard[k] = { s: 0, n: 0, at: 0 });
    a.s = Math.max(a.s || 0, v.s || 0); a.n = Math.max(a.n || 0, v.n || 0); a.at = Math.max(a.at || 0, v.at || 0);
  });
  /* بطاقات التكرار: صاحبة المراجعات الأكثر أحدث تاريخاً؛ وعند التساوي الأبعد موعداً */
  Object.entries(obj(B.srs)).forEach(([k, v]) => {
    if (!v || typeof v !== "object" || !isCard(k)) return;
    const a = A.srs[k];
    if (!a) { A.srs[k] = v; r.srs++; return; }
    const vs = v.seen || 0, as = a.seen || 0;
    if (vs > as || (vs === as && (v.due || 0) > (a.due || 0))) { A.srs[k] = v; if (vs > as) r.srs++; }
  });
  /* مفرداتي: اتّحاد؛ وإن وُجدت الكلمة فيهما فالتي كُتب معناها */
  Object.entries(obj(B.mine)).forEach(([k, v]) => {
    if (!v || !v.w) return;
    const a = A.mine[k];
    if (!a) { A.mine[k] = v; r.words++; }
    else if (!a.ar && v.ar) A.mine[k] = v;
  });
  /* مفكّرة الأخطاء: اتّحادٌ بلا تكرار، الأحدث أوّلاً، ثمانون كحدّها الأصليّ */
  if (Array.isArray(B.errors)) {
    const key = e => (e && e.q) + "\u0001" + (e && e.a);
    const have = new Set(A.errors.map(key));
    B.errors.forEach(e => { if (e && !have.has(key(e))) { A.errors.push(e); have.add(key(e)); r.err++; } });
    A.errors.sort((x, y) => (y.at || 0) - (x.at || 0));
    A.errors = A.errors.slice(0, 80);
  }
  /* السلسلة: إن تلامس مدى الجهازين أو تداخلا صارا سلسلةً واحدة؛ وإلّا فالأحدث */
  const sa = obj(A.streak), sb = obj(B.streak);
  const best = Math.max(sa.best || 0, sb.best || 0, sa.count || 0, sb.count || 0);
  if (sa.last && sb.last && sa.count && sb.count) {
    const [hi, lo] = sb.last > sa.last ? [sb, sa] : [sa, sb];
    const hiStart = dnum(hi.last) - hi.count + 1, loStart = dnum(lo.last) - lo.count + 1;
    const count = hiStart <= dnum(lo.last) + 1 ? dnum(hi.last) - Math.min(hiStart, loStart) + 1 : hi.count;
    A.streak = { last: hi.last, count, best: Math.max(best, count) };
  } else if (sb.last && (!sa.last || sb.last > sa.last)) {
    A.streak = { last: sb.last, count: sb.count || 0, best };
  } else A.streak = Object.assign({}, sa, { best });
  /* سجلّ الأيّام: الأكبر في كلّ يوم — الجمع كان سيضاعف الوقت عند تكرار الدمج */
  Object.entries(obj(B.log)).forEach(([d, v]) => {
    if (!v) return;
    const a = A.log[d] || (A.log[d] = { sec: 0, les: 0, rev: 0 });
    a.sec = Math.max(a.sec || 0, v.sec || 0);
    a.les = Math.max(a.les || 0, v.les || 0);
    a.rev = Math.max(a.rev || 0, v.rev || 0);
    if (v.hit) a.hit = 1;
  });
  return r;
}

/* يقرأ نسخةً (نصّاً أو ملفّاً) ويتأكّد أنّها من هذا التطبيق */
function parseBackup(txt) {
  let d;
  try { d = JSON.parse(String(txt || "").trim()); } catch (e) { toast("النصّ ليس نسخةً صالحة — تأكّد أنّك نسخته كاملاً.", 1); return null; }
  if (!d || d.app !== "en-course" || !d.state || typeof d.state !== "object" || !d.state.srs) {
    toast("هذه ليست نسخةً من هذا التطبيق.", 1); return null;
  }
  return d;
}
function mergeFrom(txt) {
  const d = parseBackup(txt);
  if (!d) return false;
  const r = mergeState(S, d.state);
  /* مسوّدات الكتابة: تُؤخذ الواردة إن لم تكن هنا أو كانت أطول */
  let wr = 0;
  try {
    Object.keys(d.writes || {}).forEach(k => {
      if (k.indexOf("wr:") !== 0) return;
      const mine = localStorage.getItem(k) || "", inc = String(d.writes[k] || "");
      if (inc.length > mine.length) { localStorage.setItem(k, inc); wr++; }
    });
  } catch (e) {}
  save();
  const parts = [];
  if (r.les) parts.push(cnt(r.les, "درس", "درسان", "دروس", "درساً"));
  if (r.tst) parts.push(cnt(r.tst, "اختبار", "اختباران", "اختبارات", "اختباراً"));
  if (r.srs) parts.push(cnt(r.srs, "بطاقة مراجعة", "بطاقتا مراجعة", "بطاقات مراجعة"));
  if (r.words) parts.push(cnt(r.words, "كلمة", "كلمتان", "كلمات"));
  if (r.err) parts.push(cnt(r.err, "خطأ", "خطآن", "أخطاء", "خطأً") + " في المفكّرة");
  if (wr) parts.push(cnt(wr, "مسوّدة كتابة", "مسوّدتا كتابة", "مسوّدات كتابة"));
  toast(parts.length ? "دُمج تقدّمك، وأُضيف إليه: " + parts.join("، ") + "." : "لا جديد. هذا الجهاز يعرف كلّ ما في الملف.");
  return true;
}

/* يرسل نسخة التقدّم عبر قائمة المشاركة في iOS (AirDrop وغيره).
   إن لم يدعم المتصفّح مشاركة الملفّات نزّلناه ملفّاً. */
async function shareProgress() {
  /* اسمٌ لاتينيّ: بعض المتصفّحات تُسقط الأسماء العربيّة فيصير الملف «download» */
  const data = backupBlob(), base = "english-progress-" + today();
  for (const [type, ext] of [["application/json", ".json"], ["text/plain", ".txt"]]) {
    let f = null;
    try { f = new File([data], base + ext, { type }); } catch (e) {}
    if (f && navigator.canShare && navigator.share && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f], title: "تقدّمي في تحدّي الإنجليزية" }); return "shared"; }
      catch (e) { if (e && e.name === "AbortError") return "cancel"; }
    }
  }
  try {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    a.download = base + ".json";
    a.hidden = true;
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000);   // الإزالة الفوريّة تُضيع اسم الملف
    toast("نزّلتُ الملف — أرسله إلى جهازك الآخر ثمّ اضغط هناك «ادمج من ملف».");
    return "download";
  } catch (e) { toast("تعذّر إنشاء الملف.", 1); return "fail"; }
}

function viewBackup() {
  topbar("نسخة تقدّمك", "النقل بين أجهزتك، والتصدير والاستعادة", "#/");
  app.innerHTML = "";
  const w = el("div", "wrap");

  const done = Object.keys(S.done).length;
  const srs  = Object.keys(S.srs).length;
  const tst  = Object.values(S.tests || {}).filter(t => t.passed).length;

  const sum = el("div", "note");
  sum.appendChild(el("h3", "", "ما في تقدّمك الآن"));
  const g = el("div", "bk-grid");
  [["الدروس المنجزة", done], ["كلمات المراجعة", srs], ["اختبارات الوحدات", tst],
   ["أيّام السلسلة", streakNow()]].forEach(([t, n]) =>
    g.appendChild(el("div", "bk-s", "<span>" + t + "</span><b>" + (n ? n2(n) : "—") + "</b>")));
  sum.appendChild(g);
  sum.appendChild(el("div", "n-ar", "كلّ هذا محفوظٌ في متصفّح هذا الجهاز وحده. حذف التطبيق أو تغيير الجهاز يمحوه — ولا سبيل إلى استرجاعه إلّا من نسخةٍ أخذتها أنت."));
  w.appendChild(sum);

  /* ---- النقل بين الأجهزة ---- */
  const tr = el("div", "note xfer");
  tr.appendChild(el("h3", "", "انقل تقدّمك إلى جهازك الآخر"));
  tr.appendChild(el("div", "", "<b>على هذا الجهاز:</b> «أرسل تقدّمي» ثمّ اختر AirDrop واسم جهازك الآخر.<br><b>على الجهاز الآخر:</b> افتح التطبيق من أيقونته، ثمّ الإعدادات، ثمّ هذه الشاشة، ثمّ «ادمج من ملف» واختر الملف <code>english-progress</code> من «التنزيلات»."));
  const xr = el("div", "bk-row");
  const snd = el("button", "btn cta xfer-send", I.up + "أرسل تقدّمي"); snd.type = "button";
  snd.addEventListener("click", () => shareProgress());
  xr.appendChild(snd);
  const fi = el("input"); fi.type = "file"; fi.accept = ".json,.txt,application/json,text/plain"; fi.hidden = true;
  fi.className = "xfer-file";
  fi.addEventListener("change", async () => {
    const f = fi.files && fi.files[0];
    if (!f) return;
    let txt = "";
    try { txt = await f.text(); } catch (e) { toast("تعذّرت قراءة الملف.", 1); return; }
    fi.value = "";
    if (mergeFrom(txt)) setTimeout(viewBackup, 50);
  });
  const mrg = el("button", "btn ghost xfer-merge", "ادمج من ملف"); mrg.type = "button";
  mrg.addEventListener("click", () => fi.click());
  xr.appendChild(mrg);
  xr.appendChild(fi);
  tr.appendChild(xr);
  tr.appendChild(el("div", "n-ar", "الدمج يجمع تقدّم الجهازين ولا يمحو شيئاً: الدروس من كليهما، وأحدث حالةٍ لكلّ بطاقة، وأطول سلسلة. أرسل في أيّ اتّجاه وأيّ وقت."));
  w.appendChild(tr);

  /* ---- تصدير ---- */
  const ex = el("div", "note");
  ex.appendChild(el("h3", "", "١. خُذ نسخة"));
  ex.appendChild(el("div", "", "انسخ النصّ واحفظه حيث شئت — في الملاحظات، أو أرسله إلى بريدك. سطرٌ واحدٌ طويل، لا تقتطع منه شيئاً."));
  const data = backupBlob();
  const box = el("textarea", "ta bk-ta"); box.readOnly = true; box.value = data;
  ex.appendChild(box);
  const row = el("div", "bk-row");

  const cp = el("button", "btn", "انسخ إلى الحافظة"); cp.type = "button";
  cp.addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(data); ok = true; }
    catch (e) { try { box.select(); box.setSelectionRange(0, 999999); ok = document.execCommand("copy"); } catch (e2) {} }
    toast(ok ? "نُسخت — الصقها في مكانٍ آمن الآن." : "تعذّر النسخ تلقائيّاً؛ حدّد النصّ وانسخه يدويّاً.", ok ? 0 : 1);
  });
  row.appendChild(cp);

  const dl = el("a", "btn ghost", I.down + "نزّلها ملفّاً");
  try {
    dl.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    dl.download = "english-progress-" + today() + ".json";
  } catch (e) { dl.hidden = true; }
  row.appendChild(dl);
  ex.appendChild(row);
  w.appendChild(ex);

  /* ---- استعادة ---- */
  const im = el("div", "note");
  im.appendChild(el("h3", "", "٢. ادمج أو استعد نسخة"));
  im.appendChild(el("div", "", "الصق نسخةً أخذتها سابقاً. <b>«ادمج»</b> يضيفها إلى تقدّمك الحاليّ بأمان. <b>«استعد»</b> يحلّ محلّه بالكامل — للطوارئ فقط."));
  const inp = el("textarea", "ta bk-ta"); inp.placeholder = "الصق النصّ هنا…";
  im.appendChild(inp);
  const mb2 = el("button", "btn cta full bk-merge", "ادمج هذا النصّ مع تقدّمي"); mb2.type = "button";
  mb2.style.marginBottom = "10px";
  mb2.addEventListener("click", () => { if (mergeFrom(inp.value)) setTimeout(viewBackup, 50); });
  im.appendChild(mb2);
  const rb = el("button", "btn full ghost", "استعد هذه النسخة (استبدال)"); rb.type = "button";
  let armed = false;
  rb.addEventListener("click", () => {
    const d = parseBackup(inp.value);
    if (!d) return;
    if (!armed) {
      armed = true;
      rb.textContent = "اضغط ثانيةً لتأكيد الاستبدال";
      rb.classList.add("danger");
      const n = Object.keys(d.state.done || {}).length;
      toast("النسخة سليمة (" + cnt(n, "درس", "درسان", "دروس", "درساً") + "، بتاريخ " + (d.at || "").slice(0, 10) + "). اضغط ثانيةً للاستبدال.", 1);
      setTimeout(() => { if (armed) { armed = false; rb.textContent = "استعد هذه النسخة (استبدال)"; rb.classList.remove("danger"); } }, 8000);
      return;
    }
    try {
      sealed = true;
      localStorage.setItem(KEY, JSON.stringify(d.state));
      if (d.writes) Object.keys(d.writes).forEach(k => { if (k.indexOf("wr:") === 0) localStorage.setItem(k, d.writes[k]); });
    } catch (e) { sealed = false; return toast("تعذّرت الكتابة إلى التخزين.", 1); }
    toast("استُعيد تقدّمك — سيُعاد تحميل التطبيق.", 0);
    setTimeout(() => location.replace(location.pathname), 900);
  });
  im.appendChild(rb);
  w.appendChild(im);

  w.appendChild(el("footer", "", "خُذ نسخةً كلّما أنجزت وحدة. دقيقةٌ الآن تحمي أشهراً."));
  app.appendChild(w);
}

/* ============================================================
   ١٢) مدقّق الكتابة
   قواعدُ عالية الدقّة لأخطاء الناطقين بالعربيّة التي يعالجها المنهج.
   لا يدّعي تصحيحاً كاملاً — يلتقط ما درسته أنت بالتحديد.
   ============================================================ */
const WRULES = [
  { re: /\b(informations|evidences|researches|advices|feedbacks|knowledges|equipments|softwares|staffs|progresses)\b/gi,
    ar: "اسمٌ غير معدود لا يُجمع", fix: "information · evidence · research · advice · feedback", u: 22 },
  { re: /\b(a|an)\s+(advice|information|evidence|research|feedback|knowledge|equipment)\b/gi,
    ar: "اسمٌ غير معدود لا يسبقه a/an", fix: "some advice · a piece of advice", u: 22 },
  { re: /\b(said|says|say|saying)\s+(me|him|her|us|them)\b/gi,
    ar: "say لا تأخذ مفعولاً شخصيّاً مباشراً", fix: "told me · said to me", u: 17 },
  { re: /\bif\s+\w+(\s+\w+)?\s+would\s+have\b/gi,
    ar: "لا توضع would في شقّ if", fix: "If I had known …", u: 16 },
  { re: /\b(would|could|should|must|might)\s+of\b/gi,
    ar: "would of ليست إنجليزيّة — هي سماعُ would've", fix: "would have · could have", u: 16 },
  { re: /\bdiscuss(ed|es|ing)?\s+about\b/gi,
    ar: "discuss فعلٌ متعدٍّ بلا حرف جرّ", fix: "discuss the issue", u: 17 },
  { re: /\bexplain(ed|s|ing)?\s+(me|him|her|us|them)\b/gi,
    ar: "explain تحتاج to قبل الشخص", fix: "explain it to me", u: 20 },
  { re: /\b(am|is|are|was|were)\s+agree\b/gi,
    ar: "agree فعلٌ تامّ لا صفة", fix: "I agree · I don't agree", u: 19 },
  { re: /\bsince\s+(a|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\s+(years?|months?|weeks?|days?|hours?|decades?)\b/gi,
    ar: "المدّة تأخذ for لا since", fix: "for two years", u: 3 },
  { re: /\bmust\s?n'?t\s+have\b/gi,
    ar: "نقيض must have هو can't have", fix: "can't have · couldn't have", u: 18 },
  { re: /\bwish\s+(I|we|you|he|she|they|it)\s+would\s+(have\s+)?\b/gi,
    ar: "wish + would لا تُستعمل عن النفس، و«would have» خطأ", fix: "I wish I knew · I wish I had gone", u: 23 },
  { re: /\b(I'?d|I\s+would)\s+rather\s+(you|he|she|they|we)\s+(don'?t|doesn'?t|do\s+not|does\s+not)\b/gi,
    ar: "I'd rather بفاعلٍ مختلف تأخذ الماضي البسيط", fix: "I'd rather you didn't", u: 23 },
  { re: /\baccording\s+to\s+(me|my\s+(opinion|view|point))\b/gi,
    ar: "according to للآخرين لا للنفس", fix: "In my view · From my point of view", u: 17 },
  { re: /\bin\s+nowadays\b/gi,
    ar: "nowadays ظرفٌ بلا حرف جرّ", fix: "Nowadays · These days", u: 22 },
  { re: /\brevert\s+back\b|\bdo\s+the\s+needful\b/gi,
    ar: "تعبيرٌ يكشف أنّك غير ناطقٍ أصليّ", fix: "get back to me · take care of it", u: 19 },
  { re: /\barrive(d|s)?\s+to\b/gi,
    ar: "arrive at لمكان، وarrive in لمدينة", fix: "arrived at the airport", u: 7 },
  { re: /\b(depend\s+of|(is|are|am|was|were)\s+depend)\b/gi,
    ar: "depend فعلٌ تامّ ويتبعه on", fix: "It depends on …", u: 22 },
  { re: /\bafford\s+to\s+(a|an|the)\b/gi,
    ar: "afford يتعدّى مباشرةً إلى الاسم", fix: "afford a new car", u: 16 },
  { re: /\bprices?\s+(is|are|was|were)\s+(very\s+|too\s+|so\s+|really\s+)?expensive\b/gi,
    ar: "السعر مرتفع، والسلعة غالية", fix: "prices are high · it is expensive", u: 16 },
  { re: /\bmore\s+(better|worse|easier|bigger|faster|higher|larger|smaller|older|younger)\b|\bmost\s+(best|worst|easiest|biggest)\b/gi,
    ar: "مقارنةٌ مضاعفة", fix: "better · the best", u: 5 },
  { re: /\bpeoples\b/gi, ar: "people جمعٌ أصلاً", fix: "people", u: 1 },
  { re: /\bI\s+(am|'m|was)\s+boring\b/gi,
    ar: "boring صفةُ الشيء المُمِلّ، وbored شعورك", fix: "I'm bored", u: 21 },
  { re: /\b(the\s+)?(film|book|novel|article|text|report)\s+(talks|talk|talked)\s+about\b/gi,
    ar: "العمل «يتناول» ولا «يتحدّث»", fix: "is about · deals with", u: 21 },
  { re: /\bit'?s\s+time\s+(we|I|you|they|he|she)\s+(go|leave|start|stop|do|make|write|take)\b/gi,
    ar: "it's time يتبعها الماضي البسيط", fix: "It's time we went", u: 23 },
  { re: /\b(proves|prove|proved)\s+that\b/gi,
    ar: "prove مبالغة في الكتابة التحليليّة", fix: "suggests · indicates · shows", u: 22 },
  { re: /\b(all|every|everyone|everybody|always|never)\s+(people|the\s+people|companies|countries)\b/gi,
    ar: "مطلقاتٌ تُفقد النصّ مصداقيّته", fix: "most · in most cases · typically", u: 22 }
];

/* يلتقط الأخطاء ويعيد لكلٍّ منها سياقَه لتراه في موضعه */
function checkWriting(text) {
  const hits = [];
  const seen = new Set();
  WRULES.forEach(r => {
    r.re.lastIndex = 0;
    let m;
    while ((m = r.re.exec(text)) !== null) {
      if (m[0] === "") { r.re.lastIndex++; continue; }
      const key = r.ar + "|" + m[0].toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const a = Math.max(0, m.index - 34), z = Math.min(text.length, m.index + m[0].length + 34);
      hits.push({
        bad: m[0], ar: r.ar, fix: r.fix, u: r.u,
        ctx: (a ? "…" : "") + text.slice(a, m.index) + "⦙" + m[0] + "⦙" +
             text.slice(m.index + m[0].length, z) + (z < text.length ? "…" : "")
      });
    }
  });
  return hits;
}

/* المدى المطلوب مكتوبٌ داخل نصّ المهمّة نفسه. وحدات المستوى الأوّل
   تكتبه بالأرقام العربيّة («٦٠–٨٠ كلمة») والثاني بالإنجليزيّة
   («120–140 words») — فنوحّد الأرقام أوّلاً ثمّ نقرأ الصيغتين. */
function wordTarget(prompt) {
  const t = String(prompt || "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 1776));
  const m = /(\d{2,3})\s*[–—‑-]\s*(\d{2,3})\s*(words|كلمة|كلمات)/i.exec(t);
  if (m) return [+m[1], +m[2]];
  const one = /\b(\d{2,3})\s*(words|كلمة|كلمات)/i.exec(t);
  if (one) { const n = +one[1]; return [Math.round(n * .9), Math.round(n * 1.1)]; }
  return null;
}

function rWriting(b, bi) {
  const w = el("div");
  w.appendChild(blkHead(b.title || "المهمّة"));
  w.appendChild(flow(el("div", "wr-prompt"), b.prompt, 1));

  if (b.phrases) {
    const p = el("div", "note");
    p.appendChild(el("h3", "", "عبارات تساعدك"));
    const k = el("div", "keys ph");
    b.phrases.forEach(x => { const e = el("div", "key"); flow(e, x); k.appendChild(e); });
    p.appendChild(k);
    w.appendChild(p);
  }

  const KW = "wr:" + ctx.unit + "/" + ctx.day, tgt = wordTarget(b.prompt);
  const ta = el("textarea", "ta");
  ta.placeholder = "Write here…"; ta.setAttribute("aria-label", "نصّك بالإنجليزيّة"); ta.lang = "en";
  try { ta.value = localStorage.getItem(KW) || ""; } catch (e) {}
  const cnt = el("div", "wc", ""), nWords = () => ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
  const upd = () => {
    const n = nWords();
    cnt.textContent = n2(n) + " كلمة" + (tgt ? "، المطلوب " + n2(tgt[0]) + " إلى " + n2(tgt[1]) : "");
    cnt.classList.toggle("ok", !!tgt && n >= tgt[0] && n <= tgt[1]);
    try { localStorage.setItem(KW, ta.value); } catch (e) {}
  };
  ta.addEventListener("input", upd); upd();
  w.appendChild(ta); w.appendChild(cnt);

  /* ---- مدقّق الكتابة ---- */
  const ck = el("button", "btn full", "افحص نصّي");
  ck.type = "button";
  const out = el("div", "wchk"); out.hidden = true;
  ck.addEventListener("click", () => {
    const txt = ta.value.trim();
    out.hidden = false; out.innerHTML = "";
    if (!txt) { out.appendChild(el("div", "wc-none", "اكتب نصّك أوّلاً ثمّ افحصه.")); return; }
    const words = nWords();
    if (tgt) {
      const okLen = words >= tgt[0] && words <= tgt[1];
      out.appendChild(el("div", "wc-len " + (okLen ? "ok" : "no"), "الطول: " + n2(words) + " كلمة، والمطلوب " + n2(tgt[0]) + "–" + n2(tgt[1]) +
        (okLen ? " ✓" : words < tgt[0] ? " (تنقصك " + n2(tgt[0] - words) + ")" : " (زائد " + n2(words - tgt[1]) + ")")));
    }
    const hits = checkWriting(txt);
    if (!hits.length) {
      out.appendChild(el("div", "wc-none", "لا خطأ من قائمة أخطاء المنهج في نصّك.<br><span>هذا لا يعني أنّه بلا خطأ: المدقّق يعرف ما درسته أنت فقط، ولا يحكم على الأسلوب ولا على المعنى.</span>"));
    } else {
      out.appendChild(el("div", "wc-h", "وجدتُ " + n2(hits.length) + (hits.length === 1 ? " ملاحظة" : hits.length === 2 ? " ملاحظتين" : " ملاحظات") + ":"));
      hits.forEach(h => {
        const it = el("div", "wc-i");
        const c = el("div", "wc-ctx", esc(h.ctx).replace(/\u2999(.+?)\u2999/, "<mark>$1</mark>")); c.dir = "ltr"; it.appendChild(c);
        it.appendChild(flow(el("div", "wc-why"), h.ar));
        it.appendChild(el("div", "wc-fix", "الصواب: <span dir=ltr>" + esc(h.fix) + "</span><em>الوحدة " + n2(h.u) + "</em>"));
        out.appendChild(it);
      });
    }
    out.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  w.appendChild(ck); w.appendChild(out);

  if (b.checklist) {
    const p = el("div", "note");
    p.appendChild(el("h3", "", "راجع نفسك بصدق"));
    const ul = el("ul", "chk");
    b.checklist.forEach(c => {
      const li = el("li", "", '<span class="bx">' + I.ok + "</span>"), s = flow(el("span"), c); li.appendChild(s);
      li.setAttribute("role", "checkbox"); li.setAttribute("aria-checked", "false"); li.tabIndex = 0;
      const tg = () => li.setAttribute("aria-checked", String(li.classList.toggle("on")));
      li.addEventListener("click", tg); li.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tg(); } });
      ul.appendChild(li);
    });
    p.appendChild(ul);
    w.appendChild(p);
  }

  if (b.model) {
    const L0 = "اعرض نموذج الإجابة", tg = el("button", "btn full ghost model-b", L0); tg.type = "button";
    const box = el("div"); box.hidden = true;
    const S2 = VOX.sentences(b.model.replace(/\n+/g, "<br>"));
    const m = el("div", "model"); m.dir = "ltr"; let para = el("p"); m.appendChild(para);
    const sn = S2.map(s => { if (s.br) { para = el("p"); m.appendChild(para); } const e = el("span", "snt", s.h); para.appendChild(e); para.appendChild(document.createTextNode(" ")); return e; });
    const s = el("button", "btn full model-play"); s.type = "button";
    const lab = d => { s.innerHTML = (d && d.state === "play" ? I.pause : I.play) + (d && d.on ? (d.state === "play" ? "إيقاف مؤقّت" : "تابع") : "استمع إلى النموذج"); };
    const deck = new Deck({ title: "نموذج الإجابة", key: ctx.unit + "/" + ctx.day + "/" + bi, items: S2.map((x, i) => ({ k: "sent", text: x.t, gap: S2[i + 1] && S2[i + 1].br ? 380 : 60 })),
      paint() { lab(this); }, line(i) { sn.forEach((e, k) => e.classList.toggle("play", k === i)); } });
    lab(); s.addEventListener("click", () => deck.toggle("all"));
    box.appendChild(m); box.appendChild(s);
    if (b.modelAr) box.appendChild(flow(el("div", "rd-ar"), b.modelAr));
    let armed = false;
    tg.addEventListener("click", () => {
      /* النموذج بعد المحاولة لا قبلها */
      if (box.hidden && nWords() < 15 && !armed) { armed = true; tg.textContent = "اكتب محاولتك أوّلاً، أو اضغط ثانيةً لتراه الآن"; setTimeout(() => { if (box.hidden) { armed = false; tg.textContent = L0; } }, 5000); return; }
      box.hidden = !box.hidden; tg.textContent = box.hidden ? L0 : "أخفِ النموذج";
      if (box.hidden && DECK === deck) deck.stop();
    });
    w.appendChild(tg); w.appendChild(box);
  }
  return w;
}

function rWatch(b) {
  const w = el("div");
  w.appendChild(blkHead(b.title));
  b.items.forEach(it => {
    const x = el("div", "watch");
    x.appendChild(flow(el("b"), it.t));
    x.appendChild(flow(el("p"), it.d));
    x.appendChild(flow(el("div", "task"), it.task));
    w.appendChild(x);
  });
  return w;
}

/* ============================================================
   ١٠) محرّك الاختبارات
   o: { cards — تمرينُ مفرداتٍ يحدّث بطاقات التكرار · errors — إعادة أسئلة المفكّرة }
   موضع الإجابة الصحيحة يُخلط في كلّ مرّة، وأسئلة الاختبار يُخلط ترتيبها.
   والتقدّم داخل التمرين محفوظ: إن خرجت عُدت إلى السؤال نفسه.
   ============================================================ */
function rQuiz(b, bi, o) {
  o = o || {};
  const w = el("div", "panel quiz");
  w.appendChild(flow(el("h2", "h"), noEmoji(b.title || "تمارين")));
  const key = ctx.unit + "/" + ctx.day + "/" + bi;
  let qs = b.qs, i = 0, right = 0, ord = null;
  if (!o.errors) ctx.quizzes.push({ key, node: w });

  const sv = !o.errors && !o.cards && S.qz[key];
  const fresh = () => { i = 0; right = 0; ord = b.isTest ? shuffle(b.qs.map((_, k) => k)) : null; };
  fresh();
  let resumed = false;
  if (sv && sv.i > 0 && sv.i < b.qs.length && Date.now() - sv.at < 14 * DAY && (!sv.ord || sv.ord.length === b.qs.length)) { i = sv.i; right = sv.r; ord = sv.ord || null; resumed = true; }
  const Q = k => b.qs[ord ? ord[k] : k], ref = k => key + "/" + (ord ? ord[k] : k);
  const keep = () => { if (o.errors || o.cards) return; S.qz[key] = { i, r: right, ord, at: Date.now() }; save(); };

  const barW = el("div", "qbar", "<i></i>"), meta = el("div", "qmeta"), body = el("div");
  w.appendChild(barW); w.appendChild(meta); w.appendChild(body);

  function done() {
    const sc = right / qs.length;
    if (!o.errors) { ctx.sc[key] = sc; delete S.qz[key]; save(); }
    body.innerHTML = "";
    const r = el("div", "result"), pass = sc >= 0.8;
    r.appendChild(el("div", "score", n2(Math.round(sc * 100)) + "٪"));
    r.appendChild(el("p", "", "أصبتَ " + n2(right) + " من " + n2(qs.length) + ". " +
      (o.errors ? (right ? "ما أصبتَ فيه خرج من المفكّرة." : "ستبقى في المفكّرة لتعيدها.") : pass ? "ممتاز." : sc >= 0.5 ? "جيّد، راجع ما أخطأت فيه." : "أعد الدرس ثمّ حاول ثانيةً.")));
    const again = el("button", "btn full" + (o.errors ? " cta" : ""), o.errors ? "العودة إلى أخطائك" : "أعد التمارين");
    again.type = "button";
    again.addEventListener("click", () => { if (o.errors) return viewErrors(); fresh(); if (o.cards && o.again) { b.qs = qs = o.again(); } show(); });
    r.appendChild(again);
    body.appendChild(r);
    barW.querySelector("i").style.width = "100%";
    meta.innerHTML = "<span>انتهت</span><span>" + n2(right) + " من " + n2(qs.length) + "</span>";
    logDay().q = (logDay().q || 0) + qs.length; save();
  }
  function next() { i++; keep(); i < qs.length ? show(true) : done(); }

  function show(auto) {
    const q = w.q = Q(i);                                   // w.q: السؤال المعروض، تقرؤه الاختبارات الآليّة
    body.innerHTML = "";
    barW.querySelector("i").style.width = (i / qs.length * 100) + "%";
    meta.innerHTML = "<span>السؤال " + n2(i + 1) + " من " + n2(qs.length) + "</span><span>" + (right ? n2(right) + " صحيحة" : "") + "</span>";
    if (resumed) {
      resumed = false;
      const rs = el("div", "resume", "<span>تابعنا من حيث توقّفت.</span>"), rb = el("button", "", "ابدأ من جديد"); rb.type = "button";
      rb.addEventListener("click", () => { fresh(); keep(); show(); }); rs.appendChild(rb); body.appendChild(rs);
    }
    const fb = el("div"); fb.setAttribute("aria-live", "polite");
    const nextBtn = el("button", "btn cta full q-next", (i + 1 < qs.length ? "التالي" : "النتيجة") + I.go);
    nextBtn.type = "button"; nextBtn.hidden = true;
    nextBtn.addEventListener("click", next);

    function judge(ok, shown, given) {
      const rf = o.errors ? q.ref : ref(i);
      let rec = null;
      if (ok) {
        right++;
        if (o.errors) { S.errors = S.errors.filter(e => e.ref !== rf); save(); }
        if (o.cards && q.card && S.srs[q.card] && !S.srs[q.card].box) grade(q.card, 2);
      } else if (o.cards) { if (q.card) grade(q.card, 0); }
      else {
        const old = S.errors.find(e => e.ref === rf);
        rec = { ref: rf, q: q.q || q.say || "", a: plain(shown), why: q.why || "", n: ((old && old.n) || 0) + 1, unit: (ctx.U && ctx.U.title) || (old && old.unit) || "", at: Date.now() };
        S.errors = [rec].concat(S.errors.filter(e => e.ref !== rf)).slice(0, 80);
        save();
      }
      const f = el("div", "fb " + (ok ? "good" : "bad"));
      f.appendChild(el("b", "", ok ? "إجابة صحيحة" : "ليست هذه"));
      if (!ok && shown) {
        const typed = given != null, a = el("div", "ans"), t = el("span", "", typed ? diffAnswer(given, shown) : esc(plain(shown)));
        t.dir = dirOf(shown); a.appendChild(el("small", "", "الصواب")); a.appendChild(t); f.appendChild(a);
      }
      if (q.why) f.appendChild(flow(el("div", "why"), q.why));
      if (!ok && given != null && norm(given) && q.t !== "dict" && !o.cards) {
        /* الأسئلة المفتوحة لا تُحصى إجاباتها كلّها: الحكم الأخير لك */
        const ov = el("button", "over", "إجابتي صحيحةٌ أيضاً، احسبها"); ov.type = "button";
        ov.addEventListener("click", () => { right++; S.errors = S.errors.filter(e => e.ref !== rf); save(); f.className = "fb good"; f.querySelector("b").textContent = "احتُسبت صحيحة"; ov.remove(); });
        f.appendChild(ov);
      }
      fb.appendChild(f);
      nextBtn.hidden = false;
      nextBtn.scrollIntoView({ block: "nearest", behavior: "smooth" });
      nextBtn.focus({ preventScroll: true });
    }

    /* نصّ السؤال + زرّ الاستماع للإملاء */
    if (q.say) {
      const head = q.t === "dict" ? "اكتب ما تسمعه كاملاً بالإنجليزيّة:" : (q.q || "ماذا سمعت؟");
      body.appendChild(flow(el("div", "q"), head));
      const holder = el("div", "hear"), kd = q.k || "dq";
      const pb = el("button", "plr-b", I.play); pb.type = "button"; pb.setAttribute("aria-label", "استمع");
      pb.addEventListener("click", () => say(q.say, pb, { k: kd }));
      const slow = el("button", "btn ghost slow", "أبطأ"); slow.type = "button";
      slow.addEventListener("click", () => say(q.say, slow, { k: kd, slow: 1 }));
      holder.appendChild(pb); holder.appendChild(slow); body.appendChild(holder);
      warm([{ k: kd, text: plain(q.say) }]);
      if (auto) setTimeout(() => { if (pb.isConnected) say(q.say, pb, { k: kd }); }, 300);   // لا يُنطق شيءٌ من تلقاء نفسه عند فتح الدرس
    } else if (q.q) body.appendChild(flow(el("div", "q"), q.q));
    if (q.sub) body.appendChild(flow(el("div", "q-sub"), q.sub));

    /* الأنواع */
    if (q.t === "mcq" || q.t === "hear") {
      const L = el("div", "opts");
      const perm = shuffle(q.opts.map((_, k) => k));
      perm.forEach((k, pos) => {
        const txt = q.opts[k], isAr = dirOf(txt) === "rtl";
        const b2 = el("button", "opt" + (isAr ? " ar-opt" : "")); b2.type = "button"; b2.dataset.k = k;
        b2.appendChild(el("span", "ltr", isAr ? "أبجد"[pos] || "" : String.fromCharCode(65 + pos)));
        const t = el("span", "tx"); flow(t, txt); b2.appendChild(t);
        b2.addEventListener("click", () => {
          L.querySelectorAll(".opt").forEach(x => { x.disabled = true; });
          const ok = k === q.a;
          b2.classList.add(ok ? "good" : "bad");
          if (!ok) L.querySelector('[data-k="' + q.a + '"]').classList.add("good");
          judge(ok, q.opts[q.a]);
        });
        L.appendChild(b2);
      });
      body.appendChild(L);

    } else if (q.t === "order") {
      const pool = el("div", "words pool"), line = el("div", "words line-w"), chosen = [];
      line.dir = pool.dir = "ltr";
      const ck = el("button", "btn full", "تحقّق"); ck.type = "button"; ck.disabled = true;
      let sh = shuffle(q.ws); if (q.ws.length > 2 && sh.join(" ") === q.a) sh = shuffle(q.ws);
      sh.forEach((word, wi) => {
        const b2 = el("button", "wd", esc(word)); b2.type = "button";
        b2.addEventListener("click", () => {
          if (b2.classList.contains("used")) return;
          b2.classList.add("used"); chosen.push({ word, wi });
          const c = el("button", "wd", esc(word)); c.type = "button";
          c.addEventListener("click", () => {
            chosen.splice(chosen.findIndex(x => x.wi === wi), 1);      // الكلمة المكرّرة لا تختلط بأختها
            c.remove(); b2.classList.remove("used"); ck.disabled = chosen.length < q.ws.length;
          });
          line.appendChild(c); ck.disabled = chosen.length < q.ws.length;
        });
        pool.appendChild(b2);
      });
      body.appendChild(line); body.appendChild(pool);
      ck.addEventListener("click", () => {
        ck.disabled = true; ck.hidden = true;
        body.querySelectorAll(".wd").forEach(x => { x.disabled = true; });
        const got = chosen.map(x => x.word).join(" ");
        judge(match(got, [q.a].concat(q.alt || [])), q.a);
      });
      body.appendChild(ck);

    } else { /* gap · dict · correct */
      const inp = el("input", "inp");
      inp.type = "text"; inp.placeholder = (String(q.q || "").match(/___/g) || []).length > 1 ? "الكلمتان بينهما مسافة" : "اكتب إجابتك بالإنجليزيّة"; inp.setAttribute("aria-label", "إجابتك");
      ["autocapitalize", "autocorrect", "autocomplete", "spellcheck"].forEach(a => inp.setAttribute(a, a === "spellcheck" ? "false" : "off")); inp.lang = "en"; inp.enterKeyHint = "done";
      body.appendChild(inp);
      const ck = el("button", "btn full", "تحقّق"); ck.type = "button"; ck.disabled = true;
      inp.addEventListener("input", () => { ck.disabled = !inp.value.trim(); });
      const skip = el("button", "over", "لا أعرف، أرِني الجواب"); skip.type = "button";
      const run = giveUp => {
        if (inp.disabled || (!giveUp && !inp.value.trim())) return;
        ck.disabled = inp.disabled = true; ck.hidden = skip.hidden = true;
        const ok = !giveUp && match(inp.value, q.a);
        inp.classList.add(ok ? "good" : "bad");
        judge(ok, expand([].concat(q.a)[0])[0], giveUp ? null : inp.value);
      };
      ck.addEventListener("click", () => run()); skip.addEventListener("click", () => run(true));
      inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); run(); } });
      body.appendChild(ck); body.appendChild(skip);
      if (auto && q.t !== "dict") setTimeout(() => { if (inp.isConnected) inp.focus({ preventScroll: true }); }, 120);
    }
    body.appendChild(fb);
    body.appendChild(nextBtn);
  }
  show();
  return w;
}

/* ============================================================
   ١١) المراجعة المتباعدة — عشرون بطاقةً في الجلسة
   الكلمة الجديدة من الإنجليزيّة إلى العربيّة، ومتى رسخت قليلاً صارت بالعكس.
   ============================================================ */
const BATCH = 20;
async function viewReview() {
  topbar("المراجعة", "ما حان موعده اليوم", "#/");
  app.innerHTML = "";
  const w = el("div", "wrap");
  app.appendChild(w);

  /* لا نحمّل المنهج كلّه: نستنتج من معرّفات المستحقّ أيّ وحداتٍ نحتاج فقط */
  try { if (!COURSE) COURSE = await get("course"); } catch (e) { app.innerHTML = ""; app.appendChild(offline("تعذّر تحميل المراجعة", viewReview)); return; }
  const due = dueNow().sort((a, b) => S.srs[a].due - S.srs[b].due);
  const ready = new Set(COURSE.units.filter(x => x.status === "ready").map(x => x.id));
  const need = new Set();
  due.forEach(id => { const u = id.indexOf("/") > -1 ? id.slice(0, id.indexOf("/")) : "bank"; if (ready.has(u)) need.add(u); });

  const index = {};
  await Promise.all([...need].map(async uid => {
    let U; try { U = await get(uid); } catch (e) { return; }
    U.days.forEach(d => (d.blocks || []).forEach((b, bi) => {
      if (b.type !== "vocab") return;
      b.items.forEach((it, i) => { index[itemId(uid, d.n, bi, i, it)] = it; });
    }));
  }));
  /* مفرداتي */
  const G = Object.keys(S.mine).some(k => !S.mine[k].ar) ? await glossary() : {};
  Object.keys(S.mine).forEach(k => {
    const m = S.mine[k];
    index["mine/" + k] = { w: m.w, ar: m.ar || glAr(G, k), ex: m.ctx ? [{ en: m.ctx, ar: "", k: m.ck, v: m.cv }] : [], mine: 1 };
  });

  const all = due.filter(id => index[id]);
  /* بطاقةٌ لم يعد لها أصلٌ في المنهج لا تُحتسب مستحقّة */
  if (need.size && all.length < due.length) { due.filter(id => !index[id] && (id.startsWith("mine/") || Object.keys(cache).includes(id.split("/")[0]))).forEach(id => { delete S.srs[id]; }); save(); }
  if (!all.length) {
    const e = el("div", "empty", "<h3>لا كلمات حان موعدها</h3><p>عُد غداً، أو تابع درساً جديداً.</p>");
    const b = el("button", "btn cta", "العودة إلى الرئيسة"); b.type = "button"; b.addEventListener("click", () => go("#/")); e.appendChild(b); w.appendChild(e);
    return;
  }
  const queue = all.slice(0, BATCH);
  let k = 0, done = 0;
  const meta = el("div", "qmeta"), barW = el("div", "qbar", "<i></i>"), host = el("div");
  w.appendChild(barW); w.appendChild(meta); w.appendChild(host);
  warm(queue.map(id => ({ k: "word", text: plain(index[id].w) })), 24);

  function show() {
    if (k >= queue.length) {
      const left = dueNow().filter(id => index[id]).length;
      host.innerHTML = "";
      const r = el("div", "result");
      r.appendChild(el("h2", "", "انتهت الجلسة"));
      r.appendChild(el("p", "", "راجعتَ " + cnt(done, "كلمة", "كلمتين", "كلمات") + "، وستعود إليك في مواعيدها." + (left ? " بقي " + n2(left) + " حان موعدها." : "")));
      const row = el("div", "end-r");
      const mk = (l, f, c) => { const b = el("button", "btn " + c, l); b.type = "button"; b.addEventListener("click", f); row.appendChild(b); };
      if (left) mk("تابع المراجعة", viewReview, "cta");
      mk("العودة إلى الرئيسة", () => go("#/"), left ? "ghost" : "cta");
      r.appendChild(row); host.appendChild(r);
      barW.querySelector("i").style.width = "100%"; meta.innerHTML = "";
      touchStreak();
      return;
    }
    const id = queue[k], it = index[id], box = (S.srs[id] || {}).box || 0, rev = box >= 2 && !!it.ar;
    barW.querySelector("i").style.width = (k / queue.length * 100) + "%";
    meta.innerHTML = "<span>" + n2(k + 1) + " من " + n2(queue.length) + "</span><span>" + (box ? "رسوخها " + n2(box) + " من ٦" : "جديدة") + "</span>";
    host.innerHTML = "";
    const card = el("div", "fc"), f = el("div", "fc-f");
    const word = () => { const e = el("div", "word", it.w); e.dir = "ltr"; return e; };
    const spk = () => spkBtn(it.w, "", "", { k: "word" });
    const hd = el("div", "fc-h");
    if (rev) { f.appendChild(el("div", "fc-l", "كيف تقولها بالإنجليزيّة؟")); hd.appendChild(flow(el("div", "tr"), esc(it.ar).replace(/&amp;/g, "&"))); }
    else { f.appendChild(el("div", "fc-l", it.mine ? "من مفرداتك" : "ما معناها؟")); hd.appendChild(word()); hd.appendChild(spk()); }
    f.appendChild(hd);
    if (it.pos && !rev) { const p = el("div", "pos", it.pos); p.dir = "ltr"; f.appendChild(p); }
    card.appendChild(f);
    const bk = el("div", "fc-b"); bk.hidden = true;
    const h2 = el("div", "fc-h");
    if (rev) { h2.appendChild(word()); h2.appendChild(spk()); } else h2.appendChild(it.ar ? flow(el("div", "tr"), esc(it.ar).replace(/&amp;/g, "&")) : el("div", "pos", "لم تكتب معنى. تذكّره من جملته."));
    bk.appendChild(h2);
    (it.ex || []).forEach(e => {
      const x = el("div", "voc-ex");
      x.appendChild(spkBtn(e.en, "sm", "", { k: e.k || (it.mine ? "" : "ex"), v: e.v }));
      const t = el("div", "tx");
      t.appendChild(el("p", "ex-en", it.mine ? esc(e.en) : e.en));
      if (e.ar) t.appendChild(flow(el("p", "ex-ar"), e.ar));
      x.appendChild(t); bk.appendChild(x);
    });
    card.appendChild(bk);
    host.appendChild(card);
    const flipBtn = el("button", "btn full cta flip", rev ? "أظهر الكلمة" : "أظهر المعنى"); flipBtn.type = "button"; host.appendChild(flipBtn);
    const gr = el("div", "grade"); gr.hidden = true;
    const nextD = g => { const b = g === 0 ? 0 : g === 1 ? Math.max(1, IVL[Math.max(1, box)] / 2) : IVL[Math.min(box + 1, IVL.length - 1)]; return !b ? "بعد دقائق" : b < 2 ? "غداً" : "بعد " + cnt(Math.round(b), "يوماً", "يومين", "أيّام"); };
    [[0, "نسيتها", "g0"], [1, "بصعوبة", "g1"], [2, "بسهولة", "g2"]].forEach(([g, lb, cls]) => {
      const b = el("button", cls, lb + "<small>" + nextD(g) + "</small>"); b.type = "button";
      b.addEventListener("click", () => {
        grade(id, g); const L = logDay(); L.rev++; done++; k++;
        if (L.rev >= 5) touchStreak();                    // المراجعة الجزئيّة تُحتسب لليوم
        stopSeq(); show();
      });
      gr.appendChild(b);
    });
    host.appendChild(gr);
    const flip = () => { if (!bk.hidden) return; bk.hidden = false; flipBtn.hidden = true; gr.hidden = false; card.classList.add("open"); if (rev) { const s = bk.querySelector(".spk"); if (s) s.click(); } };
    flipBtn.addEventListener("click", flip);
    card.addEventListener("click", ev => { if (!ev.target.closest(".spk")) flip(); });
  }
  show();
}

/* ============================================================
   ١٢) المفكّرة — ما أخطأتَ فيه، وتُعاد أسئلته حتّى تصيبها
   ============================================================ */
async function errorQuestions(n) {
  const out = [];
  for (const e of S.errors) {
    if (!e.ref || out.length >= n) continue;
    const [u, d, b, q] = e.ref.split("/");
    try { const U = await get(u), B = U.days.find(x => x.n === +d).blocks[+b], Q = B && B.qs && B.qs[+q]; if (Q) out.push(Object.assign({}, Q, { ref: e.ref })); } catch (x) {}
  }
  return out;
}
function viewErrors() {
  topbar("أخطاؤك", "أسئلةٌ تستحقّ محاولةً ثانية", "#/");
  app.innerHTML = "";
  const w = el("div", "wrap");
  if (!S.errors.length) {
    const e = el("div", "empty", "<h3>لا أخطاء محفوظة</h3><p>كلّ سؤالٍ تخطئ فيه يأتي إلى هنا، ويخرج حين تصيبه.</p>");
    const b = el("button", "btn cta", "العودة إلى الرئيسة"); b.type = "button"; b.addEventListener("click", () => go("#/")); e.appendChild(b);
    w.appendChild(e); app.appendChild(w); return;
  }
  const can = S.errors.filter(e => e.ref).length;
  if (can) {
    const b = el("button", "btn cta full err-go", "أعد " + (can > 10 ? "عشرةً منها" : "حلّها") + " الآن"); b.type = "button";
    b.addEventListener("click", async () => {
      const qs = await errorQuestions(10);
      if (!qs.length) { toast("تعذّر تحميل الأسئلة. تأكّد من اتّصالك.", 1); return; }
      ctx = { unit: "err", day: 0, sc: {}, quizzes: [] };
      app.innerHTML = ""; const z = el("div", "wrap"); z.appendChild(rQuiz({ title: "محاولةٌ ثانية", qs }, 0, { errors: 1 })); app.appendChild(z); scrollTo(0, 0);
    });
    w.appendChild(b);
  }
  const L = el("div", "list errs-l");
  S.errors.forEach(e => {
    const x = el("div", "err-item");
    x.appendChild(flow(el("div", "qq"), /<code/.test(e.q) ? e.q : esc(e.q)));
    if (e.a) { const a = el("div", "aa"); flow(a, esc(e.a)); x.appendChild(a); }
    if (e.why) x.appendChild(flow(el("div", "why"), e.why));
    x.appendChild(el("div", "uu", e.unit + "، " + new Date(e.at).toLocaleDateString("ar-IQ-u-nu-arab", { day: "numeric", month: "long" }) + (e.n > 1 ? "، أخطأت فيه " + cnt(e.n, "مرّة", "مرّتين", "مرّات") : "")));
    L.appendChild(x);
  });
  w.appendChild(L);
  const clr = el("button", "btn full ghost", "امسح القائمة"); clr.type = "button";
  clr.addEventListener("click", () => { const old = S.errors; S.errors = []; save(); viewErrors(); toast("مُسحت القائمة.", 0, ["تراجع", () => { S.errors = old; save(); viewErrors(); }]); });
  w.appendChild(clr);
  app.appendChild(w);
}

/* ============================================================
   ١٣) تنبيه عائم — act: [نصّ الزرّ، ما يفعله]
   ============================================================ */
let tT = null;
function toast(msg, warn, act) {
  const old = document.querySelector(".toast"); if (old) old.remove();
  const t = el("div", "toast" + (warn ? " warn" : "")), s = el("span"); s.textContent = msg; isolate(s); t.appendChild(s);
  t.setAttribute("role", "status");
  if (act) { const b = el("button", "", act[0]); b.type = "button"; b.addEventListener("click", () => { t.remove(); act[1](); }); t.appendChild(b); }
  document.body.appendChild(t);
  clearTimeout(tT); tT = setTimeout(() => t.remove(), act ? 7000 : Math.max(3200, msg.length * 60));
}

/* ============================================================
   ١٤) الإقلاع
   ============================================================ */
load();
applyTheme();
route();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  const had = !!navigator.serviceWorker.controller;
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (had) toast("وصل تحديثٌ جديد للتطبيق.", 0, ["أعد التحميل", () => location.reload()]);
  });
}
