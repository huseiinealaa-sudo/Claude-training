/* اختبار النسخة ٥: الصوت المسجَّل · سلّم السرعة · المشغّل · معاني الكلمات · التمارين · المفكّرة · التاريخ المحلّيّ · العمل بلا إنترنت
   الصوت هنا حقيقيّ: ملفّات MP3 تُشغَّل فعلاً في المتصفّح، ونراقب أيّ ملفٍّ طُلب ومتى بدأت كلّ جملة. */
import { chromium, devices, U, BASE, suite, day, answer, solve } from './lib.mjs';
const { ck, bad, end } = suite('النسخة ٥');
const errs = [];
async function open(state, o = {}) {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Baghdad', serviceWorkers: o.sw ? 'allow' : 'block' });
  await ctx.addInitScript(st => { try { if (st && !sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('en-course-v2', JSON.stringify(st)); } } catch (e) {} }, state || null);
  await ctx.addInitScript(() => {                         // نعدّ ما يُنطق بصوت الجهاز البديل
    window.__tts = [];
    const ss = { speaking: false, paused: false, onvoiceschanged: null, getVoices: () => [{ name: 'Samantha', lang: 'en-US', voiceURI: 'S' }, { name: 'Aaron', lang: 'en-US', voiceURI: 'A' }],
      speak(u) { if (String(u.text).trim()) window.__tts.push(u.text); setTimeout(() => u.onend && u.onend({}), 60); }, cancel() {}, pause() {}, resume() {} };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load/i.test(m.text())) errs.push(m.text()); });
  return { b, ctx, p };
}
const base = x => Object.assign({ v: 2, done: {}, srs: {}, errors: [], streak: { count: 0 }, tests: {} }, x || {});
const state = async p => { await p.waitForTimeout(300); return p.evaluate(() => JSON.parse(localStorage.getItem('en-course-v2'))); };
const until = async (p, fn, ms = 9000, arg) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(60); } return false; };

