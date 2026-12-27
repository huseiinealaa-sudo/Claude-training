# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## قواعد التعامل معي

هذه القواعد لها الأولوية على كل ما يليها في هذا الملف.

- اشرح دائماً بالعربية.
- اعرض الـ diff قبل حفظ أي تعديل، وانتظر موافقتي قبل الكتابة إلى القرص.
- لا تنشئ commit قبل موافقتي على الـ diff.
- لا تدفع (push) إلى GitHub قبل موافقتي الصريحة. موافقتي على commit ليست موافقة على push.
- لا تفتح Pull Request ولا تدمج مع `main` قبل طلبي الصريح. موافقتي على push ليست موافقة على فتح PR.
- كل موافقة تخصّ خطوة واحدة بعينها، ولا تمتدّ إلى الخطوة التي تليها ولا إلى مرة قادمة.

## What this repository is

A single-page **English course web app** (`تحدّي الإنجليزية الشامل`), built for one Arabic-speaking learner going from CEFR A2 to B2. It is installed as a PWA on an iPad/iPhone home screen and served from GitHub Pages on the `main` branch.

The repository name (`Claude-training`) predates the app and no longer describes it.

**Scale:** 26 units · 182 lessons · 1307 questions · 640 vocabulary items · ~1.3 MB of content JSON · 8,589 recorded clips (~135 MB in `audio/`, about 6 hours).

**Design constraints that drove the architecture:**

- **The installed PWA must keep updating.** Never rename `English-A2-to-B2.html` — that filename is the installed app's identity. Renaming it silently orphans the user's home-screen icon.
- **Progress lives only in `localStorage`.** There is no backend and no sync. Any change to the storage shape must migrate, never discard (see `migrate()` in `assets/app.js`). The `#/backup` screen is the only recovery path the user has.
- **The app shell is fixed-size, content is lazy.** The shell is ~390 KB including fonts; each unit (45–60 KB) and each clip (~16 KB) loads only when needed. Never bundle content into the shell, and never add `audio/` to `CORE` in `sw.js`.
- **Offline-first.** The service worker is network-first with a cache fallback. Bump `V` in `sw.js` on any change to `assets/` or `content/`, or the installed app keeps the old cached version. Clips live in a second cache (`en-audio-1`) that is never purged: a clip's file name is a hash of its text, so changed text means a new file. Regenerating a clip for *unchanged* text needs a new cache number in both `sw.js` and `assets/app.js`.

## Commands

There is no build step, no bundler, and no dependency manifest. The app is plain ES2020, served as static files.

```bash
# تشغيل محلّيّ
python3 -m http.server 8099
# ثمّ افتح http://127.0.0.1:8099/English-A2-to-B2.html

# كلّ الاختبارات (يشغّل خادماً مؤقّتاً ويوقفه)
./tools/test-all.sh
PORT=8097 ./tools/test-all.sh     # منفذٌ آخر إن كان 8099 مشغولاً

# مجموعةٌ واحدة — شغّل خادماً أوّلاً، ثمّ:
python3 tools/validate.py         # بنية المحتوى مقابل ما يرسمه app.js، ومعنىً لكلّ كلمة
node tools/audio-jobs.mjs --check # لكلّ نصٍّ منطوق ملفّ، ولا ملفّ زائد
node tools/test-app.mjs           # انحدار: تنقّل · تمارين · تكرار متباعد · كتابة · أخطاء
node tools/test-lock.mjs          # قفل التسلسل، بما فيه تخطّي العنوان
node tools/test-features.mjs      # مدقّق الكتابة والنسخة الاحتياطيّة
node tools/test-home.mjs          # الشاشة الرئيسة: ٣ مقاسات × ٣ حالات قفل
node tools/test-v3.mjs            # صوت الجهاز البديل · أوضاع الحوار · النطق · مفرداتي · التخطّي · الهدف
node tools/test-v4.mjs            # المظاهر وتباينها · الإرسال والدمج بين جهازين
node tools/test-v5.mjs            # التسجيلات بصوتٍ حقيقيّ · سلّم السرعة · المفكّرة · توقيت بغداد · بلا إنترنت
node tools/test-layout.mjs        # مسح ٦٣٣ صفحة: تجاوز العرض وأخطاء JS

# فحصٌ سريع بعد أيّ تعديل
node --check assets/app.js
python3 -c "import json,glob;[json.load(open(f)) for f in glob.glob('content/*.json')]"
```

