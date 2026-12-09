#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""뿌듯핫초 📰 뉴스·언론모니터 → 🗞 지역 신문 지면 (강원일보 · 강원도민일보) 데이터 만들기

초희 요청(12/10): 실시간 뉴스 바로 뒤에 **강원일보·강원도민일보 지면을 매일 2일치, 전 면** PDF/이미지로.
  · 강원일보 https://www.kwnews.co.kr/pdfList  — 로그인 없이 전 지면이 열립니다.
      - 지면 목록 페이지에서 '01판 05면' 같은 면 이름표와 jpg 주소를 그대로 읽습니다(지어내지 않음).
      - 같은 이름의 파일 3종이 네이버 클라우드(공개 CDN)에 있습니다.
            https://kr.object.ncloudstorage.com/srv-kwnews/data2/content/pdf/YYYY/MM/DD/YYYYMMDD_0101_01005.jpg       (745×1000 · 미리보기)
            https://kr.object.ncloudstorage.com/srv-kwnews/data2/content/pdf/YYYY/MM/DD/YYYYMMDD_0101_01005_hd.jpg    (3227×4330 · 확대해 읽는 화질)
            https://kr.object.ncloudstorage.com/srv-kwnews/data2/content/pdf/YYYY/MM/DD/YYYYMMDD_0101_01005.pdf      (원본 PDF · 약 2MB)
      - 저장소에는 **썸네일(300px WebP)** 만 넣습니다(papers_kw/날짜/). 큰 지면과 PDF 는 위 CDN 주소를 그대로 씁니다
        — 하루 24면 × 2일을 원본으로 저장하면 저장소가 하루 100MB씩 불어나기 때문입니다.
  · 강원도민일보 https://kado.wigoview.com — 위고뷰(bflysoft) 지면 뷰어. **로그인이 있어야** 지면 목록(manifest)이
    열립니다(`/api/v1/viewer/editions/manifest` → 401 AUTH-4010 "인증이 필요합니다"). 그래서 이 스크립트는
    강원도민일보 지면을 받아 오지 않고, **오늘·어제 지면 바로가기**만 담아 화면에서 로그인 후 바로 열 수 있게 합니다.
    (카카오 로그인 세션은 초희 폰 브라우저에만 있고, 공개 저장소에 넣을 수 없습니다.)

    python3 scripts/update_local_papers.py                  # 최근 발행 2일치
    python3 scripts/update_local_papers.py --days 2
    python3 scripts/update_local_papers.py --today 2026-12-07   # 테스트: 그날 기준
    python3 scripts/update_local_papers.py --dry-run            # 파일 안 쓰고 결과만
    python3 scripts/update_local_papers.py --no-imgs            # 썸네일은 건드리지 않고 목록만
    python3 scripts/update_local_papers.py --refresh-imgs       # 썸네일도 다시 받기