/* ════ ١) الحوار بالتسجيلات ════ */
{
  const { b, p } = await open(base());
  const got = []; p.on('request', r => { const m = /audio\/.\/(\w+)\.mp3/.exec(r.url()); if (m) got.push(m[1]); });
  await p.goto(U + '#/unit/unit-01/3'); await p.waitForSelector('.line');
  await p.evaluate(() => {                                // نسجّل متى بدأ كلّ سطر وأيّ عنوانٍ شُغّل
    window.__log = []; let last = -1;
    setInterval(() => { const i = [...document.querySelectorAll('.line')].findIndex(x => x.classList.contains('play')); if (i !== last) { last = i; if (i > -1) __log.push([i, performance.now()]); } }, 20);
  });
  await p.locator('.play-all').click();
  ck(await until(p, () => __log.length >= 3, 20000), 'الحوار يمضي سطراً بعد سطر بالتسجيلات');
  const L = await p.evaluate(() => __log), T = await p.evaluate(() => __tts.length);
  ck(L[1][1] - L[0][1] > 1500, 'كلّ سطرٍ يأخذ زمنه الحقيقيّ (' + Math.round(L[1][1] - L[0][1]) + ' م.ث)');
  ck(T === 0, 'ولا يُستعمل صوت الجهاز ما دام التسجيل موجوداً');
  const want = await p.evaluate(() => cache['unit-01'].days[2].blocks.find(b => b.type === 'dialogue').lines.slice(0, 3).map(l => VOX.id('line', l.en, 1, VOX.voiceOf(l.sp))));
  ck(want.every(i => got.includes(i)), 'المقاطع المطلوبة هي مقاطع السرعة البطيئة بصوت كلّ متكلّم');
  ck(new Set(await p.evaluate(() => ['Maya', 'Omar'].map(s => VOX.voiceOf(s)))).size === 2, 'لـMaya صوتٌ ولـOmar صوتٌ آخر');

  /* إيقافٌ مؤقّت ثمّ متابعة من الموضع نفسه */
  await until(p, () => AU.duration > 1.6 && AU.currentTime > .4 && AU.currentTime < 1);   // في منتصف جملةٍ لا في السكتة بينهما
  await p.locator('.dk-play').click(); await p.waitForTimeout(150);
  const a = await p.evaluate(() => [AU.paused, AU.currentTime, DECK.i]); await p.waitForTimeout(500);
  const a2 = await p.evaluate(() => [AU.paused, AU.currentTime, DECK.i]);
  ck(a[0] && a2[0] && a[1] === a2[1] && a[1] > 0, 'الإيقاف المؤقّت يثبت في منتصف الجملة (' + a[1].toFixed(2) + ' ث)');
  await p.locator('.dk-play').click(); await p.waitForTimeout(350);
  const a3 = await p.evaluate(() => [AU.paused, AU.currentTime, DECK.i]);
  ck(!a3[0] && a3[2] === a[2] && a3[1] > a[1], 'والمتابعة تكمل من حيث وقفت لا من أوّل الجملة');
  /* تغيير السرعة أثناء الاستماع يعيد الجملة نفسها أسرع */
  const d1 = await p.evaluate(() => AU.duration), i1 = a3[2];
  await p.locator('.dk-sp').click();
  await until(p, d => AU.duration && Math.abs(AU.duration - d) > .05 && !AU.paused, 4000, d1);
  const d2 = await p.evaluate(() => [AU.duration, DECK.i, S.speed]);
  ck(d2[2] === 2 && d2[1] === i1 && d2[0] < d1, 'زرّ السرعة يعيد الجملة نفسها أسرع (' + d1.toFixed(1) + ' ← ' + d2[0].toFixed(1) + ' ث)');
  /* السابق والتالي */
  await p.locator('.dk-next').click(); await p.waitForTimeout(200);
  ck(await p.evaluate(() => DECK.i) === i1 + 1, 'زرّ «التالي» ينتقل جملة');
  await p.locator('.dk-prev').click(); await p.waitForTimeout(200);
  ck(await p.evaluate(() => DECK.i) === i1, 'وزرّ «السابق» يعود');
  /* لمس كلمةٍ يوقف الاستماع ويعرض معناها */
  await p.locator('.line .dlg-en .tw', { hasText: 'setting' }).first().click(); await p.waitForSelector('.sh-ar');
  ck(await p.evaluate(() => DECK && DECK.state) === 'pause', 'لمس كلمةٍ يوقف الاستماع مؤقّتاً');
  const sh = await p.locator('.sheet').innerText();
  ck(/يضع/.test(sh) && /أصلها\s*set/.test(sh) || /set up/.test(sh), 'وتظهر الورقة بمعنى الكلمة وأصلها: ' + sh.replace(/\s+/g, ' ').slice(0, 70));
  await p.locator('.sh-x').click();
  await p.locator('.dk-x').click(); await p.waitForTimeout(150);
  ck(!(await p.locator('.dock').count()) && await p.evaluate(() => AU.paused), 'إغلاق المشغّل يسكت الصوت');
  /* الخروج من الدرس يوقف الصوت */
  await p.locator('.play-all').click(); await p.waitForTimeout(500);
  await p.goto(U + '#/'); await p.waitForTimeout(300);
  ck(await p.evaluate(() => !DECK && AU.paused), 'والخروج من الدرس يوقفه');
  await b.close();
}

/* ════ ٢) «كم فهمت؟» والصعود التلقائيّ ════ */
{
  const { b, p } = await open(base({ heard: { 'unit-01/3/1': { s: 1, n: 1 }, 'unit-01/4/1': { s: 1, n: 1 } } }));
  await p.goto(U + '#/'); await p.waitForSelector('.sp-t');
  ck((await p.locator('.sp-t').innerText()).includes('٢ من ٣'), 'الرئيسة: فهمتَ ٢ من ٣ نصوص لتصعد');
  await p.goto(U + '#/unit/phonetics'); await p.goto(U + '#/unit/unit-01/3'); await p.waitForSelector('.line');
  const finish = async () => { await p.evaluate(() => { const n = DECK.items.length; DECK.at(n - 1); }); return until(p, () => !!document.querySelector('.heard'), 12000); };
  await p.locator('.play-all').click(); await p.waitForTimeout(200);
  ck(await finish(), 'بعد آخر جملة يسألك: كم فهمت؟');
  await p.locator('.heard-r .btn', { hasText: 'القليل' }).click();
  ck((await p.locator('.heard-o').innerText()).includes('اكشف النصّ'), '«القليل» في أبطأ سرعة: اسمعه مع النصّ');
  await p.locator('.heard-o .btn').click(); await p.waitForTimeout(300);
  await p.evaluate(() => { S.heard['unit-02/3/1'] = { s: 1, n: 1 }; });
  await finish(); await p.locator('.heard-r .btn', { hasText: 'أغلبه' }).click();
  const st = await state(p);
  ck(st.speed === 2, 'ثلاثة نصوصٍ مفهومة ترفع السرعة إلى المتوسطة');
  ck((await p.locator('.heard-o').innerText()).includes('متوسطة'), 'ويخبرك بذلك ويعرض النصّ نفسه أسرع');
  await p.goto(U + '#/'); await p.waitForSelector('.gauge');
  ck((await p.locator('.gauge').getAttribute('aria-label')).includes('١٥٠'), 'وإبرة المقياس صارت على ١٥٠');
  await b.close();
}