Playwright and Chromium are pre-installed at `/opt/node22/lib/node_modules/playwright`; the test files import that path directly (the newer ones through `tools/lib.mjs`). Adjust the import if your Playwright lives elsewhere.

## Recorded voice

Every spoken text in the course has a recording; the device voice (Web Speech) is only the fallback for a missing clip or for `S.nat = 0`.

- **`assets/voice.js` is the contract** between the app and the generator: `VOX.id(kind, text, speed, voice)` gives the file name, `VOX.unitClips(U)` lists what a unit needs, `CAST` maps speaker names to voices. Changing an id rule orphans all 8,589 files.
- **Kinds:** `line` (dialogue) and `sent` (reading, model answers) in 3 speeds; `ex` (examples) and `dq` (dictation) in slow and natural; `word`, `el`, `er` once. Measured rates with the app's pauses: about 120, 150 and 180 words a minute.
- **To add or change content**, edit the JSON on a `feature/**` branch and push: `.github/workflows/build-audio.yml` generates only the missing clips, checks each one by transcribing it back, and commits them to the branch. `tools/voice/report.json`, when present, lists the clips whose transcription differed — read it, delete it before merging.
- **A mispronounced word** is fixed in `tools/voice/words.txt` (or `spoken.txt` for the reduced forms in 🎧 blocks): add the override, delete that clip's MP3, push.
- **Tap-to-translate:** meanings live in `tools/glossary.txt` (base forms); `python tools/build_glossary.py` expands them to every inflected form in `content/glossary.json`. `validate.py` fails on any tappable word without a meaning.
- iOS details that must survive refactoring: one shared `Audio` element unlocked by the first touch; gaps between sentences are silent clips, not timers, so playback continues with the screen off.

## Architecture

```
English-A2-to-B2.html   هيكل التطبيق — وسوم PWA، أيقونات base64، البيان، الهيكل الفارغ
index.html              تحويلٌ من جذر الموقع
sw.js                   عامل الخدمة — شبكةٌ أوّلاً ثمّ ذاكرة؛ V تُرفع مع كلّ تغيير
assets/app.js           المنطق كلّه (~160 KB)
assets/voice.js         معرّفات التسجيلات والأصوات — يقرؤه التطبيق والمولّد معاً
assets/app.css          التنسيق كلّه (~35 KB)
assets/fonts/           IBM Plex Sans Arabic مستضافاً محلّيّاً (رخصة OFL)
audio/<x>/<id>.mp3      التسجيلات؛ x آخر محرفٍ من المعرّف
content/course.json     خريطة الدورة: مستويان، ٢٦ وحدة، لكلٍّ status وdays
content/<unit>.json     وحدةٌ كاملة: ٧ أيّام لكلٍّ blocks
content/glossary.json   معنى كلّ كلمةٍ في الحوارات والقراءات (مولَّد)
tools/                  الاختبارات والمدقّق ومولّد الصوت والقاموس
```

### `assets/app.js` — the sections that matter

