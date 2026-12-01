#!/usr/bin/env python3
"""🎧 실전 LC 원어민 MP3 생성기 (edge_tts)

index.html 의 LISTEN 배열(Part 1~4 + 발음 워밍업)을 읽어 화자별 문장을 뽑고,
남성은 en-US-GuyNeural, 여성은 en-US-JennyNeural 로 audio/lc/*.mp3 를 만든다.

파일 이름 = {m|f}_{djb2 해시}.mp3 — index.html 안의 lcHash()/lcUrl() 과 같은 규칙이라
문제 순서가 바뀌어도 같은 문장은 같은 파일을 그대로 씁니다.

사용:
  python3 scripts/gen_lc_audio.py            # 없는 것만 생성
  python3 scripts/gen_lc_audio.py --force    # 전부 다시 생성
"""
import argparse
import asyncio
import json
import os
import re
import sys

import edge_tts
import esprima

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio", "lc")
VOICE = {"male": "en-US-GuyNeural", "female": "en-US-JennyNeural"}
TEST_TEXT = {
    "male": "Attention passengers. Flight 208 to Busan has been delayed due to heavy fog. "
            "Boarding will begin at four thirty at Gate twelve.",
    "female": "The woman is handing a document to her colleague. "
              "Your order has been shipped and will arrive by Friday.",
}


def load_listen():
    src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    blocks = re.findall(r"<script>(.*?)</script>", src, re.S)
    block = next(b for b in blocks if "var LISTEN" in b)
    tree = esprima.parseScript(block)

    def conv(n):
        if n.type == "Literal":
            return n.value
        if n.type == "ArrayExpression":
            return [conv(e) for e in n.elements]
        if n.type == "ObjectExpression":
            d = {}
            for p in n.properties:
                k = p.key.name if p.key.type == "Identifier" else p.key.value
                d[k] = conv(p.value)
            return d
        if n.type == "UnaryExpression" and n.operator == "-":
            return -conv(n.argument)
        raise ValueError(n.type)

    for decl in tree.body:
        if decl.type == "VariableDeclaration":
            for d in decl.declarations:
                if d.id.name == "LISTEN":
                    return conv(d.init)
    raise SystemExit("LISTEN 배열을 찾지 못했습니다")


def lc_hash(s):
    """index.html 의 lcHash() 와 동일 — UTF-16 코드유닛 기준 djb2-xor, base36."""
    units = s.encode("utf-16-le")
    h = 5381
    for i in range(0, len(units), 2):
        c = units[i] | (units[i + 1] << 8)
        h = ((h * 33) ^ c) & 0xFFFFFFFF
    digits = "0123456789abcdefghijklmnopqrstuvwxyz"
    if h == 0:
        return "0"
    out = ""
    while h:
        out = digits[h % 36] + out
        h //= 36
    return out


LINE_RE = re.compile(r"^\s*(M|W|Man|Woman|Male|Female)\s*[:\-]\s*", re.I)


def items_from_listen(listen):
    """[(text, role)] — index.html qListen()/renderQuestion() 이 재생하는 것과 같은 순서·성별."""
    out = []
    for i, q in enumerate(listen):
        p = q.get("p", 0)
        if p == 3:
            for line in q.get("lines") or []:
                m = LINE_RE.match(line)
                role = "male"
                text = line
                if m:
                    role = "male" if m.group(1).upper() in ("M", "MAN", "MALE") else "female"
                    text = line[m.end():]
                out.append((text, role))
            continue
        text = q.get("say")
        if not text:
            continue
        if p == 1:
            role = "male"
        elif p == 2:
            role = "female" if i % 2 else "male"
        else:  # p 0·4
            role = "male" if i % 2 else "female"
        out.append((text, role))
    return out


def fname(text, role):
    return ("f_" if role == "female" else "m_") + lc_hash(text) + ".mp3"


async def synth(text, role, path, force, sem, stats):
    if not force and os.path.exists(path) and os.path.getsize(path) > 1000:
        stats["skipped"] += 1
        return
    async with sem:
        for attempt in range(4):
            try:
                c = edge_tts.Communicate(text, VOICE[role])
                tmp = path + ".part"
                await c.save(tmp)
                size = os.path.getsize(tmp)
                if size <= 1000:
                    raise RuntimeError("too small: %d" % size)
                os.replace(tmp, path)
                stats["made"] += 1
                return
            except Exception as e:  # noqa: BLE001
                if attempt == 3:
                    stats["failed"].append((path, repr(e)[:160]))
                    print("FAIL", path, repr(e)[:160], file=sys.stderr)
                else:
                    await asyncio.sleep(1.5 * (attempt + 1))


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    listen = load_listen()
    items = items_from_listen(listen)

    # 같은 문장이 여러 번 나오면 한 파일로 (중복 제거, 성별 다르면 다른 파일)
    jobs, seen = [], set()
    for text, role in items:
        key = (role, text)
        if key in seen:
            continue
        seen.add(key)
        jobs.append((text, role, os.path.join(OUT, fname(text, role))))

    os.makedirs(OUT, exist_ok=True)
    for role, text in TEST_TEXT.items():
        jobs.append((text, role, os.path.join(OUT, "test_%s.mp3" % role)))

    stats = {"made": 0, "skipped": 0, "failed": []}
    sem = asyncio.Semaphore(6)
    await asyncio.gather(*[synth(t, r, p, args.force, sem, stats) for t, r, p in jobs])

    # 검증
    manifest, bad = [], []
    for text, role, path in jobs:
        size = os.path.getsize(path) if os.path.exists(path) else 0
        head = b""
        if size:
            with open(path, "rb") as f:
                head = f.read(3)
        ok = size > 1000 and (head[:3] == b"ID3" or head[0] == 0xFF)
        if not ok:
            bad.append(path)
        manifest.append({
            "file": os.path.basename(path), "role": role, "bytes": size,
            "text": text, "ok": ok,
        })

    manifest.sort(key=lambda x: x["file"])
    with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"voice": VOICE, "count": len(manifest),
                   "total_bytes": sum(m["bytes"] for m in manifest),
                   "items": manifest}, f, ensure_ascii=False, indent=1)

    total = sum(m["bytes"] for m in manifest)
    print("LC 문제 %d개 → 문장 %d개 → 파일 %d개" % (len(listen), len(items), len(manifest)))
    print("생성 %d · 건너뜀 %d · 실패 %d" % (stats["made"], stats["skipped"], len(stats["failed"])))
    print("용량 합계 %.2f MB" % (total / 1024 / 1024))
    if bad:
        print("깨진 파일:", *bad, sep="\n  ")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
