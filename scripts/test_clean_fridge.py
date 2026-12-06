#!/usr/bin/env python3
"""🥗 클린 모드 · 클린 레시피 39개 검사 (quickjs, DOM 없이)

확인하는 것
 1. recipes.json 1,057개 · 그중 클린(clean=1) 39개 · 이름 중복 없음
 2. 클린 39개가 클린 규칙 스스로를 통과하는지(예외 처리 확인)
 3. 클린 모드 추천: 둘러보기(카테고리)·재료 매칭·클린 아닌 요리 제외
 4. 금지/허용 판정 표본 (우유·두부·감자·간장은 걸리고, 국간장·메밀면·아몬드밀크·
    병아리콩·고구마·현미시럽은 통과)
 5. 기존 일반 모드가 그대로인지(1,018개 시절과 같은 결과 수·같은 1위)
 6. hotcho_modes.js 문법(esprima) + 필요한 DOM id가 마크업에 있는지

  python3 scripts/test_clean_fridge.py
"""
import json
import re
import sys


import quickjs

ENGINE = "fridge_engine.js"
RECIPES = "recipes.json"
MODES = "hotcho_modes.js"
HTML = "index.html"

fails = []


def check(name, cond, detail=""):
    if cond:
        print("  ✓", name)
    else:
        fails.append(name + (" — " + detail if detail else ""))
        print("  ✗", name, detail)


print("1) 데이터")
rows = json.load(open(RECIPES, encoding="utf-8"))
names = [r[0] for r in rows]
clean = [r for r in rows if len(r) > 5 and r[5] == 1]
check("recipes.json 1,057개", len(rows) == 1057, str(len(rows)))
check("클린 39개", len(clean) == 39, str(len(clean)))
check("이름 중복 없음", len(names) == len(set(names)), "중복 %d" % (len(names) - len(set(names))))
check("클린 행에 카테고리·팁·표시재료",
      all(r[6] and r[7] is not None and r[8] for r in clean),
      "빈 칸 있음")
cats = {}
for r in clean:
    cats[r[6]] = cats.get(r[6], 0) + 1
check("카테고리 10갈래",
      set(cats) == {"닭고기", "오리", "양고기", "생선", "밥·김밥", "면", "채소·드레싱", "콩", "한식", "수프"},
      str(cats))

ctx = quickjs.Context()
ctx.eval(open(ENGINE, encoding="utf-8").read())
ctx.eval("var ROWS = " + json.dumps(rows, ensure_ascii=False) + ";")

print("2) 클린 39개 자기 검사")
out = json.loads(ctx.eval("""
(function(){
  var E = FridgeEngine, recs = E.parseRecipes(ROWS);
  var bad = recs.filter(function(r){ return r.clean && !E.cleanCheck(r).ok; })
    .map(function(r){ return r.name + ': ' + E.cleanCheck(r).bad.map(function(b){return b.name;}).join(','); });
  return JSON.stringify({n: recs.length, clean: recs.filter(function(r){return r.clean;}).length, bad: bad});
})()
"""))
check("파싱 1,057개 · 클린 39개", out["n"] == 1057 and out["clean"] == 39, str(out))
check("클린 레시피가 클린 기준 통과", not out["bad"], str(out["bad"]))