| القسم | ما فيه |
|---|---|
| الحالة والتخزين | `S` هو كلّ شيء؛ `KEY="en-course-v2"`؛ `migrate()` ينقل من `en-a2-b2-progress-v1`؛ حقول النسخ اللاحقة (`voices` `show` `goal` `log` `mine` `nat` `speed` `heard` `qz`) تُكمَّل في `load()`. الأيّام بتوقيت الجهاز (`dkey` `today` `dayAt`) لا بتوقيت غرينتش |
| سجلّ النشاط | `logDay()` · عدّادٌ كلّ ١٥ ثانية يحتسب الوقت ما دام آخر لمسٍ خلال ٩٠ ثانية أو صوتٌ يُنطق |
| التكرار المتباعد | ٧ صناديق، فواصل `[0,1,3,7,16,35,75]` يوماً؛ `dueNow()` |
| صوت الجهاز | البديل فقط: Web Speech مع التفافات iOS: فكّ القفل بلمسة، `keepAlive()` كلّ ٨ ثوانٍ، إلغاء عند `visibilitychange` |
| الأصوات | الواجهة لا تعطي جنس الصوت فيُعرف من اسمه (`V_F` `V_M`)؛ `chosen(g)` · `mainVoice()` · `castVoices(lines)` يوزّع الأصوات على المتحاورين بحسب `NAME_F`/`NAME_M`، والأدوار العامّة تأخذ الجنس المخالف، وعند غياب الصوت تتغيّر الطبقة |
| التسجيلات | `clipURL()` يجلب ويخزّن · `utter()` ينطق مقطعاً: التسجيل، وإلّا صوت الجهاز · `rest()` سكتةٌ صامتة · `say()` لزرٍّ مفرد |
| المشغّل | `class Deck`: قائمة جملٍ بأوضاع `all` `shadow` `role`، مع إيقافٍ مؤقّت وتقديم؛ `dock()` الشريط السفليّ؛ واحدٌ فقط يعمل (`DECK`)، و`stopSeq()` في الموجّه |
| سلّم السرعة | `S.speed` ١–٣؛ `askHeard()` يسأل «كم فهمت؟» بعد كلّ استماعٍ كامل؛ ثلاثة نصوصٍ مفهومة (`STEP`) ترفع الدرجة؛ `gaugeSVG()` المقياس |
| فحص النطق | `SpeechRecognition` · `pronScore()` أطول تتابعٍ مشترك بعد توحيد الاختصارات والأرقام |
| المحمّل | `get(id)` يجلب من `content/` ويخزّن في `cache` |
| الموجّه | تجزئة العنوان: `#/unit/<id>[/<day>]` · `#/review` · `#/errors` · `#/backup` · `#/settings` · `#/words` |
| `unitLock(u)` | قفل التسلسل — يعيد `null` أو رسالة؛ مطبَّقٌ في `guard()` داخل الموجّه لا على البطاقة وحدها |
| راسمات الكتل | `rNote` `rExamples` `rPron` `rVocab` `rDialogue` `rReading` `rWriting` `rWatch` `rQuiz`؛ `rDialogue` فيه أوضاع `all` `shadow` `role` ومستويات الظهور `show0–2` |
| مفرداتي | `wordify()` يجعل كلّ كلمةٍ قابلةً للّمس؛ `wordSheet()`؛ المعرّف في التكرار `mine/<word>` |
| اختبار التخطّي | لوحةٌ في `viewUnit`؛ لا يُحتسب أيّ درسٍ قبل إكمال تمارينه كلّها (`ctx.quizzes` مقابل `ctx.sc`) |
| محرّك الأسئلة | ستّة أنواع؛ الخيارات تُخلط؛ `S.qz` يحفظ التمرين الناقص؛ `match()` يقبل الاختصارات والتهجئتين و`{a|b}` ويتجاهل الترقيم؛ `vocabQuestions()` يبني تمرين يوم المفردات من كلماته |
| المفكّرة | كلّ خطأٍ يحمل `ref` (`وحدة/يوم/كتلة/سؤال`) فيُعاد السؤال نفسه ويخرج حين يُصاب |
| `WRULES` | ٢٦ قاعدةً لمدقّق الكتابة — أخطاء الناطقين بالعربيّة التي يعالجها المنهج |
| النسخة الاحتياطيّة | `backupBlob()` · `viewBackup()` — تصدير واستعادة كلّ التقدّم |
| النقل والدمج | `shareProgress()` يرسل الملفّ عبر Web Share (AirDrop) أو ينزّله؛ `mergeFrom()` ← `mergeState(A,B)`: اتّحاد الدروس والكلمات والأخطاء، الأكثر مراجعةً لكلّ بطاقة، وصل السلاسل المتلامسة، الأكبر لكلّ يوم في السجلّ. كلّ قاعدةٍ ثابتة النتيجة (الدمج مرّتين = مرّة) ومتناظرة الاتّجاه؛ إعدادات الجهاز لا تُنقل |
| المظهر | `S.theme`: auto · light · calm · classic؛ `applyTheme()` يضع `html[data-theme]` ويتبع `prefers-color-scheme`؛ مقتطفٌ في `<head>` يكرّر المنطق قبل الرسم كي لا يومض المظهر |

### Content schema

Every unit is `{id, icon, title, subtitle, intro, goals[], days[]}` with exactly **7 days** (except `phonetics`: 10 lessons, `bank`: flat).

