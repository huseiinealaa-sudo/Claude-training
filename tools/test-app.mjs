/* الانحدار: رحلة المتعلّم الأساسيّة من الرئيسة إلى الدرس فالمراجعة */
import { chromium, devices, U, suite, answer, solve } from './lib.mjs';
const { ck, end } = suite('الانحدار');
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['iPhone 13'] });
/* نزرع تقدّم النسخة الأولى لاختبار النقل */
await ctx.addInitScript(() => { try { localStorage.setItem('en-a2-b2-progress-v1', JSON.stringify({ known: { 'B1-0': true, 'B1-1': true, 'TB1-0': true }, level: 'B1' })); } catch (e) {} });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e)));
p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
const state = async () => { await p.waitForTimeout(350); return p.evaluate(() => JSON.parse(localStorage.getItem('en-course-v2'))); };   // الحفظ مؤجّلٌ ربع ثانية

await p.goto(U); await p.waitForSelector('.unit'); await p.waitForTimeout(2200);   // رسالة نقل التقدّم القديم تظهر بعد ثانيةٍ ونصف
ck(errs.length === 0, 'لا أخطاء JS عند الإقلاع' + (errs.length ? ' :: ' + errs[0] : ''));
ck(await p.locator('.cont h1').isVisible(), 'بطاقة «تابع» ظهرت: ' + await p.locator('.cont h1').innerText());
ck((await p.locator('.go-next').innerText()).includes('ابدأ'), 'المبتدئ يرى «ابدأ أوّل درس»');
ck(await p.locator('.session').isVisible(), 'قسم «اليوم» ظاهر');
ck(await p.locator('.gauge').isVisible(), 'مقياس سرعة الفهم ظاهر');
const soonN = await p.locator('.unit.soon').count(), readyN = await p.locator('.unit:not(.soon)').count();
ck(soonN + readyN === 26 && readyN === 26, 'مجموع الوحدات ٢٦ (' + readyN + ' جاهزة)');
ck(Object.keys((await state()).srs).length === 3, 'نُقل تقدّم النسخة الأولى: ٣ بطاقات');

/* زرّ «ابدأ أوّل درس» يفتح الوحدة ١ اليوم ١ */
await p.locator('.go-next').click(); await p.waitForSelector('.lesson');
ck(await p.evaluate(() => location.hash) === '#/unit/unit-01/1', 'زرّ المتابعة يفتح الدرس الأوّل مباشرةً');

/* الوحدة الصوتيّة */
await p.goto(U + '#/'); await p.waitForSelector('.unit');
await p.locator('.unit', { hasText: 'صوتيّات' }).first().click(); await p.waitForSelector('.day');
ck(await p.locator('.day').count() === 10, 'الوحدة الصوتيّة فيها ١٠ دروس');
ck((await p.locator('.bar-t b').innerText()).includes('صوتيّات'), 'عنوان الوحدة في رأس الصفحة');

/* درس صوتيّات ١ */
await p.locator('.day').first().click(); await p.waitForSelector('.quiz .q');
ck(await p.locator('.note').count() >= 2, 'كتل الشرح ظاهرة (' + await p.locator('.note').count() + ')');
ck(await p.locator('.pr').count() === 10, 'صفوف النطق = ' + await p.locator('.pr').count());
ck(await p.locator('.spk').count() >= 20, 'أزرار الاستماع موجودة (' + await p.locator('.spk').count() + ')');
ck(!(await p.locator('.spk.on').count()), 'لا يُنطق شيءٌ من تلقاء نفسه عند فتح الدرس');

/* الإنهاء قبل حلّ التمارين مرفوض */
await p.locator('.fin-b').click(); await p.waitForTimeout(300);
ck(!(await state()).done['phonetics/1'] && (await p.locator('.toast').innerText()).includes('تمرين'), 'لا يُحتسب الدرس قبل إكمال تمارينه');

const Q = p.locator('.quiz').first();
await answer(p, Q, true);
ck(await Q.locator('.fb.good').count() === 1, 'إجابة صحيحة تُظهر تغذية راجعة خضراء');
ck(await Q.locator('.q-next').isVisible(), 'زرّ «التالي» ظهر');
await Q.locator('.q-next').click(); await p.waitForTimeout(150);
/* سؤال استماع (hear) */
ck(await Q.locator('.plr-b').count() === 1 && await Q.locator('.slow').count() === 1, 'زرّا الاستماع و«أبطأ» في سؤال الاستماع');
await answer(p, Q, false);
ck(await Q.locator('.fb.bad').count() === 1 && await Q.locator('.opt.good').count() === 1, 'الخطأ يُظهر الجواب الصحيح');
await Q.locator('.q-next').click(); await p.waitForTimeout(150);
/* إملاء */
ck(await Q.locator('.inp').count() === 1, 'حقل الإملاء ظاهر');
ck(await Q.locator('.btn', { hasText: 'تحقّق' }).isDisabled(), 'لا يُحكم على حقلٍ فارغ');
await Q.locator('.inp').fill('can you GET it');
await Q.locator('.btn', { hasText: 'تحقّق' }).click(); await p.waitForTimeout(150);
ck(await Q.locator('.fb.good').count() === 1, 'الإملاء يتجاهل الترقيم وحالة الأحرف');
await Q.locator('.q-next').click();
await solve(p, Q);
ck(await Q.locator('.result .score').count() === 1, 'شاشة النتيجة ظهرت بعد آخر سؤال');

