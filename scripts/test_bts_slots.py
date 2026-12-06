#!/usr/bin/env python3
"""BTS 잡기 목소리 자리 검사.

index.html 에서 BTS_MEMBERS·BTS_VOICE·btsVoicePick·playBtsVoice·preloadBtsVoice·deckVoice 를
그대로 떼어 내 quickjs(브라우저 없이)에서 돌려, 28자리 전부가

  - 그 멤버 본인 클립 하나만 내는지 (돌려막기·무음·효과음 자리 없음, ?v=70 주소)
  - 말풍선에 쓸 화자 이름·대사가 실제 재생 클립과 같은지
  - 미리 받는 파일이 28개 밖으로 새지 않는지
  - 도감 클릭이 7명 모두 본인 인사로 나가는지

를 확인한다. 실패하면 exit 1.
"""
import json
import re
import sys

import quickjs

HTML = sys.argv[1] if len(sys.argv) > 1 else "index.html"
src = open(HTML, encoding="utf-8").read()

KINDS = ["cheer1", "cheer2", "oops", "catch"]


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
"""
ctx.eval(harness)
ctx.eval("var BTS_MEMBERS = %s;" % extract_array("BTS_MEMBERS"))
ctx.eval(voice_block)

errors = []

member_ids = json.loads(ctx.eval("JSON.stringify(BTS_MEMBERS.map(function(m){return m.id;}))"))
name_of = json.loads(ctx.eval(
    "JSON.stringify(BTS_MEMBERS.reduce(function(o,m){o[m.id]=m.n;return o;},{}))"
))
own_text = json.loads(ctx.eval(
    "JSON.stringify(BTS_MEMBERS.reduce(function(o,m){o[m.id]=m.v;return o;},{}))"
))

# 0) 무음·돌려막기 흔적이 코드에 남아 있지 않은지
for bad in ("BTS_MUTE", "btsMuted", "btsSfxPlay", "BTS_CHEER_POOL", "BTS_OOPS_POOL"):
    if bad in src:
        errors.append(f"v68 이전 흔적이 남음: {bad}")
if len(member_ids) != 7:
    errors.append("멤버가 7명이 아님: %d" % len(member_ids))
if "?v=70" not in src:
    errors.append("mp3 주소에 ?v=70 이 없음")

# 1) BTS_VOICE 가 28자리를 모두 덮고, 자리마다 정확히 본인 클립 하나인지
voice_map = json.loads(ctx.eval(
    "JSON.stringify((function(){var o={};for(var k in BTS_VOICE){"
    "o[k]=BTS_VOICE[k].map(function(c){return c[0]+'/'+c[1];});}return o;})())"
))
all_slots = {mid + "/" + k for mid in member_ids for k in KINDS}
if set(voice_map) != all_slots:
    errors.append("BTS_VOICE 자리 불일치: 빠짐 %s / 더 있음 %s"
                  % (sorted(all_slots - set(voice_map)), sorted(set(voice_map) - all_slots)))
for key, cands in voice_map.items():
    if cands != [key]:
        errors.append(f"{key}: 본인 클립 하나가 아님 → {cands}")

# 2) 자리마다 실제 재생이 본인 클립인지 (여러 번 돌려도 같아야 함)
for mid in member_ids:
    for kind in KINDS:
        key = mid + "/" + kind
        for _ in range(6):
            ctx.eval("record();")
            ctx.eval("var _p = playBtsVoice(%r, %r);" % (mid, kind))
            played = json.loads(ctx.eval("JSON.stringify(played)"))
            p = json.loads(ctx.eval("JSON.stringify(_p)"))
            if p is None:
                errors.append(f"{key}: 재생 정보가 없음")
                break
            clip = p["id"] + "/" + p["kind"]
            if clip != key:
                errors.append(f"{key}: 본인 클립이 아님 ({clip})")
            if p["slot"] != key:
                errors.append(f"{key}: slot 표기 {p['slot']}")
            if p["name"] != name_of.get(mid):
                errors.append(f"{key}: 화자 이름 '{p['name']}' ≠ {name_of.get(mid)}")
            want = [f"./audio/bts/{mid}_{kind}.mp3?v=70"]
            if played != want:
                errors.append(f"{key}: 재생 {played} (기대 {want})")
            if not p["text"]:
                errors.append(f"{key}: 말풍선 대사가 비어 있음")
            if p["text"] != (own_text.get(mid) or [None] * 4)[KINDS.index(kind)]:
                errors.append(f"{key}: 말풍선 '{p['text']}' ≠ BTS_MEMBERS 대사")

# 3) 화면 대사 = 실제 클립 대사 (manifest)
try:
    man = json.load(open("audio/bts/manifest.json", encoding="utf-8"))
    mtext = {c["id"] + "/" + c["kind"]: c.get("text", "") for c in man.get("clips", [])}
    mactive = {c["id"] + "/" + c["kind"] for c in man.get("clips", []) if c.get("active")}
    if mactive != all_slots:
        errors.append("manifest active 28자리가 앱과 다름: 빠짐 %s / 더 있음 %s"
                      % (sorted(all_slots - mactive), sorted(mactive - all_slots)))
    for key in all_slots:
        if mtext.get(key) is None:
            errors.append(f"manifest 에 {key} 대사 없음")
    for mid in member_ids:
        for kind in KINDS:
            key = mid + "/" + kind
            ctx.eval("record(); var _p = playBtsVoice(%r, %r);" % (mid, kind))
            p = json.loads(ctx.eval("JSON.stringify(_p)"))
            if not p:
                continue
            if mtext.get(key) and p["text"].strip() != mtext[key].strip():
                errors.append(f"{key}: 화면 '{p['text']}' ≠ 클립 대사 '{mtext[key]}'")
            if p["text"] != (own_text.get(mid) or [None] * 4)[KINDS.index(kind)]:
                errors.append(f"{key}: 화면 대사와 BTS_MEMBERS 불일치")
except FileNotFoundError:
    errors.append("audio/bts/manifest.json 없음")

# 4) 미리 받기 — 28개 밖으로 새지 않고, 7명을 다 돌면 28개를 한 번씩 덮는지
pre_union = set()
for mid in member_ids:
    ctx.eval("record(); preloadBtsVoice(%r);" % mid)
    pre = json.loads(ctx.eval("JSON.stringify(made)"))
    mine = set()
    for url in pre:
        slot = url.split("/")[-1].split(".mp3")[0]
        mid2, kind2 = slot.split("_", 1)
        clip = mid2 + "/" + kind2
        if clip not in all_slots:
            errors.append(f"preload 가 28자리 밖 파일을 받음: {url}")
        if not url.endswith("?v=70"):
            errors.append(f"preload 주소에 ?v=70 없음: {url}")
        if clip in mine:
            errors.append(f"preload 중복: {url}")
        mine.add(clip)
    pre_union |= mine
if pre_union != all_slots:
    errors.append("preload 합집합이 28개가 아님: 빠짐 %s" % sorted(all_slots - pre_union))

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
btsGet = function(){ var a=new Audio('./audio/bts/jin_oops.mp3?v=70'); a._fail=true; return a; };
var _pf = playBtsVoice('jin','oops');
btsGet = _origGet;
""")
spoken = json.loads(ctx.eval("JSON.stringify(spoken)"))
want_text = mtext.get("jin/oops") if "mtext" in dir() else "뭐야?"
if not spoken:
    errors.append("mp3 재생 실패 시 기기 음성 대체가 안 됨")
