#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🥗 클린 하루일정표 검사 (node 없이 quickjs)

hotcho_modes.js 안의 클린 블록만 떼어 가짜 localStorage·DOM 위에서 돌려 봅니다.
  1) 문법 + 화면 조각(탭·타임테이블·접시·체크·로드맵·안내문구)·CSS 존재
  2) 12시간 공복 계산 (19:00 완료 → 익일 07:00 · 남은 시간 · 완료)
  3) 데일리 체크 6가지 — 날짜별 저장·개수 표시
  4) '지금은 어느 칸' — 시각에 따라 기상/점심/공복
  python3 scripts/test_clean_plan.py
"""
import json
import sys

import esprima
import quickjs

JS = "hotcho_modes.js"
CSS = "hotcho_modes.css"
src = open(JS, encoding="utf-8").read()
css = open(CSS, encoding="utf-8").read()

errors = []


def check(cond, msg):
    if cond:
        print("  ✓ " + msg)
    else:
        errors.append(msg)
        print("  ✗ " + msg)


print("[1] 문법 · 화면 조각")
try:
    ctx_parse = quickjs.Context()
    ctx_parse.eval("var __check = (function(){\n" + src + "\n});")
    print("  ✓ hotcho_modes.js (quickjs 파싱)")
except Exception as e:  # noqa: BLE001
    errors.append("hotcho_modes.js 파싱 실패: %s" % e)
    print("  ✗ hotcho_modes.js:", str(e)[:200])
try:
    masked = src.replace(r"\p{L}", "A-Za-z").replace(r"\p{N}", "0-9")
    esprima.parseScript(masked)
    print("  ✓ hotcho_modes.js (esprima)")
except Exception as e:  # noqa: BLE001
    errors.append("esprima 실패: %s" % e)
    print("  ✗ esprima:", e)

for needle in ["id=\"hcHSec-clean\"", "data-act=\"cl-fridge\"", "id=\"hcClDinner\"",
               "id=\"hcClFastOut\"", "id=\"hcClChecks\"", "id=\"hcClNow\"", "id=\"hcClCnt\""]:
    check(needle in src, "화면 조각 존재: " + needle)
check("menuBtn('home', 'clean'" in src, "🏠 행복핫초 메뉴에 🥗 클린 하루 버튼")
check("'fridge', 'gratitude', 'clean'" in src, "HOME_SECS 에 clean 등록")
check("if (sec === 'clean') renderClean()" in src, "탭을 고르면 renderClean 실행")

START = "/* ------------------------------------------------------------ 🥗 클린 하루일정표 */"
END = "/* ------------------------------------------------------------ 뼈대 그리기 */"
i = src.find(START)
j = src.find(END, i)
if i < 0 or j < 0:
    sys.exit("클린 블록을 찾지 못했어요 (START=%s END=%s)" % (i, j))
block = src[i:j]

STUB = r"""
var K = { clean: 'hotcho_clean_v1' };
var LS = {};
var localStorage = {
  getItem: function (k) { return (LS[k] == null) ? null : LS[k]; },
  setItem: function (k, v) { LS[k] = String(v); },
  removeItem: function (k) { delete LS[k]; }
};
function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
var FIXED_TODAY = '2026-12-06';
function kstToday() { return FIXED_TODAY; }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function dayAdd(iso, n) {
  var p = String(iso).split('-');
  var d = new Date(Date.UTC(+p[0], (+p[1]) - 1, (+p[2]) + n));
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
}
function dayLabel(iso) {
  var p = String(iso || '').split('-');
  var dt = new Date(Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1));
  var w = ['일', '월', '화', '수', '목', '금', '토'][dt.getUTCDay()];
  return (+p[1] || 0) + '/' + (+p[2] || 0) + ' (' + w + ')';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
var TOASTS = [];
function toast(m) { TOASTS.push(m); }
var EL = {};
function $(id) { return EL[id] || null; }
function mk(id) { EL[id] = { value: '', textContent: '', innerHTML: '', className: '', title: '', hidden: false,
  classList: { toggle: function () {} }, querySelectorAll: function () { return []; } }; return EL[id]; }
