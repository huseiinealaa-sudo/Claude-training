#!/usr/bin/env python3
"""يولّد تسجيلات التطبيق من القائمة tools/voice/jobs.json ويفحص كلّ مقطعٍ قبل قبوله.

  python tools/build_audio.py --models DIR [--shard I --of N] [--limit N] [--ids a,b] [--out audio]

لكلّ مقطع: نولّده بصوت Kokoro، ثمّ يعيد Whisper كتابته؛ فإن خالف المطلوب جرّبنا
بدائل (سرعةٌ أقرب، أو كلمةٌ حاملة تُقصّ) واخترنا أقلّها خطأً. التقرير: tools/voice/report-I.json
"""
import argparse, difflib, json, logging, os, re, sys, time, warnings
warnings.filterwarnings("ignore"); logging.disable(logging.WARNING)
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--models", required=True); ap.add_argument("--shard", type=int, default=0); ap.add_argument("--of", type=int, default=1)
ap.add_argument("--limit", type=int, default=0); ap.add_argument("--ids", default=""); ap.add_argument("--out", default="audio")
ap.add_argument("--report", default=""); ap.add_argument("--wav", default="")
A = ap.parse_args()
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

import lameenc, sherpa_onnx
from kokoro_onnx import Kokoro
from misaki import en, espeak
SR, HOP = 24000, 240
G2P = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
TTS = Kokoro(os.path.join(A.models, "kokoro.onnx"), os.path.join(A.models, "voices.bin"))
W = os.path.join(A.models, "whisper") + "/base.en-"
ASR = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W + "encoder.int8.onnx", decoder=W + "decoder.int8.onnx", tokens=W + "tokens.txt", num_threads=os.cpu_count() or 2)

SPEED = {0: .86, 1: .78, 2: .90, 3: 1.0}          # سرعة التوليد لكلّ مستوى
PAUSE = {0: 1.0, 1: 1.7, 2: 1.25, 3: 1.0}         # إطالة الوقفات الطبيعيّة داخل الجملة
VF = {"af_heart": 1.0, "af_bella": 1.02, "am_michael": 1.03, "am_fenrir": 1.0, "am_puck": .97}

# ---------- الصوت ----------
def env(a):
    n = len(a) // HOP
    return np.sqrt(np.mean(a[:n * HOP].reshape(n, HOP) ** 2, axis=1)) if n else np.zeros(1)
def trim(a, head=.05, tail=.15):
    e = env(a); ix = np.where(e > .02 * e.max())[0]
    if not len(ix): return a
    return a[max(0, ix[0] * HOP - int(head * SR)):(ix[-1] + 1) * HOP + int(tail * SR)]
def runs(q):
    i, n = 0, len(q)
    while i < n:
        j = i
        while j < n and q[j] == q[i]: j += 1
        yield q[i], i, j
        i = j
def stretch(a, k, minrun=9):
    if k <= 1: return a
    e = env(a); out = []; n = len(e)
    for v, i, j in runs(e < .02 * e.max()):
        s = a[i * HOP:j * HOP]
        if v and j - i >= minrun and i > 0 and j < n:
            m = len(s) // 2; out += [s[:m], np.zeros(int(len(s) * (k - 1)), np.float32), s[m:]]
        else: out.append(s)
    out.append(a[n * HOP:]); return np.concatenate(out)
def after_pause(a):
    """يقصّ الكلمة الحاملة: ما بعد أطول سكتةٍ داخليّة."""
    e = env(a); best = (0, 0, 0)
    rr = list(runs(e < .02 * e.max()))
    for v, i, j in rr[1:-1]:
        if v and j - i > best[0]: best = (j - i, i, j)
    if best[0] < 14: return None
    return a[max(0, best[2] - 6) * HOP:]
TRIM = {"af_heart": .98, "af_bella": 1.12, "am_michael": 1.04, "am_fenrir": 1.0, "am_puck": 1.02}   # تساوي العلوّ بين الأصوات
def limit(a, peak=.90, w=120):
    """محدِّدٌ ناعم: يخفض ما حول القمّة بسلاسة بدل أن يقصّها."""
    need = np.minimum(1, peak / np.maximum(np.abs(a), 1e-6))
    if need.min() >= 1: return a
    m = np.lib.stride_tricks.sliding_window_view(np.pad(need, w, constant_values=1), 2 * w + 1).min(axis=1)
    g = np.convolve(np.pad(m, w, mode="edge"), np.ones(2 * w + 1) / (2 * w + 1), "valid")
    return a * g
def level(a, voice, target=.158):
    e = env(a); v = e[e > .12 * e.max()]
    a = limit(a * (target * TRIM[voice] / max(1e-5, float(np.sqrt(np.mean(v ** 2))))))
    n = int(.006 * SR); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    return a.astype(np.float32)
