#!/usr/bin/env node
/* 🦉 핫초링고 문제 내용 검사 (v98)
   lingo.js 의 UNITS 배열을 그대로 읽어, 유닛·레슨·문제 구성과 정답 표시가
   화면 규칙(그림 고르기·단어 조각·듣고 쓰기·말하기)에 맞는지 확인합니다.
   실행: node scripts/test_lingo_content.js
*/
const fs = require("fs");
const path = require("path");
const FILE = path.join(__dirname, "..", "lingo.js");
const src = fs.readFileSync(FILE, "utf8");

const start = src.indexOf("var UNITS = [");
const end = src.indexOf("\n  ];", start);
if (start < 0 || end < 0) {
  console.error("❌ lingo.js 에서 UNITS 배열을 찾지 못했습니다");
  process.exit(2);
}
const UNITS = eval(src.slice(start + "var UNITS = ".length, end + 4));

let bad = 0, n = 0;
const typesSeen = {};
const fail = (m) => { console.log("   · " + m); bad++; };

UNITS.forEach((u, ui) => {
  if (!u.id || !u.name || !u.c) fail(`${ui + 1}번째 유닛 기본 정보 없음`);
  if (u.lessons.length !== 4) fail(`${u.id} 레슨 ${u.lessons.length}개 (4개여야 함)`);
  u.lessons.forEach((l, li) => {
    const counts = { pick: 0, build: 0, type: 0, say: 0 };
    l.qs.forEach((q, qi) => {
      n++;
      counts[q.t] = (counts[q.t] || 0) + 1;
      typesSeen[q.t] = (typesSeen[q.t] || 0) + 1;
      const where = `${u.id}-L${li + 1} Q${qi + 1}`;
      if (q.t === "pick") {
        if (!q.q) fail(`${where} 문제 한국어 없음`);
        if (q.opts.length !== 4) fail(`${where} 선택지 ${q.opts.length}개 (4개여야 함)`);
        const hits = q.opts.filter((o) => o[2] === q.q);
        if (hits.length !== 1) fail(`${where} '${q.q}' 와 한국어가 같은 선택지 ${hits.length}개`);
        const words = q.opts.map((o) => o[1]);
        if (new Set(words).size !== words.length) fail(`${where} 선택지 영어 중복`);
        const kos = q.opts.map((o) => o[2]);
        if (new Set(kos).size !== kos.length) fail(`${where} 선택지 한국어 중복`);
        q.opts.forEach((o) => { if (!o[0] || !o[1] || !o[2]) fail(`${where} 선택지 항목 부족`); });
      } else if (q.t === "build") {
        if (!q.ko || !q.en) fail(`${where} ko/en 없음`);
        const base = q.en.replace(/[.!?]+$/, "").trim().split(/\s+/);
        const extras = q.extra || [];
        if (!extras.length) fail(`${where} 방해 조각 없음`);
        extras.forEach((w) => {
          if (base.map((x) => x.toLowerCase()).indexOf(String(w).toLowerCase()) >= 0) {
            fail(`${where} 방해 조각이 정답과 겹침: ${w}`);
          }
        });
        if (new Set(extras).size !== extras.length) fail(`${where} 방해 조각 중복`);
      } else if (q.t === "type" || q.t === "say") {
        if (!q.en || !q.ko) fail(`${where} en/ko 없음`);
      } else {
        fail(`${where} 알 수 없는 유형: ${q.t}`);
      }
      if (q.en && !/[.!?]$/.test(q.en) && q.t !== "pick") fail(`${where} 문장부호 없음: ${q.en}`);
      if (q.en && /[A-Z]/.test(q.en[0]) === false && q.t !== "pick") fail(`${where} 대문자로 시작하지 않음: ${q.en}`);
    });
    if (l.qs.length < 6 || l.qs.length > 8) fail(`${u.id}-L${li + 1} 문제 ${l.qs.length}개 (6~8개)`);
    ["pick", "build", "type", "say"].forEach((t) => {
      if (!counts[t]) fail(`${u.id}-L${li + 1} ${t} 유형 없음`);
    });
    if (!l.title) fail(`${u.id}-L${li + 1} 레슨 제목 없음`);
  });
});

console.log("🦉 핫초링고 내용 검사");
console.log(`   유닛 ${UNITS.length} · 레슨 ${UNITS.reduce((a, u) => a + u.lessons.length, 0)} · 문제 ${n} · 유형 ${JSON.stringify(typesSeen)}`);
if (bad) {
  console.log(`\n❌ 문제 ${bad}건`);
  process.exit(1);
}
console.log("✅ 내용 검사 통과");
