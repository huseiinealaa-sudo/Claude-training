/* يستخرج من المحتوى كلّ ما يُنطق، ويكتب قائمة المقاطع المطلوبة: tools/voice/jobs.json
     node tools/audio-jobs.mjs            يكتب القائمة ويطبع ملخّصها
     node tools/audio-jobs.mjs --check    يتأكّد أنّ لكلّ مقطعٍ ملفّاً ولا ملفّ زائد
     node tools/audio-jobs.mjs --prune    يحذف الملفّات التي لم يعد يطلبها أحد            */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
createRequire(import.meta.url)(path.join(ROOT, "assets/voice.js"));
const V = globalThis.VOX;
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");

/* ---- قاموس النطق ---- */
const LEX = {}, WHOLE = {}, WORDS = {};
rd("tools/voice/spoken.txt").split("\n").forEach(l => {
  if (!l.trim() || l[0] === "#") return;
  const [k, ...r] = l.replace(/^@ /, "").split(" = "); const v = r.join(" = ").trim();
  (l[0] === "@" ? WHOLE : LEX)[k.trim()] = v;
});
rd("tools/voice/words.txt").split("\n").forEach(l => {
  if (!l.trim() || l[0] === "#") return;
  const at = l.lastIndexOf(" = "); WORDS[l.slice(0, at).trim()] = l.slice(at + 3).trim();
});
/* «/فونيمات/» → صيغة misaki السطريّة */
let inl = 0;
const mark = s => s.replace(/(^|[\s(])\/([^/\s]+)\//g, (m, a, p) => a + "[x" + (++inl % 7) + "](/" + p + "/)");

/* كلمةٌ كُتب مقطعها المنبور بحروفٍ كبيرة: susPECT فعلٌ وSUSpect اسم */
const HET = { susPECT: "/səspˈɛkt/", SUSpect: "/sˈʌspˌɛkt/", proTEST: "/pɹətˈɛst/", PROtest: "/pɹˈOtˌɛst/", inCREASE: "/ɪnkɹˈis/", INcrease: "/ˈɪnkɹˌis/",
  conTENT: "/kəntˈɛnt/", CONtent: "/kˈɑntˌɛnt/", reCORD: "/ɹəkˈɔɹd/", REcord: "/ɹˈɛkəɹd/", proDUCE: "/pɹədˈus/", REsearch: "/ɹˈisɜɹʧ/", riSEARCH: "/ɹəsˈɜɹʧ/",
  PROject: "/pɹˈɑʤˌɛkt/", proJECT: "/pɹəʤˈɛkt/", deLEGate: "/dˈɛləɡˌAt/", DELegate: "/dˈɛləɡət/", DAta: "/dˈATə/" };
const calm = s => s.replace(/[A-Za-z']{3,}/g, t => HET[t] || (/[A-Z].*[A-Z]|[a-z][A-Z]/.test(t) ? t.toLowerCase() : t)).replace(/\s+,/g, ",");
const strip = s => s.replace(/·/g, "").replace(/\((?:[^)]*[؀-ۿ][^)]*|n|v|past|= [^)]*)\)/g, " ").replace(/[؀-ۿـً-ْ]+/g, " ").replace(/[«»+]/g, " ").replace(/\s+/g, " ").trim();

/* الخانة اليمنى: الصورة المنطوقة */
function spokenForm(s, w) {
  s = V.tidy(s); w = V.tidy(w);
  if (WHOLE[s]) return mark(WHOLE[s]);
  if (/[؀-ۿ]/.test(s) && !/[A-Z]{2,}[-·]|[-·][A-Z]{2,}/.test(s)) return strip(V.speakable(s));
  /* تهجئة نطق كلمةٍ مفردة (KUMF-ter-bul): نقرأ الكلمة نفسها نطقاً صحيحاً */
  if (/[A-Z]{2,}/.test(s) && /[-·]/.test(s) && !/\.\.\./.test(s) || (/^[A-Za-z]+(?:[-·][A-Za-z]+)+$/.test(s) && !LEX[s.toLowerCase()])) {
    const own = calm(strip(s));                       // «pro·TEST (فعل)» كلمةٌ حقيقيّة بنبرٍ مختلف
    return own[0] === "/" || /^[a-z]+(, [a-z]+)*$/.test(own) && /·/.test(s) && /[؀-ۿ]/.test(s) ? mark(own) : leftForm(w, true);
  }
  const have = new Set((w.split("→")[0].toLowerCase().match(/[a-z']+/g) || []));
  return mark(calm(s).replace(/(^|\s)'e\b/g, "$1/i/").replace(/ · /g, ", ").replace(/[A-Za-z][A-Za-z'\-]*/g, t => {
    const k = t.toLowerCase().replace(/^-+|-+$/g, "");
    if (have.has(k) && !/-/.test(k)) return t;
    if (LEX[k] == null) return t;
    const v = LEX[k];
    return /^[A-Z]/.test(t) && /^[a-z]/.test(v) ? v[0].toUpperCase() + v.slice(1) : v;
  })).replace(/ \/ /g, ", ");
}
/* الخانة اليسرى: الصورة الكاملة المكتوبة */
function leftForm(w, right) {
  const t = V.tidy(w);
  const k = strip(t.replace(/\s*[→/]\s*/g, ", ").replace(/ vs /g, ", ").replace(/ · /g, ", "));
  if (WORDS["= " + t]) return mark(WORDS["= " + t]);
  if (right && /→/.test(t) && !/ → [a-z]+$/.test(t)) return mark(calm(strip(t.split("→").pop())));   // «PER·sua·sive → per·SUA·sive»
  return mark(WORDS[k.toLowerCase()] || calm(k));
}
const vocabForm = (w, pos) => {
  const t = V.tidy(w), k = t.toLowerCase();
  const hit = WORDS[k + " (" + pos + ")"] || WORDS[k];
  return mark(hit || strip(t.replace(/\s*[→/]\s*/g, ", ")));
};
const SENT = {}; Object.keys(WORDS).filter(k => k[0] === "~").forEach(k => { SENT[k.slice(1).trim()] = WORDS[k]; });
/* استبدالٌ موضعيّ داخل الجمل لكلمةٍ يخطئها المحلّل: «~ جزء من الجملة = بديله» */
const sentForm = t => { let s = t; for (const k in SENT) if (s.includes(k)) s = s.split(k).join(mark(SENT[k])); return s; };

/* ---- الجمع ---- */
const course = JSON.parse(rd("content/course.json"));
const jobs = new Map(), kinds = {};
const par = s => parseInt(V.hash(s).slice(-3), 36);
course.units.filter(u => u.status === "ready").forEach(u => {
  const U = JSON.parse(rd("content/" + u.id + ".json"));
  const n = Math.max(0, u.n);
  V.unitClips(U).forEach(c => {
    let voice = c.voice, tts = c.text, check = c.text;
    if (c.kind === "line") { if (!voice) throw new Error("متكلّمٌ بلا صوت في " + u.id + ": " + c.text); tts = sentForm(c.text); }
    else if (c.kind === "sent") { const R = ["h", "m", "b"][(n + c.b) % 3]; voice = c.model ? (V.genderOf(R) === "f" ? "m" : "h") : R; tts = sentForm(c.text); }
    else if (c.kind === "word") { voice = par(c.text) % 2 ? "m" : "h"; tts = c.pos != null ? vocabForm(c.text, c.pos) : mark(WORDS[c.text] || c.text); }
    else if (c.kind === "ex") { voice = "hmbm"[par(c.text) % 4]; tts = sentForm(c.text); }
    else if (c.kind === "dq") { voice = "hmbp"[par(c.text) % 4]; tts = spokenForm(c.text, c.pair); check = c.pair; }
    else if (c.kind === "el") { voice = par(c.text + c.pair) % 2 ? "m" : "h"; tts = leftForm(c.text); check = tts; }
    else if (c.kind === "er") { voice = par(c.pair + c.text) % 2 ? "m" : "h"; tts = spokenForm(c.text, c.pair); check = c.pair; }
    V.REC[c.kind].forEach(sp => {
      const id = V.id(c.kind, c.text, sp, c.kind === "line" ? c.voice : "");
      if (jobs.has(id)) { const j = jobs.get(id); if (c.pos && !j.pos) { j.tts = tts; j.pos = c.pos; } return; }
      jobs.set(id, { id, kind: c.kind, sp, voice: V.VOICE[voice], tts, check, at: u.id + "/" + c.d, pos: c.pos || "" });
      kinds[c.kind] = (kinds[c.kind] || 0) + 1;
    });
  });
});
const list = [...jobs.values()].sort((a, b) => a.id < b.id ? -1 : 1);
const files = new Set();
const dir = path.join(ROOT, "audio");
if (fs.existsSync(dir)) for (const d of fs.readdirSync(dir)) {
  const p = path.join(dir, d);
  if (fs.statSync(p).isDirectory()) fs.readdirSync(p).forEach(f => { if (f.endsWith(".mp3")) files.add(f.slice(0, -4)); });
}
const missing = list.filter(j => !files.has(j.id)), extra = [...files].filter(f => !jobs.has(f));

if (process.argv.includes("--check")) {
  let bad = 0;
  for (const f of files) if (fs.statSync(path.join(ROOT, V.url(f))).size < 1200) { bad++; console.log("  ملفٌّ أصغر من المعقول:", f); }
  console.log(`🎧 ${list.length} مقطعاً مطلوباً · ${files.size} ملفّاً · ناقص ${missing.length} · زائد ${extra.length}`);
  missing.slice(0, 12).forEach(j => console.log("  ناقص:", j.kind, j.sp, j.at, "|", j.check));
  process.exit(missing.length || extra.length || bad ? 1 : 0);
}
if (process.argv.includes("--prune")) extra.forEach(f => fs.unlinkSync(path.join(ROOT, V.url(f))));
fs.writeFileSync(path.join(ROOT, "tools/voice/jobs.json"), JSON.stringify(list));
console.log(list.length, "مقطعاً", JSON.stringify(kinds), "ناقص", missing.length, "زائد", extra.length);
