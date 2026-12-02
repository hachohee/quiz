#!/usr/bin/env python3
"""BTS 잡기 목소리/효과음 자리 검사 (v67).

index.html 에서 BTS_MEMBERS·BTS_SFX·playBtsVoice·preloadBtsVoice 를 그대로 떼어 내
quickjs(브라우저 없이)에서 돌려, 슬롯마다

  - 실제 육성 mp3 를 부르는지 (?v=67 주소)
  - 아니면 Web Audio 효과음(btsSfxPlay)으로 가는지
  - 화면 말풍선 문구가 그 자리에 맞는 문구인지

를 확인한다. 실패하면 exit 1.
"""
import json
import re
import sys

import quickjs

HTML = sys.argv[1] if len(sys.argv) > 1 else "index.html"
src = open(HTML, encoding="utf-8").read()

# --- 살릴 육성 17자리 / 효과음 11자리 (v67 확정 목록) ---
KEEP = {
    "rm/catch", "rm/cheer1", "rm/cheer2",
    "jin/catch", "jin/cheer1", "jin/cheer2", "jin/oops",
    "suga/catch", "suga/cheer1", "suga/cheer2", "suga/oops",
    "jhope/oops",
    "jimin/catch",
    "v/catch",
    "jungkook/catch", "jungkook/cheer1", "jungkook/oops",
}
SFX = {
    "rm/oops",
    "jhope/catch", "jhope/cheer1", "jhope/cheer2",
    "jimin/cheer1", "jimin/cheer2", "jimin/oops",
    "v/cheer1", "v/cheer2", "v/oops",
    "jungkook/cheer2",
}
# v66 에서 지적받은 '상황에 안 맞는' 문장 — v67 화면에 다시 나오면 안 됨
BAD_TEXT = ["딸기 케이크", "어제 너무 재밌었어요", "하루 만에 잃어버려서",
            "그래서 큰일이에요", "다시 왔네요", "너무 감사합니다",
            "너무 마음에 들어요", "뭔가 좀 홀가분해요", "근데 어제",
            "요즘 제일 좋아하는 노래", "생일 축하를 되게", "제가 원하는 멜로디"]


def extract_array(name):
    m = re.search(r"var %s = \[" % name, src)
    if not m:
        raise SystemExit(f"{name} 배열을 찾을 수 없음")
    i = m.end() - 1
    depth = 0
    instr = None
    while i < len(src):
        ch = src[i]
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
                return src[m.end() - 1:i + 1]
        i += 1
    raise SystemExit(f"{name}: 닫는 괄호 없음")


start = src.index("var BTS_KIND=")
end = src.index("/* 도감에서 멤버 사진을 누르면")
voice_block = src[start:end]

ctx = quickjs.Context()
harness = """
var soundOn = true, speechOK = false;
var played = [], sfxed = [], made = [], pool = {};
function byId(list,id){ for(var i=0;i<list.length;i++){ if(list[i].id===id) return list[i]; } return null; }
function btsSfxPlay(kind){ sfxed.push(kind); }
function Audio(url){ this.url=url; made.push(url); }
Audio.prototype.play=function(){ played.push(this.url); return {then:function(){},catch:function(){}}; };
Audio.prototype.pause=function(){};
function record(){ played=[]; sfxed=[]; made=[]; btsPool={}; }
"""
ctx.eval(harness)
ctx.eval("var BTS_MEMBERS = %s;" % extract_array("BTS_MEMBERS"))
ctx.eval(voice_block)

errors = []

member_ids = json.loads(ctx.eval("JSON.stringify(BTS_MEMBERS.map(function(m){return m.id;}))"))
texts = json.loads(ctx.eval(
    "JSON.stringify(BTS_MEMBERS.map(function(m){return {id:m.id,n:m.n,cheer:m.cheer,oops:m.oops,catch:m.catch};}))"
))
by_id = {t["id"]: t for t in texts}

kinds = ["cheer1", "cheer2", "oops", "catch"]
kinds = ["cheer1", "cheer2", "oops", "catch"]