토·일요일처럼 지면이 없는 날은 목록이 비어 있습니다('등록된 PDF가 없습니다'). 그런 날은 건너뛰고
**최근 발행한 날 2일치**를 채웁니다(최대 8일 전까지 거슬러 봄).
"""

import argparse
import datetime as dt
import html
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

KST = dt.timezone(dt.timedelta(hours=9))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_NAME = "local_papers.json"
UA = ("Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36")
WEEKDAY = ["월", "화", "수", "목", "금", "토", "일"]

KW_HOST = "https://www.kwnews.co.kr"
KW_CDN = "https://kr.object.ncloudstorage.com/srv-kwnews/data2/content/pdf"
KD_GUIDE = "https://www.kado.net/com/com-27.html"   # 위고뷰 직링크(?view_date=)는 'provider 필수' 오류가 나서 안내 페이지로

IMG_DIR = "papers_kw"        # work/toeic-bts-quiz/papers_kw/YYYY-MM-DD/kw-01.t.webp
THUMB_W = 300
THUMB_Q = 62


# ---------------------------------------------------------------- HTTP
def fetch(url, timeout=30, tries=3):
    """목록 페이지 — 사이트가 503(일시 차단·점검)을 주면 조금씩 더 쉬었다 다시."""
    last = None
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": UA,
                "Accept-Language": "ko-KR,ko;q=0.9",
                "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
                "Referer": "https://hachohee.github.io/",
            })
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:                            # noqa: BLE001
            last = e
            if n + 1 < tries:
                time.sleep(4.0 * (n + 1))
    raise RuntimeError("%s — %s" % (url, last))


def head_ok(url, timeout=20):
    """그 주소가 실제로 열리는지(HTTP 200)만 봅니다 — 지면 이미지·PDF 확인용."""
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status == 200
    except Exception:                                     # noqa: BLE001
        return False


def head_many(urls, workers=8):
    """주소 여러 개를 한꺼번에 확인(순서 그대로 True/False). 96개를 줄 세우면 너무 느립니다."""
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=workers) as ex:
        return list(ex.map(head_ok, urls))


def fetch_bytes(url, timeout=60):
    exe = shutil.which("curl")
    if not exe:
        raise RuntimeError("curl 없음")
    p = subprocess.run([exe, "-sSL", "-m", str(timeout), "-A", UA,
                        "-H", "Referer: https://hachohee.github.io/", url],
                       capture_output=True, timeout=timeout + 10)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError("curl %s — %s" % (p.returncode, p.stderr.decode("utf-8", "replace")[:120]))
    return p.stdout


# ---------------------------------------------------------------- 파일
def _to_webp(raw, dest, max_w, quality):
    from PIL import Image
    im = Image.open(io.BytesIO(raw))
    im.load()
    im = im.convert("RGB")
    if max_w and im.width > max_w:
        im = im.resize((max_w, max(1, round(im.height * max_w / im.width))), Image.LANCZOS)
    tmp = dest + ".part"
    try:
        im.save(tmp, "WEBP", quality=quality, method=6)
        os.replace(tmp, dest)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    return im.size


def save_thumb(raw_jpg, rel, root, force=False):
    dest = os.path.join(root, rel)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if force or not (os.path.exists(dest) and os.path.getsize(dest) > 800):
        w, h = _to_webp(raw_jpg, dest, THUMB_W, THUMB_Q)
    else:
        try:
            from PIL import Image
            with Image.open(dest) as im:
                w, h = int(im.width), int(im.height)
        except Exception:                                 # noqa: BLE001
            w, h = 0, 0
    return w, h


def clean_img_dirs(root, keep):
    base = os.path.join(root, IMG_DIR)
    gone = []
    if not os.path.isdir(base):
        return gone
    for name in sorted(os.listdir(base)):
        p = os.path.join(base, name)
        if not os.path.isdir(p) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", name) or name in keep:
            continue
        shutil.rmtree(p, ignore_errors=True)
        gone.append(name)
    return gone


# ---------------------------------------------------------------- 강원일보
def kw_rows(date):
    """지면 목록 페이지 → [{'label': '01판 05면', 'ed': 1, 'page': 5, 'jpg': url, ...}] (페이지에 나온 순서 그대로)"""
    url = "%s/pdfList/%s" % (KW_HOST, date.strftime("%Y%m%d"))
    h = fetch(url)
    rows = []
    for m in re.finditer(r'<div class="edition_page_row">(.*?)(?=<div class="edition_page_row">|<div id="pdfModal")', h, re.S):
        body = m.group(1)
        im = re.search(r'<img[^>]+src="([^"]+?\.jpg)"', body)
        if not im:
            continue
        lb = re.search(r'edition_page_info">\s*<div>(.*?)</div>', body, re.S)
        label = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", lb.group(1)))).strip() if lb else ""
        mm = re.match(r"(\d+)\s*판\s*(\d+)\s*면", label)
        rows.append({
            "label": label,
            "ed": int(mm.group(1)) if mm else 0,
            "page": int(mm.group(2)) if mm else 0,
            "jpg": im.group(1),
        })
    return rows, url


def kw_rows_cdn(date, max_pages=40):
    """목록 페이지가 503일 때의 대비책 — 지면 이미지 주소 규칙(YYYYMMDD_0101_010NN)으로 면 수를 셉니다.
    CDN(네이버 클라우드)은 사이트와 따로 떠 있어서 이쪽은 살아 있는 날이 많습니다.
    이름표는 목록 페이지에서 읽은 것과 같은 꼴로 만듭니다('01판 05면') — 지어낸 값이 아니라 파일 이름 그대로입니다."""
    rows = []
    urls = ["%s/%s/%s_0101_01%03d.jpg" % (KW_CDN, date.strftime("%Y/%m/%d"), date.strftime("%Y%m%d"), n)
            for n in range(1, max_pages + 1)]
    oks = head_many(urls)
    for n, (url, ok) in enumerate(zip(urls, oks), 1):
        if ok:
            rows.append({"label": "01판 %02d면" % n, "ed": 1, "page": n, "jpg": url})
        else:
            break                       # 지면 번호는 1번부터 끊김 없이 이어집니다 — 처음 빈 면에서 멈춤
    return rows


def kw_day(date, root, imgs=True, force=False):
    """그 날 지면 한 벌 → {'date','label','pages':[...]} · 지면이 없는 날은 None"""
    rows, list_url, how = [], "", "list"
    try:
        rows, list_url = kw_rows(date)
    except Exception as e:                                # noqa: BLE001
        print("[warn] 강원일보 목록 %s — %s (이미지 주소로 면 수를 셉니다)" % (date.isoformat(), e), file=sys.stderr)
    if not rows:
        rows = kw_rows_cdn(date)
        how = "cdn"
        list_url = "%s/pdfList/%s" % (KW_HOST, date.strftime("%Y%m%d"))
    if not rows:
        return None
    iso = date.isoformat()
    pages = []
    for i, r in enumerate(rows, 1):
        base = re.sub(r"\.jpg$", "", r["jpg"])
        pg = {
            "n": i,
            "label": r["label"] or ("%02d면" % i),
            "ed": r["ed"],
            "page": r["page"] or i,
            "img": base + "_hd.jpg",          # 확대해서 읽는 화질(원본 3227px)
            "jpg": base + ".jpg",             # 가벼운 화질(745px)
            "pdf": base + ".pdf",             # 원본 PDF
        }
        pages.append(pg)

    if imgs:
        def _thumb(pg):
            rel = "%s/%s/kw-%02d.t.webp" % (IMG_DIR, iso, pg["n"])
            try:
                raw = fetch_bytes(pg["jpg"])
                w, h = save_thumb(raw, rel, root, force=force)
                pg["thumb"] = rel
                pg["tw"], pg["th"] = w, h
            except Exception as e:                        # noqa: BLE001
                print("[warn] 썸네일 %s %s면 — %s" % (iso, pg["n"], e), file=sys.stderr)
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(max_workers=4) as ex:
            list(ex.map(_thumb, pages))

    # 확대용 HD·PDF 가 정말 열리는지 (24면 × 2회 — 한꺼번에 확인)
    oks = head_many([pg["img"] for pg in pages] + [pg["pdf"] for pg in pages])
    hd = oks[:len(pages)]
    pdf = oks[len(pages):]
    for pg, h, p in zip(pages, hd, pdf):
        pg["hd_ok"] = h
        if not h:
            pg["img"] = pg["jpg"]                         # HD 가 없으면 가벼운 화질로
        pg["pdf_ok"] = p

    return {
        "date": iso,
        "label": "%d/%d(%s)" % (date.month, date.day, WEEKDAY[date.weekday()]),
        "list_url": list_url,
        "pages": pages,
        "via": how,          # list = 지면 목록 페이지에서 읽음 · cdn = 목록이 막혀 이미지 주소로 셈
    }


# ---------------------------------------------------------------- 강원도민일보
def kd_probe(today):
    """위고뷰 지면 목록이 로그인 없이 열리는지 확인. 지금은 늘 401(AUTH-4010 인증 필요)입니다."""
    url = "https://kado.wigoview.com/api/v1/viewer/editions/manifest?day=%s" % today.isoformat()
    try:
        req = urllib.request.Request(url, headers={
            "User-Agent": UA, "Accept": "application/json",
            "Referer": "https://kado.wigoview.com/",
        })
        with urllib.request.urlopen(req, timeout=20) as r:
            body = r.read().decode("utf-8", "replace")
            data = json.loads(body)
            if data.get("result"):
                return {"status": "ok", "note": "", "manifest": data}
            return {"status": "empty", "note": "지면 목록이 비어 있어요", "raw": body[:300]}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")[:300]
        return {"status": "login" if e.code == 401 else "error", "code": e.code, "note": body}
    except Exception as e:                                # noqa: BLE001
        return {"status": "error", "note": str(e)[:200]}


def kd_block(today, days=2):
    """강원도민일보 — 지면 데이터 대신 안내 페이지로 가는 바로가기.
    위고뷰 직주소(kado.wigoview.com/?view_date=…)는 provider 파라미터가 없어
    '현재 서비스 이용이 원활하지 않습니다(provider는 필수 파라미터입니다)' 화면이 뜽니다(v97 확인).
    강원도민일보 지면보기 안내 페이지를 거쳐 카카오 로그인 후 '지면보러가기'를 눌러야 열립니다."""
    probe = kd_probe(today)
    links = []
    for i in range(days):
        d = today - dt.timedelta(days=i)
        links.append({
            "date": d.isoformat(),
            "label": "%d/%d(%s)" % (d.month, d.day, WEEKDAY[d.weekday()]),
            "url": KD_GUIDE,
        })
    return {
        "id": "kd",
        "name": "강원도민일보",
        "short": "도민일보",
        "home": KD_GUIDE,
        "guide": KD_GUIDE,
        "ok": probe.get("status") == "ok",
        "login": probe.get("status") == "login",
        "status": probe.get("status"),
        "note": ("강원도민일보 지면보기 페이지(kado.net)에서 카카오 로그인 후 '지면보러가기'를 누르면 "
                 "오늘·어제 지면이 열립니다."),
        "days": links,
    }


# ---------------------------------------------------------------- 조립
def load_prev(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:                                     # noqa: BLE001
        return {}


def build(today, days=2, lookback=8, root=None, imgs=True, force=False, prev=None):
    root = root or ROOT
    prev = prev or {}
    prev_days = {}
    for p in (prev.get("papers") or []):
        if p.get("id") == "kw":
            for d in p.get("days") or []:
                prev_days[d.get("date")] = d

    got = []
    for i in range(lookback + 1):
        if len(got) >= days:
            break
        d = today - dt.timedelta(days=i)
        try:
            day = kw_day(d, root, imgs=imgs, force=force)
        except Exception as e:                            # noqa: BLE001
            print("[warn] 강원일보 %s — %s" % (d.isoformat(), e), file=sys.stderr)
            day = None
        if day:
            got.append(day)
        elif d.isoformat() in prev_days:
            print("[warn] 강원일보 %s 목록을 못 받아 지난번 수집분을 그대로 씁니다" % d.isoformat(), file=sys.stderr)
            got.append(dict(prev_days[d.isoformat()], stale=True))
            break
        time.sleep(0.3)

    kw = {
        "id": "kw",
        "name": "강원일보",
        "short": "강원일보",
        "home": "%s/pdfList" % KW_HOST,
        "ok": bool(got),
        "days": got,
    }
    return {
        "updated": dt.datetime.now(KST).strftime("%Y-%m-%d %H:%M"),
        "source": ("강원일보 지면 서비스(kwnews.co.kr/pdfList) — 면 이름표·jpg/pdf 주소를 그대로 읽고, "
                   "확대용 HD jpg·원본 PDF 는 네이버 클라우드 공개 주소를 그대로 씀 · 썸네일만 300px WebP 로 저장"
                   " · 강원도민일보는 위고뷰 로그인 필요라 안내 페이지 바로가기만"),
        "papers": [kw, kd_block(today, days=days)],
    }


def counts(data):
    kw = next((p for p in data.get("papers") or [] if p.get("id") == "kw"), {})
    rows = []
    for d in kw.get("days") or []:
        rows.append("%s %d면" % (d.get("date"), len(d.get("pages") or [])))
    return " · ".join(rows) or "강원일보 지면 없음"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=2)
    ap.add_argument("--today", default="")
    ap.add_argument("--lookback", type=int, default=8, help="지면 없는 날(주말)을 건너뛰며 거슬러 볼 최대 일수")
    ap.add_argument("--out", default=ROOT)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--no-imgs", action="store_true", help="썸네일은 받지 않고 목록만(빠른 점검)")
    ap.add_argument("--refresh-imgs", action="store_true", help="이미 받은 썸네일도 다시 만들기")
    args = ap.parse_args()

    today = dt.date.fromisoformat(args.today) if args.today else dt.datetime.now(KST).date()
    root = os.path.abspath(args.out)
    path = os.path.join(root, OUT_NAME)
    prev = load_prev(path)
    data = build(today, days=max(1, args.days), lookback=max(0, args.lookback), root=root,
                 imgs=not args.no_imgs, force=args.refresh_imgs, prev=prev)

    if args.dry_run:
        print(json.dumps(data, ensure_ascii=False, indent=1)[:4000])
        return 0
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("저장: %s · %s" % (path, counts(data)))
    kw = next((p for p in data["papers"] if p.get("id") == "kw"), {})
    thumbs = sum(1 for d in kw.get("days") or [] for p in d.get("pages") or [] if p.get("thumb"))
    print("썸네일 %d장 (papers_kw/)" % thumbs)
    gone = clean_img_dirs(root, {d["date"] for d in kw.get("days") or []})
    if gone:
        print("지난 썸네일 폴더 정리: %s" % ", ".join(gone))
    kd = next((p for p in data["papers"] if p.get("id") == "kd"), {})
    print("강원도민일보: %s" % ("지면 목록 열림" if kd.get("ok") else
                            ("로그인 필요(AUTH-4010)" if kd.get("login") else "확인 불가")))
    return 0


if __name__ == "__main__":
    sys.exit(main())
