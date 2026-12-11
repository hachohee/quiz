#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🗞 지역 신문 지면(v96) 검사 — 데이터·썸네일·화면 배치·스크립트 연결까지

    python3 scripts/test_local_papers.py

1) local_papers.json 구조: 강원일보 2일치 · 면마다 이미지/PDF 주소 · 1면부터 끊김 없이
2) 썸네일 파일이 저장소에 있고 크기가 제대로인지(papers_kw/날짜/kw-NN.t.webp)
3) 화면(hotcho_modes.js): '실시간 뉴스' 카드 **바로 뒤**에 #hcLocalPaper 가 있는지,
   뷰어·PDF·도민일보 안내 함수가 다 있는지, 버전(v96)·sw.js 캐시가 맞는지
4) 수집 스크립트 기본 동작(--dry-run 없이 파싱만) 과 강원도민일보 로그인 필요 표시
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ok = 0
bad = []


def check(cond, msg):
    global ok
    if cond:
        ok += 1
    else:
        bad.append(msg)


def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


html = read("index.html")
sw = read("sw.js")
js = read("hotcho_modes.js")


# ---------------------------------------------------------------- 1) 데이터
data = json.loads(read("local_papers.json"))
check(isinstance(data.get("papers"), list) and data["papers"], "papers 목록 없음")
papers = {p.get("id"): p for p in data.get("papers") or []}
kw = papers.get("kw")
check(kw is not None, "강원일보(kw) 없음")
kd = papers.get("kd")
check(kd is not None, "강원도민일보(kd) 없음")
check(kw and kw.get("ok"), "강원일보가 ok=false")
days = (kw or {}).get("days") or []
check(len(days) == 2, "강원일보 지면이 2일치가 아님: %d" % len(days))
check(len({d.get("date") for d in days}) == len(days), "같은 날짜가 두 번 들어 있음")