var S = { clean: { dinner: { date: '', time: '' }, checks: {} } };
function cleanSave() { save(K.clean, S.clean); }
"""

ctx = quickjs.Context()
ctx.eval(STUB)
ctx.eval(block)
for eid in ["hcClNow", "hcClTl", "hcClDinner", "hcClFastOut", "hcClFastBadge", "hcClChecks", "hcClCnt"]:
    ctx.eval("mk('%s')" % eid)


def js(expr):
    return ctx.eval(expr)


def now_kst(y, mo, d, h, mi):
    """한국 시간 그 시각의 epoch(ms) 으로 Date.now 를 고정"""
    import datetime
    return int(datetime.datetime(y, mo, d, h, mi, tzinfo=datetime.timezone.utc).timestamp() * 1000) - 9 * 3600 * 1000


print("[2] 12시간 공복 계산")
js("renderCleanFast()")
check("아직 기록이 없어요" in js("EL.hcClFastOut.innerHTML"), "기록 없으면 안내 문구")
check(js("EL.hcClFastBadge.textContent") == "저녁 완료 → 다음 날 첫 끼", "배지는 기본 문구")

js("Date.now = function(){ return %d; };" % now_kst(2026, 12, 6, 20, 0))
js("clSaveDinner('19:00')")
out = js("EL.hcClFastOut.innerHTML")
check("07:00" in out and "첫 끼 가능" in out, "19:00 완료 → 익일 07:00 첫 끼 가능")
check("12/6 (일) 19:00 완료 기준" in out, "기준 날짜·시각 표시")
check("12시간 공복" in out, "12시간 공복 표시")
check("남은 공복 11시간 0분" in out, "지금(20:00)부터 남은 공복 11시간 0분")
check(js("EL.hcClFastBadge.textContent") == "11시간 0분 남음", "배지에 남은 시간")
saved = json.loads(js("localStorage.getItem('hotcho_clean_v1')"))
check(saved["dinner"]["time"] == "19:00" and saved["dinner"]["date"] == "2026-12-06", "저녁 시각이 이 폰에 저장")

js("Date.now = function(){ return %d; };" % now_kst(2026, 12, 7, 7, 30))
js("FIXED_TODAY = '2026-12-07'")
js("renderCleanFast()")
out = js("EL.hcClFastOut.innerHTML")
check("12시간 공복 완료" in out, "07:30 에는 공복 완료 표시")
check("오늘 <b>07:00</b>" in out, "익일이 되면 '오늘 07:00' 로 표시")
check("100.0%" in out, "진행 막대 100%")

js("Date.now = function(){ return %d; }; clSaveDinner('19:00');" % now_kst(2026, 12, 6, 18, 0))
check("아직 저녁 전" in js("EL.hcClFastOut.innerHTML") and js("EL.hcClFastBadge.textContent") == "아직 시작 전",
      "저녁 전에 넣어도 '아직 저녁 전' 으로 안내")

js("clSaveDinner('')")
check("아직 기록이 없어요" in js("EL.hcClFastOut.innerHTML"), "'지우기' 하면 기록 삭제")
js("FIXED_TODAY = '2026-12-06'")

print("[3] 데일리 체크 6가지")
js("renderCleanChecks()")
h = js("EL.hcClChecks.innerHTML")
check(h.count('data-cl-check=') == 6, "체크 상자 6개")
check(js("EL.hcClCnt.textContent") == "0/6", "처음엔 0/6")
js("clToggleCheck('water', true); clToggleCheck('yoga', true);")
check(js("EL.hcClCnt.textContent") == "2/6", "두 개 체크하면 2/6")
saved = json.loads(js("localStorage.getItem('hotcho_clean_v1')"))
check(saved["checks"]["2026-12-06"]["water"] is True and saved["checks"]["2026-12-06"]["yoga"] is True,
      "오늘 날짜 키로 저장")
js("clToggleCheck('water', false)")
check(js("EL.hcClCnt.textContent") == "1/6", "다시 풀면 1/6")
check(js("EL.hcClChecks.innerHTML").count('checked') == 1, "푼 체크는 체크 표시가 빠짐")

print("[4] 지금은 어느 칸")
check(js("clNowIdx(6*60)") == -1, "06:00 = 저녁 뒤 공복(칸 없음)")
check(js("clNowIdx(7*60+10)") == 0, "07:10 = 기상 · 공복 유지")
check(js("clNowIdx(12*60+40)") == 3, "12:40 = 점심 고형식")
check(js("clNowIdx(18*60+30)") == 5, "18:30 = 저녁 액상식")
js("Date.now = function(){ return %d; }; renderCleanNow();" % now_kst(2026, 12, 6, 4, 0))
check("지금은 · 공복 시간" in js("EL.hcClNow.innerHTML"), "새벽 4시 = 공복 시간 안내")
js("Date.now = function(){ return %d; }; renderCleanNow();" % now_kst(2026, 12, 6, 12, 40))
check("점심 — 고형식" in js("EL.hcClNow.innerHTML"), "12:40 = 점심 고형식 안내")

print("[5] 화면 내용 — 원문 문구")
c = js("cleanHTML()")
for word in ["기상 · 공복 유지", "아침 — 액상식 (스무디 / 수프)", "낮 활동 &amp; 수분", "점심 — 고형식 (자연식)",
             "식후 루틴", "저녁 — 액상식 (스무디 / 수프)", "12시간 공복 휴식",
             "채소 ½", "단백질 ¼", "통곡물 ¼", "착한 오일 1~2큰술",
             "신선한 채소 80% + 양질의 단백질 또는 건강한 지방 20%",
             "준비기", "클렌즈기", "재도입기",
             "안심 양념 상자", "국간장", "담당 전문의"]:
    check(word in c, "문구: " + word)
ch = js("EL.hcClChecks.innerHTML")
for word in ["수분 — 하루 1.5~2L 미온수를 수시로", "적정 포만감", "컨디션 중심", "수면 리듬"]:
    check(word in ch, "체크 항목: " + word)
check(c.count('data-act="cl-fridge"') == 1, "냉파(클린 모드) 이동 버튼 1개")
check("onclick" not in c.lower() and "<script" not in c.lower(), "인라인 스크립트 없음")

for cls in [".hc-cl2-tl", ".hc-cl2-step.now", ".hc-cl2-bar .veg", ".hc-cl2-prog", ".hc-cl2-food", ".hc-cl2-caution"]:
    check(cls in css, "CSS: " + cls)

print()
if errors:
    print("실패 %d건:" % len(errors))
    for e in errors:
        print("  -", e)
    sys.exit(1)
print("전부 통과 ✅")
