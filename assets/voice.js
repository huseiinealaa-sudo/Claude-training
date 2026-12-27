/* ============================================================
   الصوت المسجَّل — مفاتيح المقاطع، تقسيم الجمل، توزيع الأصوات
   ------------------------------------------------------------
   يُحمَّل في التطبيق وفي أداة التوليد معاً (tools/audio-jobs.mjs)
   كي لا يختلفا أبداً: المفتاح الذي يطلبه التطبيق هو نفسه الذي ولّدته الأداة.
   لكلّ مقطعٍ ملفٌّ واحد: audio/<آخر حرف>/<المفتاح>.mp3
   ============================================================ */
(function (root) {
"use strict";

/* نصٌّ خالٍ من الوسوم وموحَّد المسافات وعلامات الاقتباس */
const tidy = h => String(h == null ? "" : h).replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/&amp;/g, "&").replace(/&nbsp;/g, " ")
  .replace(/\s+/g, " ").trim();

/* cyrb53 — بصمةٌ من ٥٣ بتّاً، تكفي آلاف المقاطع بلا تصادم */
function hash(str) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/* ---- الأنواع والسرعات ----
   line سطر حوار · sent جملة قراءة أو نموذج: ثلاثة تسجيلات (١ بطيء ٢ متوسط ٣ طبيعي)
   ex مثال · dq سؤال إملاء: تسجيلان (١ و٣)، والمتوسط هو الطبيعيّ مُبطَّأً قليلاً
   word كلمة · el الصورة الكاملة · er الصورة المنطوقة: تسجيلٌ واحد (٠) */
const REC = { line: [1, 2, 3], sent: [1, 2, 3], ex: [1, 3], dq: [1, 3], word: [0], el: [0], er: [0] };
const WPM = { 1: 120, 2: 150, 3: 180 };

const id  = (kind, text, speed, voice) => hash([kind, speed, voice || "", tidy(text)].join("|"));
const url = i => "audio/" + i[i.length - 1] + "/" + i + ".mp3";

/* أيّ تسجيلٍ يُشغَّل لهذا المستوى، وبأيّ معدّل */
function pick(kind, level) {
  if (kind === "line" || kind === "sent") return { sp: level, rate: 1 };
  if (kind === "ex" || kind === "dq") return level === 1 ? { sp: 1, rate: 1 } : { sp: 3, rate: level === 2 ? 0.9 : 1 };
  if (kind === "er") return { sp: 0, rate: level === 1 ? 0.84 : level === 2 ? 0.92 : 1 };
  return { sp: 0, rate: 1 };
}

/* ---- الأصوات ----
   h و b امرأتان · m و f و p رجال. لكلّ شخصيّةٍ صوتُها في الدورة كلّها. */
const VOICE = { h: "af_heart", b: "af_bella", m: "am_michael", f: "am_fenrir", p: "am_puck" };
const CAST = {
  "Maya": "h", "Omar": "m", "Lina": "b", "Sam": "p", "Nadia": "h", "Karim": "f", "Dana": "b", "Yusuf": "m",
  "Hadi": "p", "Rana": "h", "Doctor": "b", "Tariq": "m", "Agent": "f", "Layla": "h", "Sami": "p", "Nabil": "m",
  "Hana": "b", "Support": "p", "Zain": "f", "Dina": "b", "Rami": "m", "Sara": "b", "Editor": "f", "Yara": "h",
  "Chair": "h", "Resident": "m", "Resident 2": "b", "Nour": "b", "Dr Aziz": "m", "Dr Reid": "h", "Tarek": "p",
  "Jad": "f", "Rania": "b", "Hind": "h", "Host": "h", "Dr Faris": "f", "Salma": "b"
};
const voiceOf = sp => CAST[sp] || null;
const genderOf = v => v === "h" || v === "b" ? "f" : "m";

/* ---- تقسيم النصّ إلى جمل ----
   يعيد [{h: الجملة بوسومها, t: نصّها, br: فقرةٌ جديدة قبلها؟}].
   النقطة بعد لقبٍ (Dr.) أو حرفٍ مفرد (U.S.) ليست نهاية جملة. */
function sentences(html) {
  const out = [];
  String(html).split(/(?:\s*<br\s*\/?>\s*)+/i).forEach((para, pi) => {
    const marks = para.replace(/([.!?…]+["'”’)]*(?:<\/[a-z]+>)*)\s+(?=(?:<[a-z]+>)*["'“‘(]?[A-Z0-9])/g, (m, e, at) => {
      const before = para.slice(0, at + e.length);
      return /(?:^|[\s(])(?:Dr|Mr|Mrs|Ms|St|vs|No|[A-Z])\.$/.test(before) ? m : e + "\u0001";
    });
    marks.split("\u0001").forEach((h, k) => {
      h = h.trim();
      if (tidy(h)) out.push({ h, t: tidy(h), br: pi > 0 && k === 0 });
    });
  });
  return out;
}

/* الكلمة كما تُحفظ في «مفرداتي» */
const wordKey = w => String(w).replace(/[’]/g, "'").replace(/^'+|'+$/g, "").replace(/'s$/i, "").toLowerCase();
const WORD = /[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ']*/g;
const wordsIn = h => tidy(h).match(WORD) || [];

/* الشقّ اللاتينيّ من خانةٍ قد تحوي شرحاً عربيّاً («z مجهورة» لا يُنطق أصلاً) */
function speakable(s) {
  let t = tidy(s);
  if (!/[؀-ۿ]/.test(t)) return t;
  t = t.split(/\s*→\s*/)[0].replace(/[«(][^»)]*[؀-ۿ][^»)]*[»)]/g, " ").replace(/[؀-ۿ][؀-ۿـً-ْ\s]*/g, " ").replace(/[+]/g, " ").replace(/\s+/g, " ").trim();
  return /[A-Za-z]{2}/.test(t) && !/^(iz|id)$/.test(t) ? t : "";
}

/* كلّ ما يُنطق في وحدةٍ واحدة: [{kind, text, voice?}] — للتوليد وللتنزيل المسبق */
function unitClips(U, dayN) {
  const L = [], add = (kind, text, voice, extra) => { if (tidy(text)) L.push(Object.assign({ kind, text: tidy(text), voice: voice || "" }, extra)); };
  (U.days || []).forEach(d => {
    if (dayN != null && d.n !== dayN) return;
    (d.blocks || []).forEach((b, bi) => {
      const at = { u: U.id, d: d.n, b: bi };
      if (b.type === "examples") b.rows.forEach(r => add("ex", r.en, "", at));
      else if (b.type === "ear" || b.type === "pron") b.rows.forEach(r => {
        if (speakable(r.w)) add("el", r.w, "", Object.assign({ pair: tidy(r.s) }, at));
        if (speakable(r.s)) add("er", r.s, "", Object.assign({ pair: tidy(r.w) }, at));
      });
      else if (b.type === "vocab") b.items.forEach(it => {
        add("word", it.w, "", Object.assign({ pos: it.pos || "" }, at));
        (it.ex || []).forEach(e => add("ex", e.en, "", at));
      });
      else if (b.type === "dialogue") b.lines.forEach(l => {
        add("line", l.en, voiceOf(l.sp), at);
        wordsIn(l.en).forEach(w => add("word", wordKey(w), "", at));
      });
      else if (b.type === "reading") sentences(b.en).forEach(s => {
        add("sent", s.t, "", at);
        wordsIn(s.t).forEach(w => add("word", wordKey(w), "", at));
      });
      else if (b.type === "writing" && b.model) sentences(b.model.replace(/\n+/g, "<br>")).forEach(s => add("sent", s.t, "", Object.assign({ model: 1 }, at)));
      else if (b.type === "quiz") b.qs.forEach(q => {
        if (q.say) add("dq", q.say, "", Object.assign({ pair: Array.isArray(q.a) ? q.a[0] : q.opts ? q.opts[q.a] : "" }, at));
      });
    });
  });
  return L;
}

root.VOX = { tidy, hash, id, url, pick, REC, WPM, VOICE, CAST, voiceOf, genderOf, sentences, wordKey, wordsIn, speakable, unitClips };
})(typeof window !== "undefined" ? window : globalThis);
