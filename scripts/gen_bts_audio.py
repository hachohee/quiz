#!/usr/bin/env python3
"""🎙 BTS 잡기 — 멤버별 응원 음성 생성기 (edge_tts 합성 음성)

⚠️ 실제 BTS 멤버의 육성 녹음이 아니라, 멤버마다 다른 한국어 신경망 음성·높낮이·속도로
   만든 '합성 음성'입니다. (방송·위버스 클립에서 목소리를 뜯어 오지 않습니다.)

   v65(2026-12-02)부터 audio/bts/ 에는 실제 멤버 육성 클립 28개가 들어 있습니다.
   이 스크립트는 '합성 음성으로 되돌릴 때' 쓰는 복구용입니다(--force 필요).

파일 이름 규칙 (index.html 의 btsVoiceUrl() 과 같음):
  audio/bts/{id}_{kind}.mp3      kind = cheer1 | cheer2 | oops | catch
  → 같은 이름의 '진짜 목소리' 파일을 이 자리에 넣으면 앱이 그 파일을 그대로 재생합니다.

사용:
  python3 scripts/gen_bts_audio.py            # 없는 것만 생성
  python3 scripts/gen_bts_audio.py --force    # 전부 다시 생성
"""
import argparse
import asyncio
import json
import os
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio", "bts")

# 멤버별 음색 프로필 — 같은 엔진이라도 목소리·속도·높낮이를 다르게 줘서 7명이 구분되게
MEMBERS = [
    {
        "id": "rm", "n": "RM",
        "voice": "ko-KR-InJoonNeural", "rate": "-4%", "pitch": "-8Hz", "volume": "+0%",
        "lines": {
            "cheer1": "좋아, 이 흐름이야!",
            "cheer2": "리더가 인정했어.",
            "oops": "괜찮아, 한 번 더 보면 돼.",
            "catch": "리더는 내 편이야.",
        },
    },
    {
        "id": "jin", "n": "진",
        "voice": "ko-KR-HyunsuMultilingualNeural", "rate": "+3%", "pitch": "+24Hz", "volume": "+0%",
        "lines": {
            "cheer1": "잘했어요!",
            "cheer2": "오, 센스 있는데요?",
            "oops": "어? 아깝다! 다시 해봐요.",
            "catch": "월드와이드 핸섬, 내 편 완료!",
        },
    },
    {
        "id": "suga", "n": "슈가",
        "voice": "ko-KR-InJoonNeural", "rate": "-12%", "pitch": "-22Hz", "volume": "-4%",
        "lines": {
            "cheer1": "그렇지.",
            "cheer2": "나쁘지 않아.",
            "oops": "천천히. 다시.",
            "catch": "내 편은 확실해.",
        },
    },
    {
        "id": "jhope", "n": "제이홉",
        "voice": "ko-KR-HyunsuMultilingualNeural", "rate": "+10%", "pitch": "+14Hz", "volume": "+6%",
        "lines": {
            "cheer1": "선샤인!",
            "cheer2": "분위기 좋아!",
            "oops": "괜찮아! 다음에 맞히면 돼!",
            "catch": "분위기 메이커, 접수 완료!",
        },
    },
    {
        "id": "jimin", "n": "지민",
        "voice": "ko-KR-HyunsuMultilingualNeural", "rate": "+5%", "pitch": "+32Hz", "volume": "+0%",
        "lines": {
            "cheer1": "완벽해!",
            "cheer2": "딱 맞았어!",
            "oops": "아깝다~ 한 번 더!",
            "catch": "지민이 하트까지, 내 거야!",
        },
    },
    {
        "id": "v", "n": "뷔",
        "voice": "ko-KR-InJoonNeural", "rate": "-2%", "pitch": "+4Hz", "volume": "+0%",
        "lines": {
            "cheer1": "좋아, 딱 맞았어.",
            "cheer2": "그거지!",
            "oops": "이런, 조금만 더!",
            "catch": "뷔는 내 편이야.",
        },
    },
    {
        "id": "jungkook", "n": "정국",
        "voice": "ko-KR-HyunsuMultilingualNeural", "rate": "+7%", "pitch": "+8Hz", "volume": "+4%",
        "lines": {
            "cheer1": "오케이!",
            "cheer2": "그 정도면 합격!",
            "oops": "괜찮아요, 다시 가면 되죠!",
            "catch": "막내까지 접수 완료!",
        },
    },
]


async def say(text, path, voice, rate, pitch, volume):
    com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume)
    await com.save(path)


async def main(force):
    os.makedirs(OUT, exist_ok=True)
    made = skipped = 0
    manifest = []
    for m in MEMBERS:
        for kind, text in m["lines"].items():
            name = "%s_%s.mp3" % (m["id"], kind)
            path = os.path.join(OUT, name)
            manifest.append({
                "member": m["n"], "id": m["id"], "kind": kind,
                "file": "audio/bts/" + name, "text": text,
                "voice": m["voice"], "rate": m["rate"], "pitch": m["pitch"],
            })
            if os.path.exists(path) and not force:
                skipped += 1
                continue
            await say(text, path, m["voice"], m["rate"], m["pitch"], m["volume"])
            size = os.path.getsize(path)
            print("  ✓ %-22s %6d B  %s" % (name, size, text))
            made += 1
    if made == 0:
        print("이미 28개가 있습니다. 그대로 두었습니다(실제 육성 클립일 수 있음).")
        print("합성 음성으로 되돌리려면 --force 로 다시 생성하세요.")
        return
    with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump({
            "note": "합성 음성(edge_tts)입니다. 실제 BTS 멤버 육성 녹음이 아닙니다. "
                    "같은 파일 이름으로 진짜 클립을 넣으면 앱이 그 파일을 재생합니다.",
            "count": len(manifest),
            "clips": manifest,
        }, f, ensure_ascii=False, indent=1)
    print("생성 %d · 건너뜀 %d · 전체 %d개" % (made, skipped, len(manifest)))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    asyncio.run(main(args.force))
