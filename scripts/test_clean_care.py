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
var S = { clean: { dinner: { date: '', time: '' }, checks: {}, sub: 'diary', care: { start: '2026-12-07', startBy: 'user', days: {} } } };
function cleanSave() { save(K.clean, S.clean); }
function renderCleanNow() {} function renderCleanFast() {} function renderCleanChecks() {}
"""

ctx = quickjs.Context()
ctx.eval(STUB)
ctx.eval(block)
for eid in ["hcCareGrid", "hcCareDay", "hcCareSub", "hcCareSeason", "hcCareBar", "hcCareCnt", "hcCareMsg",
            "hcCareAroma", "hcCareBody", "hcCareRoutine", "hcCareAromaCnt", "hcCareBodyCnt",
            "hcCareRoutineCnt", "hcCareMemo", "hcCareMemoAt", "hcCareHist", "hcCareStart",
            "hcMealWrap", "hcMealCnt", "hcMealNext",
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

print("[6] 시작일 기본값 · 시작 전 안내")
check(js("CARE_START_DEF") == "2026-12-12", "기본 시작일은 2026-12-12 (준비기 1일차)")
check("if (!c.care.start) { c.care.start = '2026-12-12';" in src, "앱을 처음 열 때도 12/12가 시작일")
js("var __keep = S.clean.care; S.clean.care = {}")
check(js("careStore().start") == "2026-12-12", "처음 열면 12/12가 시작일")
check(js("careStore().startBy") == "default", "기본값으로 시작")
js("S.clean.care = { start: '2026-12-07' }")
check(js("careStore().start") == "2026-12-12", "v83 기본값(처음 연 날)은 12/12로 옮김")
js("S.clean.care = { start: '2026-12-10', startBy: 'default', days: {} }")
check(js("careStore().start") == "2026-12-12", "v84 기본값(12/10)도 12/12로 옮김")
js("S.clean.care = { start: '2026-12-11', startBy: 'default', days: {} }")
check(js("careStore().start") == "2026-12-12", "v87 기본값(12/11)도 12/12로 옮김")
js("S.clean.care = { start: '2026-12-10', startBy: 'user', days: {} }")
check(js("careStore().start") == "2026-12-10", "사람이 고른 12/10은 그대로 둠")
js("S.clean.care = { start: '2026-12-20' }")
check(js("careStore().start") == "2026-12-20", "직접 고른 시작일은 그대로 둠")
js("S.clean.care = { start: '2026-12-12', startBy: 'default', days: {} }; FIXED_TODAY = '2026-12-07'; renderCare()")
check(js("careDayNo()") == -4, "12/12 이전은 1일차 아래")
check("12/12" in js("EL.hcCareDay.innerHTML") and "D-5" in js("EL.hcCareDay.innerHTML"),
      "머리에 '12/12(토) 시작 · D-5'")
check("부터 1일차야" in js("EL.hcCareMsg.textContent"), "시작 전엔 시작일을 다독여 안내")
check(" future" in js("EL.hcCareGrid.innerHTML") and " today" not in js("EL.hcCareGrid.innerHTML"),
      "시작 전엔 오늘 칸이 없고 21칸 모두 남은 날")
js("S.clean.care = __keep; FIXED_TODAY = '2026-12-07'; renderCare()")

print("[6-2] 케어 일지 시즌2 창 (2/22~3/14) · 시즌1 기록 보관")
js("var __keep2 = S.clean.care; S.clean.care = { days: {} }")
js("S.clean.care.days['2026-12-20'] = { c: {}, memo: '' };")
for k in ["aroma_am", "aroma_noon", "aroma_night", "bridge", "catcow", "bp", "breath", "r_warm", "r_water", "r_foot"]:
    js("S.clean.care.days['2026-12-20'].c['%s'] = true" % k)
js("FIXED_TODAY = '2027-01-08'; renderCare()")
check(js("careWindow().n") == 2, "1/8부터 케어 일지는 시즌2 창")
check(js("careDayIso(1)") == "2027-02-22" and js("careDayIso(21)") == "2027-03-14", "시즌2 창 1일차 2/22 · 21일차 3/14")
check(js("careDayNo()") == -44, "1/8은 시즌2 시작 45일 전(D-45)")
check("2/22" in js("EL.hcCareDay.innerHTML") and "D-45" in js("EL.hcCareDay.innerHTML"), "머리에 2/22 시작 · D-45")
check("시즌2" in js("EL.hcCareSeason.textContent") and "시즌1 기록 1일 보관" in js("EL.hcCareSeason.textContent"),
      "시즌 줄: 시즌2 창 · 시즌1 기록 1일 보관")
check(" future" in js("EL.hcCareGrid.innerHTML") and " today" not in js("EL.hcCareGrid.innerHTML"),
      "시즌2 시작 전에는 21칸 모두 남은 날")
check(js("careCount('2026-12-20')") == 10, "시즌1 기록은 그대로 남아 있음")
js("FIXED_TODAY = '2027-02-22'; renderCare()")
check(js("careDayNo()") == 1 and "<b>1</b>" in js("EL.hcCareDay.innerHTML"), "2/22은 시즌2 Day 1")
check(" today" in js("EL.hcCareGrid.innerHTML"), "2/22에는 첫 칸이 오늘")
js("FIXED_TODAY = '2027-03-14'; renderCare()")
check(js("careDayNo()") == 21, "3/14은 시즌2 Day 21")
js("FIXED_TODAY = '2027-03-15'; renderCare()")
check("완주" in js("EL.hcCareDay.innerHTML"), "3/15부터는 시즌2 완주 표시")
check("시즌2 케어 21일 완주" in js("EL.hcCareSeason.textContent"), "시즌2 완주 한 줄")
js("FIXED_TODAY = '2027-01-07'; renderCare()")
check(js("careWindow().n") == 1 and js("careDayIso(1)") == "2026-12-12", "1/7까지는 시즌1 창 그대로")
js("S.clean.care = __keep2; FIXED_TODAY = '2026-12-07'; renderCare()")

print("[7] 오늘의 추천 식단 (아침 · 점심 · 저녁)")
check(js("CLP_START") == "2026-12-12", "프로그램 기준일 12/12 (준비기 1일차)")
check(js("CLP_PREP.length") == 2, "준비기는 2일")
check(js("CLP_CLEANSE_FROM") == "2026-12-14" and js("CLP_CLEANSE_TO") == "2027-01-03", "클렌즈 12/14~1/3")
check(js("CLP_SMOOTHIE.length") == 7 and js("CLP_SOUP.length") == 8 and js("CLP_LUNCH.length") == 21,
      "아침 7 · 저녁 8 · 점심 21개")
h = js("mealHTML('2026-12-07')")
check("시작 전" in h and "닭가슴살 샐러드" in h, "12/7은 시작 전 · 가볍게")
h = js("mealHTML('2026-12-08')")
check("워밍업" in h and "연어" in h, "12/8 워밍업 연어 덮밥")
h = js("mealHTML('2026-12-09')")
check("오리" in h, "12/9 워밍업 오리 볶음")
h = js("mealHTML('2026-12-10')")
check("쿠우쿠우 예외" in h and "자유식" in h and "시금치 나물" in h and "후무스" in h,
      "12/10 점심 쿠우쿠우 예외 · 아침/저녁은 가볍게")
check("data-act=\"meal-swap\"" not in h, "12/10은 다른 메뉴 돌리기 없음(예외 하루)")
h = js("mealHTML('2026-12-11')")
check("시작 전" in h and "12/12(토) 준비기 1일차부터 시작" in h, "12/11은 시작 전(준비기 전날)")
h = js("mealHTML('2026-12-12')")
check("준비기 1일차 (2일 중)" in h and "결혼식" in h and "알배추" in h,
      "12/12 준비기 1일차 · 점심 결혼식 뷔페 · 저녁 병아리콩 후무스")
check("멸치 볶음밥" not in h, "12/12 점심은 notes.md 최신본으로")
h = js("mealHTML('2026-12-13')")
check("준비기 2일차 (2일 중)" in h and "닭가슴살 알배추" in h and "오리" in h,
      "12/13 준비기 2일차(마지막 고형식)")
h = js("mealHTML('2026-12-14')")
check("클렌즈 1일차" in h, "12/14 클렌즈 1일차")
check(h.count("data-meal-chk=") == 3, "아침·점심·저녁 체크박스 3개")
check(h.count("액상") >= 2 and "고형식" in h, "아침·저녁 액상 · 점심 고형식")
h = js("mealHTML('2026-12-15')")
check("클렌즈 2일차" in h and "약속" in h and "빼고" in h, "12/15는 점심 액상 · 저녁 고형식(약속)")
check("순서를 바꿔요" in h, "12/15 안내 문구")
h = js("mealHTML('2026-12-20')")
check("클렌즈 7일차" in h and "점심" in h, "클렌즈 7일차")
h = js("mealHTML('2027-01-03')")
check("클렌즈 21일차" in h, "1/3 클렌즈 21일차")
h = js("mealHTML('2027-01-04')")
check("재도입 1일차" in h and "달걀" in h, "1/4 재도입 1일차 · 달걀")
check("data-meal-chk=" in h, "재도입일도 체크는 그대로")
js("careMealToggle('am', false)")
h = js("mealHTML('2027-01-07')")
check("재도입 4일차" in h and "카페인" in h, "1/7 재도입 4일차 · 카페인(마지막)")
h = js("mealHTML('2027-01-08')")
check("시즌2 준비 전" in h and "2/22" in h and "data-meal-chk=" not in h,
      "1/8~2/19은 시즌2 준비 전 카드(2/22 1일차 안내 + 일정)")
check("2027-02-22" in h and "2027-03-14" in h and "2027-03-18" in h, "준비 전 카드에 시즌2 날짜")
check("시즌1 이력" in h and "2026-12-14" in h, "시즌1 이력 표시")
h = js("mealHTML('2027-02-20')")
check("시즌2 장보기 · 준비일" in h and "data-meal-chk=" in h, "2/20(토) 시즌2 장보기·준비일")
h = js("mealHTML('2027-02-22')")
check("시즌2 클렌즈 1일차" in h, "2/22(월) 시즌2 클렌즈 1일차")
h = js("mealHTML('2027-03-14')")
check("시즌2 클렌즈 21일차" in h and "data-meal-chk=" in h, "3/14(일) 시즌2 클렌즈 21일차")
h = js("mealHTML('2027-03-15')")
check("시즌2 재도입 1일차" in h and "달걀" in h, "3/15(월) 시즌2 재도입 1일차 · 달걀")
h = js("mealHTML('2027-03-18')")
check("시즌2 재도입 4일차" in h and "카페인" in h and "출국" not in h, "3/18(목) 시즌2 재도입 4일차 · 카페인")
h = js("mealHTML('2027-03-19')")
check("시즌2 클린 여정 마침" in h and "data-meal-chk=" not in h, "3/19 이후는 시즌2 마침 카드")
check(js("CLP_S2_PREP") == "2027-02-20" and js("CLP_S2_CLEANSE_FROM") == "2027-02-22"
      and js("CLP_S2_CLEANSE_TO") == "2027-03-14" and js("CLP_S2_REINTRO_TO") == "2027-03-18",
      "시즌2 날짜 상수: 2/20 · 2/22~3/14 · 3/15~3/18")
check(js("careDiff(CLP_S2_CLEANSE_FROM, CLP_S2_CLEANSE_TO)") == 20, "시즌2 클렌즈 21일")
check(js("careDiff(CLP_S2_REINTRO_FROM, CLP_S2_REINTRO_TO)") == 3, "시즌2 재도입 4일")
sch = js("clpSeasonHTML()")
for word in ["2027-02-20", "2027-02-22", "2027-03-14", "2027-03-15", "2027-03-18",
             "장보기 · 준비일", "21일 클렌즈", "재도입 4일", "시즌2 완주", "시즌1 이력"]:
    check(word in sch, "시즌 일정 카드: " + word)
js("FIXED_TODAY = '2027-01-08'")
sch = js("clpSeasonHTML()")
check("시즌2 D-45" in sch, "1/8에는 시즌2 D-45")
js("FIXED_TODAY = '2027-02-22'")
sch = js("clpSeasonHTML()")
check("시즌2 클렌즈 1일차 (21일 중)" in sch and "hc-cl2-sz-row today" in sch, "2/22에는 클렌즈 1일차가 오늘")
js("FIXED_TODAY = '2026-12-07'")

# 클린 기간(12/07~1/03) 메뉴에는 제외 식품이 한 번도 안 나온다
alltext = js("""(function () {
  var out = [], d = '2026-12-07', ks = ['am', 'noon', 'pm'];
  while (d <= '2027-01-03') {
    if (d !== '2026-12-15') {
      var p = clpPlan(d, 0);
      if (p.meals) for (var i = 0; i < 3; i++) { var it = p.meals[ks[i]]; if (it) out.push(it.t + ' ' + it.d); }
    }
    d = dayAdd(d, 1);
  }
  return out.join(' | ');
})()""")
check(len(alltext) > 1500, "클린 기간 메뉴 전체를 모음")
for bad in ["우유", "치즈", "버터", "요거트", "달걀", "계란", "밀가루", "글루텐", "귀리", "보리", "호밀",
            "설탕", "물엿", "꿀", "커피", "돼지", "소고기", "토마토", "감자", "가지", "고추", "피망",
            "파프리카", "바나나", "포도", "딸기", "귤", "오렌지", "두부", "콩기름", "새우", "오징어"]:
    check(bad not in alltext, "클린 메뉴에 없는 재료: " + bad)
for good in ["국간장", "들기름", "현미", "단호박", "닭가슴살", "연어"]:
    check(good in alltext, "클린 메뉴에 쓰는 재료: " + good)

print("[8] 다른 메뉴 · 끼니 체크 저장")
js("FIXED_TODAY = '2026-12-13'")
a = js("mealHTML(kstToday())")
js("careMealSwap()")
b = js("mealHTML(kstToday())")
check(a != b, "🔄 다른 메뉴를 누르면 메뉴가 바뀜")
check("돌렸어요" in js("EL.hcMealWrap.innerHTML") or "번 레시피" in js("EL.hcMealWrap.innerHTML"),
      "바꿨다는 한 줄")
saved = json.loads(js("localStorage.getItem('hotcho_clean_v1')"))
check(saved["care"]["days"]["2026-12-13"]["off"] == 1, "돌린 횟수 날짜별 저장")
check(js("mealHTML(kstToday())") == b, "다시 그려도 바뀐 메뉴 유지")
js("careMealToggle('am', true)")
check(">1/3<" in js("EL.hcMealWrap.innerHTML"), "먹은 끼니 1/3")
check("hc-meal-row done" in js("EL.hcMealWrap.innerHTML"), "먹은 끼니는 done 표시")
saved = json.loads(js("localStorage.getItem('hotcho_clean_v1')"))
check(saved["care"]["days"]["2026-12-13"]["meal"]["am"] is True, "끼니 체크 저장")
check(js("careCount('2026-12-13')") == 0, "끼니 체크는 케어 10개 개수에 안 섞임")
js("careMealToggle('noon', true); careMealToggle('pm', true)")
check(">3/3<" in js("EL.hcMealWrap.innerHTML"), "세 끼 다 챙기면 3/3")
check("세 끼 다 챙겼어" in js("TOASTS.join('|')"), "세 끼 다 챙기면 다독이는 알림")
js("careMealToggle('am', false); careMealToggle('noon', false); careMealToggle('pm', false)")
js("careMealNext()")
check("hc-meal-next" in js("EL.hcMealWrap.innerHTML"), "내일 식단 미리보기 펼침")
check("12/14" in js("EL.hcMealWrap.innerHTML") and "클렌즈 1일차" in js("EL.hcMealWrap.innerHTML"),
      "미리보기는 내일(12/14) 클렌즈 1일차 메뉴")
js("careMealNext()")
check("hc-meal-next" not in js("EL.hcMealWrap.innerHTML"), "한 번 더 누르면 접힘")
js("FIXED_TODAY = '2026-12-07'")

print("[9] 공개 화면 — 개인정보·약물 정보 없음")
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
