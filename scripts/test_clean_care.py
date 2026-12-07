#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🌿 21일 소마토·아로마 케어 일지 검사 (node 없이 quickjs)

hotcho_modes.js 안의 케어 블록만 떼어 가짜 localStorage·DOM 위에서 돌려 봅니다.
  1) 문법 + 화면 조각(두 칸 전환·도장판·롤온 3회·몸·호흡 4가지·루틴 3가지·메모)
  2) Day 계산(시작일 = 1일차) · 21칸 도장판 상태 · 오늘 개수
  3) 체크 저장/해제 — 날짜별 localStorage 저장
  4) 한 줄 메모 저장 · 최근 7일 · 시작일 바꾸기
  5) 공개 화면 개인정보 검사(이름·약·병원 등)
  python3 scripts/test_clean_care.py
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

for needle in ["id=\"hcClSub\"", "id=\"hcClPane-diary\"", "id=\"hcClPane-plan\"",
               "id=\"hcCareGrid\"", "id=\"hcCareAroma\"", "id=\"hcCareBody\"",
               "id=\"hcCareRoutine\"", "id=\"hcCareMemo\"", "id=\"hcCareHist\"",
               "id=\"hcCareStart\"", "data-cl-sub=\"diary\"", "data-cl-sub=\"plan\"",
               "data-act=\"care-memo\""]:
    check(needle in src, "화면 조각 존재: " + needle)
check("clSub(S.clean.sub || 'diary')" in src, "클린 탭을 열면 두 칸 상태를 반영")
check("if (sec === 'clean') renderClean()" in src, "탭을 고르면 renderClean 실행")
check("data-care-chk=" in src and "careToggle(cc, cb.checked)" in src, "케어 체크 → careToggle")
check("fid === 'hcCareMemo'" in src and "fid === 'hcCareStart'" in src, "메모·시작일 입력 연결")

START = "/* ------------------------------------------------------------ 🌿 21일 소마토·아로마 케어 일지 */"
END = "/* ------------------------------------------------------------ 뼈대 그리기 */"
i = src.find(START)
j = src.find(END, i)
if i < 0 or j < 0:
    sys.exit("케어 블록을 찾지 못했어요 (START=%s END=%s)" % (i, j))
