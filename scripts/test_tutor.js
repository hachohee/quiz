/* 임시 스모크 테스트 — tutor.js 를 Node vm 에서 최소 DOM 으로 돌려 모든 코너를 눌러 본다. */
const fs = require("fs");
const vm = require("vm");

const els = {};
function mkEl(id){
  if (!els[id]) els[id] = { id, innerHTML: "", textContent: "", style: {}, classList: { add(){}, remove(){}, toggle(){} },
    setAttribute(){}, getAttribute(){ return null; } };
  return els[id];
}
const listeners = [];
const store = {};
const document = {
  getElementById: (id) => mkEl(id),
  querySelectorAll: () => [],
  addEventListener: (t, f) => { if (t === "click") listeners.push(f); },
  createElement: () => ({ style: {}, setAttribute(){}, select(){}, setSelectionRange(){}, value: "" }),
  body: { appendChild(){}, removeChild(){} }
};
const win = {
  document,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  addEventListener(){}, scrollTo(){}, scrollY: 0,
  Intl, Date, Math, JSON, setTimeout, clearTimeout,
  hcShow(){}, hcToast(m){ win.lastToast = m; }, hcSpeakAt(){ return true; }, hcSpeak(){ return true; }
};
const sandbox = { window: win, document, localStorage: win.localStorage, Intl, Date, Math, JSON, String, Object, Array, Number, parseInt, parseFloat, setTimeout, clearTimeout, console, navigator: {} };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const code = fs.readFileSync(__dirname + "/../tutor.js", "utf8");
vm.runInContext(code, sandbox);

const TD = sandbox.TD;
let errors = [];
function check(cond, msg){ if (!cond) errors.push(msg); }

/* ---- 데이터 무결성 ---- */
check(TD.c1.length === 6, "c1 레슨 6개");
TD.c1.forEach(L => {
  check(L.quiz.length >= 2, "c1 quiz " + L.id);
  L.quiz.forEach(q => check(q.a >= 0 && q.a < q.opts.length, "c1 정답 인덱스 " + L.id));
  check(L.lines.length >= 3 && L.words.length >= 3, "c1 lines/words " + L.id);
});
check(TD.c2.weeks.length === 13, "c2 13주");
[15,30,60].forEach(m => check(!!TD.c2.alloc[m], "c2 alloc " + m));
TD.c3.scenes.forEach(s => {
  check(s.turns.length === 4, "c3 turns " + s.id);
  s.turns.forEach(t => {
    check(t.opts.length === 3, "c3 opts " + s.id);
    check(t.opts.filter(o => o.ok === 2).length === 1, "c3 정답 하나 " + s.id);
  });
});
check(TD.c4.length === 7, "c4 7상황");
TD.c4.forEach(s => check(s.items.length === 6, "c4 items " + s.id));
check(TD.c5.length === 6, "c5 6규칙");
TD.c5.forEach(g => check(g.quiz.length === 3, "c5 quiz " + g.id));
check(TD.c6.length === 4, "c6 4이야기");
TD.c6.forEach(s => { check(s.lines.length === 5, "c6 lines " + s.id); check(s.quiz.length === 2, "c6 quiz " + s.id); });
check(TD.c7.length === 5, "c7 5장면");
TD.c7.forEach(s => {
  check(s.steps.length === 4, "c7 steps " + s.id);
  s.steps.forEach(st => {
    check(st.opts.length === 3, "c7 opts " + s.id);
    check(st.opts.filter(o => o.ok === 2).length === 1, "c7 정답 하나 " + s.id);
  });
});

/* ---- 클릭 시뮬레이션 ---- */
function fire(attrs){
  const el = {
    getAttribute: k => (k in attrs ? attrs[k] : null),
    closest: sel => {
      if (sel === "[data-tts]") return ("data-tts" in attrs) ? el : null;
      if (sel === "[data-tutor]") return ("data-tutor" in attrs) ? el : null;
      if (sel === "[data-a]") return ("data-a" in attrs) ? el : null;
      return null;
    }
  };
  listeners.forEach(f => f({ target: el }));
}
function body(){ return els["tutorBody"].innerHTML; }
function strip(){ return els["tuStrip"].innerHTML; }

check(strip().split("<button").length - 1 === 7, "꼬리표 7개");
check(body().indexOf("1:1 전담 튜터") >= 0, "기본 코너 c1");

/* 1:1 — 6과 전부 정답으로 통과 */
TD.c1.forEach((L, i) => {
  fire({ "data-a": "c1open", "data-v": L.id });
  check(body().indexOf(L.title) >= 0, "레슨 열림 " + L.id);
  L.quiz.forEach((q, qi) => fire({ "data-a": "c1a", "data-v": qi + ":" + q.a }));
  check(body().indexOf("통과") >= 0, "레슨 통과 " + L.id);
  if (i < TD.c1.length - 1) fire({ "data-a": "c1next" });
});
fire({ "data-a": "c1list" });
check(body().indexOf("6 / 6") >= 0, "c1 진행 6/6");

