#!/usr/bin/env python3
"""BTS 잡기 목소리 자리 검사 (v68).

index.html 에서 BTS_MEMBERS·BTS_VOICE·btsVoicePick·playBtsVoice·preloadBtsVoice·deckVoice 를
그대로 떼어 내 quickjs(브라우저 없이)에서 돌려, 28자리 전부가

  - 실제 육성 22개 중 하나를 내는지 (무음·효과음 자리 없음, ?v=68 주소)
  - 본인 클립이 있는 자리는 그 클립만, 빈 자리는 정해진 풀에서만 고르는지
  - 말풍선에 쓸 화자 이름·대사가 실제 재생 클립과 같은지
  - 미리 받는 파일이 22개 밖으로 새지 않는지
  - 도감 클릭이 7명 모두 본인 인사로 나가는지

를 확인한다. 실패하면 exit 1.
"""
import json
import re
import sys

import quickjs

HTML = sys.argv[1] if len(sys.argv) > 1 else "index.html"
src = open(HTML, encoding="utf-8").read()

# --- v68: 실제로 내는 육성 22자리 (2026-12-02 초희 님 모음 청취 최종 판정) ---
CLIPS = {
    "rm/catch", "rm/cheer1", "rm/cheer2",
    "jin/catch", "jin/cheer1", "jin/cheer2", "jin/oops",
    "suga/catch", "suga/cheer1", "suga/cheer2", "suga/oops",
    "jhope/catch", "jhope/cheer1", "jhope/cheer2", "jhope/oops",
    "jimin/catch", "jimin/oops",
    "v/catch",
    "jungkook/catch", "jungkook/cheer1", "jungkook/cheer2", "jungkook/oops",
}
CHEER_POOL = {
    "rm/cheer1", "rm/cheer2", "jin/cheer1", "jin/cheer2",
    "suga/cheer1", "suga/cheer2", "jhope/cheer1", "jhope/cheer2",
    "jungkook/cheer1", "jungkook/cheer2",
}
OOPS_POOL = {"jin/oops", "suga/oops", "jhope/oops", "jungkook/oops"}
# 본인 클립이 없어 돌려막는 6자리 → 후보 집합
FILL = {
    "rm/oops": OOPS_POOL,
    "jimin/cheer1": CHEER_POOL, "jimin/cheer2": CHEER_POOL,
    "v/cheer1": CHEER_POOL, "v/cheer2": CHEER_POOL,
    "v/oops": OOPS_POOL,
}
EXPLICIT = {}
KINDS = ["cheer1", "cheer2", "oops", "catch"]
# 앱에서 쓰지 않는 6개 클립의 대사 — 어떤 자리에서도 나오면 안 됨
BAD_TEXT = ["하루 만에 잃어버려서", "어제 너무 재밌었어요", "요즘 제일 좋아하는 노래",
            "생일 축하를 되게", "딸기 케이크", "제가 원하는 멜로디"]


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
end = src.index("/* 🔊 소리 상태")
voice_block = src[start:end]

ctx = quickjs.Context()
harness = """
var soundOn = true, speechOK = true;
var played = [], made = [], toasts = [], spoken = [];
function byId(list,id){ for(var i=0;i<list.length;i++){ if(list[i].id===id) return list[i]; } return null; }
function toast(s){ toasts.push(String(s)); }
function Audio(url){ this.url=url; made.push(url); this._fail=false; }
Audio.prototype.play=function(){ var self=this;
  if(self._fail){ return {then:function(){},catch:function(f){ f&&f(); }}; }
  played.push(self.url); return {then:function(){},catch:function(){}}; };
Audio.prototype.pause=function(){};
function SpeechSynthesisUtterance(text){ this.text=text; }
var window = { speechSynthesis: { cancel:function(){}, speak:function(u){ spoken.push(u.text); } } };
function refreshVoices(){ return []; }
function record(){ played=[]; made=[]; toasts=[]; spoken=[]; btsPool={}; }
function failNext(){ var a=btsPool; for(var k in a){ if(a[k]) a[k]._fail=true;
  if(a[k].url){ var m=new Audio(a[k].url); m._fail=true; a[k]=m; } } }
"""
ctx.eval(harness)
ctx.eval("var BTS_MEMBERS = %s;" % extract_array("BTS_MEMBERS"))
ctx.eval(voice_block)

errors = []

member_ids = json.loads(ctx.eval("JSON.stringify(BTS_MEMBERS.map(function(m){return m.id;}))"))
name_of = json.loads(ctx.eval(
    "JSON.stringify(BTS_MEMBERS.reduce(function(o,m){o[m.id]=m.n;return o;},{}))"
))

