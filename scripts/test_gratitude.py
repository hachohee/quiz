#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🙏 감사일기 로직 검사 (node 없이 quickjs + esprima)

hotcho_modes.js 안의 감사일기 블록만 떼어 가짜 localStorage·DOM 위에서 돌려 봅니다.
  1) hotcho_modes.js · index.html 인라인 스크립트 문법
  2) 연속 기록(스트릭) · 누적 일수
  3) 저장: 이 폰(hotcho_gratitude_v1)에 먼저 · 서버 대기 줄에 날짜가 쌓이는지
  4) 1개만 적어도 저장 / 완전히 비우면 저장 안 함
  5) 최근 기록 HTML(날짜·번호·내용) · 2번을 비우면 1·3번이 그대로 1·3으로 나오는지
  6) 서버가 없을 때(404) 배지가 '📱 기기 저장'인지
"""
import json
import re
import sys

import esprima
import quickjs

JS = "hotcho_modes.js"
HTML = "index.html"
src = open(JS, encoding="utf-8").read()

errors = []


def check(cond, msg):
    if cond:
        print("  ✓ " + msg)
    else:
        errors.append(msg)
        print("  ✗ " + msg)


# ---------------------------------------------------------------- 1) 문법
print("[1] 문법 검사")
try:
    ctx_parse = quickjs.Context()
    ctx_parse.eval("var __check = (function(){\n" + src + "\n});")
    print("  ✓ hotcho_modes.js (quickjs 파싱)")
except Exception as e:  # noqa: BLE001
    errors.append("hotcho_modes.js 파싱 실패: %s" % e)
    print("  ✗ hotcho_modes.js:", str(e)[:200])

try:
    # esprima 4 는 \p{L} 유니코드 속성 이스케이프를 모른다(기존 코드에 이미 있음) → 잠시 가려서 본다
    masked = src.replace(r"\p{L}", "A-Za-z").replace(r"\p{N}", "0-9")
    esprima.parseScript(masked)
    print("  ✓ hotcho_modes.js (esprima)")
except Exception as e:  # noqa: BLE001
    errors.append("esprima 실패: %s" % e)
    print("  ✗ esprima:", e)

try:
    html = open(HTML, encoding="utf-8").read()
    for i, body in enumerate(re.findall(r"<script(?![^>]*src=)[^>]*>([\s\S]*?)</script>", html)):
        esprima.parseScript(body)
    print("  ✓ index.html 인라인 스크립트")
except Exception as e:  # noqa: BLE001
    errors.append("index.html 스크립트 문법: %s" % e)
    print("  ✗ index.html:", str(e)[:200])

for needle in ["id=\"hcHSec-gratitude\"", "data-act=\"gr-save\"", "id=\"hcGrSync\"", "id=\"hcGrList\""]:
    check(needle in src, "index 화면 조각 존재: " + needle)
check("menuBtn('home', 'gratitude'" in src, "🏠 행복핫초 메뉴에 감사일기 버튼")
check("'events', 'kids', 'money', 'fridge', 'gratitude'" in src, "HOME_SECS 에 gratitude 등록")

# ---------------------------------------------------------------- 감사일기 블록만 떼어 내기
START = "/* ============================================================ 🙏 감사일기 (v61) */"
END = "/* ------------------------------------------------------------ 뼈대 그리기 */"
i = src.find(START)
j = src.find(END, i)
if i < 0 or j < 0:
    sys.exit("감사일기 블록을 찾지 못했어요 (START=%s END=%s)" % (i, j))
block = src[i:j]

STUB = r"""
var K = { gratitude: 'hotcho_gratitude_v1' };
var LS = {};
var localStorage = {
  getItem: function (k) { return (LS[k] == null) ? null : LS[k]; },
  setItem: function (k, v) { LS[k] = String(v); },
  removeItem: function (k) { delete LS[k]; },
  key: function (n) { return Object.keys(LS)[n]; },
  get length() { return Object.keys(LS).length; }
};
function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
var FIXED_TODAY = '2026-12-02';
function kstToday() { return FIXED_TODAY; }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function dayAdd(iso, n) {
  var p = String(iso).split('-');
  var d = new Date(+p[0], (+p[1]) - 1, (+p[2]) + n);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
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
function mk(id) { EL[id] = { value: '', textContent: '', innerHTML: '', className: '', title: '' }; return EL[id]; }
function grSave() { save(K.gratitude, S.gratitude); }
var document = { activeElement: null };
var S = { gratitude: { entries: {}, queue: [], syncedAt: '', draft: null } };
var SB_URL = 'https://example.supabase.co';
var SB_KEY = 'test-key';
var SB_READY = true;
var FETCH_CALLS = [];
function fetch(url, opts) {
  FETCH_CALLS.push({ url: url, opts: opts });
  return Promise.resolve({ ok: false, status: 404, json: function () { return Promise.resolve([]); } });
}
"""

ctx = quickjs.Context()
ctx.eval(STUB)
ctx.eval(block)

for eid in ["hcGrSync", "hcGrHint", "hcGrDate", "hcGrWeek", "hcGrBadges", "hcGrList", "hcGrCnt", "hcGr1", "hcGr2", "hcGr3"]:
    ctx.eval("mk('%s')" % eid)


def js(expr):
    return ctx.eval(expr)


def flush():
    """quickjs 의 마이크로태스크(Promise .then)를 끝까지 돌린다"""
    for _ in range(50):
        if not ctx.execute_pending_job():
            break


# ---------------------------------------------------------------- 2) 스트릭
print("[2] 연속 기록 · 누적")
ctx.eval("""
S.gratitude.entries = {
  '2026-11-29': { items: ['a', '', ''], updated_at: '' },
  '2026-11-30': { items: ['a', 'b', ''], updated_at: '' },
  '2026-12-01': { items: ['a', 'b', 'c'], updated_at: '' },
  '2026-12-02': { items: ['', '', ''], updated_at: '' },
  '2026-12-04': { items: ['미래', '', ''], updated_at: '' }
};
""")
check(js("grStreak()") == 3, "오늘 아직 안 썼으면 어제까지 연속 3일(11/29~12/1)")
check(js("grDates().length") == 4, "빈 날(12/2)은 누적 일수에서 빠짐 (11/29~12/1, 12/4 = 4일)")
check(js("grFilled(S.gratitude.entries['2026-12-01'].items)") == 3, "세 줄 다 찬 날 = 3")
check(js("grDayLabel('2026-12-02')") == "12/2 (수)", "오늘 날짜 라벨 = 12/2 (수)")
check(js("grDayLabel('2025-12-31')") == "2025.12.31 (수)", "해가 바뀐 날은 연도를 붙임")
check(js("grWeekName('2026-12-02')") == "수요일", "헤더 요일 = 수요일")

# ---------------------------------------------------------------- 3) 저장
print("[3] 저장 — 이 폰 먼저 · 서버 대기 줄")
js("EL.hcGr1.value='찬우가 먼저 안아 줬다'; EL.hcGr2.value='  '; EL.hcGr3.value='창가의 오후 햇살';")
js("grSaveToday()")
flush()
saved = json.loads(js("localStorage.getItem('hotcho_gratitude_v1')"))
check(saved["entries"]["2026-12-02"]["items"][0] == "찬우가 먼저 안아 줬다", "localStorage(hotcho_gratitude_v1)에 첫 줄 저장")
check(saved["entries"]["2026-12-02"]["items"][1] == "", "공백만 있는 줄은 빈 줄로 저장")
check(saved["entries"]["2026-12-02"]["items"][2] == "창가의 오후 햇살", "세 번째 줄 저장(1·3처럼 건너뛴 번호 유지)")
check(saved["queue"] == ["2026-12-02"], "서버 대기 줄(queue)에 오늘 날짜가 들어감")
check("draft" not in saved or saved.get("draft") is None, "저장 뒤 초안은 지워짐")
check(js("grStreak()") == 4, "오늘 저장하면 연속 4일")
check(js("TOASTS[TOASTS.length-1]") == "2줄 저장했어 — 한 줄 더 채우면 더 좋아 🙏", "2줄 저장 안내 문구")
check(js("EL.hcGrSync.textContent") == "📱 기기 저장", "서버 404 → 배지 '📱 기기 저장'")
check(js("SB_READY") == False, "404 를 만나면 다시 두드리지 않음(SB_READY=false)")
check(js("EL.hcGrHint.hidden") == False and "supabase_gratitude.sql" in js("EL.hcGrHint.textContent"), "표가 없으면 버튼 밑에 SQL 한 번 실행 안내")
check(js("FETCH_CALLS.length") >= 1, "서버로 한 번은 올려 봄")

# ---------------------------------------------------------------- 4) 빈 저장 막기
print("[4] 빈 저장")
before = js("JSON.stringify(S.gratitude.entries['2026-12-02'].items)")
js("EL.hcGr1.value=''; EL.hcGr2.value=''; EL.hcGr3.value='   '; grSaveToday();")
check(js("JSON.stringify(S.gratitude.entries['2026-12-02'].items)") == before, "아무것도 안 적으면 기존 기록을 지우지 않음")
check(js("TOASTS[TOASTS.length-1]").startswith("한 줄이라도"), "빈 저장 안내 문구")

# ---------------------------------------------------------------- 5) 최근 기록 리스트
print("[5] 최근 감사일기 리스트")
js("grRender()")
html = js("EL.hcGrList.innerHTML")
check("12/2 (수)" in html, "리스트에 오늘 날짜")
check("12/1 (화)" in html and "11/30 (월)" in html, "리스트에 지난 날짜")
check("<span class=\"n\">1</span>" in html and "<span class=\"n\">3</span>" in html, "1·3번 번호 그대로")
check("찬우가 먼저 안아 줬다" in html, "리스트에 오늘 적은 글")
check("hc-gr-row today" in html, "오늘 줄은 today 표시")
badges = js("EL.hcGrBadges.innerHTML")
check("연속 4일" in badges and "누적 5일" in badges, "배지에 연속 4일 · 누적 5일")
check(js("EL.hcGrDate.textContent") == "2026-12-02", "헤더에 오늘 날짜(YYYY-MM-DD)")

# ---------------------------------------------------------------- 6) 초안(draft) 복원
print("[6] 저장 전 초안")
js("S.gratitude.draft = { date: '2026-12-02', items: ['쓰다 만 글', '', ''] }; grFill();")
check(js("EL.hcGr1.value") == "쓰다 만 글", "탭을 옮겼다 와도 쓰던 글이 남아 있음")
js("S.gratitude.draft = { date: '2026-12-01', items: ['어제 초안', '', ''] }; grFill();")
check(js("EL.hcGr1.value") == "찬우가 먼저 안아 줬다", "어제 초안은 오늘 칸에 끌어오지 않음")

# ---------------------------------------------------------------- 7) 서버가 정상일 때
print("[7] 서버 정상일 때")
js("""fetch = function (url, opts) {
  FETCH_CALLS.push({ url: url, opts: opts });
  return Promise.resolve({ ok: true, status: 201, json: function () { return Promise.resolve([]); } });
};""")
js("SB_READY = true; S.gratitude.queue = ['2026-12-02']; grFlush();")
flush()
check(js("S.gratitude.queue.length") == 0, "올라가면 서버 대기 줄이 비워짐")
check(js("EL.hcGrSync.textContent") == "☁️ 노션 연동 완료", "배지 = ☁️ 노션 연동 완료")
check(js("S.gratitude.syncedAt.length") > 0, "마지막 연동 시각 기록")
body = json.loads(json.loads(js("JSON.stringify(FETCH_CALLS[FETCH_CALLS.length-1].opts.body)")))  # opts.body 는 이미 JSON 글자
check(body[0]["entry_date"] == "2026-12-02", "서버로 보내는 열쇠(entry_date) = 오늘")
check(body[0]["items"] == ["찬우가 먼저 안아 줬다", "", "창가의 오후 햇살"], "서버로 보내는 items = 세 줄 그대로")
check("on_conflict=entry_date" in js("FETCH_CALLS[FETCH_CALLS.length-1].url"), "같은 날 다시 저장하면 덮어쓰는 upsert 주소")
check(js("EL.hcGrHint.hidden") == True, "연동이 끝나면 안내 줄은 사라짐")

print()
if errors:
    print("❌ 실패 %d건" % len(errors))
    sys.exit(1)
print("✅ 감사일기 로직 검사 전부 통과")
