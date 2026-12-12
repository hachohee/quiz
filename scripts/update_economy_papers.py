#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""행복핫초 💰 재정 → 📰 매일경제 · 한국경제 신문보기 데이터 만들기

최근 3일치 **매일경제 1·2면**과 **한국경제 A1·A2면**을 실제 지면에서 모아
`economy_papers.json` 으로 저장합니다. 지어내는 값은 하나도 없습니다 —
못 받은 면은 `missing` 에 적고 화면에서 '확인 불가'로 표시합니다.

v93(초희 요청 12/10 "1,2면 이미지도 화면에 보여줘"): 지면 **이미지**까지 함께 저장합니다.
  · 매경  https://wimg.mk.co.kr/mkde/YYYY/MM/DD/page/01_0N_ORG.jpg   (A1·A2면 · 로그인 없이 공개)
  · 한경  https://plusimg.hankyung.com/apps/image.load?date=YYYYMMDD&ftype=A&sz=myun2400&face=A00N
  · 원본을 그대로 걸지 않고 1000px WebP(q72)+썸네일(300px)로 줄여 `papers/날짜/`에 저장
    (한경 원본은 2300×3348 · 1.9MB라 폰에서 그대로 열면 느립니다)
  · 두 신문사 모두 '지면 PDF'는 로그인·유료(매경 24시간 결제 / 한경 인쇄 팝업)라 쓰지 않습니다.

    python3 scripts/update_economy_papers.py                 # 오늘 포함 3일치
    python3 scripts/update_economy_papers.py --days 3
    python3 scripts/update_economy_papers.py --today 2026-12-07   # 테스트: 그날을 기준으로
    python3 scripts/update_economy_papers.py --dry-run           # 파일 쓰지 않고 결과만
    python3 scripts/update_economy_papers.py --no-imgs           # 지면 이미지는 건드리지 않고 글자만
    python3 scripts/update_economy_papers.py --refresh-imgs      # 이미 받아 둔 지면 이미지도 다시 받기

쓰는 곳(공개 페이지·무료로 보이는 지면 목록):
  · 매경  오늘의매경   https://www.mk.co.kr/today-paper?date=YYYYMMDD
  · 한경  지면 index   https://plus.hankyung.com/apps/newspaper.index?date=YYYYMMDD
          지면 기사     /apps/newsinside.view?...  (A1·A2는 무료 열람 · 본문 첫 문단을 요약으로)
  · 실시간 헤드라인    매경 경제 RSS 30100041 · 한경 경제 feed/economy