print("3) 클린 모드 추천")
out = json.loads(ctx.eval("""
(function(){
  var E = FridgeEngine, recs = E.parseRecipes(ROWS);
  var browse = E.recommend(recs, '', '', {cleanMode:true, cleanOnly:true, cleanTagged:true, listAll:true});
  var soup = E.recommend(recs, '', '', {cleanMode:true, cleanOnly:true, cleanTagged:true, listAll:true, category:'수프'});
  var ing = E.recommend(recs, '닭가슴살, 양파, 당근, 애호박, 알배추', '', {cleanMode:true, cleanOnly:true});
  var all = E.recommend(recs, '닭가슴살, 양파, 당근, 애호박, 알배추', '', {cleanMode:true});
  var dup = E.recommend(recs, '우유, 계란, 밀가루', '', {cleanMode:true, cleanOnly:true});
  return JSON.stringify({
    browse: browse.length, browseTop: browse[0] && browse[0].recipe.name,
    soup: soup.map(function(x){return x.recipe.name;}),
    ing: ing.length, ingReady: ing.filter(function(x){return x.missingCount===0;}).length,
    ingNames: ing.map(function(x){return x.recipe.name;}),
    all: all.length, dupClean: dup.filter(function(x){return x.recipe.clean;}).length,
    top: ing.slice(0,3).map(function(x){return x.recipe.name+'/'+x.missingCount;})
  });
})()
"""))
check("클린 둘러보기 39개", out["browse"] == 39, str(out["browse"]))
check("카테고리 수프 2개", out["soup"] == ["야채 스프 기본", "단호박 스프"], str(out["soup"]))
check("재료 5개로 클린 추천", out["ing"] >= 10 and out["ingReady"] >= 1,
      "n=%d ready=%d" % (out["ing"], out["ingReady"]))
check("재료 다 있는 클린 요리 1위", out["top"][0].endswith("/0"), str(out["top"]))
check("클린 아닌 요리도 보기 = 더 많음", out["all"] >= out["ing"], "%d vs %d" % (out["all"], out["ing"]))
check("금지 재료만 있으면 클린 요리 안 나옴", out["dupClean"] == 0, str(out["dupClean"]))

print("4) 금지/허용 판정")
out = json.loads(ctx.eval("""
(function(){
  var E = FridgeEngine, o = {};
  ['우유','치즈','버터','계란','달걀','밀가루','보리','오트밀','빵','라면','설탕','물엿','꿀','올리고당',
   '맛술','커피','디카페인','보리차','간장','양조간장','진간장','토마토','가지','감자','고추','피망',
   '파프리카','피망','새우','오징어','조개','새우젓','두부','두유','된장','고추장','땅콩','돼지고기',
   '소고기','삼겹살','스팸','식용유','마요네즈','케첩','굴소스','귤','딸기','포도','바나나','옥수수'
  ].forEach(function(n){ o[n] = E.cleanHit(n) ? E.cleanHit(n).k : 'OK'; });
  ['국간장','조선간장','메밀면','아몬드밀크','코코넛우유','병아리콩','렌틸콩','고구마','단호박','현미시럽',
   '스테비아','알룰로스','올리브유','들기름','참기름','닭고기','오리고기','양갈비','연어','틸라피아',
   '잔멸치','미역','아보카도','무가당탄산수','시금치','브로콜리','양배추','청경채','부추','더덕'
  ].forEach(function(n){ o['allow:'+n] = E.cleanHit(n) ? E.cleanHit(n).k : 'OK'; });
  o['warn:김치'] = E.cleanWarn('김치') ? 'WARN' : 'none';
  o['warn:고춧가루'] = E.cleanWarn('고춧가루') ? 'WARN' : 'none';
  return JSON.stringify(o);
})()
"""))
must_ban = ['우유', '치즈', '버터', '계란', '달걀', '밀가루', '보리', '오트밀', '빵', '라면', '설탕',
            '물엿', '꿀', '올리고당', '맛술', '커피', '디카페인', '보리차', '간장', '양조간장', '진간장',
            '토마토', '가지', '감자', '고추', '피망', '파프리카', '새우', '오징어', '조개', '새우젓',
            '두부', '두유', '된장', '고추장', '땅콩', '돼지고기', '소고기', '삼겹살', '스팸', '식용유',
            '마요네즈', '케첩', '굴소스', '귤', '딸기', '포도', '바나나', '옥수수']
bad = [n for n in must_ban if out.get(n) == 'OK']
check("제외 재료 %d종 모두 걸림" % len(must_ban), not bad, "안 걸린 것: " + ", ".join(bad))
allow = [k[6:] for k in out if k.startswith('allow:')]
bad2 = [n for n in allow if out['allow:' + n] != 'OK']
check("허용 재료 %d종 오탐 없음" % len(allow), not bad2, "잘못 걸린 것: " + ", ".join(bad2))
check("김치/고춧가루는 '확인' 안내", out['warn:김치'] == 'WARN' and out['warn:고춧가루'] == 'WARN', str(out.get('warn:김치')))