/* 90일 — 시간·날짜·체크 */
fire({ "data-a": "corner", "data-v": "c2" });
check(body().indexOf("90일 완성 학습 플랜") >= 0, "c2 렌더");
fire({ "data-a": "c2min", "data-v": "60" });
check(body().indexOf("60분") >= 0, "c2 60분");
fire({ "data-a": "c2day", "data-v": "30" });
check(body().indexOf("30일차 분량") >= 0 || body().indexOf("30") >= 0, "c2 30일차");
fire({ "data-a": "c2chk", "data-v": "30:0" });
check(body().indexOf("☑️") >= 0, "c2 체크");
fire({ "data-a": "c2today" });

/* 회화 — 3장면 전부 정답으로 */
fire({ "data-a": "corner", "data-v": "c3" });
["beg","mid","adv"].forEach(lv => {
  fire({ "data-a": "c3lvl", "data-v": lv });
  const sc = TD.c3.scenes.filter(s => s.level === lv)[0];
  check(!!sc, "c3 장면 " + lv);
  fire({ "data-a": "c3open", "data-v": sc.id });
  sc.turns.forEach((t, ti) => {
    const best = t.opts.findIndex(o => o.ok === 2);
    fire({ "data-a": "c3pick", "data-v": String(best) });
    if (ti < sc.turns.length - 1) fire({ "data-a": "c3next" });
  });
  fire({ "data-a": "c3end" });
  check(body().indexOf("끝!") >= 0, "c3 결과 " + sc.id);
  fire({ "data-a": "c3list" });
});

/* 어휘 — 7상황 전부 열고 퀴즈 */
fire({ "data-a": "corner", "data-v": "c4" });
TD.c4.forEach(s => {
  fire({ "data-a": "c4sit", "data-v": s.id });
  check(body().indexOf(s.name) >= 0, "c4 상황 " + s.id);
  check(body().indexOf(s.items[0].en) >= 0, "c4 첫 표현 " + s.id);
});
/* 어휘 퀴즈 정답 4문제 */
fire({ "data-a": "c4sit", "data-v": "greet" });
(function(){
  const s = TD.c4[0];
  const qs = [];
  for (let k = 0; k < 3; k++) qs.push(k % 3);
  qs.push(1);
  qs.forEach((a, qi) => fire({ "data-a": "c4a", "data-v": qi + ":" + a }));
  check(body().indexOf("4 / 4") >= 0, "c4 퀴즈 만점");
})();

/* 문법 — 6규칙 전부 */
fire({ "data-a": "corner", "data-v": "c5" });
TD.c5.forEach(g => {
  fire({ "data-a": "c5open", "data-v": g.id });
  g.quiz.forEach((q, qi) => fire({ "data-a": "c5a", "data-v": qi + ":" + q.a }));
  check(body().indexOf("규칙 완료") >= 0, "c5 완료 " + g.id);
  fire({ "data-a": "c5list" });
});

/* 원어민 — 4이야기 */
fire({ "data-a": "corner", "data-v": "c6" });
TD.c6.forEach((s, i) => {
  fire({ "data-a": "c6open", "data-v": s.id });
  check(body().indexOf(s.title) >= 0, "c6 열림 " + s.id);
  fire({ "data-a": "c6ko" });
  s.quiz.forEach((q, qi) => fire({ "data-a": "c6a", "data-v": qi + ":" + q.a }));
  check(body().indexOf("다 맞혔어요") >= 0, "c6 완료 " + s.id);
  if (i < TD.c6.length - 1) fire({ "data-a": "c6next", "data-v": TD.c6[i + 1].id });
});
fire({ "data-a": "c6list" });

/* 몰입 — 5장면 */
fire({ "data-a": "corner", "data-v": "c7" });
TD.c7.forEach(s => {
  fire({ "data-a": "c7open", "data-v": s.id });
  fire({ "data-a": "c7hint" });
  s.steps.forEach((st, si) => {
    const best = st.opts.findIndex(o => o.ok === 2);
    fire({ "data-a": "c7pick", "data-v": String(best) });
    if (si < s.steps.length - 1) fire({ "data-a": "c7next" });
  });
  fire({ "data-a": "c7end" });
  check(body().indexOf("끝!") >= 0, "c7 결과 " + s.id);
  fire({ "data-a": "c7list" });
});

/* 저장 확인 */
fire({ "data-a": "corner", "data-v": "c1" });
check(body().indexOf("6 / 6") >= 0, "저장된 c1 진행");
check(/hotcho_tutor_v1/.test(Object.keys(store).join(",")), "localStorage 키 저장");

/* 찌꺼기 검사 — 화면에 백슬래시·undefined 가 새면 안 됨 */
["c1","c2","c3","c4","c5","c6","c7"].forEach(id => {
  fire({ "data-a": "corner", "data-v": id });
  const h = body();
  check(h.indexOf("undefined") < 0, "undefined 노출 " + id);
  check(h.indexOf("\\\"") < 0, "백슬래시 노출 " + id);
  check(h.indexOf("[object Object]") < 0, "object 노출 " + id);
});

console.log(errors.length ? "❌ " + errors.length + "건\n" + errors.join("\n") : "✅ 스모크 테스트 통과 — 7코너 렌더·상호작용·저장 모두 정상");
console.log("store keys:", Object.keys(store).join(","));