/* ════ ٣) تسجيلٌ مفقود: صوت الجهاز يحلّ محلّه ولا ينقطع الحوار ════ */
{
  const { b, p } = await open(base({ speed: 3 }));
  await p.route('**/audio/**', async r => { const id = /(\w+)\.mp3/.exec(r.request().url())[1]; if (id === globalThis.__miss) return r.fulfill({ status: 404, body: '' }); return r.continue(); });
  const { createRequire } = await import('node:module'); createRequire(import.meta.url)('../assets/voice.js');
  const D = await (await fetch(`${BASE}/content/unit-01.json`)).json(), l = D.days[2].blocks.find(x => x.type === 'dialogue').lines[1];
  globalThis.__miss = VOX.id('line', l.en, 3, VOX.voiceOf(l.sp));
  await p.goto(U + '#/unit/unit-01/3'); await p.waitForSelector('.line');
  await p.locator('.play-all').click();
  ck(await until(p, () => DECK && DECK.i >= 2, 15000), 'تسجيلٌ مفقود لا يوقف الحوار');
  const tts = await p.evaluate(() => __tts);
  ck(tts.length === 1 && tts[0].startsWith("That's right"), 'والسطر المفقود وحده نُطق بصوت الجهاز');
  await b.close();
}

/* ════ ٤) لكلّ زرٍّ في الدروس تسجيلٌ مولَّد ════ */
{
  const { b, p } = await open(base({ tests: Object.fromEntries(Array.from({ length: 24 }, (_, i) => ['unit-' + String(i + 1).padStart(2, '0'), { score: 1, passed: true, at: 1 }])) }));
  const asked = new Map(); p.on('response', r => { const m = /audio\/.\/(\w+)\.mp3/.exec(r.url()); if (m) asked.set(m[1], r.status()); });
  for (const r of ['phonetics/2', 'unit-01/1', 'unit-05/2', 'unit-12/5', 'unit-20/4', 'unit-24/7']) {
    await p.goto(U + '#/unit/' + r); await p.waitForSelector('.lesson');
    await p.waitForTimeout(700);
    const n = await p.locator('.lesson .spk').count();
    for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 6))) await p.locator('.lesson .spk').nth(i).click({ timeout: 3000 }).catch(() => {});
    await p.waitForTimeout(250);
  }
  ck(asked.size > 100 && ![...asked.values()].some(s => s !== 200), 'أزرار السمّاعة في ستّة دروسٍ متباعدة كلّها بتسجيلات (' + asked.size + ' مقطعاً، ولا مفقود)');
  ck(await p.evaluate(() => __tts.length) === 0, 'ولم يُستعمل صوت الجهاز في أيٍّ منها');
  await b.close();
}