Day types in order: `grammar` · `vocab` · `listening` · `reading` · `function` · `writing` · `test`.

Block types and their required keys — **`tools/validate.py` enforces every one of these**, so add a rule there before inventing a new shape:

| النوع | المفاتيح |
|---|---|
| `note` | `title` `html` |
| `examples` | `title` `rows[{en,ar}]` |
| `ear` / `pron` | `title` `hint` `rows[{w,s,ar}]` |
| `vocab` | `title` `items[{w,pos,ar,ex[{en,ar}]}]` |
| `dialogue` | `title` `titleAr` `lines[{sp,en,ar}]` |
| `reading` | `title` `titleAr` `en` `ar` `keys[[en,ar]]` |
| `writing` | `title` `prompt` `phrases[]` `model` `modelAr` `checklist[]` |
| `watch` | `title` `items[{t,d,task}]` |
| `quiz` | `title` `qs[]` (+ `isTest` ليوم الاختبار) |

Question kinds: `mcq` / `hear` (`q`,`opts`,`a` فهرس, `why`) · `gap` / `correct` / `dict` (`a` مصفوفة إجاباتٍ مقبولة, `why`; و`say` لـ`dict`) · `order` (`ws`,`a`,`why`, و`alt` لترتيبٍ آخر صحيح).

Inside an accepted answer, `{a|b|}` lists interchangeable pieces (an empty piece means optional): `"I {am|'m} {really |}busy"`. The first expansion is what the learner is shown as correct.

**Never give a `gap` an empty-string answer** — the failure feedback renders `a[0]`, so an empty one shows «الصواب:» followed by nothing. Use a `correct` question instead.

### Conventions in the content

- **Level 1 (units 1–12)** explains in Arabic. **Level 2 (units 13–24)** explains in English with `<span class=n-ar>سند عربيّ</span>` — that span renders as a dashed-rule footnote with a «عربيّاً:» prefix.
- Dialogue speaker names drive voice gender. A new speaker name must be added to `CAST` in `assets/voice.js` (the audio job fails without it) and to `NAME_F` or `NAME_M` in `assets/app.js` for the device-voice fallback.
- Every day carries a 🎧 `ear` block (American connected speech). Every unit ends with a 🎬 `watch` block pointing outside the app.
- Word-count targets are written inside the writing `prompt` itself — Arabic numerals in level 1 (`٦٠–٨٠ كلمة`), ASCII in level 2 (`120–140 words`). `wordTarget()` reads both.
- `unit.pinned` (phonetics, bank) means always unlocked and shown first.
- The UI is RTL Arabic; English content sits in `dir="ltr"` islands.
- **Colors go through variables.** Themes override `:root` variables under `html[data-theme=light|calm]`. Never hard-code a translucent white (`rgba(255,255,255,…)`) for a background — use `--chip` / `--well`, or the light theme renders it invisible. Text colors in all three themes are held to WCAG contrast ≥ 4.5 by `test-v4.mjs`. Interface icons are the line set in `I`, not emoji.
- In the light theme the top safe-area strip of `.bar` stays dark on purpose: the manifest uses `black-translucent`, so iOS draws the clock and battery in white.

### Adding a unit

1. Write `content/unit-NN.json` following the schema above.
2. Flip its `status` to `"ready"` in `content/course.json`.
3. Set its `days` there too, extend `UNITS` in `sw.js` and bump `V`.
4. Give every new word a meaning in `tools/glossary.txt` and rebuild the glossary; push so the audio is generated.
5. `./tools/test-all.sh`.

## Working conventions

- Development happens on a feature branch; `main` is the default branch and **GitHub Pages serves it** — so work is not delivered until it is merged. Changes reach `main` via pull requests.
- The README and this file contain Arabic. Preserve existing Arabic text and its right-to-left context when editing documentation.
- `.claude/settings.json` carries project-scoped permission rules and hooks. Its Bash allowlist deliberately omits `cat` and similar file readers: a prefix rule such as `Bash(cat:*)` places no limit on the file argument, so it would bypass the path-based deny rules — read files with the Read tool instead.
- Test artifacts (`v2-*.png`, `final-*.png`, `shot*.png`) are git-ignored; do not commit screenshots.