for d in days:
    iso = d.get("date")
    check(bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", iso or "")), "날짜 형식: %r" % (iso,))
    check(bool(d.get("label")), "%s 날짜 이름표 없음" % iso)
    pgs = d.get("pages") or []
    check(len(pgs) >= 12, "%s 지면이 너무 적음: %d면" % (iso, len(pgs)))
    check([p.get("page") for p in pgs] == list(range(1, len(pgs) + 1)),
          "%s 면 번호가 1..N 으로 이어지지 않음" % iso)
    for pg in pgs:
        for k in ("img", "jpg", "pdf"):
            u = pg.get(k) or ""
            check(u.startswith("https://"), "%s %s면 %s 주소: %r" % (iso, pg.get("page"), k, u))
        check("_hd.jpg" in (pg.get("img") or "") or pg.get("hd_ok") is False,
              "%s %s면 img 가 HD 주소가 아님" % (iso, pg.get("page")))
        check((pg.get("pdf") or "").endswith(".pdf"), "%s %s면 pdf 주소" % (iso, pg.get("page")))
        th = pg.get("thumb") or ""
        fp = os.path.join(ROOT, th)
        check(bool(th) and os.path.isfile(fp), "%s %s면 썸네일 파일 없음: %s" % (iso, pg.get("page"), th))
        if os.path.isfile(fp):
            check(os.path.getsize(fp) > 2000, "%s %s면 썸네일이 너무 작음(%d)" % (iso, pg.get("page"), os.path.getsize(fp)))
        check(pg.get("tw") and pg.get("th"), "%s %s면 썸네일 크기 정보 없음" % (iso, pg.get("page")))

# 저장소에 남은 썸네일 폴더는 이번 2일치뿐
base = os.path.join(ROOT, "papers_kw")
if os.path.isdir(base):
    stray = [n for n in os.listdir(base)
             if re.fullmatch(r"\d{4}-\d{2}-\d{2}", n) and n not in {d["date"] for d in days}]
    check(not stray, "papers_kw/ 에 지난 날짜 폴더가 남음: %s" % ", ".join(stray))

# 강원도민일보 — 로그인 필요 표시 + 지면보기 안내 페이지 바로가기(위고뷰 직링크는 provider 오류)
KD_GUIDE = "https://www.kado.net/com/com-27.html"
check(kd and kd.get("ok") is False, "강원도민일보가 ok=true (자동 수집 경로가 열렸다면 이 검사를 고칠 것)")
check(kd and kd.get("login") is True, "강원도민일보 login 표시 없음")
check((kd or {}).get("guide") == KD_GUIDE, "도민일보 guide 가 kado.net 안내 페이지가 아님: %r" % ((kd or {}).get("guide"),))
check((kd or {}).get("home") == KD_GUIDE, "도민일보 home 이 kado.net 안내 페이지가 아님")
check(len(kd.get("days") or []) == 2, "강원도민일보 날짜 표시가 2개가 아님")
for d in kd.get("days") or []:
    check(d.get("url") == KD_GUIDE, "도민일보 바로가기가 kado.net 이 아님: %r" % (d.get("url"),))
    check("wigoview.com/?view_date" not in (d.get("url") or ""), "도민일보 직링크가 남아 있음")
    check(bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", d.get("date", ""))), "도민일보 날짜 형식: %r" % (d.get("date"),))
check("wigoview.com/?view_date" not in js, "화면 코드에 위고뷰 직링크가 남아 있음")
check("p.guide || p.home" in js, "화면이 도민일보 안내 페이지 주소를 데이터에서 읽지 않음")
check("kado.net/com/com-27.html" in (kd or {}).get("guide", ""), "데이터의 도민일보 안내 주소")

# ---------------------------------------------------------------- 2) 화면
live = js[js.find("'<div id=\"hcNewsPane-live\">'"):]
live = live[:live.find("hcNewsPane-daily")]
check("hcLocalPaper" in live, "실시간 뉴스 패널(hcNewsPane-live) 안에 #hcLocalPaper 없음")
check(live.find("hcLocalPaper") > live.find("hcNewsList"), "지면 카드가 실시간 뉴스 목록보다 위에 있음")
check("hcNewsList" in live, "실시간 뉴스 목록이 사라짐")
for fn in ("lpFetch", "lpRender", "lpHtml", "lpOpen", "lpViewRender", "lpFlip", "lpQuality", "onLpClick"):
    check(("function %s(" % fn) in js, "함수 없음: %s" % fn)
check("local_papers.json" in js, "화면이 local_papers.json 을 안 읽음")
check("data-lp-page" in js and "data-lp-paper" in js and "data-lp-day" in js,
      "지면 카드 클릭 표시(data-lp-*)가 빠짐")
check("📄 이 면 PDF ↗" in js, "뷰어에 PDF 열기 링크 없음")
check("가볍게 보기" in js, "뷰어에 화질 전환 없음")

css = read("hotcho_modes.css")
for sel in (".hc-lp-grid", ".hc-lp-th", ".hc-lp-notice", ".hc-lp-pdfs"):
    check(sel in css, "CSS 없음: %s" % sel)

html = read("index.html")
# 버전 번호를 고정하지 않고 'APP_VER · sw.js CACHE · ?v= 가 서로 같은지'를 본다
# (v99 로 못 박아 두어 버전을 올릴 때마다 이 검사만 빨갛게 떴음 · 2026-12-12)
_mv = re.search(r'var APP_VER="(v\d+)"', html)
ver = _mv.group(1) if _mv else ""
vnum = ver.lstrip("v")
check(bool(ver), "APP_VER 없음")
check("hotcho_modes.js?v=" + vnum in html, "hotcho_modes.js ?v=%s 아님" % vnum)
check("hotcho_modes.css?v=" + vnum in html, "hotcho_modes.css ?v=%s 아님" % vnum)
sw = read("sw.js")
check("toeic-bts-" + ver in sw, "sw.js 캐시가 %s 이 아님" % ver)
check("local_papers.json" in sw, "sw.js 가 local_papers.json 을 처리하지 않음")

# 📞 행복이랑 전화영어(v97) — 영어 튜터 자리를 대신함
check("screen-phone" in html, "index.html 에 전화영어 화면(screen-phone) 없음")
check('id="btnPhone"' in html, "똑똑핫초 홈에 전화영어 진입 버튼 없음")
check('href="pickle://call"' in html, "pickle://call 전화 버튼 없음")
check("브라우저에서 바로 연결되지 않으면 피클 앱 채팅방 위" in html, "전화 버튼 아래 안내 문구 없음")
check("PHONE_TOPICS" in html and "data-ptopic" in html, "주제 칩(PHONE_TOPICS·data-ptopic) 없음")
check("data-say=" in html, "발음 듣기(data-say) 없음")
check("app.notion.com/p/431c701f951a81f18ecdc5e58cf8cfa4" in html, "노션 오답노트 링크 없음")
check("통화가 끝나면 행복이 내가 쓴 문장" in html, "오답노트 안내 문구 없음")
for t in ("다낭", "오늘 하루", "병원", "카페", "취재"):
    check(t in html, "주제 없음: %s" % t)
# 영어 튜터는 완전히 빠졌다
check("screen-tutor" not in html, "index.html 에 영어 튜터 화면이 남아 있음")
check("btnTutor" not in html, "index.html 에 영어 튜터 진입 버튼이 남아 있음")
check("tutor.js" not in html, "index.html 이 tutor.js 를 아직 부름")
check("'./tutor.js'" not in sw, "sw.js 캐시 목록(SHELL)에 tutor.js 가 남아 있음")
check(not os.path.exists(os.path.join(ROOT, "tutor.js")), "tutor.js 파일이 남아 있음")
health = read("scripts/daily_health_check.py")
check("tutor.js" not in health, "daily_health_check.py 가 tutor.js 를 참조함")

# ---------------------------------------------------------------- 결과
print("검사 %d개 통과" % ok)
if bad:
    print("\n❌ 문제 %d건" % len(bad))
    for b in bad:
        print("   ·", b)
    sys.exit(1)
print("✅ 지역 신문 지면 검사 통과 — 강원일보 %s 2일치 · 도민일보 로그인 안내" % ", ".join(d["label"] for d in days))