# 0) 무음·효과음 분기가 코드에 남아 있지 않은지
for bad in ("BTS_MUTE", "btsMuted", "btsSfxPlay"):
    if bad in src:
        errors.append(f"v67 무음 분기 흔적이 남음: {bad}")
if len(member_ids) != 7:
    errors.append("멤버가 7명이 아님: %d" % len(member_ids))
if "?v=68" not in src:
    errors.append("mp3 주소에 ?v=68 이 없음")

# 1) BTS_VOICE 가 28자리를 모두 덮고, 후보가 17개 밖으로 새지 않는지
voice_map = json.loads(ctx.eval(
    "JSON.stringify((function(){var o={};for(var k in BTS_VOICE){"
    "o[k]=BTS_VOICE[k].map(function(c){return c[0]+'/'+c[1];});}return o;})())"
))
all_slots = {mid + "/" + k for mid in member_ids for k in KINDS}
if set(voice_map) != all_slots:
    errors.append("BTS_VOICE 자리 불일치: 빠짐 %s / 더 있음 %s"
                  % (sorted(all_slots - set(voice_map)), sorted(set(voice_map) - all_slots)))
used = set()
for key, cands in voice_map.items():
    for c in cands:
        used.add(c)
        if c not in CLIPS:
            errors.append(f"{key}: 육성 17개 밖 클립 후보 {c}")
if used != CLIPS:
    errors.append("17개를 다 쓰지 않음: 빠짐 %s / 더 있음 %s"
                  % (sorted(CLIPS - used), sorted(used - CLIPS)))

# 2) 본인 자리·명시 자리·풀 자리 검증 (풀은 여러 번 돌려 모든 후보가 나오는지까지)
TRIALS = 400
for mid in member_ids:
    for kind in KINDS:
        key = mid + "/" + kind
        expect = {key} if key in CLIPS else EXPLICIT.get(key, FILL.get(key, set()))
        if not expect:
            errors.append(f"{key}: 기대 클립을 정할 수 없음")
            continue
        seen = set()
        for _ in range(TRIALS if key in FILL else 12):
            ctx.eval("record();")
            ctx.eval("var _p = playBtsVoice(%r, %r);" % (mid, kind))
            played = json.loads(ctx.eval("JSON.stringify(played)"))
            p = json.loads(ctx.eval("JSON.stringify(_p)"))
            if p is None:
                errors.append(f"{key}: 재생 정보가 없음")
                break
            clip = p["id"] + "/" + p["kind"]
            seen.add(clip)
            if clip not in expect:
                errors.append(f"{key}: 기대 {sorted(expect)} 밖 클립 {clip}")
            if p["slot"] != key:
                errors.append(f"{key}: slot 표기 {p['slot']}")
            if p["name"] != name_of.get(p["id"]):
                errors.append(f"{key}: 화자 이름 '{p['name']}' ≠ {name_of.get(p['id'])}")
            want = [f"./audio/bts/{p['id']}_{p['kind']}.mp3?v=68"]
            if played != want:
                errors.append(f"{key}: 재생 {played} (기대 {want})")
            if not p["text"]:
                errors.append(f"{key}: 말풍선 대사가 비어 있음")
            for bad in BAD_TEXT:
                if bad in (p["text"] or ""):
                    errors.append(f"{key}: 옛 어색한 문장이 남음 → '{p['text']}'")
        if key in FILL and seen != expect:
            errors.append(f"{key}: 풀 후보가 모두 나오지 않음: 안 나온 {sorted(expect - seen)}")

# 3) 화면 대사 = 실제 클립 대사 (manifest)
try:
    man = json.load(open("audio/bts/manifest.json", encoding="utf-8"))
    mtext = {c["id"] + "/" + c["kind"]: c.get("text", "") for c in man.get("clips", [])}
    mactive = {c["id"] + "/" + c["kind"] for c in man.get("clips", []) if c.get("active")}
    if mactive != CLIPS:
        errors.append("manifest active 22자리가 앱과 다름: 빠짐 %s / 더 있음 %s"
                      % (sorted(CLIPS - mactive), sorted(mactive - CLIPS)))
    for key, cands in voice_map.items():
        for c in cands:
            if mtext.get(c) is None:
                errors.append(f"{key}: manifest 에 {c} 대사 없음")
    for mid in member_ids:
        for kind in KINDS:
            ctx.eval("record(); var _p = playBtsVoice(%r, %r);" % (mid, kind))
            p = json.loads(ctx.eval("JSON.stringify(_p)"))
            if not p:
                continue
            clip = p["id"] + "/" + p["kind"]
            if mtext.get(clip) and p["text"].strip() != mtext[clip].strip():
                errors.append(f"{mid}/{kind}: 화면 '{p['text']}' ≠ 클립 대사 '{mtext[clip]}'")
