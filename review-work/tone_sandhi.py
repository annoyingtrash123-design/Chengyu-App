"""Mark the spoken tone changes of 一 and 不 in entry pinyin, as 现代汉语词典 does.
不 + 4th tone → bú.  一 + 4th tone → yí, + 1st/2nd/3rd → yì.  一 keeps yī at the end of a phrase or clause,
as an ordinal or counted number (第一, 统一, 唯一, 万一, 十一, 一二…), and in 一一."""
import json, glob, re, unicodedata, sys
NUM = set("零〇一二三四五六七八九十百千万两")
KEEP_BEFORE = set("第统唯万合") | NUM
DIGITS = set("零〇一二三四五六七八九十")  # 一 before these is counted (一二三); before 百千万两 it changes
def tone(s):
    for ch in unicodedata.normalize('NFD', s):
        o = ord(ch)
        if o == 0x304: return 1
        if o == 0x301: return 2
        if o == 0x30C: return 3
        if o == 0x300: return 4
    return 5
def han(c): return '一' <= c <= '鿿'
changed = 0; log = []
for f in sorted(glob.glob('data/entries/*.json')):
    raw = open(f).read(); data = json.loads(raw); ch = False
    for e in data:
        text = e['text']
        # Han characters with their position in the text, skipping bracketed alternates
        depth = 0; chars = []
        for i, c in enumerate(text):
            if c in '(（': depth += 1
            elif c in ')）': depth -= 1
            elif depth == 0 and han(c): chars.append((i, c))
        toks = list(re.finditer(r"[^\s,，;；·\-–—'’()（）.!?:。！？]+", e['pinyin']))
        if len(toks) != len(chars): continue
        new = e['pinyin']; edits = []
        for k, (pos, c) in enumerate(chars):
            if c not in '一不': continue
            syl = toks[k].group()
            nxt_in_text = text[pos + 1] if pos + 1 < len(text) else ''
            at_end = k + 1 == len(chars) or not han(nxt_in_text)
            nt = None if at_end else tone(toks[k + 1].group())
            prev = text[pos - 1] if pos > 0 else ''
            rep = None
            if c == '不' and syl == 'bù' and nt == 4: rep = 'bú'
            if c == '一' and syl == 'yī' and not at_end and prev not in KEEP_BEFORE and nxt_in_text not in DIGITS:
                rep = 'yí' if nt == 4 else ('yì' if nt in (1, 2, 3) else None)
            if rep: edits.append((toks[k].start(), toks[k].end(), rep))
        for s, t, r in reversed(edits):
            new = new[:s] + r + new[t:]
        if new != e['pinyin']:
            log.append(f"{text}\t{e['pinyin']} → {new}"); e['pinyin'] = new; ch = True; changed += 1
    if ch:
        out = json.dumps(data, ensure_ascii=False, indent=2)
        if raw.endswith("\n"): out += "\n"
        open(f, 'w').write(out)
open('review-work/tone_sandhi_log.txt', 'w').write("\n".join(log) + "\n")
print("entries changed", changed)