/* ════ ٥) التمارين ════ */
{
  const { b, p } = await open(base());
  /* الخيارات تُخلط: الجواب الصحيح لا يثبت في موضع */
  const pos = new Set();
  for (let k = 0; k < 8; k++) { await p.goto(U + '#/unit/phonetics/1'); await p.reload(); await p.waitForSelector('.opt'); pos.add(await p.evaluate(() => [...document.querySelectorAll('.opt')].findIndex(x => +x.dataset.k === document.querySelector('.quiz').q.a))); }
  ck(pos.size > 1, 'الجواب الصحيح يتنقّل بين المواضع (' + [...pos].join('، ') + ')');
  /* المتابعة من حيث توقّفت */
  const Q = p.locator('.quiz').first();
  for (let k = 0; k < 3; k++) { await answer(p, Q, true); await Q.locator('.q-next').click(); }
  await p.waitForTimeout(250); await p.reload(); await p.waitForSelector('.quiz .q');
  ck((await Q.locator('.qmeta').innerText()).includes('٤') && await Q.locator('.resume').isVisible(), 'الخروج في منتصف التمرين لا يضيّع ما أجبته');
  /* «إجابتي صحيحة أيضاً» */
  const g = await p.evaluate(() => {
    const out = [];
    for (const [ans, a, want] of [
      ['I would have come', ["I would have come", "I'd have come"], true], ["I'd have come", ["I would have come"], true],
      ['He is working', ["He's working"], true], ['he does not know', ["He doesn't know"], true],
      ['going to', ['{going to|gonna}'], true], ['gonna', ['{going to|gonna}'], true], ['going', ['{going to|gonna}'], false],
      ['colour', ['color'], true], ['', ['x'], false]]) out.push([ans, match(ans, a) === want]);
    return out.filter(x => !x[1]).map(x => x[0]);
  });
  ck(!g.length, 'المطابقة تقبل الاختصار والتهجئتين والبدائل المكتوبة' + (g.length ? ' ✘ ' + g.join(' | ') : ''));
  /* كلّ إجابةٍ معتمدة في المنهج يقبلها محرّك المطابقة نفسه */
  const own = await p.evaluate(async () => {
    const miss = []; const C = await get('course');
    for (const u of C.units) { const D = await get(u.id); for (const d of D.days) for (const bl of d.blocks) if (bl.type === 'quiz') for (const q of bl.qs) {
      if (q.t === 'order') { [q.a].concat(q.alt || []).forEach(a => { if (!match(a, [q.a].concat(q.alt || [])) || a.toLowerCase().split(' ').sort().join() !== q.ws.map(x => x.toLowerCase()).sort().join()) miss.push(u.id + '/' + d.n + ' ' + a); }); }
      else if (Array.isArray(q.a)) q.a.forEach(a => expand(a).forEach(x => { if (!match(x, q.a)) miss.push(u.id + '/' + d.n + ' ' + x); })); } }
    return miss;
  });
  ck(!own.length, 'كلّ إجابةٍ معتمدة في ١٣٠٧ أسئلة تُقبل' + (own.length ? ' ✘ ' + own.slice(0, 5).join(' | ') : ''));
  /* تمارين المفردات المولَّدة سليمةٌ في كلّ الوحدات */
  const vq = await p.evaluate(async () => {
    const e = []; let n = 0; const C = await get('course');
    for (const u of C.units) { if (u.pinned) continue; const D = await get(u.id), d = D.days.find(x => x.type === 'vocab'), bi = d.blocks.findIndex(x => x.type === 'vocab');
      for (let r = 0; r < 6; r++) for (const q of vocabQuestions(d.blocks[bi].items, u.id, d.n, bi)) { n++;
        if (q.opts && (q.opts.length < 3 || new Set(q.opts.map(x => String(x).toLowerCase())).size !== q.opts.length || q.opts.some(x => !x))) e.push(u.id + ' ' + q.q);
        if (q.t === 'gap' && !match(q.a[0], q.a)) e.push(u.id + ' ' + q.a[0]); } }
    return { e, n };
  });
  ck(vq.n > 1000 && !vq.e.length, 'تمارين المفردات المولَّدة بخياراتٍ مختلفة دائماً (' + vq.n + ' سؤالاً مجرَّباً)' + (vq.e.length ? ' ✘ ' + vq.e.slice(0, 3).join(' | ') : ''));
  await b.close();
}

/* ════ ٦) اختبار الوحدة كاملاً ثمّ المفكّرة ════ */
{
  const done = Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => ['unit-01/' + i, { score: 1, at: 1 }]));
  const { b, p } = await open(base({ done }));
  await p.goto(U + '#/'); await p.waitForSelector('.cont h1');
  ck((await p.locator('.cont h1').innerText()).includes('اختبار'), 'بعد ستّة أيّام تعرض الرئيسة اختبار الوحدة');
  await p.locator('.go-next').click(); await p.waitForSelector('.quiz .q');
  const Q = p.locator('.quiz').first();
  await solve(p, Q, 3);
  await p.locator('.fin-b').click(); await p.waitForSelector('.end');
  ck((await p.locator('.end').innerText()).includes('٨٥٪') && (await p.locator('.end').innerText()).includes('فُتحت'), '١٧ من ٢٠: اجتزت الوحدة وفُتحت التالية');
  let st = await state(p);
  ck(st.tests['unit-01'].passed && st.errors.length === 3, 'والأخطاء الثلاثة في المفكّرة');
  await p.locator('.end-next').click(); await p.waitForTimeout(500);
  ck(await p.evaluate(() => location.hash) === '#/unit/unit-02/1', 'وزرّ الملخّص يبدأ الوحدة ٢');
  await p.goto(U + '#/errors'); await p.waitForSelector('.err-go');
  await p.locator('.err-go').click(); await p.waitForSelector('.quiz .q');
  await solve(p, p.locator('.quiz').first(), 1);
  st = await state(p);
  ck(st.errors.length === 1, 'ما أصبتَه في الإعادة يخرج من المفكّرة، والباقي يبقى (' + st.errors.length + ')');
  await b.close();
}