except FileNotFoundError:
    errors.append("audio/bts/manifest.json 없음")

# 4) 미리 받기 — 17개 밖으로 새지 않고, 7명을 다 돌면 17개를 한 번씩 덮는지
pre_union = set()
for mid in member_ids:
    ctx.eval("record(); preloadBtsVoice(%r);" % mid)
    pre = json.loads(ctx.eval("JSON.stringify(made)"))
    mine = set()
    for url in pre:
        slot = url.split("/")[-1].split(".mp3")[0]
        mid2, kind2 = slot.split("_", 1)
        clip = mid2 + "/" + kind2
        if clip not in CLIPS:
            errors.append(f"preload 가 육성 22개 밖 파일을 받음: {url}")
        if not url.endswith("?v=68"):
            errors.append(f"preload 주소에 ?v=68 없음: {url}")
        if clip in mine:
            errors.append(f"preload 중복: {url}")
        mine.add(clip)
    pre_union |= mine
if pre_union != CLIPS:
    errors.append("preload 합집합이 22개가 아님: 빠짐 %s" % sorted(CLIPS - pre_union))

# 5) 소리 꺼짐 — 재생은 없지만 말풍선 정보는 그대로
ctx.eval("record(); soundOn=false; var _p = playBtsVoice('v','cheer1'); soundOn=true;")
p = json.loads(ctx.eval("JSON.stringify(_p)"))
played = json.loads(ctx.eval("JSON.stringify(played)"))
if played:
    errors.append(f"소리 꺼짐인데 재생됨: {played}")
if not p or not p.get("text"):
    errors.append("소리 꺼짐일 때 말풍선 정보가 없음")

# 6) 파일을 못 받으면 그 클립 주인의 음성으로 대체 (말풍선 대사 그대로)
ctx.eval("""
record();
var _origGet = btsGet;
btsGet = function(){ var a=new Audio('./audio/bts/jin_oops.mp3?v=68'); a._fail=true; return a; };
var _pf = playBtsVoice('jin','oops');
btsGet = _origGet;
""")
spoken = json.loads(ctx.eval("JSON.stringify(spoken)"))
want_text = (mtext.get("jin/oops") if "mtext" in dir() else "뭐야?")
if not spoken:
    errors.append("mp3 재생 실패 시 기기 음성 대체가 안 됨")
elif spoken[-1] != want_text:
    errors.append(f"대체 음성 대사 '{spoken[-1]}' ≠ 클립 대사 '{want_text}'")

# 7) 도감 클릭 — 제이홉은 cheer 풀, 나머지는 본인 catch
ctx.eval("var deck={}; for(var i=0;i<BTS_MEMBERS.length;i++) deck[BTS_MEMBERS[i].id]=Date.now();")
for mid in member_ids:
    for _ in range(4):
        ctx.eval("record(); deckVoice(%r);" % mid)
        played = json.loads(ctx.eval("JSON.stringify(played)"))
        toasts = json.loads(ctx.eval("JSON.stringify(toasts)"))
        if len(played) != 1:
            errors.append(f"도감 {mid}: 재생 {played}")
            break
        slot = played[0].split("/")[-1].split(".mp3")[0]
        if slot != mid + "_catch":
            errors.append(f"도감 {mid}: 본인 catch 가 아님 ({slot})")
        if toasts:
            errors.append(f"도감 {mid}: 본인 육성인데 안내 토스트가 뜸 {toasts}")

# 8) 버전 표기
if 'var APP_VER="v68"' not in src:
    errors.append("APP_VER 가 v68 이 아님")
sw = open("sw.js", encoding="utf-8").read()
if "toeic-bts-v68" not in sw:
    errors.append("sw.js CACHE 가 v68 이 아님")
if "hotcho_modes.js?v=68" not in src or "hotcho_modes.css?v=68" not in src:
    errors.append("hotcho_modes ?v=68 표기 누락")

print(f"멤버 {len(member_ids)}명 · 슬롯 {len(all_slots)}자리 · 실제 육성 {len(CLIPS)}개 · 돌려막기 {len(FILL)}자리 (무음 0)")
print("  cheer 풀 %d · oops 풀 %d · 돌려막는 자리 %d" % (len(CHEER_POOL), len(OOPS_POOL), len(FILL)))
for key in sorted(FILL):
    print("  %-13s → %s" % (key, ", ".join(sorted(FILL[key]))))

if errors:
    print("\n❌ 문제 발견")
    for e in dict.fromkeys(errors):
        print(" -", e)
    sys.exit(1)
print("\n✅ BTS 목소리 자리 검사 통과 (v68 · 본인 22 + 돌려막기 6)")
