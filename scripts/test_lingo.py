#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🦉 핫초링고 · 🇬🇧 영어 허브 점검

  python3 scripts/test_lingo.py

· 똑똑핫초 홈 → `🇬🇧 영어 한 칸에 모아`(#btnEnglish) 한 칸으로 모였는지
· 그 안에 4코너(핫초링고·토익 4과목·영어 라디오·전화영어)가 다 있는지
· 핫초링고(lingo.js·lingo.css)의 화면 요소·저장 키·색·손맛이 살아 있는지
· 오프라인 캐시(sw.js SHELL)와 버전(APP_VER · ?v= · CACHE)이 서로 맞는지
· (node 가 있으면) 문제 내용 검사 test_lingo_content.js 도 함께 실행
"""
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ok = 0
bad = []


def read(name):
    with open(os.path.join(ROOT, name), encoding="utf-8") as f:
        return f.read()


def check(cond, msg):
    global ok
    if cond:
        ok += 1
    else:
        bad.append(msg)


html = read("index.html")
js = read("lingo.js")
css = read("lingo.css")
sw = read("sw.js")

# ---------------------------------------------------------------- 1) 홈 → 영어 한 칸
home = html[html.find('<section id="screen-home"'):html.find('<section id="screen-english"')]
check('id="btnEnglish"' in home, "홈에 영어 허브 진입 카드(#btnEnglish)가 없음")
check('data-eng="open"' in home, "영어 허브 진입 카드에 data-eng 가 없음")
check('id="engHomeSub"' in home, "홈 카드에 핫초링고 진도 한 줄(#engHomeSub)이 없음")
check('id="btnPhone"' not in home, "홈에 전화영어 카드가 아직 남아 있음(허브로 옮겨야 함)")
check('id="btnWrong"' not in home, "홈에 오답 복습 버튼이 아직 남아 있음(토익 칸으로 옮겨야 함)")
check('data-lingo="open"' not in home, "홈에 핫초링고가 직접 붙어 있음(영어 허브 안이어야 함)")
check('id="btnRoom"' in home and 'id="btnDocs"' in home and 'id="btnRadio"' in home,
      "홈의 공부방·다시보기·라디오 카드가 사라짐")

# ---------------------------------------------------------------- 2) 영어 허브 화면
hub = html[html.find('<section id="screen-english"'):html.find('<section id="screen-lingo"')]
check('id="screen-english"' in html, "영어 허브 화면(#screen-english)이 없음")
for label, needle in (
    ("핫초링고 코너", 'data-lingo="open"'),
    ("토익 코너", 'id="engCats"'),
    ("오답 복습", 'id="btnWrong"'),
    ("영어 라디오", 'data-radio="en"'),
    ("전화영어", 'id="btnPhone"'),
    ("오늘의 단어", 'id="engHero"'),
):
    check(needle in hub, "영어 허브에 %s 가 없음" % label)
check('id="wrongCount"' in hub, "영어 허브 오답 복습에 문제 수(#wrongCount)가 없음")

# 기존 기능은 그대로
check('id="screen-radio"' in html and 'id="radioProgs"' in html and 'id="radioList"' in html,
      "라디오 화면·목록이 사라짐")
check('id="screen-phone"' in html and 'id="phoneBody"' in html and 'PHONE_TOPICS' in html,
      "전화영어 화면·주제가 사라짐")
check('href="pickle://call"' in html, "전화영어 바로 걸기(pickle://call)가 사라짐")
check('app.notion.com/p/431c701f951a81f18ecdc5e58cf8cfa4' in html, "전화영어 노션 오답노트 링크가 사라짐")
for cid in ("words", "grammar", "reading", "listening"):
    check('id:"%s"' % cid in html, "토익 과목 %s 가 사라짐" % cid)
check('EN_CAT_IDS=["words","grammar","reading","listening"]' in html, "영어 과목 목록(EN_CAT_IDS)이 없음")
check('"english","lingo"' in html, "SCREENS 에 english·lingo 가 없음")

# ---------------------------------------------------------------- 3) 핫초링고 화면·엔진
check('id="screen-lingo"' in html and 'id="lgRoot"' in html, "핫초링고 화면(#screen-lingo·#lgRoot)이 없음")
for eid in ("lgTopMap", "lgTopLesson", "lgMapView", "lgLessonView", "lgDoneView", "lgOutView",
            "lgFire", "lgGem", "lgHearts", "lgTrackIn", "lgHeartsL", "lgSheet", "lgQBody", "lgFb"):
    check('id="%s"' % eid in html, "핫초링고 요소 #%s 가 없음" % eid)
check('data-lg="close"' in html, "레슨 닫기(X) 단추가 없음")

check('var KEY = "hotcho_lingo_v1"' in js or "hotcho_lingo_v1" in js, "저장 키 hotcho_lingo_v1 이 없음")
check("hotcho_lingo_v1" in js, "저장 키(hotcho_lingo_v1)가 없음")
check("MAX_HEARTS = 5" in js, "하트 5개 상수가 없음")
check("recordMicro" not in js, "미사용 함수명")
check("SpeechRecognition" in js or "webkitSpeechRecognition" in js, "말하기 인식(SpeechRecognition)이 없음")
check("지금은 말할 수 없어요" in js, "말하기 '지금은 말할 수 없어요' 통과 버튼이 없음")
check("0.68" in js, "거북이(느리게) 속도 0.68 이 없음")
check("navigator.vibrate" in js, "정답·오답 진동(navigator.vibrate)이 없음")
check("AudioContext" in js, "정답·오답 효과음(AudioContext)이 없음")
check("hydrated" not in js, "미사용 상태명")
for t in ('t: "pick"', 't: "build"', 't: "type"', 't: "say"'):
    check(t in js, "문제 유형 %s 가 없음" % t)
for word in ("다낭", "호텔", "카페", "병원"):
    check(word in js, "유닛 주제 '%s' 가 없음" % word)
check("hotcho_lingo_v1" in js and "localStorage" in js, "핫초링고 진도가 이 폰에 저장되지 않음")
# 듀오링고의 실제 자산(이미지·음원·상표 로고)을 가져오지 않습니다
check(not re.search(r"(https?:)?//[^\s\"']*(duolingo|d1n7iqsz6ob2ad)", js, re.I), "외부 듀오링고 자산 주소가 들어 있음")
check("<img" not in js, "외부 이미지를 불러오지 않습니다(이모지·CSS 로만 그림)")

# ---------------------------------------------------------------- 4) 색·손맛
for color in ("#58cc02", "#58a700", "#1cb0f6", "#ddf4ff", "#84d8ff", "#ff4b4b", "#ff9600", "#ffc800", "#d7ffb8"):
    check(color in css, "핫초링고 색 %s 가 없음" % color)
check("translateY(3px)" in css, "누르면 3px 들어가는 손맛이 없음")
check("0 4px 0" in css, "버튼 아래 4px 입체 그림자가 없음")
for sel in (".lg-node", ".lg-pic", ".lg-tile", ".lg-fb", ".lg-done", ".lg-cd", ".lg-sheet", ".lg-bub"):
    check(sel in css, "핫초링고 CSS %s 가 없음" % sel)
check("transition:width.5s" in css.replace(" ", "").replace("\n", ""), "0.5초 진행 막대가 없음")

# ---------------------------------------------------------------- 5) 버전·캐시
# 버전 번호를 고정하지 않고 'APP_VER · ?v= · sw.js CACHE 가 서로 같은지'를 본다
# (v99 로 못 박아 두어 버전을 올릴 때마다 이 검사만 빨갛게 떴음 · 2026-12-12)
_mv = re.search(r'var APP_VER="(v\d+)"', html)
ver = _mv.group(1) if _mv else ""
vnum = ver.lstrip("v")
check(bool(ver), "APP_VER 없음")
check("hotcho_modes.js?v=" + vnum in html and "hotcho_modes.css?v=" + vnum in html,
      "hotcho_modes ?v=%s 아님" % vnum)
check("lingo.js?v=99" in html and "lingo.css?v=99" in html, "lingo.js·css ?v=99 아님")
check("toeic-bts-" + ver in sw, "sw.js 캐시가 %s 이 아님" % ver)
check("'./lingo.js'" in sw and "'./lingo.css'" in sw, "sw.js SHELL 에 lingo.js·css 가 없음")

# ---------------------------------------------------------------- 6) 문제 내용(node)
node = (os.environ.get("NODE_BIN") or shutil.which("node")
        or os.path.expanduser("~/.tools/node/bin/node") or "/workspace/.tools/node/bin/node")
if os.path.isfile(node) and os.access(node, os.X_OK):
    r = subprocess.run([node, os.path.join(ROOT, "scripts", "test_lingo_content.js")],
                       capture_output=True, text=True, timeout=120)
    print((r.stdout or "").strip())
    check(r.returncode == 0, "문제 내용 검사(test_lingo_content.js) 실패 — %s" % (r.stdout or r.stderr).strip().splitlines()[-1:])
else:
    print("   (node 가 없어 문제 내용 검사는 건너뜁니다)")

print("검사 %d개 통과" % ok)
if bad:
    print("\n❌ 문제 %d건" % len(bad))
    for b in bad:
        print("   ·", b)
    sys.exit(1)
print("✅ 영어 허브 · 핫초링고 검사 통과")