/* إنهاء الدرس */
await p.locator('.fin-b').click(); await p.waitForSelector('.end');
ck((await p.locator('.end').innerText()).includes('أنجزت الدرس'), 'ملخّص الدرس يظهر بعد الإنهاء');
let st = await state();
ck(!!st.done['phonetics/1'], 'حُفظ الإنجاز في التخزين');
ck(st.streak.count === 1, 'بدأت السلسلة اليوميّة');
ck(st.errors.length === 1 && st.errors[0].ref, 'الخطأ سُجّل في المفكّرة مع مرجع سؤاله');
await p.locator('.end-next').click(); await p.waitForTimeout(500);
ck(await p.evaluate(() => location.hash) === '#/unit/unit-01/1', 'والزرّ يأخذك إلى الدرس التالي');

/* الوحدة الأولى */
await p.goto(U + '#/unit/unit-01'); await p.waitForSelector('.day');
ck(await p.locator('.day').count() === 7, 'الوحدة الأولى فيها ٧ أيّام');
ck(await p.locator('.day.locked').count() === 1, 'اختبار الوحدة مقفل حتى إنجاز الأيّام');
ck(await p.locator('.goals li').count() === 4, 'أهداف الوحدة معروضة');

/* يوم الاستماع */
await p.goto(U + '#/unit/unit-01/3'); await p.waitForSelector('.line');
ck(await p.locator('.line').count() === 14, 'أسطر الحوار = ' + await p.locator('.line').count());
ck(await p.locator('.sp-seg button').count() === 3, 'ثلاث سرعات للاستماع');
await p.locator('.sp-seg button').nth(1).click(); await p.waitForTimeout(150);
ck((await state()).speed === 2, 'حُفظ اختيار السرعة المتوسطة');

/* يوم القراءة */
await p.goto(U + '#/unit/unit-01/4'); await p.waitForSelector('.rd-en');
ck(await p.locator('.rd-ar').first().isHidden(), 'الترجمة مخفيّة قبل الضغط');
await p.locator('.btn', { hasText: 'الترجمة' }).first().click(); await p.waitForTimeout(200);
ck(await p.locator('.rd-ar').first().isVisible(), 'الترجمة تظهر بالضغط');

/* يوم الكتابة */
await p.goto(U + '#/unit/unit-01/6'); await p.waitForSelector('.ta');
await p.locator('.ta').fill('Hi everyone, I am Omar from Baghdad and I work as a designer.');
await p.waitForTimeout(400);
ck(/١٣|13/.test(await p.locator('.wc').innerText()), 'عدّاد الكلمات يعمل: ' + await p.locator('.wc').innerText());
ck(await p.locator('.chk li').count() === 7, 'قائمة التحقّق فيها ٧ بنود');
await p.locator('.chk li').first().click(); await p.waitForTimeout(100);
ck(await p.locator('.chk li').first().evaluate(e => e.classList.contains('on')), 'بنود التحقّق قابلة للتعليم');
await p.reload(); await p.waitForSelector('.ta');
ck((await p.locator('.ta').inputValue()).includes('Omar'), 'نصّ الكتابة محفوظ بعد إعادة التحميل');

/* المفردات والمراجعة */
await p.goto(U + '#/unit/unit-01/2'); await p.waitForSelector('.voc');
const srsN = Object.keys((await state()).srs).length;
ck(srsN >= 25, 'المفردات دخلت نظام التكرار: ' + srsN + ' بطاقة');
ck(await p.locator('.quiz').count() === 1, 'درس المفردات صار له تمرينٌ يختبر كلماته');

await p.goto(U + '#/review'); await p.waitForSelector('.fc');
ck((await p.locator('.qmeta').innerText()).includes('٢٠'), 'المراجعة جلساتٌ من ٢٠ بطاقة لا المستحقّ كلّه');
ck(!(await p.locator('.grade').first().isVisible()), 'أزرار التقييم مخفيّة قبل كشف المعنى');
await p.locator('.flip').click(); await p.waitForTimeout(300);
ck(await p.locator('.grade').first().isVisible(), 'أزرار التقييم تظهر بعد الكشف');
const before = (await state()).srs;
await p.locator('.grade .g2').click(); await p.waitForTimeout(300);
const after = (await state()).srs;
ck(Object.keys(after).some(k => after[k].box > (before[k] || { box: -1 }).box), 'التقييم «سهلة» يرفع الصندوق ويؤجّل الموعد');

/* مفكّرة الأخطاء */
await p.goto(U + '#/errors'); await p.waitForTimeout(500);
ck(await p.locator('.err-item').count() === 1, 'مفكّرة الأخطاء تعرض الخطأ');

/* التجاوب */
await p.goto(U + '#/'); await p.waitForSelector('.unit');
const sw = await p.evaluate(() => ({ d: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
ck(sw.d <= sw.c + 2, 'لا تمرير أفقي على الجوال (' + sw.d + '/' + sw.c + ')');
ck(errs.length === 0, 'لا أخطاء JS طوال الاختبار' + (errs.length ? ' :: ' + errs.slice(0, 2).join(' | ') : ''));
await b.close();
end();
