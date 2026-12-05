/* 냉파 레시피 매칭 엔진 (AI 호출 없음, 순수 규칙 기반)
   데이터: recipes.json — [이름, 분, 난이도(0쉬움/1보통), "재료(필수는 *표시, 대체는 >구분)", "조리법|구분",
                            (선택) 클린 1, 카테고리, "팁|구분", "표시용 재료(양 포함)"]
   2026-12-05 v77 — 🥗 21일 클린 모드(금지·허용 필터) + 클린 점심 고형식 39개 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FridgeEngine = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // 집에 있다고 보고 '부족'으로 세지 않는 기본 양념
  var BASIC = ['소금', '후추', '간장', '국간장', '설탕', '식용유', '올리브유', '참기름', '들기름',
    '고춧가루', '다진마늘', '마늘', '고추장', '된장', '쌈장', '물', '식초', '맛술', '미림'];

  /* 🥗 21일 클린 모드 — 집에 있다고 보고 부족으로 세지 않는 양념.
     클린에서는 설탕·일반 간장·식용유·고추장·된장이 쉬어가므로 BASIC 과 다릅니다. */
  var CLEAN_BASIC = ['소금', '천일염', '후추', '통후추', '올리브유', '올리브오일', '들기름', '참기름',
    '식초', '현미식초', '레몬', '레몬즙', '마늘', '다진마늘', '생강', '물',
    '국간장', '조선간장', '통깨', '깨', '스테비아', '알룰로스', '현미시럽', '대체당', '에리스리톨',
    '허브', '월계수잎', '로즈마리', '커민', '씨겨자', '만능드레싱', '클린식피클'];

  /* 21일간 제외(쉬어가는) 재료 — 가이드 PART 1 · 레시피북 '안심 양념 상자' 기준.
     words 는 부분 일치, except 는 같은 규칙 안에서 허용되는 예외. */
  var CLEAN_RULES = [
    {
      k: '유제품·달걀', why: '유제품과 달걀은 21일간 쉬어요', alt: '무가당 아몬드·코코넛 밀크로',
      words: ['우유', '치즈', '버터', '요거트', '요구르트', '생크림', '사워크림', '아이스크림', '크림',
        '계란', '달걀', '게란', '마요네즈', '연유'],
      except: ['아몬드우유', '코코넛우유', '아몬드밀크', '코코넛밀크', '헴프밀크', '무가당아몬드밀크']
    },
    {
      k: '글루텐·밀', why: '밀·보리·호밀·귀리(글루텐 곡물)는 21일간 쉬어요', alt: '현미·기장·퀴노아·메밀(100%)로',
      words: ['밀가루', '통밀', '우리밀', '호밀', '보리', '귀리', '오트밀', '스펠트', '빵', '부침가루',
        '튀김가루', '빵가루', '라면', '우동', '소면', '중면', '칼국수', '파스타', '스파게티', '마카로니',
        '쿠스쿠스', '카레가루', '카레', '수제비', '백미', '흰쌀', '쌀밥', '찹쌀'],
      except: ['메밀', '메밀면', '메밀가루', '메밀국수']
    },
    {
      k: '설탕·시럽', why: '설탕·물엿·꿀은 21일간 쉬어요', alt: '스테비아·알룰로스·현미시럽 조금으로',
      words: ['설탕', '물엿', '꿀', '시럽', '아가베', '올리고당', '매실청', '조청', '액상과당',
        '맛술', '미림', '흑설탕', '황설탕'],
      except: ['현미시럽', '스테비아', '알룰로스', '대체당', '에리스리톨', '자일리톨']
    },
    {
      k: '카페인·당 음료', why: '커피(디카페인 포함)·탄산·주류·시판 주스는 21일간 쉬어요', alt: '루이보스·캐모마일·허브티, 무가당 탄산수로',
      words: ['커피', '디카페인', '카페인', '콜라', '사이다', '탄산음료', '맥주', '소주', '와인',
        '막걸리', '보리차', '주스', '에스프레소', '아메리카노'],
      except: ['무가당탄산수']
    },
    {
      k: '일반 간장', why: '일반 진간장·양조간장에는 밀이 들어가 21일간 쉬어요', alt: '국간장(조선간장) 소량으로',
      words: ['간장'],
      except: ['국간장', '조선간장']
    },
    {
      k: '가지과 채소', why: '토마토·가지·감자·고추·피망·파프리카는 21일간 쉬어요', alt: '애호박·단호박·브로콜리·양배추로',
      words: ['토마토', '가지', '감자', '고추', '피망', '파프리카', '할라피뇨', '청양', '옥수수', '방울토마토'],
      except: ['고구마', '가지과']
    },
    {
      k: '갑각류·연체류·날것', why: '새우·게 등 갑각류, 조개·오징어 등 연체류, 날것은 21일간 쉬어요', alt: '익힌 생선(연어·고등어·광어)으로',
      words: ['새우', '게맛살', '게살', '꽃게', '대게', '홍게', '킹크랩', '크랩', '오징어', '문어', '낙지',
        '주꾸미', '조개', '홍합', '바지락', '굴', '전복', '새우젓', '액젓', '육회', '초밥', '사시미'],
      except: ['멸치']
    },
    {
      k: '대두·가공 콩', why: '일반 대두 제품(두부·두유·콩기름)과 땅콩은 21일간 쉬어요', alt: '병아리콩·렌틸콩·완두콩으로',
      words: ['두부', '두유', '콩기름', '콩가루', '콩비지', '된장', '고추장', '쌈장', '청국장', '땅콩',
        '대두', '콩단백', '두부김치'],
      except: ['병아리콩', '렌틸콩', '완두콩']
    },
    {
      k: '적색육·가공육', why: '돼지고기·소고기와 가공육은 21일간 쉬어요', alt: '닭·오리·양고기·생선으로',
      words: ['돼지고기', '소고기', '삼겹살', '목살', '앞다리살', '차돌박이', '불고기', '소갈비', '돼지갈비',
        '스팸', '햄', '소시지', '베이컨', '어묵', '맛살'],
      except: []
    },
    {
      k: '가공 오일·시판 소스', why: '카놀라유·식용유·마가린과 시판 소스는 21일간 쉬어요', alt: '냉압착 올리브유·들기름·참기름, 국간장·레몬으로',
      words: ['식용유', '카놀라유', '마가린', '쇼트닝', '케첩', '케찹', '굴소스', '우스터', '바비큐',
        '칠리소스', '스테이크소스', '사워크림', '드레싱'],
      except: ['만능드레싱', '클린식드레싱', '올리브유', '들기름', '참기름']
    },
    {
      k: '고당도 과일·기타', why: '단감귤류·딸기·포도·바나나와 시판 주스는 21일간 쉬어요', alt: '블루베리·라즈베리·레몬·라임으로',
      words: ['귤', '오렌지', '한라봉', '천혜향', '자몽', '딸기', '포도', '바나나', '단감', '건포도',
        '크랜베리', '망고', '복숭아'],
      except: ['블루베리', '라즈베리', '블랙베리']
    }
  ];

  /* 규칙은 아니지만 성분표를 꼭 봐야 하는 것 — 카드에 '확인' 배지로만 */
  var CLEAN_WARN = [
    { words: ['김치'], note: '시판 김치는 설탕·젓갈(새우젓·액젓)이 들어요 — 씻어 쓰거나 성분표 확인' },
    { words: ['고춧가루'], note: '고추(가지과) 가루예요 — 소량만, 성분표 확인' },
    { words: ['고추'], except: ['고추냉이'], note: '가지과 고추예요 — 소량만' },
    { words: ['콩나물'], note: '대두 제품이에요 — 가이드 기준으로는 쉬어가는 편' },
    { words: ['참치캔', '통조림'], note: '물참치(워터 베이스)만, 소금·첨가물 성분표 확인' },
    { words: ['와사비', '겨자'], note: '씨겨자는 괜찮아요 — 설탕·밀이 든 제품인지 확인' },
    { exact: ['밥'], note: '백미밥은 쉬어가요 — 현미·기장밥으로 바꿔 보세요' }
  ];

  function norm(s) {
    return String(s || '').replace(/\s+/g, '').replace(/\(.*?\)/g, '')
      .replace(/^(다진|국산|국내산|손질|깐|썬|불린|삶은)/, '')
      .replace(/(다진|채|슬라이스|모|단|개|팩|봉|g|kg|ml)$/i, '').toLowerCase();
  }

  /* 규칙 대조용 — 공백·괄호만 없애고 나머지는 그대로(양·단위 표기에 흔들리지 않게) */
  function normRule(s) {
    return String(s || '').replace(/\s+/g, '').replace(/\(.*?\)/g, '').toLowerCase();
  }

  function isBasic(name) {
    var n = norm(name);
    for (var i = 0; i < BASIC.length; i++) {
      var b = norm(BASIC[i]);
      if (n === b || n.indexOf(b) >= 0) return true;
    }
    return false;
  }

  function isCleanBasic(name) {
    var n = normRule(name);
    for (var i = 0; i < CLEAN_BASIC.length; i++) {
      var b = normRule(CLEAN_BASIC[i]);
      if (n === b || (b.length >= 2 && n.indexOf(b) >= 0)) return true;
    }
    return false;
  }

  /* 재료 이름 하나가 클린 제외 규칙에 걸리는지 → {k, why, alt, w} 또는 null */
  function cleanHit(name) {
    var n = normRule(name);
    if (!n) return null;
    for (var i = 0; i < CLEAN_RULES.length; i++) {
      var r = CLEAN_RULES[i], skip = false, j;
      for (j = 0; j < r.except.length; j++) {
        if (n.indexOf(normRule(r.except[j])) >= 0) { skip = true; break; }
      }
      if (skip) continue;
      for (j = 0; j < r.words.length; j++) {
        if (n.indexOf(normRule(r.words[j])) >= 0) {
          return { k: r.k, why: r.why, alt: r.alt, w: r.words[j] };
        }
      }
    }
    return null;
  }

  /* 성분표 확인 권장 → 메모 문자열 또는 '' */
  function cleanWarn(name) {
    var n = normRule(name);
    if (!n) return '';
    for (var i = 0; i < CLEAN_WARN.length; i++) {
      var w = CLEAN_WARN[i], j, skip = false;
      if (w.exact) {
        for (j = 0; j < w.exact.length; j++) if (n === normRule(w.exact[j])) return w.note;
        continue;
      }
      for (j = 0; w.except && j < w.except.length; j++) if (n.indexOf(normRule(w.except[j])) >= 0) skip = true;
      if (skip) continue;
      for (j = 0; j < w.words.length; j++) {
        if (n.indexOf(normRule(w.words[j])) >= 0) return w.note;
      }
    }
    return '';
  }

  /* 레시피 하나가 클린 기준을 통과하는지 (재료 이름 기준) */
  function cleanCheck(recipe) {
    var bad = [], warn = [], seen = {};
    var ing = (recipe && recipe.ingredients) || [];
    for (var i = 0; i < ing.length; i++) {
      var h = cleanHit(ing[i].name);
      if (h && !seen[ing[i].name]) { bad.push({ name: ing[i].name, k: h.k, why: h.why, alt: h.alt }); seen[ing[i].name] = 1; }
      if (!h) {
        var w = cleanWarn(ing[i].name);
        if (w && !seen['w:' + ing[i].name]) { warn.push({ name: ing[i].name, note: w }); seen['w:' + ing[i].name] = 1; }
      }
    }
    return { ok: bad.length === 0, bad: bad, warn: warn };
  }

  // 보유 재료에서 이름 하나 찾기(2글자 이상 부분 일치 허용)
  function findHeld(held, n) {
    if (!n) return null;
    for (var i = 0; i < held.length; i++) {
      var h = held[i].norm;
      if (!h) continue;
      if (h === n) return held[i];
      if (h.length >= 2 && n.length >= 2 && (h.indexOf(n) >= 0 || n.indexOf(h) >= 0)) return held[i];
    }
    return null;
  }

  function parseHeld(text) {
    var out = [], seen = {};
    String(text || '').split(/[,\n;，、·\/]+|\s{2,}/).forEach(function (tok) {
      tok.split(/\s+/).forEach(function (t) {
        t = t.replace(/^[()[\]"'*]+|[()[\]"'*.!]+$/g, '').trim();
        if (!t) return;
        var n = norm(t);
        if (!n || seen[n]) return;
        seen[n] = 1;
        out.push({ name: t, norm: n });
      });
    });
    return out;
  }

  function parseRecipes(rows) {
    return rows.map(function (r, idx) {
      var ing = String(r[3] || '').split(',').filter(Boolean).map(function (part) {
        var subs = null, core = false, i = part.indexOf('>');
        if (i >= 0) { subs = part.slice(i + 1).split('/').filter(Boolean); part = part.slice(0, i); }
        if (part.slice(-1) === '*') { core = true; part = part.slice(0, -1); }
        return {
          name: part, core: core, subs: subs,
          n: norm(part), basic: isBasic(part),
          subsNorm: subs ? subs.map(function (s) { return { raw: s, norm: norm(s) }; }) : null
        };
      });
      return {
        id: idx, name: r[0], minutes: r[1], difficulty: r[2] ? '보통' : '쉬움',
        ingredients: ing, steps: String(r[4] || '').split('|').filter(Boolean),
        clean: r[5] === 1 || r[5] === true,
        category: r[6] || '',
        tips: r[7] ? String(r[7]).split('|').filter(Boolean) : [],
        fullIngredients: r[8] || ''
      };
    });
  }

  /* held: 문자열 또는 parseHeld() 결과, priority: '먼저 먹을 재료',
     opt:{onlyReady, maxMinutes, query, allowEmpty, listAll, category,
          cleanMode(클린 기준으로 계산), cleanOnly(클린 아닌 요리 빼기)} */
  function recommend(recipes, heldInput, priority, opt) {
    opt = opt || {};
    var held = typeof heldInput === 'string' ? parseHeld(heldInput) : (heldInput || []);
    var pri = parseHeld(priority || '');
    var out = [];

    for (var i = 0; i < recipes.length; i++) {
      var r = recipes[i], have = [], need = [], viaSub = [], miss = 0, coreReady = true, prio = 0;

      if (opt.category && r.category !== opt.category) continue;
      if (opt.cleanTagged && !r.clean) continue;   /* 클린 목록 둘러보기 — 클린 표시된 39개만 */

      for (var j = 0; j < r.ingredients.length; j++) {
        var g = r.ingredients[j];
        if (findHeld(held, g.n)) {
          have.push(g.name);
          if (pri.length && findHeld(pri, g.n)) prio++;
          continue;
        }
        var sub = g.subsNorm && g.subsNorm.filter(function (s) { return findHeld(held, s.norm); })[0];
        if (sub) {
          have.push(g.name); viaSub.push(g.name + '←' + sub.raw);
          if (pri.length && findHeld(pri, g.n)) prio++;
          continue;
        }
        /* 기본 양념은 부족으로 세지 않음 — 클린 모드에서는 클린 기본 양념 기준 */
        if (opt.cleanMode ? isCleanBasic(g.name) : g.basic) continue;
        need.push(g.name); miss++;
        if (g.core) coreReady = false;
      }

      var chk = null;
      if (opt.cleanMode) {
        chk = cleanCheck(r);
        if (opt.cleanOnly && !chk.ok) continue;
      } else if (opt.cleanOnly) {
        chk = cleanCheck(r);
        if (!chk.ok) continue;
      }

      if (!opt.listAll && have.length === 0 && !opt.allowEmpty) continue;
      if (opt.onlyReady && miss > 0) continue;
      if (opt.maxMinutes && r.minutes > opt.maxMinutes) continue;
      if (opt.query) {
        var q = String(opt.query).trim();
        if (q && r.name.indexOf(q) < 0 && !r.ingredients.some(function (g) { return g.name.indexOf(q) >= 0; })) continue;
      } else if (!opt.listAll && opt.allowEmpty && held.length === 0) {
        continue;   // 재료도 검색어도 없으면 목록을 비워 둔다
      }

      out.push({
        recipe: r, have: have, need: need, viaSub: viaSub, coreReady: coreReady,
        priorityUsed: prio, missingCount: miss,
        cleanBad: chk ? chk.bad : null, cleanWarn: chk ? chk.warn : null
      });
    }

    out.sort(function (a, b) {
      return (opt.cleanMode ? (Number(b.recipe.clean) - Number(a.recipe.clean)) : 0) ||
        (Number(b.coreReady) - Number(a.coreReady)) ||
        (b.priorityUsed - a.priorityUsed) ||
        (a.missingCount - b.missingCount) ||
        (b.have.length - a.have.length) ||
        (a.recipe.minutes - b.recipe.minutes) ||
        a.recipe.name.localeCompare(b.recipe.name, 'ko');
    });
    return out;
  }

  return {
    parseRecipes: parseRecipes, parseHeld: parseHeld, recommend: recommend,
    isBasic: isBasic, isCleanBasic: isCleanBasic, norm: norm,
    cleanHit: cleanHit, cleanWarn: cleanWarn, cleanCheck: cleanCheck,
    BASIC: BASIC, CLEAN_BASIC: CLEAN_BASIC, CLEAN_RULES: CLEAN_RULES
  };
}));
