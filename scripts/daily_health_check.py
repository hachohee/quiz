#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""핫초홧팅(hachohee.github.io/quiz) 매일 무결성 점검.

이 저장소의 화면 3갈래(💼 뿌듯 · 🏠 행복 · 📚 똑똑)가 매일 아침 '오류 없이'
열리도록, 데이터·코드·자산·버전 네 가지를 한 번에 검사합니다.

  python3 scripts/daily_health_check.py            # 사람이 읽는 점검표
  python3 scripts/daily_health_check.py --quiet    # 문제만 출력
  python3 scripts/daily_health_check.py --check    # 스케줄용: 문제 있으면 exit 0, 깨끗하면 1
  python3 scripts/daily_health_check.py --fix      # 같은 기사 중복 카드만 자동 정리(백업 남김)
  python3 scripts/daily_health_check.py --json     # 결과를 JSON으로

종료 코드
  0  문제 없음(--check 모드에서는 '문제 있음')
  1  문제 있음(--check 모드에서는 '문제 없음')
  2  점검 자체가 실패(파일을 못 읽음 등)

검사 항목
  1) JSON 문법·필수 키·개수 일치
  2) 날짜 형식·정렬·요일 표기·최신성(자동 갱신이 멈추지 않았는지)
  3) 중복 카드(같은 원문 URL·거의 같은 제목) / 중복 id
  4) 학습 데이터(WORDS·GRAMMAR·READING·LISTEN·SENSE) — node 로 실제 평가
  5) JS 문법(node --check) — *.js + index.html 인라인 스크립트
  6) 캐시·버전 일치(sw.js CACHE ↔ index.html APP_VER ↔ ?v=)
  7) 자산(서비스워커 SHELL·멤버 사진·오디오) 존재
  8) HTML 중복 id·깨진 로컬 링크
  9) 링크 주소 형식(http/https)
 10) 📰 신문보기 지면 이미지 파일·썸네일(3일 밖 폴더가 쌓이지 않았는지)