elif spoken[-1] != want_text:
    errors.append(f"대체 음성 대사 '{spoken[-1]}' ≠ 클립 대사 '{want_text}'")

# 7) 도감 클릭 — 7명 모두 본인 catch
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

# 8) 버전 표기 — 고정된 번호 대신 'APP_VER · sw.js CACHE · ?v= 가 서로 같은지'를 봄
#    (한때 v71 로 못 박아 두어 버전을 올릴 때마다 이 검사만 빨갛게 떴음 · 2026-12-06)
import re as _re

_m = _re.search(r'var APP_VER="(v\d+)"', src)
if not _m:
    errors.append("APP_VER 표기를 찾을 수 없음")
else:
    ver = _m.group(1)          # 예: v80
    vnum = ver.lstrip("v")
    sw = open("sw.js", encoding="utf-8").read()
    if ("toeic-bts-" + ver) not in sw:
        errors.append(f"sw.js CACHE 가 {ver} 와 다름")
    if f"hotcho_modes.js?v={vnum}" not in src or f"hotcho_modes.css?v={vnum}" not in src:
        errors.append(f"hotcho_modes ?v= 표기가 {ver} 와 다름")
    print(f"버전 표기 일치: {ver} (APP_VER · sw.js CACHE · hotcho_modes ?v=)")

print(f"멤버 {len(member_ids)}명 · 슬롯 {len(all_slots)}자리 · 전부 본인 육성 (돌려막기 0 · 무음 0)")

if errors:
    print("\n❌ 문제 발견")
    for e in dict.fromkeys(errors):
        print(" -", e)
    sys.exit(1)
print("\n✅ BTS 목소리 자리 검사 통과 (28/28 본인 육성 · 버전 표기 일치)")
