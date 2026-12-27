/* Service Worker — يجعل التطبيق يعمل كاملاً بلا إنترنت
   ارفع V مع كلّ تغيير في assets أو content، وإلّا بقي التطبيق المثبَّت على نسخته القديمة.
   ذاكرة التسجيلات AUDIO مستقلّةٌ عن V فلا تُمحى مع التحديث: اسم الملفّ بصمة نصّه.
   وإن أُعيد توليد تسجيلٍ لنصٍّ لم يتغيّر (لتصحيح نطقه) فارفع رقم AUDIO هنا وفي assets/app.js. */
const V = "en-course-v5-1";
const AUDIO = "en-audio-1";
const UNITS = Array.from({ length: 24 }, (_, i) => "./content/unit-" + String(i + 1).padStart(2, "0") + ".json");
const CORE = [
  "./", "./English-A2-to-B2.html",
  "./assets/app.css", "./assets/voice.js", "./assets/app.js",
  "./assets/fonts/plex-regular.woff2", "./assets/fonts/plex-semibold.woff2", "./assets/fonts/plex-bold.woff2",
  "./content/course.json", "./content/glossary.json", "./content/phonetics.json", "./content/bank.json"
].concat(UNITS);

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.allSettled(CORE.map(u => fetch(u, { cache: "no-cache" }).then(r => r.ok && c.put(u, r)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V && k !== AUDIO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* التسجيلات: الذاكرة أوّلاً، فاسم الملفّ بصمةُ محتواه ولا يتبدّل */
async function audio(url) {
  const c = await caches.open(AUDIO), hit = await c.match(url);
  if (hit) return hit;
  const r = await fetch(url);
  if (r.status === 200) c.put(url, r.clone()).catch(() => {});
  return r;
}
/* ما سواها: الشبكة أوّلاً كي يبقى محدَّثاً، فإن تأخّرت أو انقطعت فالمحفوظ.
   no-cache: نسأل الخادم كلّ مرّة، فلا تجتمع صفحةٌ جديدة وشيفرةٌ قديمة من ذاكرة المتصفّح */
async function fresh(req) {
  const c = await caches.open(V);
  const net = fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) c.put(req, r.clone()).catch(() => {}); return r; });
  const saved = await c.match(req, { ignoreSearch: true });
  if (!saved) return net.catch(() => req.mode === "navigate" ? c.match("./English-A2-to-B2.html") : Response.error());
  const slow = new Promise(ok => setTimeout(() => ok(saved), 3500));
  return Promise.race([net.then(r => r.ok ? r : saved, () => saved), slow]);
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (/\/audio\/.+\.mp3$/.test(u.pathname)) { if (!r.headers.has("range")) e.respondWith(audio(r.url)); return; }
  e.respondWith(fresh(r));
});