"""
import argparse
import datetime as dt
import difflib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT_DIR = os.path.join(ROOT, "scripts")

KST = dt.timezone(dt.timedelta(hours=9))
NOW = dt.datetime.now(KST)

FAIL, WARN, INFO = "FAIL", "WARN", "INFO"
results = []          # (level, section, message)
fixed_notes = []      # --fix 로 고친 내용


def add(level, section, msg):
    results.append((level, section, msg))


def rel(p):
    return os.path.relpath(p, ROOT)


# ---------------------------------------------------------------- 유틸
def load_json(name):
    path = os.path.join(ROOT, name)
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f), None
    except FileNotFoundError:
        return None, "%s 파일이 없습니다" % name
    except json.JSONDecodeError as e:
        return None, "%s JSON 문법 오류 — %s (줄 %d)" % (name, e.msg, e.lineno)
    except Exception as e:                     # noqa: BLE001
        return None, "%s 읽기 실패 — %s" % (name, e)


def parse_kst(text):
    """'2026-12-03 18:05' · '2026-12-03T13:04:23+09:00' · '2026-12-03' → aware datetime"""
    if not isinstance(text, str) or not text.strip():
        return None
    s = re.sub(r"\s*KST$", "", text.strip()).replace("T", " ")
    s = re.sub(r"([+-]\d{2}):?(\d{2})$", r"\1\2", s)
    for fmt in ("%Y-%m-%d %H:%M:%S%z", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d"):
        try:
            d = dt.datetime.strptime(s, fmt)
            return d if d.tzinfo else d.replace(tzinfo=KST)
        except ValueError:
            continue
    return None


def norm_title(t):
    t = re.sub(r"^\[[^\]]*\]\s*", "", t or "")
    return re.sub(r"[^\w가-힣]", "", t)


def title_ratio(a, b):
    na, nb = norm_title(a), norm_title(b)
    if not na or not nb:
        return 0.0
    return difflib.SequenceMatcher(None, na, nb).ratio()


WEEK = "월화수목금토일"


def weekday_ok(date_str, label):
    """label '12/3 (목)' 의 요일이 실제 날짜와 맞는지"""
    m = re.search(r"(\d{1,2})/(\d{1,2})\s*\(([일월화수목금토])\)", label or "")
    if not m:
        return None
    try:
        d = dt.date.fromisoformat(date_str)
    except ValueError:
        return False
    return WEEK[d.weekday()] == m.group(3)


def find_node():
    cands = [
        os.environ.get("NODE_BIN"),
        shutil.which("node"),
        os.path.expanduser("~/.tools/node22/bin/node"),
        os.path.expanduser("~/.tools/node/bin/node"),
        "/usr/local/bin/node",
        "/usr/bin/node",
    ]
    for c in cands:
        if c and os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    return None


# ---------------------------------------------------------------- 1) JSON
JSON_FILES = [
    "hotcho_briefings.json", "hotcho_news.json", "hotcho_monitor.json", "hotcho_hub.json",
    "hotcho_family.json", "radio_episodes.json", "radio_transcripts.json", "docs_episodes.json",
    "my_articles.json", "recipes.json", "finance_charts.enc.json", "economy_papers.json", "local_papers.json",
]


def check_json_syntax():
    for name in JSON_FILES:
        data, err = load_json(name)
        if err:
            add(FAIL, "JSON", err)


# ---------------------------------------------------------------- 2-1) 📰 신문보기 지면
def check_economy_papers():
    sec = "신문보기"
    data, err = load_json("economy_papers.json")
    if err:
        return
    if not isinstance(data, dict) or not isinstance(data.get("days"), list) or not data["days"]:
        add(FAIL, sec, "days 목록이 없습니다")
        return
    dates = []
    for day in data["days"]:
        d = day.get("date")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", d or ""):
            add(FAIL, sec, "날짜 형식이 이상함: %r" % (d,))
            continue
        dates.append(d)
        papers = {p.get("id"): p for p in day.get("papers") or []}
        for pid, pname in (("mk", "매일경제"), ("hk", "한국경제")):
            p = papers.get(pid)
            if not p:
                add(FAIL, sec, "%s 에 %s 없음" % (d, pname))
                continue
            pgs = p.get("pages") or []
            nums = [pg.get("page") for pg in pgs]
            if not p.get("missing") and 1 not in nums and 2 not in nums:
                add(WARN, sec, "%s %s 1·2면이 비어 있음" % (d, pname))
            for pg in pgs:
                for a in pg.get("arts") or []:
                    if not (a.get("t") or "").strip():
                        add(FAIL, sec, "%s %s %s면 제목 없는 기사" % (d, pname, pg.get("page")))
                    u = a.get("u") or a.get("u2") or ""
                    if not re.match(r"^https?://[^\s/]+", u):
                        add(WARN, sec, "%s %s 기사 주소 이상: %s" % (d, pname, (a.get("t") or "")[:20]))
                # v93: 지면 이미지 — 파일이 실제로 있는지(저장소에 빠지면 화면이 빈 칸이 됨)
                img = pg.get("img")
                if img:
                    fp = os.path.join(ROOT, img)
                    if not os.path.isfile(fp):
                        add(FAIL, sec, "%s %s %s면 지면 이미지 파일 없음: %s" % (d, pname, pg.get("page"), img))
                    elif os.path.getsize(fp) < 5000:
                        add(WARN, sec, "%s %s %s면 지면 이미지가 너무 작음(%d바이트)" % (d, pname, pg.get("page"), os.path.getsize(fp)))
                    th = pg.get("thumb")
                    if not th or not os.path.isfile(os.path.join(ROOT, th)):
                        add(WARN, sec, "%s %s %s면 썸네일 없음: %s" % (d, pname, pg.get("page"), th or "(경로 없음)"))
                elif not p.get("missing"):
                    add(WARN, sec, "%s %s %s면 지면 이미지 없음 — 글자만 나옴" % (d, pname, pg.get("page")))
    if len(set(dates)) != len(dates):
        add(FAIL, sec, "같은 날짜가 두 번 들어 있음")
    # v93: papers/ 폴더에 3일 밖 날짜가 쌓여 있으면 저장소만 무거워진다(스크립트가 지우도록 되어 있음)
    base = os.path.join(ROOT, "papers")
    if os.path.isdir(base):
        stray = sorted(n for n in os.listdir(base)
                       if re.fullmatch(r"\d{4}-\d{2}-\d{2}", n) and n not in set(dates))
        if stray:
            add(WARN, sec, "papers/ 에 3일 밖 지면 이미지 폴더가 남음: %s" % ", ".join(stray))
    if dates:
        newest = max(dates)
        lag = (NOW.date() - dt.date.fromisoformat(newest)).days
        if lag >= 2:
            add(WARN, sec, "최신 지면이 %s — %d일째 새 날짜가 없습니다(아침 갱신 중단 의심)" % (newest, lag))


# ---------------------------------------------------------------- 2-2) 🗞 지역 신문 지면(v96)
def check_local_papers():
    sec = "지역신문"
    data, err = load_json("local_papers.json")
    if err:
        return
    if not isinstance(data, dict) or not isinstance(data.get("papers"), list) or not data["papers"]:
        add(FAIL, sec, "papers 목록이 없습니다")
        return
    papers = {p.get("id"): p for p in data["papers"]}
    kw = papers.get("kw")
    if not kw:
        add(FAIL, sec, "강원일보(kw) 항목이 없습니다")
        return
    if not kw.get("ok") or not (kw.get("days") or []):
        add(FAIL, sec, "강원일보 지면이 비어 있습니다(수집 실패)")
        return
    dates = []
    for day in kw.get("days") or []:
        d = day.get("date")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", d or ""):
            add(FAIL, sec, "날짜 형식이 이상함: %r" % (d,))
            continue
        dates.append(d)
        pgs = day.get("pages") or []
        if not pgs:
            add(FAIL, sec, "%s 강원일보 지면이 0면" % d)
            continue
        if 1 not in [pg.get("page") for pg in pgs]:
            add(WARN, sec, "%s 강원일보 1면이 없음" % d)
        for pg in pgs:
            n = pg.get("page")
            for key in ("img", "jpg", "pdf"):
                u = pg.get(key) or ""
                if not re.match(r"^https://[^\s/]+", u):
                    add(FAIL, sec, "%s 강원일보 %s면 %s 주소 이상: %s" % (d, n, key, u[:40]))
            th = pg.get("thumb")
            fp = os.path.join(ROOT, th or "")
            if not th or not os.path.isfile(fp):
                add(WARN, sec, "%s 강원일보 %s면 썸네일 없음: %s" % (d, n, th or "(경로 없음)"))
            elif os.path.getsize(fp) < 800:
                add(WARN, sec, "%s 강원일보 %s면 썸네일이 너무 작음(%d바이트)" % (d, n, os.path.getsize(fp)))
    if len(set(dates)) != len(dates):
        add(FAIL, sec, "같은 날짜가 두 번 들어 있음")
    base = os.path.join(ROOT, "papers_kw")
    if os.path.isdir(base):
        stray = sorted(x for x in os.listdir(base)
                       if re.fullmatch(r"\d{4}-\d{2}-\d{2}", x) and x not in set(dates))
        if stray:
            add(WARN, sec, "papers_kw/ 에 최근 2일 밖 썸네일 폴더가 남음: %s" % ", ".join(stray))
    if dates:
        lag = (NOW.date() - dt.date.fromisoformat(max(dates))).days
        if lag >= 4:      # 주말·휴간은 지면이 없다(월요일엔 금·목 지면)
            add(WARN, sec, "최신 강원일보 지면이 %s — %d일째 새 날짜가 없습니다(아침 갱신 중단 의심)"
                % (max(dates), lag))
    kd = papers.get("kd")
    if kd:
        if kd.get("ok"):
            if not (kd.get("days") or []):
                add(WARN, sec, "강원도민일보가 열린다고 되어 있는데 지면이 없습니다")
        elif not kd.get("login") and kd.get("status") not in ("login",):
            add(WARN, sec, "강원도민일보 상태 확인 불가: %s" % (kd.get("status") or "?"))


# ---------------------------------------------------------------- 2) 일일브리핑
def check_briefings(fix=False):
    data, err = load_json("hotcho_briefings.json")
    if err:
        return
    sec = "일일브리핑"
    if not isinstance(data, dict) or "days" not in data:
        add(FAIL, sec, "days 목록이 없습니다")
        return
    if not data.get("updated"):
        add(WARN, sec, "updated 표기가 비어 있습니다")

    days = data.get("days") or []
    if not days:
        add(FAIL, sec, "days 가 비어 있습니다")
        return

    seen_ids, day_dates = set(), []
    for day in days:
        d = day.get("date")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", d or ""):
            add(FAIL, sec, "날짜 형식이 이상함: %r" % (d,))
            continue
        try:
            dt.date.fromisoformat(d)
        except ValueError:
            add(FAIL, sec, "없는 날짜: %s" % d)
            continue
        day_dates.append(d)
        wk = weekday_ok(d, day.get("label"))
        if wk is False:
            add(WARN, sec, "%s 라벨의 요일이 실제와 다름 (%s)" % (d, day.get("label")))
        items = day.get("items")
        if not isinstance(items, list):
            add(FAIL, sec, "%s items 가 목록이 아님" % d)
            continue
        for it in items:
            iid = it.get("id")
            if not iid:
                add(FAIL, sec, "%s 카드에 id 없음: %s" % (d, (it.get("title") or "")[:30]))
            elif iid in seen_ids:
                add(FAIL, sec, "카드 id 중복: %s" % iid)
            seen_ids.add(iid)
            for k in ("topic", "title", "url", "date", "source"):
                if not it.get(k):
                    add(WARN, sec, "%s 카드 '%s' 에 %s 없음" % (iid or d, (it.get("title") or "")[:24], k))
            if it.get("date") != d:
                add(WARN, sec, "%s 카드 날짜(%s)가 그날 날짜와 다름: %s" % (d, it.get("date"), iid))
            if it.get("url") and not re.match(r"^https?://[^\s/]+", it["url"]):
                add(WARN, sec, "주소 형식이 이상함: %s (%s)" % (it["url"][:60], iid))
            if not (it.get("summary") or "").strip():
                add(WARN, sec, "%s 원문 사실(summary)이 비어 있음" % iid)

    if day_dates != sorted(day_dates, reverse=True):
        add(WARN, sec, "날짜 순서가 최신순이 아님")
    if len(set(day_dates)) != len(day_dates):
        add(FAIL, sec, "같은 날짜가 두 번 들어 있음")

    # 최신성 — 아침 6시 20분 갱신이 끝나면(보통 6시 40~50분 커밋) 오늘 날짜가 있어야 함
    newest = dt.date.fromisoformat(max(day_dates))
    lag = (NOW.date() - newest).days
    if lag >= 2:
        add(FAIL, sec, "최신 브리핑이 %s — %d일째 새 날짜가 없습니다(아침 갱신 중단 의심)" % (newest, lag))
    elif lag == 1:
        if NOW.hour >= 7:
            add(FAIL, sec, "오늘(%s) 브리핑이 아직 없습니다 — 아침 갱신이 실패한 것 같습니다(최신 %s)" % (NOW.date(), newest))
        else:
            add(INFO, sec, "최신 브리핑은 %s — 아직 아침 갱신 전" % newest)

    check_policy_cards(data)

    # 중복 카드
    check_dup_items(days, fix)


def check_policy_cards(data):
    pol = data.get("policy") or []
    if not isinstance(pol, list) or not pol:
        add(WARN, "일일브리핑", "정책 심층 카드(policy)가 비어 있습니다")
        return
    ids, urls = set(), {}
    for p in pol:
        pid = p.get("id")
        if not pid:
            add(WARN, "정책카드", "id 없는 카드: %s" % (p.get("title") or "")[:30])
        elif pid in ids:
            add(FAIL, "정책카드", "id 중복: %s" % pid)
        ids.add(pid)
        for k in ("tab", "title", "url", "date"):
            if not p.get(k):
                add(WARN, "정책카드", "%s 에 %s 없음" % (pid or "?", k))
        if p.get("url"):
            urls.setdefault(p["url"], []).append(pid)
        if not p.get("summary"):
            add(WARN, "정책카드", "%s 원문 사실 없음" % pid)
    for url, ids_ in urls.items():
        if len(ids_) > 2:
            add(WARN, "정책카드", "같은 원문을 %d개 카드가 씀: %s" % (len(ids_), url[:70]))


def check_dup_items(days, fix=False):
    """같은 원문 URL = 확실한 중복(FAIL) · 제목이 거의 같으면 의심(WARN)"""
    sec = "중복카드"
    rows = []          # (date, idx, item)
    for day in days:
        for idx, it in enumerate(day.get("items") or []):
            rows.append((day.get("date"), idx, it))

    url_groups = {}
    for date, idx, it in rows:
        if it.get("url"):
            url_groups.setdefault(it["url"], []).append((date, idx, it))

    # 같은 원문 URL 이 여러 날에 다시 실렸을 때
    #   · 제목도 비슷하면 → 같은 기사 재수록(FAIL, 자동 정리 대상)
    #   · 제목이 전혀 다르면 → 여러 정책을 모아 둔 '정책브리핑' 같은 묶음 기사라 정상(INFO)
    dup_urls, digest_urls = {}, {}
    for u, group in url_groups.items():
        if len(group) < 2:
            continue
        group = sorted(group, key=lambda g: (g[0], g[1]))
        same_story = all(
            title_ratio(group[0][2].get("title"), g[2].get("title")) >= 0.30 for g in group[1:]
        )
        if len({g[0] for g in group}) == 1:
            digest_urls[u] = group           # 같은 날 한 주소 — 묶음 기사이거나 주소 오기
        elif same_story:
            dup_urls[u] = group
        else:
            digest_urls[u] = group

    near = []
    for i in range(len(rows)):
        for j in range(i + 1, len(rows)):
            d1, _, a = rows[i]
            d2, _, b = rows[j]
            if d1 == d2:
                continue
            if a.get("url") and a.get("url") == b.get("url"):
                continue                       # 위에서 이미 셈
            r = title_ratio(a.get("title"), b.get("title"))
            if r >= 0.85 and a.get("topic") == b.get("topic"):
                near.append((d1, a, d2, b, r))

    for url, group in digest_urls.items():
        add(INFO, sec, "한 원문(묶음 기사)을 여러 카드가 함께 씀: %s — %s" %
            (" · ".join("%s %s" % (g[2].get("id"), g[0]) for g in group), url[:60]))

    if not dup_urls and not near:
        return


    # 같은 원문을 두 날에 실은 카드 → 뒤 날짜 카드를 지운다(앞 카드가 원문·수치를 더 담고 있음)
    if fix and dup_urls:
        apply_dup_fix(days, dup_urls)

    for url, group in sorted(dup_urls.items(), key=lambda kv: kv[1][0][0]):
        group = sorted(group, key=lambda g: (g[0], g[1]))
        ids = " · ".join("%s(%s)" % (g[2].get("id"), g[0]) for g in group)
        if fix:
            continue                            # 고친 내역은 fixed_notes 로
        add(FAIL, sec, "같은 원문을 여러 날 실음: %s — %s" % (ids, url[:70]))
    for d1, a, d2, b, r in near:
        add(WARN, sec, "제목이 거의 같음(%.2f) — %s(%s) ↔ %s(%s)" % (r, a.get("id"), d1, b.get("id"), d2))


def apply_dup_fix(days, dup_urls):
    """뒤 날짜에 다시 실린 같은 원문 카드를 지우고 백업을 남긴다."""
    stamp = NOW.strftime("%Y%m%d-%H%M%S")
    bak_dir = os.path.join(SCRIPT_DIR, ".backup")
    os.makedirs(bak_dir, exist_ok=True)
    bak = os.path.join(bak_dir, "hotcho_briefings-%s.json" % stamp)
    shutil.copy2(os.path.join(ROOT, "hotcho_briefings.json"), bak)

    drop = {}
    for url, group in dup_urls.items():
        group = sorted(group, key=lambda g: (g[0], g[1]))
        keep = group[0]
        for g in group[1:]:
            drop.setdefault(g[0], set()).add(g[2].get("id"))
            fixed_notes.append("중복 카드 삭제: %s(%s) — %s 와 같은 원문" % (g[2].get("id"), g[0], keep[2].get("id")))

    for day in days:
        if day.get("date") in drop:
            before = len(day.get("items") or [])
            day["items"] = [it for it in day.get("items") or [] if it.get("id") not in drop[day["date"]]]
            fixed_notes.append("%s 카드 %d건 → %d건" % (day["date"], before, len(day["items"])))

    data, err = load_json("hotcho_briefings.json")
    data["days"] = days
    data["updated"] = NOW.strftime("%Y-%m-%d %H:%M")
    with open(os.path.join(ROOT, "hotcho_briefings.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    fixed_notes.append("백업: %s" % rel(bak))


# ---------------------------------------------------------------- 3) 모니터·뉴스·가족
def check_monitor():
    sec = "언론·정책 모니터"
    data, err = load_json("hotcho_monitor.json")
    if err:
        return
    upd = parse_kst(data.get("updated"))
    if upd:
        age = (NOW - upd).total_seconds() / 3600
        if age > 24:
            add(FAIL, sec, "마지막 갱신 %s — %.0f시간 지남(아침·낮·저녁 갱신 중단 의심)" % (data.get("updated"), age))
        elif age > 10:
            add(WARN, sec, "마지막 갱신이 %.0f시간 전입니다(%s)" % (age, data.get("updated")))
    else:
        add(FAIL, sec, "updated 를 읽을 수 없습니다: %r" % (data.get("updated"),))

    items = data.get("items") or []
    if data.get("total") != len(items):
        add(FAIL, sec, "total(%s) 과 실제 항목 수(%d)가 다름" % (data.get("total"), len(items)))
    counts = data.get("counts") or {}
    real = {}
    for it in items:
        k = it.get("kind")
        real[k] = real.get(k, 0) + 1
    for k, v in counts.items():
        if real.get(k, 0) != v:
            add(FAIL, sec, "counts[%s]=%s 인데 실제 %d건" % (k, v, real.get(k, 0)))

    ids, urls = set(), set()
    for it in items:
        iid = it.get("id")
        if iid in ids:
            add(FAIL, sec, "id 중복: %s" % iid)
        ids.add(iid)
        if it.get("url") in urls:
            add(WARN, sec, "같은 원문 주소가 두 번: %s" % (it.get("url") or "")[:70])
        urls.add(it.get("url"))
        for k in ("title", "url", "date", "kind", "source"):
            if not it.get(k):
                add(WARN, sec, "%s 에 %s 없음" % (iid, k))
    bad_src = [s.get("key") for s in (data.get("sources") or []) if s.get("ok") is False]
    if bad_src:
        add(INFO, sec, "이번에 못 받은 출처: %s" % ", ".join(bad_src))


def check_news():
    sec = "실시간 뉴스"
    data, err = load_json("hotcho_news.json")
    if err:
        return
    upd = parse_kst(data.get("updated"))
    if not upd or (NOW - upd).total_seconds() / 3600 > 26:
        add(FAIL, sec, "updated 가 26시간 넘게 그대로: %r" % (data.get("updated"),))
    brief = data.get("daily_brief") or {}
    bdate = brief.get("date")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", bdate or ""):
        add(FAIL, sec, "daily_brief.date 형식 오류: %r" % (bdate,))
    elif (NOW.date() - dt.date.fromisoformat(bdate)).days >= 2:
        add(FAIL, sec, "daily_brief 가 %s 에 멈춰 있음" % bdate)
    cats = data.get("categories") or {}
    for key in ("world", "nation", "gangwon"):
        c = cats.get(key) or {}
        items = c.get("items") if isinstance(c, dict) else c
        if not items:
            add(FAIL, sec, "%s 갈래에 기사가 없음" % key)
            continue
        for it in items:
            if not it.get("title") or not it.get("link"):
                add(WARN, sec, "%s 기사에 제목·링크 누락" % key)
            if it.get("link") and not re.match(r"^https?://", it["link"]):
                add(WARN, sec, "%s 링크 형식 오류: %s" % (key, it["link"][:50]))


def check_family():
    sec = "가족일정"
    data, err = load_json("hotcho_family.json")
    if err:
        return
    upd = parse_kst(data.get("updated"))
    if not upd or (NOW - upd).total_seconds() / 3600 > 26:
        add(WARN, sec, "updated 가 26시간 넘게 그대로: %r" % (data.get("updated"),))
    for ev in data.get("events") or []:
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", ev.get("date") or ""):
            add(WARN, sec, "일정 날짜 형식 오류: %r (%s)" % (ev.get("date"), ev.get("title")))
        if not ev.get("title"):
            add(WARN, sec, "제목 없는 일정: %s" % ev.get("date"))


def check_hub():
    sec = "카르텔워치"
    data, err = load_json("hotcho_hub.json")
    if err:
        return
    upd = parse_kst(data.get("updated"))
    if not upd or (NOW - upd).total_seconds() / 3600 > 26:
        add(WARN, sec, "updated 가 26시간 넘게 그대로: %r" % (data.get("updated"),))
    cw = data.get("cartelwatch") or {}
    if not cw:
        add(WARN, sec, "cartelwatch 요약이 비어 있음")
    elif not cw.get("recent"):
        add(WARN, sec, "최근 이상징후(recent)가 비어 있음")


def check_feeds():
    """라디오 · 방송 4사 회차"""
    sec = "라디오"
    data, err = load_json("radio_episodes.json")
    if err:
        pass
    else:
        upd = parse_kst(data.get("updated"))
        if not upd or (NOW - upd).total_seconds() / 3600 > 26:
            add(FAIL, sec, "updated 가 26시간 넘게 그대로: %r" % (data.get("updated"),))
        progs = data.get("programs") or []
        if not progs:
            add(FAIL, sec, "programs 가 비어 있음")
        for p in progs:
            eps = p.get("episodes") or []
            if not eps:
                add(WARN, sec, "%s 회차 없음" % p.get("name"))
            for e in eps:
                if e.get("audio") and not re.match(r"^https?://", e["audio"]):
                    add(WARN, sec, "%s 오디오 주소 형식 오류" % p.get("name"))

    sec = "방송 4사"
    data, err = load_json("docs_episodes.json")
    if err:
        return
    upd = parse_kst(data.get("updated_at"))
    if not upd or (NOW - upd).total_seconds() / 3600 > 30:
        add(WARN, sec, "updated_at 이 30시간 넘게 그대로: %r" % (data.get("updated_at"),))
    eps = data.get("episodes") or []
    if len(eps) < 20:
        add(WARN, sec, "회차가 %d개뿐입니다" % len(eps))
    vids = set()
    for e in eps:
        if e.get("v") in vids:
            add(WARN, sec, "같은 영상이 두 번: %s" % e.get("v"))
        vids.add(e.get("v"))


def check_articles():
    sec = "내 기사"
    data, err = load_json("my_articles.json")
    if err:
        return
    items = data.get("items") or []
    if data.get("total") not in (None, len(items)):
        add(WARN, sec, "total(%s) 과 실제(%d)가 다름" % (data.get("total"), len(items)))
    bad = [i for i in items if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", i.get("date") or "")]
    if bad:
        add(WARN, sec, "날짜 형식이 이상한 기사 %d건 (예: %r)" % (len(bad), bad[0].get("date")))


# ---------------------------------------------------------------- 4) 학습 데이터
def check_learning():
    node = find_node()
    if not node:
        add(WARN, "학습데이터", "node 가 없어 WORDS·GRAMMAR 검사를 건너뜁니다")
        return
    try:
        out = subprocess.run([node, os.path.join(SCRIPT_DIR, "extract_arrays.js"), os.path.join(ROOT, "index.html")],
                             capture_output=True, text=True, timeout=60)
    except Exception as e:                     # noqa: BLE001
        add(WARN, "학습데이터", "추출 실패: %s" % e)
        return
    if out.returncode != 0:
        add(FAIL, "학습데이터", "index.html 배열 평가 실패: %s" % (out.stderr or "")[-200:])
        return
    try:
        d = json.loads(out.stdout)
    except json.JSONDecodeError:
        add(FAIL, "학습데이터", "추출 결과를 읽지 못했습니다")
        return
    for e in d.get("errors") or []:
        add(FAIL, "학습데이터", e)

    w = d.get("words")
    if w:
        if w.get("missingCount"):
            add(FAIL, "학습데이터", "단어 필수 항목 누락 %d건 (예: %s)" % (w["missingCount"], w["missing"][0]))
        if w.get("dayDupCount"):
            add(FAIL, "학습데이터", "같은 날 중복 단어 %d건 (예: %s)" % (w["dayDupCount"], w["dayDup"][0]))
        max_day = w.get("maxDay") or 0
        if max_day < 20:
            add(FAIL, "학습데이터", "최신 단어 회차가 Day %d 입니다" % max_day)
        # Day 1 = 2026-11-12 · 같은 날 두 세트(Day 21) 보정 1
        expect_day = (NOW.date() - dt.date(2026, 11, 12)).days + 1 + (1 if NOW.date() >= dt.date(2026, 12, 1) else 0)
        if NOW.hour >= 19 and max_day < expect_day:
            add(FAIL, "학습데이터", "오늘은 Day %d 차례인데 최신이 Day %d (저녁 6시 단어 미반영)" % (expect_day, max_day))
        elif max_day > expect_day:
            add(WARN, "학습데이터", "최신 회차 Day %d 가 예상(Day %d)보다 앞섭니다" % (max_day, expect_day))
        by_day = w.get("byDay") or {}
        thin = [(k, v) for k, v in by_day.items() if int(k) >= 20 and v < 15]
        if thin:
            add(WARN, "학습데이터", "단어가 15개 미만인 회차: %s" % ", ".join("Day %s(%d개)" % (k, v) for k, v in sorted(thin, key=lambda x: int(x[0]))))

    for name in ("grammar", "reading", "listen", "sense"):
        block = d.get(name)
        if not block:
            continue
        if block.get("badCount"):
            add(FAIL, "학습데이터", "%s 문제 %d건 이상 (예: %s)" % (name, block["badCount"], block["bad"][0]))
        if not block.get("length"):
            add(FAIL, "학습데이터", "%s 문제가 하나도 없습니다" % name)


# ---------------------------------------------------------------- 5) JS 문법
def check_js_syntax():
    node = find_node()
    if not node:
        add(WARN, "JS문법", "node 가 없어 검사를 건너뜁니다")
        return
    for name in sorted(os.listdir(ROOT)):
        if not name.endswith(".js"):
            continue
        path = os.path.join(ROOT, name)
        try:
            r = subprocess.run([node, "--check", path], capture_output=True, text=True, timeout=60)
        except Exception as e:                 # noqa: BLE001
            add(WARN, "JS문법", "%s 검사 실패: %s" % (name, e))
            continue
        if r.returncode != 0:
            first = (r.stderr or "").strip().splitlines()
            add(FAIL, "JS문법", "%s 문법 오류 — %s" % (name, first[-1] if first else ""))

    # index.html 인라인 스크립트
    try:
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    except Exception as e:                     # noqa: BLE001
        add(FAIL, "JS문법", "index.html 을 읽지 못함: %s" % e)
        return
    blocks = re.findall(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", html, re.S)
    tmpdir = tempfile.mkdtemp(prefix="hc-check-")   # 저장소가 읽기 전용인 점검 환경에서도 돌도록 /tmp 사용
    for i, body in enumerate(blocks):
        p = os.path.join(tmpdir, "inline%d.js" % i)
        with open(p, "w", encoding="utf-8") as f:
            f.write(body)
        r = subprocess.run([node, "--check", p], capture_output=True, text=True, timeout=60)
        if r.returncode != 0:
            first = (r.stderr or "").strip().splitlines()
            add(FAIL, "JS문법", "index.html 인라인 스크립트 #%d 문법 오류 — %s" % (i, first[-1] if first else ""))
    shutil.rmtree(tmpdir, ignore_errors=True)


# ---------------------------------------------------------------- 6) 버전
def check_versions():
    sec = "캐시·버전"
    try:
        sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    except Exception as e:                     # noqa: BLE001
        add(FAIL, sec, "읽기 실패: %s" % e)
        return
    m_cache = re.search(r"const CACHE = 'toeic-bts-v(\d+)'", sw)
    m_app = re.search(r'var APP_VER = "v(\d+)"', html) or re.search(r'var APP_VER="v(\d+)"', html)
    qs = set(re.findall(r"hotcho_modes\.(?:js|css)\?v=(\d+)", html))
    if not m_cache:
        add(FAIL, sec, "sw.js 의 CACHE 버전을 찾지 못함")
    if not m_app:
        add(FAIL, sec, "index.html 의 APP_VER 를 찾지 못함")
    if m_cache and m_app and m_cache.group(1) != m_app.group(1):
        add(FAIL, sec, "sw.js CACHE(v%s) ≠ index.html APP_VER(v%s)" % (m_cache.group(1), m_app.group(1)))
    if m_app and qs and qs != {m_app.group(1)}:
        add(FAIL, sec, "hotcho_modes ?v=%s ≠ APP_VER v%s" % (",".join(sorted(qs)), m_app.group(1)))
    if not qs:
        add(WARN, sec, "hotcho_modes.js/css 에 ?v= 버전 표기가 없습니다")


# ---------------------------------------------------------------- 7) 자산
def check_assets():
    sec = "자산"
    try:
        sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    except Exception:                          # noqa: BLE001
        return
    shell = re.search(r"const SHELL = \[(.*?)\];", sw, re.S)
    if shell:
        for f in re.findall(r"'\./([^']*)'", shell.group(1)):
            if f and not os.path.exists(os.path.join(ROOT, f)):
                add(FAIL, sec, "서비스워커 목록에 있는 파일이 없음: %s" % f)
    for member in ("rm", "jin", "suga", "jhope", "jimin", "v", "jungkook"):
        p = os.path.join(ROOT, "members", member + ".jpg")
        if not os.path.exists(p):
            add(FAIL, sec, "멤버 사진 없음: members/%s.jpg" % member)
    bts = os.path.join(ROOT, "audio", "bts")
    if os.path.isdir(bts):
        need = ["%s_%s.mp3" % (m, k) for m in ("rm", "jin", "suga", "jhope", "jimin", "v", "jungkook")
                for k in ("cheer1", "cheer2", "oops", "catch")]
        missing = [n for n in need if not os.path.exists(os.path.join(bts, n))]
        if missing:
            add(FAIL, sec, "BTS 육성 mp3 %d개 없음 (예: %s)" % (len(missing), missing[0]))
    # LC 오디오 — 문제 수만큼 파일이 있어야 함
    lc = os.path.join(ROOT, "audio", "lc")
    n_lc = len([f for f in os.listdir(lc) if f.endswith(".mp3")]) if os.path.isdir(lc) else 0
    if n_lc == 0:
        add(WARN, sec, "실전 LC 오디오 파일이 없습니다")


# ---------------------------------------------------------------- 8) HTML
def check_html():
    sec = "화면(HTML)"
    try:
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    except Exception as e:                     # noqa: BLE001
        add(FAIL, sec, "읽기 실패: %s" % e)
        return
    ids = re.findall(r'\sid="([^"]+)"', html)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        add(FAIL, sec, "id 중복: %s" % ", ".join(dup[:8]))
    refs = set(re.findall(r'(?:src|href)="([^"#?]+)"', html))
    for r in refs:
        if r.startswith(("http", "#", "mailto", "data:", "tel:", "javascript", "pickle:")):
            continue        # pickle://call (v97 전화영어) 처럼 앱이 직접 받는 주소는 파일이 아니다
        if "'" in r or "+" in r:               # 스크립트로 만드는 문자열
            continue
        if not os.path.exists(os.path.join(ROOT, r.lstrip("./"))):
            add(WARN, sec, "화면이 가리키는 파일이 없음: %s" % r)


# ---------------------------------------------------------------- 8-b) 링크 살아 있나
USER_AGENT = "Mozilla/5.0 (compatible; hotcho-healthcheck/1.0)"


def _head(url, tries=2):
    import ssl
    import time
    import urllib.request
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    last = (url, 0, "")
    for n in range(tries):
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(req, timeout=6, context=ctx) as r:
                return url, r.status, None
        except Exception as e:                 # noqa: BLE001
            last = (url, getattr(e, "code", 0), str(getattr(e, "code", "")) or type(e).__name__)
            if getattr(e, "code", 0):         # HTTP 응답이 온 경우(404 등)는 재시도 무의미
                return last
            time.sleep(1.2 * (n + 1))
    return last


def check_links():
    """최신 브리핑 날짜와 같은 날짜의 정책 카드 원문 주소가 살아 있는지.

    언론사 사이트는 자동 접속을 막거나 느리게 답하는 일이 많아, 연결 실패·차단은 참고(INFO)로만 남기고
    '페이지가 진짜 없어졌다'(404·410)만 살펴볼 것으로 올린다. 점검을 여는 조건에는 쓰지 않는다.
    """
    data, err = load_json("hotcho_briefings.json")
    if err:
        return
    days = data.get("days") or []
    if not days:
        return
    newest = days[0].get("date")
    urls = {}
    for it in days[0].get("items") or []:
        if it.get("url"):
            urls[it["url"]] = it.get("id") or "?"
    for p in data.get("policy") or []:
        if p.get("date") == newest and p.get("url"):
            urls.setdefault(p["url"], p.get("id") or "?")
    if not urls:
        return

    import concurrent.futures as cf
    gone, blocked, unreachable = [], [], 0
    try:
        with cf.ThreadPoolExecutor(max_workers=6) as ex:
            for url, status, why in ex.map(_head, list(urls)):
                if status and 200 <= status < 400:
                    continue
                if status in (404, 410):
                    gone.append("%s(%s) HTTP %s" % (urls[url], url[:50], status))
                elif status:
                    blocked.append(status)          # 401·403·405·429·5xx — 막거나 잠시 고장
                else:
                    unreachable += 1                # 연결 자체가 안 됨(언론사 차단·지연이 흔함)
    except Exception as e:                     # noqa: BLE001
        add(INFO, "링크", "링크 검사를 마치지 못함: %s" % e)
        return
    for b in gone[:10]:
        add(WARN, "링크", "원문이 사라짐 — %s" % b)
    if len(gone) > 10:
        add(WARN, "링크", "원문이 사라진 카드가 %d건 더 있습니다" % (len(gone) - 10))
    if blocked:
        add(INFO, "링크", "응답을 막거나 잠시 오류인 곳 %d건(정상일 수 있음)" % len(blocked))
    if unreachable:
        add(INFO, "링크", "연결이 닿지 않은 곳 %d건(언론사 차단·지연이 흔함)" % unreachable)


# ---------------------------------------------------------------- 출력
def render(quiet=False):
    fails = [r for r in results if r[0] == FAIL]
    warns = [r for r in results if r[0] == WARN]
    lines = []
    if not quiet:
        lines.append("🛡️ 핫초홧팅 무결성 점검 · %s KST" % NOW.strftime("%Y-%m-%d %H:%M"))
        lines.append("   저장소: work/toeic-bts-quiz")
    for level in (FAIL, WARN):
        rows = [r for r in results if r[0] == level]
        if not rows:
            continue
        lines.append("")
        lines.append("%s %d건" % ("❌ 고칠 것(FAIL)" if level == FAIL else "⚠️ 살펴볼 것(WARN)", len(rows)))
        seen = set()
        for _, sec, msg in rows:
            key = (sec, msg)
            if key in seen:
                continue
            seen.add(key)
            lines.append("  · [%s] %s" % (sec, msg))
    if fixed_notes:
        lines.append("")
        lines.append("🔧 자동 정리 %d건" % len(fixed_notes))
        for n in fixed_notes:
            lines.append("  · %s" % n)
    if not fails and not warns and not fixed_notes:
        lines.append("✅ 모두 정상 — JSON·날짜·중복·학습데이터·JS문법·버전·자산·화면 이상 없음")
    else:
        lines.append("")
        lines.append("요약: FAIL %d · WARN %d%s" % (len(fails), len(warns),
                                                  (" · 정리 %d" % len(fixed_notes)) if fixed_notes else ""))
    infos = [r for r in results if r[0] == INFO]
    if infos and not quiet:
        lines.append("참고 %d건: %s" % (len(infos), " / ".join("%s %s" % (s, m) for _, s, m in infos[:6])))
    return "\n".join(lines), fails, warns


def main():
    ap = argparse.ArgumentParser(description="핫초홧팅 무결성 점검")
    ap.add_argument("--check", action="store_true", help="스케줄용 종료 코드(문제 있으면 0, 깨끗하면 1)")
    ap.add_argument("--quiet", action="store_true", help="문제만 출력")
    ap.add_argument("--fix", action="store_true", help="같은 원문 중복 카드 자동 정리(백업)")
    ap.add_argument("--links", action="store_true", help="최신 브리핑 원문 링크가 살아 있는지도 확인(네트워크 필요)")
    ap.add_argument("--json", action="store_true", help="JSON 출력")
    args = ap.parse_args()

    try:
        check_json_syntax()
        check_economy_papers()
        check_local_papers()
        check_briefings(fix=args.fix)
        check_monitor()
        check_news()
        check_family()
        check_hub()
        check_feeds()
        check_articles()
        check_learning()
        check_js_syntax()
        check_versions()
        check_assets()
        check_html()
        if args.links:
            check_links()
    except Exception as e:                     # noqa: BLE001
        print("점검 중 예외: %r" % (e,), file=sys.stderr)
        return 2

    text, fails, warns = render(quiet=args.quiet)
    if args.json:
        print(json.dumps({
            "checked_at": NOW.isoformat(),
            "fail": [{"section": s, "message": m} for _, s, m in fails],
            "warn": [{"section": s, "message": m} for _, s, m in warns],
            "fixed": fixed_notes,
        }, ensure_ascii=False, indent=1))
    else:
        print(text)

    if args.check:
        # 스케줄: 고칠 것이 있을 때만 실행을 열고(exit 0), 깨끗하면 조용히(exit 1)
        return 0 if fails else 1
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
