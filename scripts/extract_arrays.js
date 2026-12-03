#!/usr/bin/env node
/* =====================================================================
   index.html 안의 학습 데이터 배열(WORDS·GRAMMAR·READING·LISTEN·SENSE)을
   실제 JS 엔진으로 평가해 JSON 통계로 뽑아 줍니다.

   쓰는 곳: scripts/daily_health_check.py (매일 무결성 점검)
   사용법: node scripts/extract_arrays.js [index.html 경로]
   출력  : 표준출력 JSON 한 덩어리
   ===================================================================== */
'use strict';
const fs = require('fs');
const vm = require('vm');

const file = process.argv[2] || 'index.html';
const src = fs.readFileSync(file, 'utf8');

/* "var NAME = [" 부터 짝이 맞는 "]" 까지 잘라 낸다 (문자열·템플릿 안의 괄호는 건너뜀) */
function extract(name) {
  const m = new RegExp('var\\s+' + name + '\\s*=\\s*\\[').exec(src);
  if (!m) return null;
  let i = m.index + m[0].length - 1;
  let depth = 0;
  let quote = null;
  while (i < src.length) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
    } else if (ch === '[') {
      depth += 1;
    } else if (ch === ']') {
      depth -= 1;
      if (depth === 0) return src.slice(m.index + m[0].length - 1, i + 1);
    }
    i += 1;
  }
  return null;
}

const out = { ok: true, arrays: {}, errors: [] };

for (const name of ['WORDS', 'GRAMMAR', 'READING', 'LISTEN', 'SENSE']) {
  const block = extract(name);
  if (!block) { out.errors.push(name + ': 배열을 찾지 못함'); continue; }
  try {
    const val = vm.runInNewContext('(' + block + ')', Object.create(null), { timeout: 10000 });
    out.arrays[name] = { length: val.length, items: val };
  } catch (e) {
    out.errors.push(name + ': 평가 오류 ' + e.message);
  }
}

/* 파생 통계 — 단어 회차별 개수·중복·필수 키 */
if (out.arrays.WORDS) {
  const words = out.arrays.WORDS.items;
  const byDay = {};
  const seen = {};
  const missing = [];
  const dayDup = [];
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i] || {};
    byDay[w.d] = (byDay[w.d] || 0) + 1;
    for (const k of ['d', 'w', 'p', 'pos', 'm', 's', 'c']) {
      if (w[k] === undefined || w[k] === null || w[k] === '') missing.push({ i: i, w: w.w || '?', key: k });
    }
    const id = w.d + '|' + w.w;
    if (seen[id]) dayDup.push({ day: w.d, word: w.w });
    seen[id] = 1;
  }
  const uniq = {};
  for (const w of words) uniq[w.w] = 1;
  out.words = {
    total: words.length,
    unique: Object.keys(uniq).length,
    byDay: byDay,
    maxDay: Math.max.apply(null, Object.keys(byDay).map(Number).concat([0])),
    missing: missing.slice(0, 20),
    missingCount: missing.length,
    dayDup: dayDup.slice(0, 20),
    dayDupCount: dayDup.length
  };
}
if (out.arrays.GRAMMAR) {
  const g = out.arrays.GRAMMAR.items;
  const bad = [];
  g.forEach((q, i) => {
    const opts = (q && q.opts) || [];
    if (!Array.isArray(opts) || opts.length !== 4) bad.push({ i: i, why: '보기 ' + (opts ? opts.length : 0) + '개' });
    else if (!(q.a >= 0 && q.a < opts.length)) bad.push({ i: i, why: '정답 없는 문제' });
    else for (const k of ['tag', 'q', 'tip']) if (!q[k]) bad.push({ i: i, why: k + ' 없음' });
  });
  out.grammar = { length: g.length, bad: bad.slice(0, 20), badCount: bad.length };
}
for (const name of ['READING', 'LISTEN', 'SENSE']) {
  if (!out.arrays[name]) continue;
  const arr = out.arrays[name].items;
  const bad = [];
  arr.forEach((q, i) => {
    if (!q || !Array.isArray(q.opts) && !Array.isArray(q.o)) bad.push({ i: i, why: '보기 없음' });
    else {
      const opts = q.opts || q.o;
      const a = (q.a !== undefined ? q.a : q.answer);
      if (!(a >= 0 && a < opts.length)) bad.push({ i: i, why: '정답 번호 범위 밖' });
    }
  });
  out[name.toLowerCase()] = { length: arr.length, bad: bad.slice(0, 20), badCount: bad.length };
}

process.stdout.write(JSON.stringify(out));