지난 3일 밖의 날짜는 지웁니다(파일·`papers/` 폴더 모두 — 계속 커지지 않게). 오늘 새로
못 받은 면이 있으면 예전 파일에 있던 그 날짜 데이터를 그대로 살려 둡니다.
"""

import argparse
import datetime as dt
import html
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
OUT_NAME = "economy_papers.json"
UA = ("Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36")
WEEKDAY = ["월", "화", "수", "목", "금", "토", "일"]

MK_PAGES = (1, 2)          # 1면·2면
HK_FACES = ("A001", "A002")  # A1면·A2면

IMG_DIR = "papers"         # work/toeic-bts-quiz/papers/YYYY-MM-DD/mk-1.webp
IMG_PAGES = (1, 2)         # 지면 이미지를 담는 면
IMG_MAX_W = 1000           # 폰에서 확대해도 활자가 버티는 선(원본 매경 1150 · 한경 2300)
IMG_Q = 72
THUMB_W = 300              # 카드에 붙는 작은 미리보기
THUMB_Q = 62


# ---------------------------------------------------------------- HTTP
def fetch_curl(url, timeout=25):
    """한경 feed 는 파이썬 urllib 을 403 으로 막습니다(브라우저 지문 검사) — curl 로 받습니다."""
    exe = shutil.which("curl")
    if not exe:
        raise RuntimeError("curl 없음")
    p = subprocess.run(
        [exe, "-sSL", "--compressed", "-m", str(timeout), "-A", UA,
         "-H", "Accept-Language: ko-KR,ko;q=0.9", url],
        capture_output=True, timeout=timeout + 10)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError("curl %s — %s" % (p.returncode, p.stderr.decode("utf-8", "replace")[:120]))
    return p.stdout.decode("utf-8", "replace")


CHALLENGE = ("Just a moment", "cf-browser-verification", "Enable JavaScript and cookies", "Attention Required")


def blocked_page(txt):
    head = (txt or "")[:3000]
    return any(k in head for k in CHALLENGE)


def fetch(url, tries=3, timeout=25):
    """한경(hankyung.com)은 파이썬 urllib 을 Cloudflare 로 막아서 curl 로 받습니다."""
    last = None
    for n in range(tries):
        txt = None
        if "hankyung.com" in url:
            try:
                txt = fetch_curl(url, timeout)
            except Exception as e:                        # noqa: BLE001
                last = e
        if not txt:
            try:
                req = urllib.request.Request(url, headers={
                    "User-Agent": UA,
                    "Accept-Language": "ko-KR,ko;q=0.9",
                    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                })
                with urllib.request.urlopen(req, timeout=timeout) as r:
                    txt = r.read().decode("utf-8", "replace")
            except urllib.error.HTTPError as e:
                last = e
                if e.code in (401, 403, 429):
                    try:
                        txt = fetch_curl(url, timeout)
                    except Exception as e2:               # noqa: BLE001
                        last = e2
            except (urllib.error.URLError, TimeoutError, OSError) as e:
                last = e
        if txt and blocked_page(txt):
            last = RuntimeError("차단 페이지(Cloudflare)")
            txt = None
        if txt:
            return txt
        time.sleep(1.2 * (n + 1))
    raise RuntimeError("%s — %s" % (url, last))


def fetch_bytes(url, timeout=60):
    """지면 이미지는 **바이트 그대로** 받습니다(한경은 Content-Disposition: attachment 라 글자로 읽으면 깨짐)."""
    exe = shutil.which("curl")
    if not exe:
        raise RuntimeError("curl 없음")
    p = subprocess.run(
        [exe, "-sSL", "--compressed", "-m", str(timeout), "-A", UA,
         "-H", "Accept-Language: ko-KR,ko;q=0.9",
         "-H", "Referer: https://hachohee.github.io/", url],
        capture_output=True, timeout=timeout + 10)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError("curl %s — %s" % (p.returncode, p.stderr.decode("utf-8", "replace")[:120]))
    return p.stdout


def clean(s):
    s = re.sub(r"<br\s*/?>", "\n", s or "")
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(s)
    s = s.replace("\u200b", "").replace("\xa0", " ")
    return re.sub(r"[ \t]+", " ", s).strip()


def lines(s):
    return [x.strip(" ·-") for x in clean(s).split("\n") if x.strip(" ·-")]


def one_line(s):
    return re.sub(r"\s+", " ", s or "").strip()


def first_sentences(text, limit=120):
    """본문 첫 문단에서 앞 두 문장 정도만 요약으로."""
    t = one_line(text)
    if not t:
        return ""
    cut = t
    m = None
    for mm in re.finditer(r"[.!?。]\s", t):
        if mm.end() <= limit + 40:
            m = mm
    if m:
        cut = t[:m.end()].strip()
    if len(cut) > limit:
        cut = cut[:limit].rstrip() + "…"
    return cut


# ---------------------------------------------------------------- 지면 이미지
# 왜 저장해서 쓰나: 원본 URL 을 그대로 <img> 에 걸면 ① 한경은 1.9MB·no-store 라 볼 때마다
# 다시 받고 ② 두 신문사 모두 언젠가 주소 규칙이 바뀌면 화면이 깨집니다. 그래서 1000px WebP 로
# 줄여 저장소에 넣고, 못 받은 면은 이미지 없이(글자만) 보여 줍니다 — 추정·합성은 하지 않습니다.
def page_img_url(pid, date, page):
    if pid == "mk":
        return "https://wimg.mk.co.kr/mkde/%s/page/01_%02d_ORG.jpg" % (date.strftime("%Y/%m/%d"), page)
    return ("https://plusimg.hankyung.com/apps/image.load?date=%s&ftype=A&sz=myun2400&face=A%03d"
            % (date.strftime("%Y%m%d"), page))


def _img_size(path):
    try:
        from PIL import Image
        with Image.open(path) as im:
            return int(im.width), int(im.height)
    except Exception:                                     # noqa: BLE001
        return 0, 0


def _to_webp(raw, dest, max_w, quality):
    """JPEG 바이트 → WebP(가로 max_w 이하). 실패하면 예외를 올려 보내고 반쪽 파일은 남기지 않는다."""
    from PIL import Image
    import io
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


def save_page_img(pid, date, root, page, force=False):
    """지면 한 면을 papers/날짜/pid-N.webp + .t.webp 로. 이미 있으면 다시 안 받는다."""
    isod = date.isoformat()
    rel = "%s/%s/%s-%d.webp" % (IMG_DIR, isod, pid, page)
    thumb = "%s/%s/%s-%d.t.webp" % (IMG_DIR, isod, pid, page)
    dest = os.path.join(root, rel)
    tdest = os.path.join(root, thumb)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if force or not (os.path.exists(dest) and os.path.getsize(dest) > 5000):
        raw = fetch_bytes(page_img_url(pid, date, page))
        if not raw.startswith(b"\xff\xd8\xff"):
            raise RuntimeError("JPEG 가 아님(%d바이트)" % len(raw))
        _to_webp(raw, dest, IMG_MAX_W, IMG_Q)
        _to_webp(raw, tdest, THUMB_W, THUMB_Q)
    elif not os.path.exists(tdest):
        with open(dest, "rb") as f:
            _to_webp(f.read(), tdest, THUMB_W, THUMB_Q)
    w, h = _img_size(dest)
    if not (w and h):
        raise RuntimeError("저장한 이미지를 다시 못 읽음")
    return {"img": rel, "thumb": thumb, "iw": w, "ih": h, "isrc": page_img_url(pid, date, page)}


def attach_images(p, date, root, force=False):
    """그 신문의 1·2면에 지면 이미지 경로를 붙인다. 못 받은 면은 그대로 두고 경고만."""
    got = []
    for pg in p.get("pages") or []:
        n = pg.get("page")
        if n not in IMG_PAGES:
            continue
        try:
            pg.update(save_page_img(p["id"], date, root, n, force=force))
            got.append(n)
        except Exception as e:                            # noqa: BLE001
            print("[warn] 지면 이미지 %s %s %s면 — %s" % (p["id"], date.isoformat(), n, e), file=sys.stderr)
    return got


def clean_img_dirs(root, keep):
    """papers/ 안에서 이번 3일 밖 날짜 폴더를 지운다(저장소가 계속 커지지 않게)."""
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


# ---------------------------------------------------------------- 매일경제
def mk_day(date):
    """오늘의매경 지면 목록 → {'pages': [...], 'url': ...}"""
    ymd = date.strftime("%Y%m%d")
    url = "https://www.mk.co.kr/today-paper?date=%s" % ymd
    h = fetch(url)
    pages = {}
    for m in re.finditer(r'<li class="cate_page_node" data-page_no="(\d+)">(.*?)(?=<li class="cate_page_node"|<div class="cate_page_wrap"|$)', h, re.S):
        no, body = int(m.group(1)), m.group(2)
        if no not in MK_PAGES:
            continue
        head = re.search(r'<h2 class="ttl">([^<]*)</h2>\s*<em class="cate">([^<]*)</em>', body)
        arts = []
        for a in re.finditer(
                r'<a href="(https?://[^"]+)" class="news_item".*?<h3 class="news_ttl">(.*?)'
                r'(?:<span class="writing">(.*?)</span>)?\s*</h3>\s*(?:<p class="news_desc">(.*?)</p>)?',
                body, re.S):
            link, title, writer, desc = a.groups()
            t = one_line(clean(title))
            if not t:
                continue
            art = {"t": t, "u": link}
            d = lines(desc)
            if d:
                art["d"] = d
            w = one_line(clean(writer or ""))
            if w:
                art["w"] = w
            arts.append(art)
        if arts:
            pages[no] = {
                "page": no,
                "sec": clean(head.group(2)) if head else "",
                "arts": arts,
            }
    return {
        "id": "mk",
        "name": "매일경제",
        "short": "매경",
        "url": url,
        "pages": [pages[k] for k in sorted(pages)],
    }


# ---------------------------------------------------------------- 한국경제
# plus/www 는 요청이 몰리면 Cloudflare 429(Just a moment)를 돌려줍니다.
# migrant.hankyung.com 은 같은 지면 뷰의 거울 주소라, 막히면 이쪽으로 넘어갑니다.
HK_BASES = ["https://plus.hankyung.com", "https://migrant.hankyung.com"]


def hk_get(path):
    last = None
    for base in HK_BASES:
        try:
            txt = fetch_curl(base + path)
            if blocked_page(txt):
                last = RuntimeError("%s 차단" % base)
                time.sleep(1.0)
                continue
            return txt
        except Exception as e:                            # noqa: BLE001
            last = e
        time.sleep(1.0)
    raise RuntimeError("한경 %s — %s" % (path[:40], last))


def hk_index(date):
    ymd = date.strftime("%Y%m%d")
    path = "/apps/newspaper.index?date=%s" % ymd
    h = hk_get(path)
    out = {}
    for m in re.finditer(
            r'<a[^>]+href="(/apps/newsinside\.view\?date=(\d+)&face=(A00[12])[^"]*)"[^>]*>(.*?)</a>',
            h, re.S):
        href, link_ymd, face, label = m.group(1), m.group(2), m.group(3), m.group(4)
        # 휴간일(일요일 등)에는 지면 index 가 직전 지면(토요일) 링크를 그대로 돌려줍니다.
        # 그대로 담으면 토요일 지면이 일요일 지면으로 잘못 표시되므로, 요청한 날짜와 다른 링크는 버립니다.
        if link_ymd != ymd:
            continue
        t = one_line(clean(label))
        if not t:
            continue
        out.setdefault(face, []).append({"t": t, "href": href})
    return out, "https://plus.hankyung.com" + path


def hk_article(href):
    """지면 기사 한 편 → 지면 제목·부제 줄·본문 첫 문단·온라인 원문 링크"""
    h = hk_get(href)
    face = re.search(r"(2026년 \d{2}월 \d{2}일) (A\d+)면", h)
    title = re.search(r'<header class="sbj">\s*<h2[^>]*>(.*?)</h2>', h, re.S)
    stit = re.search(r'<h3 class="stit">(.*?)</h3>', h, re.S)
    body = re.search(r'<article[^>]*id="articleBody"[^>]*>(.*?)</article>', h, re.S)
    aid = re.search(r'id="articleBody"[^>]*data-aid="(\d+)"', h)
    deck = lines(stit.group(1)) if stit else []
    if deck:
        deck = deck[1:]          # 첫 줄은 지면 제목이라 뺀다
    summary = ""
    if body:
        b = re.sub(r'<div class="articleImg[^"]*">.*?</div>', " ", body.group(1), flags=re.S)
        b = re.sub(r"<br\s*/?>", " ", b)
        paras = [one_line(clean(p)) for p in re.split(r"</p>|<br\s*/?>", b)]
        paras = [p for p in paras if len(p) > 20]
        summary = first_sentences(paras[0] if paras else "")
    return {
        "deck": deck,
        "summary": summary,
        "online_title": one_line(clean(title.group(1))) if title else "",
        "online_url": "https://www.hankyung.com/article/%s" % aid.group(1) if aid else "",
        "page_label": "%s %s면" % (face.group(1), face.group(2)) if face else "",
    }


def hk_day(date):
    idx, url = hk_index(date)
    if not idx:
        time.sleep(2.0)
        idx, url = hk_index(date)
        if not idx:
            raise RuntimeError("지면 목록 0건(휴간일이거나 차단된 것 같음)")
    pages = []
    for face in HK_FACES:
        items = idx.get(face) or []
        arts = []
        for it in items:
            art = {"t": it["t"], "u": "https://plus.hankyung.com" + it["href"]}
            try:
                extra = hk_article(it["href"])
            except Exception as e:                        # noqa: BLE001
                print("[warn] 한경 기사 못 받음 %s — %s" % (it["href"], e), file=sys.stderr)
                extra = {}
            d = extra.get("deck") or []
            if d:
                art["d"] = d
            if extra.get("summary"):
                s = extra["summary"]
                if not re.search(r"구독하시면|유료 플랫폼|프리미엄9|로그인 후", s):
                    art["s"] = s
            if extra.get("online_url"):
                art["u2"] = extra["online_url"]
            if extra.get("page_label"):
                art["pl"] = extra["page_label"]
            arts.append(art)
            time.sleep(1.2)
        if arts:
            pages.append({"page": int(face[-1]), "sec": "종합", "arts": arts})
    return {
        "id": "hk",
        "name": "한국경제",
        "short": "한경",
        "url": url,
        "pages": pages,
    }


# ---------------------------------------------------------------- 실시간
def rss_items(url, skip=(), strip_suffix=""):
    h = fetch(url)
    out = []
    for it in re.findall(r"<item>(.*?)</item>", h, re.S):
        def g(tag):
            m = re.search(r"<%s>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</%s>" % (tag, tag), it, re.S)
            return one_line(html.unescape(m.group(1))) if m else ""
        t, u, p = g("title"), g("link"), g("pubDate")
        if strip_suffix and t.endswith(strip_suffix):
            t = t[: -len(strip_suffix)].strip()
        if not t or not u.startswith("http"):
            continue
        if any(t.startswith(s) for s in skip):
            continue
        ts = ""
        m = re.search(r"(\d{1,2}):(\d{2})", p)
        if m:
            hh, mm = int(m.group(1)), m.group(2)
            if "+0000" in p or "GMT" in p:      # 구글뉴스는 GMT — KST 로
                hh = (hh + 9) % 24
            ts = "%02d:%s" % (hh, mm)
        out.append({"t": t, "u": u, "ts": ts})
    return out


def google_hk_live():
    """한경 홈페이지가 Cloudflare 로 막을 때 쓰는 우회로 — 구글뉴스 RSS(한국경제 기사만)."""
    items = rss_items("https://news.google.com/rss/search?q=site:hankyung.com&hl=ko&gl=KR&ceid=KR:ko",
                      strip_suffix="- 한국경제")
    return [x for x in items if x.get("t")][:8]


def live_block():
    mk = []
    try:
        mk = rss_items("https://www.mk.co.kr/rss/30100041/", skip=("[표]", "[포토]", "[그래픽]", "[속보]"))
    except Exception as e:                                # noqa: BLE001
        print("[warn] 매경 RSS — %s" % e, file=sys.stderr)
    hk = []
    hk_src = ""
    for feed in ("https://www.hankyung.com/feed/economy?output=rss", "https://www.hankyung.com/feed/all-news?output=rss"):
        try:
            hk = rss_items(feed)
            if hk:
                hk_src = "한경 RSS"
                break
        except Exception as e:                            # noqa: BLE001
            print("[warn] 한경 feed %s — %s" % (feed, e), file=sys.stderr)
        time.sleep(1.5)
    if not hk:
        try:
            hk = google_hk_live()
            if hk:
                hk_src = "구글뉴스 경유"
        except Exception as e:                            # noqa: BLE001
            print("[warn] 구글뉴스 대체 — %s" % e, file=sys.stderr)
    return {
        "mk": mk[:8],
        "hk": hk[:8],
        "hk_src": hk_src,
        "updated": dt.datetime.now(KST).strftime("%H:%M"),
        "links": {
            "mk_live": "https://www.mk.co.kr/news/economy/",
            "hk_live": "https://www.hankyung.com/economy",
            "mk_paper": "https://www.mk.co.kr/today-paper",
            "hk_paper": "https://plus.hankyung.com/apps/newspaper.index",
        },
    }


# ---------------------------------------------------------------- 조립
def load_prev(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:                                     # noqa: BLE001
        return {}


def prev_day(prev, date_iso):
    for d in (prev.get("days") or []):
        if d.get("date") == date_iso:
            return d
    return None


def merge_paper(new, old):
    """새로 받은 지면에 부제·요약이 비어 있으면 예전 수집분에서 채워 넣는다.
    (한경이 차단된 날에도 이미 확인해 둔 요약이 사라지지 않게) """
    if not old:
        return new
    old_by_url = {}
    for pg in old.get("pages") or []:
        for a in pg.get("arts") or []:
            if a.get("u"):
                old_by_url[a["u"]] = a
    for pg in new.get("pages") or []:
        for a in pg.get("arts") or []:
            o = old_by_url.get(a.get("u"))
            if not o:
                continue
            for k in ("d", "s", "u2", "w"):
                if not a.get(k) and o.get(k):
                    a[k] = o[k]
    return new


def build(today, days=3, prev=None, live=True, root=None, imgs=True, force_imgs=False):
    prev = prev or {}
    root = root or ROOT
    out_days = []
    for i in range(days):
        d = today - dt.timedelta(days=i)
        iso = d.isoformat()
        old = prev_day(prev, iso) or {}
        old_papers = {p.get("id"): p for p in (old.get("papers") or [])}
        papers, missing = [], []
        for pid, fn in (("mk", mk_day), ("hk", hk_day)):
            try:
                p = fn(d)
                if not p.get("pages"):
                    raise RuntimeError("기사 0건")
                papers.append(merge_paper(p, old_papers.get(pid)))
            except Exception as e:                        # noqa: BLE001
                print("[warn] %s %s — %s" % (pid, iso, e), file=sys.stderr)
                if old_papers.get(pid):
                    papers.append(dict(old_papers[pid], stale=True))
                else:
                    missing.append(pid)
                    papers.append({
                        "id": pid,
                        "name": "매일경제" if pid == "mk" else "한국경제",
                        "short": "매경" if pid == "mk" else "한경",
                        "url": ("https://www.mk.co.kr/today-paper?date=%s" % d.strftime("%Y%m%d")) if pid == "mk"
                               else ("https://plus.hankyung.com/apps/newspaper.index?date=%s" % d.strftime("%Y%m%d")),
                        "pages": [],
                        "missing": True,
                    })
        if imgs:
            for p in papers:
                if p.get("pages"):
                    attach_images(p, d, root, force=force_imgs)
        day = {
            "date": iso,
            "label": "%d/%d(%s)" % (d.month, d.day, WEEKDAY[d.weekday()]),
            "papers": papers,
        }
        if missing:
            day["missing"] = missing
        out_days.append(day)
        time.sleep(0.3)
    data = {
        "updated": dt.datetime.now(KST).strftime("%Y-%m-%d %H:%M"),
        "source": ("매일경제 오늘의매경 · 한국경제 지면(plus.hankyung.com) · 각 사 경제 RSS"
                   " · 지면 이미지: 매경 wimg.mk.co.kr(A1·A2) · 한경 plusimg.hankyung.com(A001·A002)를 1000px WebP 로 저장"),
        "days": out_days,
    }
    if live:
        data["live"] = live_block()
    return data


def counts(data):
    rows = []
    for day in data.get("days") or []:
        n = sum(len(pg.get("arts") or []) for p in day.get("papers") or [] for pg in p.get("pages") or [])
        rows.append("%s %d건" % (day.get("date"), n))
    return " · ".join(rows)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=3)
    ap.add_argument("--today", default="")
    ap.add_argument("--out", default=ROOT)
    ap.add_argument("--no-live", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--no-imgs", action="store_true", help="지면 이미지는 받지 않고 글자 데이터만(빠른 점검용 — 기존 이미지 연결도 빠짐)")
    ap.add_argument("--refresh-imgs", action="store_true", help="이미 저장된 지면 이미지도 다시 받기")
    args = ap.parse_args()

    today = dt.date.fromisoformat(args.today) if args.today else dt.datetime.now(KST).date()
    root = os.path.abspath(args.out)
    path = os.path.join(root, OUT_NAME)
    prev = load_prev(path)
    data = build(today, days=max(1, args.days), prev=prev, live=not args.no_live,
                 root=root, imgs=not args.no_imgs, force_imgs=args.refresh_imgs)

    if args.dry_run:
        print(json.dumps(data, ensure_ascii=False, indent=1)[:4000])
        return 0
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("저장: %s · %s" % (path, counts(data)))
    n_img = sum(1 for d in data["days"] for p in d.get("papers") or []
                for pg in p.get("pages") or [] if pg.get("img"))
    print("지면 이미지 %d장 (papers/ · 1·2면 × 신문 2곳 × %d일)" % (n_img, len(data["days"])))
    gone = clean_img_dirs(root, {d["date"] for d in data["days"]})
    if gone:
        print("지난 지면 이미지 폴더 정리: %s" % ", ".join(gone))
    miss = [(d["date"], d["missing"]) for d in data["days"] if d.get("missing")]
    if miss:
        print("확인 불가: " + " / ".join("%s %s" % (d, ",".join(m)) for d, m in miss))
    return 0


if __name__ == "__main__":
    sys.exit(main())