def mp3(a):
    c = lameenc.Encoder(); c.set_bit_rate(48); c.set_in_sample_rate(SR); c.set_channels(1); c.set_quality(2); c.silence()
    return bytes(c.encode((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()) + c.flush())
def syn(p, voice, sp):
    return TTS.create(p, voice=voice, speed=sp, is_phonemes=True)[0].astype(np.float32)

# ---------- الفحص ----------
NUM = dict(zip("0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 30 40 50 60 70 80 90 100".split(),
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred".split()))
CON = [(r"\bgonna\b", "going to"), (r"\bwanna\b", "want to"), (r"\bgotta\b", "got to"), (r"\blemme\b", "let me"), (r"\bgimme\b", "give me"),
  (r"\bdunno\b", "do not know"), (r"\bkinda\b", "kind of"), (r"\bsorta\b", "sort of"), (r"\boutta\b", "out of"), (r"\b(should|could|would|must|might)a\b", r"\1 have"),
  (r"\bcan't\b|\bcannot\b", "can not"), (r"\bwon't\b", "will not"), (r"n't\b", " not"), (r"\bi'm\b", "i am"), (r"'re\b", " are"), (r"'ve\b", " have"),
  (r"'ll\b", " will"), (r"'d\b", " would"), (r"'s\b", " is"), (r"in'(?=\s|$)", "ing"), (r"\bokay\b", "ok"), (r"\bper cent\b|%", " percent")]
def norm(s):
    s = s.lower().replace("’", "'").replace("—", " ").replace("–", " ").replace("-", " ").replace("é", "e")
    s = re.sub(r"\[[^\]]*\]\(/[^)]*/\)", " ", s)
    for a, b in CON: s = re.sub(a, b, s)
    s = re.sub(r"(\d),(\d)", r"\1\2", s)
    s = re.sub(r"\b(\d+)(st|nd|rd|th)\b", r"\1", s)
    t = re.sub(r"[^a-z0-9' ]", " ", s).split()
    return [NUM.get(x, x) for x in t]
PH = {}
def ph(w):
    if w not in PH: PH[w] = re.sub(r"[ˈˌː]", "", G2P(w)[0] or w).replace("T", "t").replace("ᵻ", "ɪ").replace("ᵊ", "ə")
    return PH[w]
def same(a, b): return a == b or ph(a) == ph(b)
def errors(want, heard):
    w, h = norm(want), norm(heard)
    if not w: return 0.0
    for k in range(6, 1, -1):                      # Whisper يكرّر المقطع القصير أحياناً
        if len(h) >= k * len(w) and h[:len(w) * k] == h[:len(w)] * k: h = h[:len(w)]
    if "".join(w) == "".join(h): return 0.0
    D = list(range(len(h) + 1))
    for i, x in enumerate(w, 1):
        p, D[0] = D[0], i
        for j, y in enumerate(h, 1): p, D[j] = D[j], min(D[j] + 1, D[j - 1] + 1, p + (0 if same(x, y) else 1))
    e = D[len(h)]
    if e and re.sub(r" ", "", " ".join(map(ph, w))) == re.sub(r" ", "", " ".join(map(ph, h))): return 0.0
    if any(re.search(r"\d", t) for t in h) or any(re.search(r"\d", t) for t in w): e = max(0, e - 2)
    return e / len(w)
def hear(a):
    z = np.zeros(int(.4 * SR), np.float32); s = ASR.create_stream()
    s.accept_waveform(SR, np.concatenate([z, a, z])); ASR.decode_stream(s); return s.result.text.strip()

# ---------- المقطع ----------
def variants(j, p):
    sp = SPEED[j["sp"]] * VF[j["voice"]]; v = j["voice"]; k = PAUSE[j["sp"]]
    words = len(j["check"].split()); short = j["kind"] in ("word", "el") and words <= 4
    lead = G2P("The next word is" if words == 1 else "The next one is")[0] + "... "
    dot = "" if p[-1] in ".?!…" else "."
    def direct(m): return lambda: stretch(trim(syn(p + dot, v, sp * m)), k)
    def carried(m):
        def f():
            c = after_pause(syn(lead + p + dot, v, sp * m)); return None if c is None else stretch(trim(c), k)
        return f
    if short: return [carried(1), carried(.95), carried(1.06), direct(1), direct(.94)]
    return [direct(1), direct(1.035), direct(.965)] + ([carried(1)] if words <= 6 else [direct(1.07)])

def main():
    J = json.load(open(os.path.join(ROOT, "tools/voice/jobs.json")))
    path = lambda j: os.path.join(ROOT, A.out, j["id"][-1], j["id"] + ".mp3")
    if A.ids: ids = set(A.ids.split(",")); J = [j for j in J if j["id"] in ids]
    else: J = [j for i, j in enumerate(J) if i % A.of == A.shard and not os.path.exists(path(j))]
    if A.limit: J = J[:A.limit]
    rep = []; t0 = time.time(); sec = 0
    for n, j in enumerate(J):
        p = G2P(j["tts"])[0].strip(); best = None
        for vi, f in enumerate(variants(j, p)):
            a = f()
            if a is None or len(a) < .12 * SR: continue
            h = hear(a); e = errors(j["check"], h)
            if best is None or e < best[0] - 1e-6: best = (e, a, h, vi)
            if e == 0: break
        if best is None: print("!! تعذّر", j["id"], j["check"]); continue
        e, a, h, vi = best; a = level(a, j["voice"]); d = len(a) / SR; sec += d
        os.makedirs(os.path.dirname(path(j)), exist_ok=True); open(path(j), "wb").write(mp3(a))
        if A.wav:
            import soundfile as sf; os.makedirs(A.wav, exist_ok=True); sf.write(os.path.join(A.wav, j["id"] + ".wav"), a, SR)
        rep.append({"id": j["id"], "k": j["kind"], "sp": j["sp"], "v": j["voice"], "at": j["at"], "want": j["check"], "heard": h, "e": round(e, 3), "var": vi, "d": round(d, 2), "ph": p})
        if n % 50 == 49: print(f"{n+1}/{len(J)}  {sec/60:.1f} دقيقة صوت في {(time.time()-t0)/60:.1f} دقيقة", flush=True)
    json.dump(rep, open(A.report or os.path.join(ROOT, f"tools/voice/report-{A.shard}.json"), "w"), ensure_ascii=False)
    bad = [r for r in rep if r["e"] > 0]
    print(f"تمّ: {len(rep)} مقطعاً · {sec/60:.1f} دقيقة · {(time.time()-t0)/60:.1f} دقيقة عمل · {len(bad)} بحاجةٍ إلى نظر")
main()