# 1) 슬롯 분류가 확정 목록과 같은지
mapped = json.loads(ctx.eval("JSON.stringify(BTS_SFX)"))
if set(mapped) != SFX:
    errors.append("BTS_SFX 목록이 확정 11자리와 다름: 빠짐 %s / 더 있음 %s"
                  % (sorted(SFX - set(mapped)), sorted(set(mapped) - SFX)))
if len(member_ids) != 7:
    errors.append("멤버가 7명이 아님: %d" % len(member_ids))

# 2) 슬롯마다 실제로 무엇이 나가는지
for mid in member_ids:
    for kind in kinds:
        key = mid + "/" + kind
        ctx.eval("record(); playBtsVoice(%r, %r);" % (mid, kind))
        played = json.loads(ctx.eval("JSON.stringify(played)"))
        sfxed = json.loads(ctx.eval("JSON.stringify(sfxed)"))
        if key in SFX:
            if played:
                errors.append(f"{key}: 효과음 자리인데 mp3 재생 {played}")
            if len(sfxed) != 1:
                errors.append(f"{key}: 효과음이 {len(sfxed)}번 울림")
            else:
                want = {"cheer1": "cheer", "cheer2": "cheer", "oops": "oops", "catch": "catch"}[kind]
                if sfxed[0] != want:
                    errors.append(f"{key}: 효과음 종류 {sfxed[0]} (기대 {want})")
        elif key in KEEP:
            if sfxed:
                errors.append(f"{key}: 육성 자리인데 효과음 {sfxed}")
            want_url = f"./audio/bts/{mid}_{kind}.mp3?v=67"
            if played != [want_url]:
                errors.append(f"{key}: 재생 주소 {played} (기대 {want_url})")
        else:
            errors.append(f"{key}: 어느 목록에도 없음")

# 3) 효과음 자리의 말풍선 문구가 자연스러운 새 문구인지
for key in sorted(SFX):
    mid, kind = key.split("/")
    t = by_id[mid]
    line = t["catch"] if kind == "catch" else (t["oops"] if kind == "oops" else t["cheer"][0 if kind == "cheer1" else 1])
    if not line or not line.strip():
        errors.append(f"{key}: 말풍선 문구가 비어 있음")
    for bad in BAD_TEXT:
        if bad in line:
            errors.append(f"{key}: 옛 어색한 문장이 남음 → '{line}'")

# 4) 살린 육성 자리의 대사와 mp3 대사(manifest)가 어긋나지 않는지
try:
    man = json.load(open("audio/bts/manifest.json", encoding="utf-8"))
    mtext = {}
    for c in man.get("clips", []):
        mtext[c["id"] + "/" + c["kind"]] = c.get("text", "")
    for key in sorted(KEEP):
        mid, kind = key.split("/")
        t = by_id[mid]
        line = t["catch"] if kind == "catch" else (t["oops"] if kind == "oops" else t["cheer"][0 if kind == "cheer1" else 1])
        if mtext.get(key) and line.strip() != mtext[key].strip():
            errors.append(f"{key}: 화면 '{line}' ≠ 클립 대사 '{mtext[key]}'")
except FileNotFoundError:
    errors.append("audio/bts/manifest.json 없음")

# 5) 한 배틀에서 미리 받는 파일 수 = 육성 자리만
total_pre = 0
for mid in member_ids:
    ctx.eval("record(); preloadBtsVoice(%r);" % mid)
    pre = json.loads(ctx.eval("JSON.stringify(made)"))
    for url in pre:
        k = url.split("/")[-1].split(".mp3")[0]
        if k in SFX:
            errors.append(f"preload 가 효과음 자리 mp3 를 받음: {url}")
    total_pre += len(pre)
if total_pre != len(KEEP):
    errors.append(f"미리 받는 클립 {total_pre}개 (육성 자리 {len(KEEP)}개여야 함)")

print(f"멤버 {len(member_ids)}명 · 육성 {len(KEEP)}자리 · 효과음 {len(SFX)}자리")
for t in texts:
    print("  %-4s 응원 %s | 오답 %s | 포획 %s" % (t["n"], " / ".join(t["cheer"]), t["oops"], t["catch"]))

if errors:
    print("\n❌ 문제 발견")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print("\n✅ BTS 목소리/효과음 자리 검사 통과")
