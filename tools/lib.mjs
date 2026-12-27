/* أدواتٌ مشتركة بين مجموعات الاختبار */
import { chromium, devices } from '/opt/node22/lib/node_modules/playwright/index.mjs';
export { chromium, devices };
export const BASE = process.env.BASE || 'http://127.0.0.1:8099';
export const U = `${BASE}/English-A2-to-B2.html`;

/* يومٌ بتوقيت الجهاز كما يحسبه التطبيق: 0 اليوم، 1 أمس */
export const day = n => { const d = new Date(Date.now() - n * 864e5), p = x => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };

export function suite(title) {
  const ok = [], bad = [];
  return {
    ck: (c, m) => (c ? ok : bad).push(m), bad,
    end() {
      console.log(`\n===== ${title} =====`);
      ok.forEach(m => console.log('  ✔ ' + m));
      if (bad.length) { console.log('\n  ✘ إخفاقات:'); bad.forEach(m => console.log('  ✘ ' + m)); }
      console.log(`\nالمجموع: ${ok.length} ناجح، ${bad.length} فاشل`);
      process.exit(bad.length ? 1 : 0);
    }
  };
}

/* يجيب عن سؤالٍ واحد معروض في التمرين (صواباً أو خطأً) */
export async function answer(p, box, right = true) {
  const q = await box.evaluate(e => ({ t: e.q.t, a: e.q.a, n: (e.q.opts || []).length }));
  if (q.t === 'mcq' || q.t === 'hear') await box.locator(`.opt[data-k="${right ? q.a : (q.a + 1) % q.n}"]`).click();
  else if (q.t === 'order') {
    let ws = q.a.split(' '); if (!right) ws = ws.slice().reverse();
    for (const w of ws) await box.locator('.pool .wd:not(.used)').filter({ hasText: new RegExp('^' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first().click();
    await box.locator('.btn', { hasText: 'تحقّق' }).click();
  } else {
    await box.locator('.inp').fill(right ? await p.evaluate(a => expand([].concat(a)[0])[0], q.a) : 'zzz');
    await box.locator('.btn', { hasText: 'تحقّق' }).click();
  }
  return q;
}
/* يكمل التمرين حتى شاشة النتيجة. wrong: عدد ما يُخطأ فيه عمداً */
export async function solve(p, box, wrong = 0) {
  for (let k = 0; k < 60; k++) {
    if (await box.locator('.result').count()) return k;
    if (!(await box.locator('.q-next').isVisible())) await answer(p, box, k >= wrong);
    await box.locator('.q-next').click();
  }
  throw new Error('التمرين لم ينتهِ');
}