print("5) 기존 일반 모드 회귀")
out = json.loads(ctx.eval("""
(function(){
  var E = FridgeEngine, recs = E.parseRecipes(ROWS);
  var a = E.recommend(recs, '두부, 양파, 계란, 김치', '', {allowEmpty:false});
  var b = E.recommend(recs, '두부', '', {onlyReady:true});
  var c = E.recommend(recs, '', '', {allowEmpty:true, query:'김치찌개'});
  var d = E.recommend(recs, '', '', {});
  return JSON.stringify({a:a.length, aTop:a.slice(0,3).map(function(x){return x.recipe.name;}),
    b:b.length, c:c.map(function(x){return x.recipe.name;}), d:d.length});
})()
"""))
check("일반 모드 394개 · 1위 마늘종볶음(이전과 동일)",
      out["a"] == 394 and out["aTop"][0] == "마늘종볶음", str(out["aTop"]))
check("이름 검색 김치찌개 3개", out["c"] == ["참치김치찌개", "꽁치김치찌개", "김치찌개"], str(out["c"]))
check("재료·검색어 없으면 빈 목록", out["d"] == 0, str(out["d"]))

print("6) 화면 코드")
src = open(MODES, encoding="utf-8").read()
try:
    # esprima 는 유니코드 속성 정규식(\p{L} 등, 기존 코드)을 못 읽어 quickjs 로 문법만 검사
    _c = quickjs.Context()
    _c.eval("(function(){\n" + src + "\n})")
    check("hotcho_modes.js 문법", True)
except Exception as e:  # noqa: BLE001
    check("hotcho_modes.js 문법", False, str(e)[:200])

for dom in ['hcClToggle', 'hcClState', 'hcClRules', 'hcClAlt', 'hcFrWarn', 'hcFrCats',
            'hcFrHeld', 'hcFrPrio', 'hcFrQ', 'hcFrList', 'hcFrMore', 'hcFrCount',
            'hcClBadRow', 'hcClShowBad']:
    # 마크업에서 id="..." 로 그려지거나 innerHTML 로 채워지는지
    check("DOM id " + dom, ('id="' + dom + '"') in src or ("'" + dom + "'") in src)

for act in ['fr-clean', 'fr-showbad', 'fr-rule', 'fr-cat']:
    check("동작 " + act, ("data-act=\\\"" + act + "\\\"") in src or ("data-act=\"" + act + "\"") in src)

html = open(HTML, encoding="utf-8").read()
# 버전 번호를 고정하지 않고 'APP_VER · sw.js CACHE · ?v= 가 서로 같은지'를 본다
# (한때 v79 로 못 박아 두어 버전을 올릴 때마다 이 검사만 빨갛게 떴음 · 2026-12-06)
_m = re.search(r'var APP_VER="(v\d+)"', html)
ver = _m.group(1) if _m else ""
vnum = ver.lstrip("v")
sw = open('sw.js', encoding='utf-8').read()
check("index.html 이 hotcho_modes.js?v=" + vnum + "·css?v=" + vnum,
      bool(ver) and ('hotcho_modes.js?v=' + vnum) in html and ('hotcho_modes.css?v=' + vnum) in html, ver)
check("APP_VER 표기", bool(ver), "APP_VER 없음")
check("sw.js CACHE " + ver, ver and ("const CACHE = 'toeic-bts-" + ver + "';") in sw)
check("sw.js 가 recipes.json·engine precache", "'./recipes.json'" in sw and "'./fridge_engine.js'" in sw)

print()
if fails:
    print("실패 %d건:" % len(fails))
    for f in fails:
        print("  -", f)
    sys.exit(1)
print("전부 통과 ✅")
