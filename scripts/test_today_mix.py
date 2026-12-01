#!/usr/bin/env python3
"""✨ 오늘의 단어 — '오답 섞기' 단독 테스트 (DOM 없이 quickjs).

- index.html 에서 WORDS 배열과 '오늘의 단어 : 틀린 단어 섞기' 함수만 떼어 평가
- ① 틀린 이력이 없으면 오늘 단어만 ② 이력이 있으면 3~5개가 중간중간 섞이는지 확인
- 5회씩 돌려 섞임 위치가 매번 달라지는지(맨 앞은 항상 오늘 단어, 복습 단어끼리 붙지 않음)도 봄

    python3 scripts/test_today_mix.py
"""
import json
import re

import quickjs

HTML = "index.html"
src = open(HTML, encoding="utf-8").read()


def slice_array(text, name):
    m = re.search(r"var %s = \[" % name, text)
    if not m:
        raise SystemExit(f"{name} 없음")
    i = m.end() - 1
    depth, instr = 0, None
    while i < len(text):
        ch = text[i]
        if instr:
            if ch == "\\":
                i += 2
                continue
            if ch == instr:
                instr = None
        elif ch in "\"'`":
            instr = ch
        elif ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                return text[m.end() - 1:i + 1]
        i += 1
    raise SystemExit(f"{name} 닫는 괄호 없음")


words = slice_array(src, "WORDS")

mark = "/* ---------- ✨ 오늘의 단어 : 틀린 단어 섞기 (2026-12-01) ---------- */"
i = src.index(mark)
j = src.index("function renderStages(){", i)
mix_code = src[i:j]

shuffle_marker = "function shuffle("
a = src.index(shuffle_marker)
b = src.index("\n}\n", a) + 3
shuffle_code = src[a:b]

ctx = quickjs.Context()
ctx.eval("var WORDS = " + words + ";")
ctx.eval(shuffle_code)
ctx.eval("var wrong = {}; var missMap = {};")
ctx.eval("var TODAY_WORD_DEF = {day: 0};")
ctx.eval("for(var i=0;i<WORDS.length;i++){ if(WORDS[i].d>TODAY_WORD_DEF.day) TODAY_WORD_DEF.day=WORDS[i].d; }")
ctx.eval(mix_code)

fails = []


def names(js):
    return json.loads(ctx.eval("JSON.stringify(%s.map(function(w){return w.w;}))" % js))


today = names("todaySplit().base")
print(f"오늘(Day {ctx.eval('TODAY_WORD_DEF.day')}) 단어: {len(today)}개 — {', '.join(today)}")
if len(today) != 15:
    fails.append(f"오늘 단어가 15개가 아님: {len(today)}개")

# ① 틀린 이력 0 → 오늘 단어만
ctx.eval("missMap={}; wrong={};")
mix = names("mixTodayWithReview()")
print(f"① 오답 이력 없음 → {len(mix)}문제")
if len(mix) != 15 or sorted(mix) != sorted(today):
    fails.append(f"이력 0인데 오늘 단어 15개만 나오지 않음: {len(mix)}")

# ② 이력 있는 단어 6개 → 3~5개가 섞여 15~20문제
ctx.eval(
    "missMap={}; wrong={};"
    + "".join(
        f"missMap['{w}']={n};"
        for w, n in [("submit", 3), ("notify", 1), ("budget", 2), ("thorough", 1), ("recruit", 2),
                     ("dedicate", 1), ("assess", 2), ("conference", 1), ("reserve", 1), ("purchase", 2)]
    )
)
seen_rev, sizes = set(), []
for _ in range(5):
    mix = names("mixTodayWithReview()")
    sizes.append(len(mix))
    extra = [w for w in mix if w not in today]
    seen_rev.update(extra)
    if not (15 + 0 <= len(mix) <= 20):
        fails.append(f"문제 수가 15~20 밖: {len(mix)}")
    if len(set(extra)) != len(extra):
        fails.append("복습 단어가 한 라운드에 중복 출제됨")
    if mix and mix[0] not in today:
        fails.append("맨 첫 문제가 복습 단어 (오늘 단어로 시작해야 함)")
    if len(extra) < 3 or len(extra) > 5:
        fails.append(f"섞인 복습 단어가 3~5개가 아님: {len(extra)}")
    idx = [k for k, w in enumerate(mix) if w not in today]
    for x, y in zip(idx, idx[1:]):
        if y - x == 1:
            fails.append(f"복습 단어가 붙어서 나옴 (위치 {x},{y})")
    # 오늘 단어 15개는 모두 들어 있어야 함
    if sorted([w for w in mix if w in today]) != sorted(today):
        fails.append("오늘 단어가 빠짐")
print(f"② 오답 이력 10개 → 라운드 크기 {sizes} · 5회에서 뽑힌 복습 단어 {sorted(seen_rev)}")
if len(set(sizes)) == 1:
    fails.append(f"라운드 크기가 매번 같은 {sizes[0]}로만 나옴 (3~5개 사이에서 달라져야 함)")
print(f"③ 카드 표시 '오답 N개 섞기' → {ctx.eval('reviewMixCount()')}")

if fails:
    print("\n❌ 실패:")
    for f in fails:
        print(" -", f)
    raise SystemExit(1)
print("\n✅ 오늘의 단어 오답 섞기 테스트 통과")