/* ════ ٧) التاريخ بتوقيت بغداد ════ */
{
  const { b, p } = await open(base({ streak: { last: '2026-12-27', count: 6, best: 6 }, log: { '2026-12-27': { sec: 1800, les: 1, rev: 0 } } }));
  await p.clock.setFixedTime(new Date('2026-12-28T01:30:00+03:00'));   // ٢٢:٣٠ بتوقيت غرينتش من اليوم السابق
  await p.goto(U + '#/'); await p.waitForSelector('.goal');
  ck(await p.evaluate(() => today()) === '2026-12-28', 'الواحدة والنصف ليلاً في بغداد يومٌ جديد');
  ck((await p.locator('.goal-t').innerText()).includes('٠ من ٣٠'), 'فيبدأ عدّاد اليوم من الصفر');
  ck((await p.locator('.flame').innerText()).includes('٦'), 'والسلسلة باقية (درستَ أمس)');
  ck(await p.evaluate(() => { touchStreak(); return S.streak.count; }) === 7, 'وتزيد يوماً عند الدراسة');
  await p.clock.setFixedTime(new Date('2026-12-31T10:00:00+03:00'));
  await p.reload(); await p.waitForSelector('.goal');
  ck(!(await p.locator('.flame').count()), 'وانقطاع يومين يطفئ الشعلة بدل أن تعرض رقماً قديماً');
  await b.close();
}

/* ════ ٨) تنظيف البطاقات الشبحيّة ════ */
{
  const srs = { 'unit-01/1/3/q2': { box: 1, due: 1 }, 'unit-01/2/1/0': { box: 1, due: 1, seen: 1 } };
  const { b, p } = await open(base({ srs }));
  await p.goto(U + '#/'); await p.waitForSelector('.due');
  ck((await p.locator('.due').innerText()).includes('كلمة واحدة'), 'بقايا أسئلة التمارين لا تُعدّ كلماتٍ مستحقّة');
  await b.close();
}

/* ════ ٩) بلا إنترنت ════ */
{
  const { b, ctx, p } = await open(base(), { sw: 1 });
  await p.goto(U + '#/unit/unit-01/3'); await p.waitForSelector('.line');
  await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  ck(await until(p, async () => { const c = await caches.open((await caches.keys()).find(k => k.startsWith('en-course'))); return (await c.keys()).length >= 36; }, 15000), 'عامل الخدمة يحفظ التطبيق والمنهج كاملاً');
  await p.reload(); await p.waitForSelector('.line');
  await p.goto(U + '#/unit/unit-01'); await p.waitForSelector('.off-b');
  await p.locator('.off-b').click();
  ck(await until(p, () => /كلّه محفوظ/.test(document.querySelector('.off-s').textContent), 60000), 'زرّ التنزيل يحفظ صوت الوحدة كلّه');
  await ctx.setOffline(true);
  await p.goto(U + '#/unit/unit-01/3'); await p.reload(); await p.waitForSelector('.line', { timeout: 15000 });
  ck(true, 'بلا إنترنت: الدرس يُفتح');
  await p.locator('.sp-seg button').nth(2).click();
  await p.locator('.play-all').click();
  ck(await until(p, () => DECK && DECK.i >= 2, 12000) && await p.evaluate(() => __tts.length) === 0, 'والحوار يُسمع بالتسجيلات المحفوظة');
  await p.goto(U + '#/unit/unit-01/4'); await p.waitForSelector('.rd-en .tw');
  await p.locator('.rd-en .tw', { hasText: 'commutes' }).first().click(); await p.waitForSelector('.sh-m p');
  ck(!(await p.locator('.sh-no').count()), 'ومعاني الكلمات حاضرة');
  await p.goto(U + '#/unit/unit-09/4'); await p.waitForTimeout(400);
  await p.goto(U + '#/'); await p.reload(); await p.waitForSelector('.unit');
  ck(await p.locator('.unit').count() === 26, 'والرئيسة كاملة');
  await b.close();
}
/* ملفّات المستودع */
ck(day(0).length === 10, 'دالّة اليوم سليمة');
if (errs.length) bad.push('أخطاء JS: ' + [...new Set(errs)].slice(0, 3).join(' | '));
end();
