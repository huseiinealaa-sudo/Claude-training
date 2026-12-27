#!/usr/bin/env python3
"""يبني content/glossary.json من tools/glossary.txt لكلّ كلمةٍ قابلةٍ للّمس في الحوارات والقراءات.
   الكلمة المصرّفة تأخذ معنى أصلها: "went": ["go", "يذهب"].   يحتاج spacy و en_core_web_sm.
     python tools/build_glossary.py            يكتب الملفّ ويعدّد ما لا معنى له بعد"""
import collections, glob, json, os, re
import spacy
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
G = dict(l.rstrip("\n").split("=", 1) for l in open(os.path.join(R, "tools/glossary.txt"), encoding="utf-8") if "=" in l and l[0] != "#")
tidy = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", re.sub(r"<br\s*/?>", " ", str(h))).replace("’", "'")).strip()
key = lambda w: re.sub(r"'s$", "", w.replace("’", "'").strip("'"), flags=re.I).lower()
nlp = spacy.load("en_core_web_sm", disable=["ner", "parser"])
T = []
for f in sorted(glob.glob(os.path.join(R, "content/*.json"))):
    if os.path.basename(f) in ("course.json", "glossary.json"): continue
    for d in json.load(open(f, encoding="utf-8")).get("days", []):
        for b in d["blocks"]:
            if b["type"] == "dialogue": T += [tidy(l["en"]) for l in b["lines"]]
            if b["type"] == "reading": T.append(tidy(b["en"]))
words, lemma, caps, low = set(), collections.defaultdict(collections.Counter), collections.Counter(), collections.Counter()
for t in T:
    for w in re.findall(r"[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ']*", t):
        words.add(key(w)); (low if w[0].islower() else caps)[key(w)] += 1
for doc in nlp.pipe(T):
    for t in doc: lemma[t.text.lower()][t.lemma_.lower()] += 1
IRR = {"am": "be", "is": "be", "are": "be", "was": "be", "were": "be", "been": "be", "me": "i", "him": "he", "better": "good", "best": "good", "worse": "bad", "children": "child", "autoplays": "autoplay"}
def rules(w):
    out = [w]
    if w.endswith("ies"): out.append(w[:-3] + "y")
    if w.endswith("ied"): out.append(w[:-3] + "y")
    if w.endswith("es"): out.append(w[:-2])
    if w.endswith("s"): out.append(w[:-1])
    for s in ("ed", "ing", "er", "est"):
        if w.endswith(s):
            b = w[: -len(s)]; out += [b, b + "e"] + ([b[:-1]] if len(b) > 2 and b[-1] == b[-2] else []) + ([b[:-1] + "y"] if b.endswith("i") else [])
    if w.endswith("ly"): out += [w[:-2], w[:-2] + "e", w[:-3] + "y"]
    return out
out, none = {}, []
for w in sorted(words):
    if w in G: out[w] = G[w]; continue
    m = re.match(r"^(.*?)(n't|'(?:m|re|ve|ll|d|s))$", w)
    if m and m[1]:
        b = {"wo": "will", "ca": "can", "sha": "shall"}.get(m[1], m[1]); b2 = IRR.get(b, b)
        full = {"n't": b + " not", "'m": b + " am", "'re": b + " are", "'ve": b + " have", "'ll": b + " will", "'d": b + " would / had", "'s": b + " is / has"}[m[2]]
        if b == "let": full = "let us"
        g = G.get(b2) or G.get(b); neg = m[2] == "n't"
        out[w] = [full, "صيغة النفي" if neg else (g or "")]; continue
    c = [IRR.get(w)] + [l for l, _ in lemma[w].most_common(3)] + rules(w)
    hit = next((x for x in c if x and x in G), None)
    if hit: out[w] = [hit, G[hit]] if hit != w else G[hit]
    elif caps[w] and not low[w]: out[w] = "اسم علم"
    else: none.append(w)
json.dump(out, open(os.path.join(R, "content/glossary.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(words), "كلمة ·", len(out), "بمعنى · بلا معنى", len(none), none[:80])
unused = [k for k in G if k not in words and not any(isinstance(v, list) and v[0] == k for v in out.values())]
print("في القاموس ولا يُستعمل:", len(unused), unused[:40])
