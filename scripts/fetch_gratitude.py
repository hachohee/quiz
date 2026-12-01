#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🙏 감사일기 가져오기 — Supabase `hotcho_gratitude` → 노션 1분 일지용 글자

밤 23:50 노션 1분 일지 자동화가 이 스크립트를 불러 오늘 감사일기 3개를
`2장 오늘`과 `📔 행복과 함께한 매일의 기록`에 함께 적을 수 있게 합니다.

    python3 scripts/fetch_gratitude.py                 # 오늘(KST) 감사일기 3줄
    python3 scripts/fetch_gratitude.py --date 2026-12-02
    python3 scripts/fetch_gratitude.py --days 7        # 최근 7일 한 번에
    python3 scripts/fetch_gratitude.py --json          # 기계가 읽기 좋게(자동화용)
    python3 scripts/fetch_gratitude.py --notion        # 노션에 붙일 줄글(머리말 없이)

규칙
- 테이블이 아직 없거나(404) 서버가 응답하지 않아도 **오류 없이 빈 결과**로 끝납니다(exit 0).
  (노션 자동화가 감사일기 때문에 멈추지 않도록)
- 읽기만 합니다. INSERT·UPDATE는 하지 않습니다.
- 주소·키는 SUPABASE_URL · SUPABASE_KEY 환경변수로 바꿀 수 있고,
  없으면 앱(hotcho_modes.js)과 같은 프로젝트의 공개(anon) 키를 씁니다.
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

SB_URL = os.environ.get("SUPABASE_URL", "https://dolhmwtbafytvxwfqiny.supabase.co").rstrip("/")
SB_KEY = os.environ.get("SUPABASE_KEY", "sb_publishable_2xisH1KOUuhbscdn4t0tFQ_3LU98jkA")
TABLE = "hotcho_gratitude"
KST = timezone(timedelta(hours=9))
WD = ["월", "화", "수", "목", "금", "토", "일"]   # weekday() 는 월=0


def kst_today():
    return datetime.now(KST).strftime("%Y-%m-%d")


def weekday_ko(iso):
    try:
        return WD[datetime.strptime(iso, "%Y-%m-%d").weekday()]
    except ValueError:
        return ""


def norm_items(v):
    """jsonb 는 보통 list 로 오지만, 글자로 와도 받아 준다. 빈 줄은 버린다."""
    if isinstance(v, str):
        try:
            v = json.loads(v)
        except json.JSONDecodeError:
            v = [v]
    if not isinstance(v, list):
        return []
    out = []
    for x in v:
        s = str(x if x is not None else "").strip()
        if s:
            out.append(s)
    return out[:3]


def fetch(start, end):
    """(rows, status) — status: ok | table-missing | offline | http-NNN | bad-json"""
    params = [("select", "entry_date,items,updated_at"), ("order", "entry_date.desc")]
    if start == end:
        params.append(("entry_date", "eq." + start))
    else:
        params.append(("entry_date", "gte." + start))
        params.append(("entry_date", "lte." + end))
    url = "%s/rest/v1/%s?%s" % (SB_URL, TABLE, urllib.parse.urlencode(params))
    req = urllib.request.Request(url, headers={
        "apikey": SB_KEY,
        "Authorization": "Bearer " + SB_KEY,
        "Accept": "application/json",
    })
    try:
        with urllib.request.urlopen(req, timeout=15) as res:
            body = res.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        # 404: 테이블이 아직 없음(42P01/PGRST205) · 400: 스키마가 아직 없음 → 조용히 빈 결과
        if e.code in (400, 404):
            return [], "table-missing"
        print("⚠️ Supabase HTTP %d — %s" % (e.code, e.reason), file=sys.stderr)
        return [], "http-%d" % e.code
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        print("⚠️ Supabase 에 닿지 못했어요(%s) — 빈 결과로 계속합니다." % e, file=sys.stderr)
        return [], "offline"
    try:
        rows = json.loads(body) if body.strip() else []
    except json.JSONDecodeError:
        return [], "bad-json"
    if not isinstance(rows, list):
        return [], "bad-json"
    out = []
    for r in rows:
        d = str(r.get("entry_date") or "")[:10]
        if not d:
            continue
        items = norm_items(r.get("items"))
        if not items:
            continue
        out.append({"date": d, "items": items, "updated_at": str(r.get("updated_at") or "")})
    return out, "ok"


def main():
    ap = argparse.ArgumentParser(description="🙏 감사일기 가져오기 (Supabase → 노션 1분 일지용)")
    ap.add_argument("--date", help="YYYY-MM-DD (기본: 오늘 KST)")
    ap.add_argument("--days", type=int, default=0, help="오늘부터 N일 전까지 한 번에(예: 7)")
    ap.add_argument("--json", action="store_true", help="JSON 으로 출력(자동화·다른 스크립트용)")
    ap.add_argument("--notion", action="store_true", help="노션에 붙일 줄글(머리말·안내 없이)")
    args = ap.parse_args()

    if args.date:
        try:
            datetime.strptime(args.date, "%Y-%m-%d")
        except ValueError:
            sys.exit("--date 는 YYYY-MM-DD 형식으로 주세요 (예: --date 2026-12-02)")
        end = args.date
    else:
        end = kst_today()
    start = end
    if args.days and args.days > 1:
        start = (datetime.strptime(end, "%Y-%m-%d") - timedelta(days=args.days - 1)).strftime("%Y-%m-%d")

    rows, status = fetch(start, end)
    by_date = {r["date"]: r for r in rows}
    multi = (start != end)

    if args.json:
        if multi:
            payload = {
                "ok": True, "status": status, "from": start, "to": end,
                "rows": [by_date[d] for d in sorted(by_date, reverse=True)],
            }
        else:
            row = by_date.get(end)
            payload = {
                "ok": True, "status": status, "date": end,
                "items": row["items"] if row else [],
                "updated_at": row["updated_at"] if row else "",
                "lines": ["%d. %s" % (i + 1, t) for i, t in enumerate(row["items"] if row else [])],
            }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return

    if multi:
        if not by_date:
            if not args.notion:
                print("🙏 감사일기 %s ~ %s · 기록 없음" % (start, end))
            return
        for d in sorted(by_date, reverse=True):
            if not args.notion:
                print("🙏 %s (%s)" % (d, weekday_ko(d)))
            for i, t in enumerate(by_date[d]["items"]):
                print("%d. %s" % (i + 1, t))
            if not args.notion:
                print("")
        return

    row = by_date.get(end)
    if not args.notion:
        print("🙏 감사일기 %s (%s)" % (end, weekday_ko(end)))
    if not row:
        if not args.notion:
            hint = " · 서버 표가 아직 없어요(supabase_gratitude.sql 실행 전)" if status == "table-missing" else ""
            print("(아직 적은 감사일기가 없어요%s)" % hint)
        return
    for i, t in enumerate(row["items"]):
        print("%d. %s" % (i + 1, t))


if __name__ == "__main__":
    main()