block = src[i:j]
check("function careHTML" in block and "function renderCare" in block, "케어 블록 범위 확인")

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
var FIXED_TODAY = '2026-12-07';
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
function mk(id) {
  EL[id] = { value: '', textContent: '', innerHTML: '', className: '', title: '', hidden: false, style: {},
    classList: { toggle: function () {}, contains: function () { return false; } },
    querySelectorAll: function () { return []; } };
  return EL[id];
}
var document = { activeElement: null };
var S = { clean: { dinner: { date: '', time: '' }, checks: {}, sub: 'diary', care: { start: '2026-12-07', days: {} } } };
function cleanSave() { save(K.clean, S.clean); }
function renderCleanNow() {} function renderCleanFast() {} function renderCleanChecks() {}
"""

ctx = quickjs.Context()
ctx.eval(STUB)
ctx.eval(block)
for eid in ["hcCareGrid", "hcCareDay", "hcCareSub", "hcCareBar", "hcCareCnt", "hcCareMsg",
            "hcCareAroma", "hcCareBody", "hcCareRoutine", "hcCareAromaCnt", "hcCareBodyCnt",
            "hcCareRoutineCnt", "hcCareMemo", "hcCareMemoAt", "hcCareHist", "hcCareStart",
            "hcClSub", "hcClPane-diary", "hcClPane-plan"]:
    ctx.eval("mk('%s')" % eid)


def js(expr):
    return ctx.eval(expr)


print("[2] Day 계산 · 21칸")
check(js("CARE_TOTAL") == 10, "오늘 항목 10개(롤온 3 + 몸·호흡 4 + 루틴 3)")
check(js("CARE_KEYS.length") == 10, "CARE_KEYS 10개")
check(js("careDayNo()") == 1, "시작일 = Day 1")
check(js("careDayIso(1)") == "2026-12-07" and js("careDayIso(21)") == "2026-12-27", "1일차·21일차 날짜")
js("FIXED_TODAY = '2026-12-09'")
check(js("careDayNo()") == 3, "이틀 지나면 Day 3")
js("FIXED_TODAY = '2026-12-07'")
render = js("renderCare(), EL.hcCareGrid.innerHTML")
check(render.count('hc-care-st') == 21, "도장판 21칸")
check('<b>1</b>' in render and '<b>21</b>' in render, "1~21일차 번호")
check(" today" in render, "오늘 칸 표시")
check(render.count(" future") == 20, "남은 20칸은 '남은 날'")
check(js("EL.hcCareDay.innerHTML").find("<b>1</b>") >= 0, "머리에 Day 1 / 21")
check(js("EL.hcCareCnt.textContent") == "0/10", "처음엔 0/10")
check("아침 롤온 하나부터" in js("EL.hcCareMsg.textContent"), "비었을 때 다독이는 한 줄")

print("[3] 체크 저장")
h = js("EL.hcCareAroma.innerHTML")
check(h.count('data-care-chk=') == 3, "아로마 체크 3개")
for word in ["아침", "귀 뒤 · 목 뒤", "낮", "손목 · 명치", "밤", "발바닥 · 복부"]:
    check(word in h, "롤온 항목: " + word)
b = js("EL.hcCareBody.innerHTML")
check(b.count('data-care-chk=') == 4, "몸·호흡 4개")
for word in ["골반 앞뒤 움직임 &amp; 브릿지", "허리 힘 빼고 골반으로 버티기",
             "고양이-소 &amp; 척추 롤링", "등·어깨 긴장 풀기",
             "기립성 저혈압 예방", "앉았다 천천히 일어나기 + 수분·전해질",
             "내쉬는 호흡 길게", "4초 들이마시고 6초 내쉬기"]:
    check(word in b, "몸·호흡 항목: " + word)
r = js("EL.hcCareRoutine.innerHTML")
check(r.count('data-care-chk=') == 3, "루틴 3개")
for word in ["아침 따뜻한 물 한 잔", "낮 카페인 줄이고 물·차", "밤 족욕 &amp; 발바닥 롤온"]:
    check(word in r, "루틴 항목: " + word)

js("careToggle('aroma_am', true); careToggle('bridge', true); careToggle('r_warm', true);")
check(js("EL.hcCareCnt.textContent") == "3/10", "세 개 체크하면 3/10")
check(js("EL.hcCareAromaCnt.textContent") == "1/3", "아로마 1/3")
check(js("EL.hcCareBodyCnt.textContent") == "1/4", "몸·호흡 1/4")
check(js("EL.hcCareRoutineCnt.textContent") == "1/3", "루틴 1/3")
check(js("EL.hcCareBar.style.width") == "30%", "진행 막대 30%")
saved = json.loads(js("localStorage.getItem('hotcho_clean_v1')"))
check(saved["care"]["days"]["2026-12-07"]["c"]["aroma_am"] is True, "오늘 날짜 키로 저장")
check(saved["care"]["start"] == "2026-12-07", "시작일 저장")
check(" part" in js("EL.hcCareGrid.innerHTML"), "일부만 한 날은 '일부' 표시")
check(js("EL.hcCareSub.textContent").find("다 채운 날 0일") >= 0, "다 채운 날 0일")

js("careToggle('aroma_am', false)")
check(js("EL.hcCareCnt.textContent") == "2/10", "다시 풀면 2/10")

js("careToggle('aroma_am', true); careToggle('aroma_noon', true); careToggle('aroma_night', true);"
   "careToggle('catcow', true); careToggle('bp', true); careToggle('breath', true);"
   "careToggle('r_water', true); careToggle('r_foot', true);")
check(js("EL.hcCareCnt.textContent") == "10/10", "다 채우면 10/10")
check(" ok" in js("EL.hcCareGrid.innerHTML"), "다 채운 날은 🌿 도장")
check(js("EL.hcCareGrid.innerHTML").count("🌿") == 1, "🌿 도장 1칸")
check(js("EL.hcCareSub.textContent").find("다 채운 날 1일") >= 0, "다 채운 날 1일")
check("🌿 이 정도면 충분해" in js("TOASTS.join('|')"), "10개를 채우면 다독이는 알림")
check("더 잘하려고" in js("EL.hcCareMsg.textContent"), "10/10 한 줄")

print("[4] 한 줄 메모 · 최근 기록 · 시작일")
js("EL.hcCareMemo.value = '  아침엔 목이 뻣뻣했는데   롤온 뒤 조금 풀렸다  '")
js("careMemoSave(true)")
saved = json.loads(js("localStorage.getItem('hotcho_clean_v1')"))
check(saved["care"]["days"]["2026-12-07"]["memo"] == "아침엔 목이 뻣뻣했는데 롤온 뒤 조금 풀렸다", "앞뒤·겹친 공백 정리해 저장")
check(js("EL.hcCareMemoAt.textContent") == "저장됨 ✓", "저장 표시")
check("아침엔 목이 뻣뻣했는데" in js("EL.hcCareHist.innerHTML"), "최근 한 줄 목록")
js("EL.hcCareMemo.value = ''; careMemoSave(true)")
check(js("EL.hcCareMemoAt.textContent") == "이 폰에 저장", "비우면 표시가 돌아옴")
js("EL.hcCareMemo.value = '다시 남긴 한 줄'; careMemoSave(true)")

js("careSetStart('2026-12-05')")
check(js("careStore().start") == "2026-12-05", "시작일 변경")
check(js("careDayNo()") == 3, "시작일을 이틀 앞당기면 Day 3")
check(js("careCount('2026-12-07')") == 10, "기록은 그대로 남음")
check(js("careDayIso(1)") == "2026-12-05", "1일차 날짜도 따라감")
js("careSetStart('엉뚱한 값')")
check(js("careStore().start") == "2026-12-05", "날짜가 아닌 값은 무시")
check(js("careCompleteDays()") == 1, "21일 안에서 다 채운 날 1일")

js("FIXED_TODAY = '2027-01-15'; renderCare()")
check(js("careDayNo()") == 42, "시작일에서 42일 뒤")
check("완주" in js("EL.hcCareDay.innerHTML"), "21일을 넘기면 완주 표시")
check("21일을 다 채웠어" in js("EL.hcCareMsg.textContent"), "완주 뒤 한 줄")
js("FIXED_TODAY = '2026-12-07'; renderCare()")

print("[5] 두 칸 전환")
js("clSub('plan')")
check(js("EL['hcClPane-plan'].hidden") is False and js("EL['hcClPane-diary'].hidden") is True, "🥗 하루일정표 칸 보임")
check(js("S.clean.sub") == "plan", "고른 칸 저장")
js("clSub('diary')")
check(js("EL['hcClPane-diary'].hidden") is False and js("EL['hcClPane-plan'].hidden") is True, "🌿 케어 일지 칸 보임")
js("clSub('이상한 값')")
check(js("S.clean.sub") == "diary", "모르는 값은 케어 일지로")

print("[6] 공개 화면 — 개인정보·약물 정보 없음")
c = js("careHTML()")
for bad in ["비비아", "김은수", "은수", "하초희", "초희", "이동민", "찬우", "마운자로",
            "병원", "처방전", "사주", "오행", "한의", "복용 중인 약", "계좌", "010-"]:
    check(bad not in c, "들어가면 안 되는 말: " + bad)
for word in ["🌿 21일 소마토·아로마 케어 일지", "편백 · 네롤리 · 베티버", "호호바 10ml에 5%",
             "눈·점막·상처는 피하고, 개봉 후 3개월", "임신·수유", "담당 전문가"]:
    check(word in c, "화면 문구: " + word)
check("onclick" not in c.lower() and "<script" not in c.lower(), "인라인 스크립트 없음")

for cls in [".hc-cl2-pane[hidden]", ".hc-care-grid", ".hc-care-st.ok", ".hc-care-st.today",
            ".hc-care-legend", ".hc-care-chk .t i", ".hc-care-hrow"]:
    check(cls in css, "CSS: " + cls)

print()
if errors:
    print("실패 %d건:" % len(errors))
    for e in errors:
        print("  -", e)
    sys.exit(1)
print("전부 통과 ✅")
