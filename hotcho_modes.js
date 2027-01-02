/* =====================================================================
   뿌듯핫초(일) · 행복핫초(집) — 통합 모드 화면
   ---------------------------------------------------------------------
   · 기존 똑똑핫초(index.html 안의 코드)는 건드리지 않습니다.
     이 파일은 자기 이름공간(hc*)만 씁니다. 저장 키도 hotcho_ 로 시작합니다.
   · 데이터: hotcho_news.json · hotcho_hub.json · hotcho_family.json (매일 갱신)
     + 이 폰의 localStorage(아이템·초안·메모·체크) + JSON 백업.
   · ⚙️ 백업 · 기기 옮기기: tmq_*(똑똑핫초)·hotcho_* 기록을 코드 글자 한 줄로
     복사·붙여넣기 해서 폰↔태블릿에 그대로 옮긴다.
   ===================================================================== */
(function () {
  'use strict';

  var STUDY_APP = 'https://hachohee.github.io/studywithfriends/';
  var FRIDGE_APP = 'https://mission-fridge.mission-fridge.workers.dev';
  var CARTEL_APP = 'https://hachohee.github.io/cartelwatch/';
  var NOTION_ARTICLES_URL = 'https://app.notion.com/p/f33ae0409ae9400babd69e72f7afdcd0';
  /* 📒 노션 '월별 가계부 · 내 돈 흐름' — 초희 로그인에서만 열리는 페이지라 주소만 둔다 */
  var NOTION_LEDGER_URL = 'https://app.notion.com/p/41ac701f951a81078ee1d60ab9b4c28f';

  /* ☁️ 감사일기 서버(선택) — 찬우 공부방과 같은 Supabase 프로젝트의 공개(anon) 키.
     테이블(hotcho_gratitude)이 없거나 인터넷이 끊겨도 이 폰 저장은 100% 그대로 동작합니다. */
  var SB_URL = 'https://dolhmwtbafytvxwfqiny.supabase.co';
  var SB_KEY = 'sb_publishable_2xisH1KOUuhbscdn4t0tFQ_3LU98jkA';
  var SB_READY = true;   /* 테이블이 아직 없다는 404 를 만나면 false — 두드리지 않고 조용히 기다린다 */

  var K = {
    items: 'hotcho_items_v1',
    drafts: 'hotcho_drafts_v1',
    article: 'hotcho_article_v1',
    home: 'hotcho_home_v1',
    mode: 'hotcho_mode_v1',
    mon: 'hotcho_mon_v1',
    ui: 'hotcho_ui_v1',
    frIng: 'hotcho_fridge_ing_v1',
    frPrio: 'hotcho_fridge_prio_v1',
    frClean: 'hotcho_fridge_clean_v1',
    frShowBad: 'hotcho_fridge_showbad_v1',
    frCat: 'hotcho_fridge_cat_v1',
    frKey: 'hotcho_gemini_key_v1',
    myart: 'hotcho_my_articles_v1',
    clean: 'hotcho_clean_v1',     /* 🥗 클린 하루일정표 — 저녁 완료 시각·오늘 체크(이 폰) */
    fin: 'hotcho_finance_v1',     /* 💰 재정 — 예산·지출·마감일(이 폰에만) */
    paper: 'hotcho_paper_v1',     /* 📰 매경·한경 신문보기 — 날짜별 읽음 체크·한줄 메모 */
    finCharts: 'hotcho_fin_charts_v1',  /* 📊 가계부 그래프 — 복호화된 숫자만(비밀번호는 저장 안 함) */
    points: 'hotcho_points_v1',   /* 🎫 포인트·마일리지 관리판 — 항목·소멸일(이 폰에만) */
    cashflow: 'hotcho_cashflow_v1', /* 📅 월급날 현금흐름 달력 — 기초 잔액·수입·고정지출(이 폰에만) */
    networth: 'hotcho_networth_v1', /* 📊 순자산 계산기 — 자산·부채·월별 스냅샷(이 폰에만) */
    gratitude: 'hotcho_gratitude_v1',   /* 🙏 감사일기 — 날짜별 세 줄(이 폰 + 서버) */
    aiOrders: 'hotcho_ai_orders_v1',    /* 🤖 AI협업 발주 — 새 발주 목록(이 폰 + 서버) */
    aiBoss: 'hotcho_ai_boss_v1',        /* 🤖 AI협업 — 대장님 중간 끼어들기(이 폰 + 서버) */
    spc: 'hotcho_spc_v1',               /* 🌸 봄빛 복직 캘린더 — 보기/달/고른 날/접기/주요만(v133) */
    spcStamp: 'hotcho_spc_stamp_v1'     /* 🌸 봄빛 복직 캘린더 — 날짜별 🌷 도장(v133) */
  };

  /* 언론·정책 모니터 — 갈래 표시용(JSON에 kinds가 없을 때 대신 씀) */
  var MON_KINDS = {
    press: { label: '정책·부처', emoji: '🏛' },
    law: { label: '입법', emoji: '⚖️' },
    assembly: { label: '국회', emoji: '🗳' },
    mods: { label: '통계', emoji: '📊' },
    local: { label: '지자체', emoji: '🏢' },
    gangwon: { label: '강원언론', emoji: '🗞' },
    nation: { label: '전국언론', emoji: '📰' }
  };
  var MON_ORDER = ['press', 'law', 'assembly', 'mods', 'local', 'gangwon', 'nation'];

  var CATS = ['강원', '전국', '탐사', '생활'];

  /* 💰 재정 — 카테고리·세율·처음 열 때 담아 두는 마감일(날짜와 이름만, 금액·바코드는 넣지 않음) */
  var FIN_CATS = ['식비', '아이', '생활', '기타'];
  var FIN_CAT_E = { '식비': '🍚', '아이': '🎒', '생활': '🧺', '기타': '🧾' };
  var FIN_INT_TAX = 0.154;   /* 이자소득세 = 소득세 14% + 지방소득세 1.4% */
  /* 계산기 처음 값(예시 숫자 — 초희 실제 값이 아니다) */
  var FIN_CALC_DEF = {
    hcFinSvMode: 'lump', hcFinSvAmt: '100', hcFinSvRate: '3.5', hcFinSvMon: '12',
    hcFinLoAmt: '3000', hcFinLoRate: '4.5', hcFinLoMon: '60',
    hcFinTxSal: '5000', hcFinTxPen: '600', hcFinTxIrp: '300', hcFinTxIsa: '300', hcFinTxIsaType: 'normal'
  };
  /* 처음 열 때 담아 두는 마감일 — 날짜와 이름만. 이미 지난 날짜는 넣지 않는다
     (v89: 11월 말 항목은 사흘 지나 자동 정리 대상이라 기본 목록에서도 뺐다.
      v114(12/16): 12/12 컴포즈 1+1 종료가 D+4가 되어 기본 목록에서도 뺐다.
      v122(12/24): 12/20 네이버페이 고객확인(KYC)이 D+4가 되어 기본 목록에서 뺐다.
      v123(12/24): CU 5천원 할인권(12/30 만료 · 롯데카드 6,000원 이상 결제)을 넣었다(→ v128 에서 사용 완료로 빠짐).
      v125(12/27): 신세계상품권 5천원(2027-02-25 만료 · 청정하남 독자퀴즈 · 신세계백화점/이마트 상품권 교환 KIOSK)을 넣었다 — 쿠폰번호·바코드는 넣지 않음.
      v126(12/27): 맘스북 무료출판 쿠폰 4장(① 2027-02-05 연장함 · ② 2027-04-15 · ③ 2027-07-25 · ④ 2027-11-18 만료 · 각 4.5만원)을 넣었다 — 쿠폰번호·코드는 넣지 않음).
      v128(12/27): CU 5천원 할인권(12/30 만료)을 초희가 오늘(12/27) 사용 완료해서 기본 목록에서 뺐다 — 이미 켜 둔 폰은 그 항목을 '완료'로 표시해 D-day 알림에서 빠지게 한다.
      v129(12/27): 컴포즈커피 스탬프 쿠폰 1,800원 2장(① 2027-01-05 · ② 2027-01-20 만료)을 넣었다 — 쿠폰번호·바코드는 넣지 않음.
      v135(12/29): 12/24 이마트 상품권이 D+5가 되어 기본 목록에서 뺐다(새벽 3시 자동 점검). */
  var FIN_SEED_DDAY = [
    { d: '2027-01-05', label: '컴포즈커피 스탬프 쿠폰 1,800원 (1)' },
    { d: '2027-01-20', label: '컴포즈커피 스탬프 쿠폰 1,800원 (2)' },
    { d: '2027-02-05', label: '맘스북 무료출판 쿠폰 ① (연장함·4.5만원)' },
    { d: '2027-02-25', label: '신세계상품권 5천원 (청정하남)' },
    { d: '2027-04-15', label: '맘스북 무료출판 쿠폰 ② (4.5만원)' },
    { d: '2027-07-25', label: '맘스북 무료출판 쿠폰 ③ (4.5만원)' },
    { d: '2027-11-18', label: '맘스북 무료출판 쿠폰 ④ (4.5만원)' }
  ];
  /* 🎫 포인트 · 마일리지 관리판(v115) — 처음 열 때 담아 두는 기본 항목 틀.
     이름·분류·환산 단가만 있고 잔액은 모두 0 — 실제 잔액·금액은 폰에서만 입력한다. */
  var PT_CATS = ['항공 마일리지', '호텔 포인트', '카드 포인트', '간편결제 포인트'];
  var PT_DEFAULT_CAT = '간편결제 포인트';
  var PT_CAT_E = { '항공 마일리지': '✈️', '호텔 포인트': '🏨', '카드 포인트': '💳', '간편결제 포인트': '📱' };
  var PT_TPL = [
    { name: '대한항공 마일리지', cat: '항공 마일리지', rate: 15 },
    { name: '호텔 포인트', cat: '호텔 포인트', rate: 1 },
    { name: '하나머니', cat: '카드 포인트', rate: 1 },
    { name: '마이신한포인트', cat: '카드 포인트', rate: 1 },
    { name: '네이버페이 포인트', cat: '간편결제 포인트', rate: 1 },
    { name: '쿠팡캐시', cat: '간편결제 포인트', rate: 1 }
  ];
  /* 📅 월급날 현금흐름 달력(v115) — 처음 열 때 담아 두는 기본 항목 틀. 금액은 모두 0. */
  var CF_TPL = [
    { day: 25, name: '월급', kind: 'in' },
    { day: 1, name: '주담대', kind: 'out' },
    { day: 5, name: '관리비', kind: 'out' },
    { day: 8, name: '구독료', kind: 'out' },
    { day: 14, name: '카드값', kind: 'out' },
    { day: 15, name: '통신비', kind: 'out' },
    { day: 20, name: '보험', kind: 'out' }
  ];
  /* 📊 순자산 계산기(v115) — 처음 열 때 담아 두는 기본 항목 틀. 금액은 모두 0. */
  var NW_TPL_A = ['통장', '적금', '주식', '연금', '집', '차'];
  var NW_TPL_D = ['주담대', '학자금', '카드값', '차 할부'];
  var STATUS = [
    { k: '아이디어', cls: 's-idea' },
    { k: '취재중', cls: 's-work' },
    { k: '작성중', cls: 's-write' },
    { k: '완료', cls: 's-done' }
  ];
  var CHECKS = [
    { k: 'gumon', label: '📒 구몬' },
    { k: 'dictation', label: '✍️ 받아쓰기' },
    { k: 'reading', label: '📖 독서' },
    { k: 'study', label: '📺 공부방' }
  ];
  var DRAFT_DEFS = {
    brief: {
      label: '단신',
      fields: [
        { k: 'title', label: '제목', rows: 1, ph: '예: ○○군, 수의계약 3건 쪼개기 의심' },
        { k: 'lead', label: '리드 (1~2문장)', rows: 3, ph: '누가·무엇을·언제·왜…' },
        { k: 'body', label: '본문 핵심 팩트', rows: 5, ph: '확인된 숫자와 사실만 한 줄에 하나씩' },
        { k: 'check', label: '취재원 / 확인사항', rows: 3, ph: '예: ○○군 계약담당 통화(11/24) · 공사내역서 요청' }
      ]
    },
    report: {
      label: '리포트',
      fields: [
        { k: 'title', label: '제목', rows: 1, ph: '예: 공사 3건으로 쪼갠 수의계약… 유권해석은' },
        { k: 'anchor', label: '앵커멘트', rows: 3, ph: '앵커가 읽는 2~3문장' },
        { k: 'body', label: '리포트 본문', rows: 6, ph: '기자 스탠딩 · 인터뷰 앞뒤 연결까지' },
        { k: 'memo', label: '인터뷰 / CG 메모', rows: 3, ph: '예: 인터뷰 △△△(○○대 교수) 12초 · CG 1 컷' }
      ]
    }
  };
  var READ_CHARS_PER_MIN = 330; /* 방송 원고 기준: 1분에 약 330자 */

  /* ------------------------------------------------------------ storage */
  function load(k, d) {
    try {
      var v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) { return d; }
  }
  function save(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  var S = {
    news: null,
    hub: null,
    family: null,
    newsTab: 'gangwon',
    workTab: 'brief',
    artTab: 'brief',
    items: load(K.items, []) || [],
    drafts: load(K.drafts, []) || [],
    /* 🎬 내 기사 — 서버 목록(my_articles.json) + 이 폰에서 추가한 기사 */
    myart: null,
    myArticles: load(K.myart, []) || [],
    maCat: 'all',
    maYear: 'all',
    maQ: '',
    maShown: 40,
    article: load(K.article, null) || { brief: {}, report: {} },
    home: load(K.home, null) || { memos: [], fridge: { memo: '', shop: [] }, checks: {} },
    editing: '',
    pickedNews: {},
    linkedItem: '',
    linkedUrl: '',
    /* 언론·정책 모니터 */
    mon: null,
    monTab: 'all',
    monKw: '',
    monOnly: false,
    monMg: false,
    monPicked: {},
    monKwCustom: [],
    /* 메뉴 버튼 전환 상태 + 일일브리핑 */
    brief: null,
    workSec: 'news',
    homeSec: 'events',
    prCat: 'all',   /* 🤖 나만의 AI 프롬프트 — 고른 갈래(v127) */
    newsSub: 'live',   /* 📰 뉴스·언론모니터 하위 탭 — live(실시간 뉴스) | daily(일일브리핑) | acc(누적·추가취재) */
    polTab: 'today',
    briefDate: '',
    calY: -1,
    calM: -1,
    trendKind: 'week',
    accTopic: '',
    accQ: '',
    ai: null,
    aiTab: 'talk',
    /* 🤖 AI협업 발주·실시간(v131) — 이 폰 저장 + Supabase ai_collab_events(5초 폴링) */
    aiOrders: load(K.aiOrders, []) || [],
    aiBoss: load(K.aiBoss, []) || [],
    aiEvents: [],
    aiDb: true,            /* ai_collab_events 표가 없으면(404) false */
    aiChecked: false,      /* 서버 확인을 한 번이라도 했는지 */
    aiPulling: false,
    aiViewSig: '',
    aiOpen: {}           /* v132 — 발주 토글 열림/닫힘 기억(thread id → bool) */
  };
  /* 지난번에 보던 메뉴를 그대로 열어 준다 */
  (function () {
    var u = load(K.ui, null) || {};
    ['workSec', 'homeSec', 'newsSub', 'polTab', 'trendKind', 'prCat'].forEach(function (k) {
      if (typeof u[k] === 'string' && u[k]) S[k] = u[k];
    });
    /* v37에서 '언론·정책 모니터'(monitor)를 뉴스 쪽으로 합쳤어요 → 저장돼 있던 자리는 뉴스 화면으로 */
    if (S.workSec === 'monitor') S.workSec = 'news';
  })();
  function saveUi() {
    save(K.ui, {
      workSec: S.workSec, homeSec: S.homeSec, newsSub: S.newsSub,
      polTab: S.polTab, trendKind: S.trendKind, prCat: S.prCat
    });
  }
  /* 관심 키워드는 이 폰에만 저장(hotcho_ 로 시작 → 백업·기기 옮기기에도 함께 감) */
  (function () {
    var m = load(K.mon, null) || {};
    S.monKwCustom = (m.kw || []).filter(function (x) { return typeof x === 'string' && x; });
    S.monPicked = m.picked || {};
    if (m.tab) S.monTab = m.tab;
    if (m.kwSel) S.monKw = m.kwSel;
    if (m.only) S.monOnly = true;
  })();
  if (!S.article.brief) S.article.brief = {};
  if (!S.article.report) S.article.report = {};
  if (!S.home.memos) S.home.memos = [];
  if (!S.home.fridge) S.home.fridge = { memo: '', shop: [] };
  if (!S.home.fridge.shop) S.home.fridge.shop = [];
  if (!S.home.checks) S.home.checks = {};

  /* 🌸 봄빛 복직 캘린더(v133) 상태 — hotcho_spc_v1. 공개 화면이라 실명·직장명 없이 일반 표현만 */
  S.spc = (function () {
    var d = load(K.spc, null) || {};
    var mo = (d.month >= 1 && d.month <= 12) ? +d.month : 1;
    var okDate = (typeof d.date === 'string' && /^2027-\d\d-\d\d$/.test(d.date)) ? d.date : '2027-01-08';
    var m = (d.mode === 'mods') ? 'mods' : 'rhythm';
    if (m === 'rhythm' && mo > 3) mo = 3;
    return { mode: m, month: mo, date: okDate, open: d.open !== false, main: !!d.main, ml: !!d.ml };
  })();
  S.spcStamp = load(K.spcStamp, null);
  if (!S.spcStamp || typeof S.spcStamp !== 'object') S.spcStamp = {};

  /* 🥗 클린 하루일정표 — 저녁 완료 시각과 날짜별 체크는 이 폰(localStorage)에만.
     hotcho_ 로 시작하는 키라 ⚙️ 백업·기기 옮기기 코드에도 함께 담긴다. */
  S.clean = (function () {
    var c = load(K.clean, null) || {};
    if (!c.dinner || typeof c.dinner !== 'object') c.dinner = { date: '', time: '' };
    if (!c.checks || typeof c.checks !== 'object') c.checks = {};
    /* 🌿 21일 소마토·아로마 케어 일지 — 시작일·날짜별 체크·한 줄 메모 (같은 이 폰 저장)
       v105: 시작일 기본값은 '2026-12-12(토) 준비기 1일차'(12/12 확정 일정 — 준비기 12/12~13 · 클렌즈 12/14~1/3).
       v83에서 '처음 연 날'로 박힌 값(12/6~12/7), v84 기본값(12/10), v87 기본값(12/11)은 그날 안에 옮기고,
       ⚙️에서 직접 고른 값(startBy='user')은 건드리지 않는다.
       v139: 2027-01-02 밤 확정된 시즌2(장보기·준비 2/20 · 클렌즈 2/22~3/14 · 재도입 3/15~3/18)가 생겨,
             기본값은 날짜에 따라 시즌 창을 따라간다(1/7까지 시즌1 12/12 → 1/8부터 시즌2 2/22). 저장된 시작일 값은 그대로 둔다. */
    if (!c.care || typeof c.care !== 'object') c.care = {};
    if (!c.care.start) { c.care.start = '2026-12-12'; c.care.startBy = 'default'; }
    else if (!c.care.startBy) {
      if (c.care.start === '2026-12-06' || c.care.start === '2026-12-07' || c.care.start === '2026-12-10' || c.care.start === '2026-12-11') { c.care.start = '2026-12-12'; c.care.startBy = 'default'; }
      else c.care.startBy = 'user';
    }
    else if (c.care.startBy === 'default' && c.care.start === '2026-12-11') c.care.start = '2026-12-12';
    if (!c.care.days || typeof c.care.days !== 'object') c.care.days = {};
    if (c.sub !== 'plan' && c.sub !== 'diary') c.sub = 'diary';
    return c;
  })();
  function cleanSave() { save(K.clean, S.clean); }
  /* 🌿 케어 일지 시작일은 처음 만든 때 한 번만 굳힌다 — 열 때마다 오늘로 밀리지 않게 */
  if (!S.clean.careStartSet) {
    S.clean.careStartSet = 1;
    cleanSave();
  }

  /* 💰 재정 — 예산·지출·마감일은 이 폰(localStorage)에만. hotcho_ 로 시작하니
     ⚙️ 백업·기기 옮기기 코드에도 그대로 담긴다. 처음 한 번은 마감일 몇 개를 담아 둔다. */
  S.fin = (function () {
    var f = load(K.fin, null) || {};
    if (!f.budgets || typeof f.budgets !== 'object') f.budgets = {};
    if (!Array.isArray(f.spend)) f.spend = [];
    if (!Array.isArray(f.ddays)) f.ddays = [];
    if (!f.calcIn || typeof f.calcIn !== 'object') f.calcIn = {};
    if (!f.calc) f.calc = 'saving';
    if (!f.seeded) {
      /* 2027년에 처음 열면 이미 지난 쿠폰을 넣지 않는다 */
      if (kstToday() <= '2026-12-31') {
        for (var i = 0; i < FIN_SEED_DDAY.length; i++) {
          f.ddays.push({ id: uid(), d: FIN_SEED_DDAY[i].d, label: FIN_SEED_DDAY[i].label, done: false });
        }
      }
      f.seeded = 1;
      try { localStorage.setItem(K.fin, JSON.stringify(f)); } catch (e) {}
    }
    /* v128(12/27): CU 5천원 할인권(2026-12-30 만료)을 초희가 오늘 사용 완료했다.
       · 새로 여는 폰: FIN_SEED_DDAY 에서 이미 빠졌으니 다시 넣지 않는다(v123 의 자동 추가 블록도 없앴다).
       · 이미 켜 둔 폰: 남아 있는 그 항목을 '완료'(done)로 표시한다 — '이번 주 N건' 알림과 D-day 배지에서 빠지고,
         목록 맨 끝에 '완료'로만 남는다(초희가 이미 체크했거나 지운 항목은 그대로 둔다). 한 번만 실행: cu1230Done.
         날짜와 'CU 5천원 할인권' 이름이 둘 다 맞는 항목만 건드린다(바코드·쿠폰번호는 넣지 않음). */
    if (!f.cu1230Done) {
      for (var qc = 0; qc < f.ddays.length; qc++) {
        var cd = f.ddays[qc];
        if (String(cd.d) === '2026-12-30' && /CU\s*5천원\s*할인권/.test(String(cd.label || ''))) cd.done = true;
      }
      f.cu1230Done = 1;
      try { localStorage.setItem(K.fin, JSON.stringify(f)); } catch (e) {}
    }
    /* v125(12/27): 이미 켜 둔 폰에도 2027-02-25 신세계상품권 5천원(청정하남 독자퀴즈)을 한 번만 넣는다.
       2/26이 지난 뒤 처음 열면 이미 만료라 넣지 않고, 넣은 뒤에는 ssg0225Seeded 로 다시 넣지 않는다.
       같은 날짜(2027-02-25) 마감일이 이미 있으면 건너뛴다. 쿠폰번호·바코드는 넣지 않고 날짜와 이름만. */
    if (!f.ssg0225Seeded) {
      if (kstToday() <= '2027-02-25') {
        var ssg0225Have = false;
        for (var q2 = 0; q2 < f.ddays.length; q2++) if (String(f.ddays[q2].d) === '2027-02-25') ssg0225Have = true;
        if (!ssg0225Have) f.ddays.push({ id: uid(), d: '2027-02-25', label: '신세계상품권 5천원 (청정하남)', done: false });
      }
      f.ssg0225Seeded = 1;
      try { localStorage.setItem(K.fin, JSON.stringify(f)); } catch (e) {}
    }
    /* v126(12/27): 이미 켜 둔 폰에도 맘스북 무료출판 쿠폰 4장(① 2027-02-05 · ② 2027-04-15 · ③ 2027-07-25 · ④ 2027-11-18)을
       한 번만 넣는다. 만료일이 지난 쿠폰은 넣지 않고, 같은 날짜의 마감일이 이미 있으면 건너뛴다.
       넣은 뒤에는 mamsbookSeeded 로 다시 넣지 않는다. 쿠폰번호·코드는 넣지 않고 날짜와 이름만. */
    if (!f.mamsbookSeeded) {
      var msbToday = kstToday();
      var msbCoupons = [
        { d: '2027-02-05', label: '맘스북 무료출판 쿠폰 ① (연장함·4.5만원)' },
        { d: '2027-04-15', label: '맘스북 무료출판 쿠폰 ② (4.5만원)' },
        { d: '2027-07-25', label: '맘스북 무료출판 쿠폰 ③ (4.5만원)' },
        { d: '2027-11-18', label: '맘스북 무료출판 쿠폰 ④ (4.5만원)' }
      ];
      for (var msbi = 0; msbi < msbCoupons.length; msbi++) {
        if (msbToday > msbCoupons[msbi].d) continue;
        var msbHave = false;
        for (var q3 = 0; q3 < f.ddays.length; q3++) if (String(f.ddays[q3].d) === msbCoupons[msbi].d) msbHave = true;
        if (!msbHave) f.ddays.push({ id: uid(), d: msbCoupons[msbi].d, label: msbCoupons[msbi].label, done: false });
      }
      f.mamsbookSeeded = 1;
      try { localStorage.setItem(K.fin, JSON.stringify(f)); } catch (e) {}
    }
    /* v129(12/27): 이미 켜 둔 폰에도 컴포즈커피 스탬프 쿠폰 1,800원 2장(① 2027-01-05 · ② 2027-01-20 만료)을
       한 번만 넣는다. 만료일이 지난 쿠폰은 넣지 않고, 같은 날짜·이름의 마감일이 이미 있으면 건너뛴다.
       넣은 뒤에는 composeCouponSeeded 로 다시 넣지 않는다. 쿠폰번호·바코드는 넣지 않고 날짜와 이름만. */
    if (!f.composeCouponSeeded) {
      var cmpToday = kstToday();
      var cmpCoupons = [
        { d: '2027-01-05', label: '컴포즈커피 스탬프 쿠폰 1,800원 (1)' },
        { d: '2027-01-20', label: '컴포즈커피 스탬프 쿠폰 1,800원 (2)' }
      ];
      for (var cmpi = 0; cmpi < cmpCoupons.length; cmpi++) {
        if (cmpToday > cmpCoupons[cmpi].d) continue;
        var cmpHave = false;
        for (var q4 = 0; q4 < f.ddays.length; q4++) {
          if (String(f.ddays[q4].d) === cmpCoupons[cmpi].d && String(f.ddays[q4].label) === cmpCoupons[cmpi].label) cmpHave = true;
        }
        if (!cmpHave) f.ddays.push({ id: uid(), d: cmpCoupons[cmpi].d, label: cmpCoupons[cmpi].label, done: false });
      }
      f.composeCouponSeeded = 1;
      try { localStorage.setItem(K.fin, JSON.stringify(f)); } catch (e) {}
    }
    /* v89: 사흘 넘게 지난 마감일(diff ≤ -4)은 화면에서만 숨기는 게 아니라 저장 데이터에서도 지운다.
       1~3일 지난 것은 회색(D+1~D+3)으로 남겨 두고, 나흘째부터 조용히 정리한다. */
    (function () {
      var today0 = kstToday(), kept = [], changed = false;
      for (var j = 0; j < f.ddays.length; j++) {
        var d0 = String(f.ddays[j].d || '');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d0) || !(finDiffDays(today0, d0) <= -4)) kept.push(f.ddays[j]);
        else changed = true;
      }
      if (changed) {
        f.ddays = kept;
        try { localStorage.setItem(K.fin, JSON.stringify(f)); } catch (e) {}
      }
    })();
    return f;
  })();
  function finSave() { save(K.fin, S.fin); }

  /* 📰 매경·한경 신문보기 (v89) — 날짜별 읽음 체크와 한 줄 메모는 이 폰(localStorage)에만.
     hotcho_ 로 시작하는 키라 ⚙️ 백업·기기 옮기기에도 함께 담긴다. */
  S.paper = (function () {
    var p = load(K.paper, null) || {};
    if (!p.checks || typeof p.checks !== 'object') p.checks = {};
    if (!p.memos || typeof p.memos !== 'object') p.memos = {};
    if (typeof p.day !== 'string') p.day = '';
    return p;
  })();
  function paperSave() { save(K.paper, S.paper); }

  /* 🎫 포인트·마일리지 관리판 (v115) — 항목·소멸일은 이 폰에만.
     hotcho_ 로 시작하는 키라 ⚙️ 백업·기기 옮기기에도 그대로 담긴다. 처음 한 번 기본 틀(잔액 0)을 담아 둔다. */
  S.points = (function () {
    var p = load(K.points, null) || {};
    if (!Array.isArray(p.items)) p.items = [];
    if (p.sort !== 'value') p.sort = 'expiry';
    if (typeof p.filter !== 'string') p.filter = 'all';
    if (!p.seeded) {
      for (var i = 0; i < PT_TPL.length; i++) {
        p.items.push({ id: uid(), name: PT_TPL[i].name, cat: PT_TPL[i].cat, bal: 0, rate: PT_TPL[i].rate, exp: '' });
      }
      p.seeded = 1;
      try { localStorage.setItem(K.points, JSON.stringify(p)); } catch (e) {}
    }
    return p;
  })();
  function ptSave() { save(K.points, S.points); }

  /* 📅 월급날 현금흐름 달력 (v115) — 기초 잔액·수입·고정지출은 이 폰에만.
     처음 한 번 기본 틀(금액 0)을 담아 둔다. hotcho_ 접두사라 백업·기기 옮기기에도 함께 담긴다. */
  S.cashflow = (function () {
    var c = load(K.cashflow, null) || {};
    if (!Array.isArray(c.items)) c.items = [];
    c.base = finNum(c.base);
    if (!/^\d{4}-\d{2}$/.test(String(c.ym || ''))) c.ym = finMonthKey();
    if (!c.seeded) {
      for (var i = 0; i < CF_TPL.length; i++) {
        c.items.push({ id: uid(), day: CF_TPL[i].day, name: CF_TPL[i].name, amt: 0, kind: CF_TPL[i].kind });
      }
      c.seeded = 1;
      try { localStorage.setItem(K.cashflow, JSON.stringify(c)); } catch (e) {}
    }
    return c;
  })();
  function cfSave() { save(K.cashflow, S.cashflow); }

  /* 📊 순자산 계산기 (v115) — 자산·부채·월별 스냅샷은 이 폰에만.
     처음 한 번 기본 틀(금액 0)을 담아 둔다. hotcho_ 접두사라 백업·기기 옮기기에도 함께 담긴다. */
  S.networth = (function () {
    var n = load(K.networth, null) || {};
    if (!Array.isArray(n.assets)) n.assets = [];
    if (!Array.isArray(n.debts)) n.debts = [];
    if (!n.snaps || typeof n.snaps !== 'object') n.snaps = {};
    if (!n.seeded) {
      for (var i = 0; i < NW_TPL_A.length; i++) n.assets.push({ id: uid(), name: NW_TPL_A[i], amt: 0 });
      for (var j = 0; j < NW_TPL_D.length; j++) n.debts.push({ id: uid(), name: NW_TPL_D[j], amt: 0 });
      n.seeded = 1;
      try { localStorage.setItem(K.networth, JSON.stringify(n)); } catch (e) {}
    }
    return n;
  })();
  function nwSave() { save(K.networth, S.networth); }

  /* 🙏 감사일기 — 이 폰(localStorage)에 먼저 100% 저장하고, 서버(Supabase hotcho_gratitude)에도
     upsert 해서 밤 11:50 노션 1분 일지가 scripts/fetch_gratitude.py 로 받아 갈 수 있게 한다.
     hotcho_ 로 시작하는 키라 ⚙️ 백업·기기 옮기기 코드에도 자동으로 담긴다. */
  S.gratitude = (function () {
    var g = load(K.gratitude, null) || {};
    if (!g.entries || typeof g.entries !== 'object') g.entries = {};
    if (!Array.isArray(g.queue)) g.queue = [];    /* 서버에 아직 못 올린 날짜 */
    if (!g.syncedAt) g.syncedAt = '';
    if (g.draft && typeof g.draft !== 'object') g.draft = null;
    return g;
  })();
  function grSave() { save(K.gratitude, S.gratitude); }

  /* ------------------------------------------------------------ helpers */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function num(n) { return (n == null ? 0 : n).toLocaleString('ko-KR'); }

  /* 금액을 억·만원으로 읽기 쉽게 */
  function money(n) {
    n = Math.round(n || 0);
    var eok = Math.floor(n / 100000000);
    var man = Math.round((n % 100000000) / 10000);
    if (eok && man) return eok + '억 ' + num(man) + '만원';
    if (eok) return eok + '억원';
    if (man) return num(man) + '만원';
    return num(n) + '원';
  }
  /* 카드 숫자칸처럼 좁은 곳에 쓰는 짧은 금액 */
  function moneyShort(n) {
    n = Math.round(n || 0);
    var eok = Math.floor(n / 100000000);
    if (eok >= 1) return eok + '억';
    var man = Math.round(n / 10000);
    if (man >= 1) return num(man) + '만';
    return num(n);
  }

  /* 이 폰의 시간대와 상관없이 한국 시간 기준 오늘 */
  function kstToday() {
    var t = new Date(Date.now() + 9 * 3600 * 1000);
    return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate());
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDay(iso) {
    var p = String(iso || '').split('-');
    return Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
  }
  function dday(iso) {
    var today = kstToday();
    return Math.round((isoDay(iso) - isoDay(today)) / 86400000);
  }
  function ddayLabel(iso) {
    var d = dday(iso);
    if (d === 0) return '오늘';
    if (d === 1) return '내일';
    if (d > 0) return 'D-' + d;
    return 'D+' + Math.abs(d);
  }
  function dayLabel(iso) {
    var p = String(iso || '').split('-');
    var dt = new Date(Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1));
    var w = ['일', '월', '화', '수', '목', '금', '토'][dt.getUTCDay()];
    return (+p[1] || 0) + '/' + (+p[2] || 0) + ' (' + w + ')';
  }
  function nowStamp() {
    var t = new Date(Date.now() + 9 * 3600 * 1000);
    return pad(t.getUTCMonth() + 1) + '/' + pad(t.getUTCDate()) + ' ' + pad(t.getUTCHours()) + ':' + pad(t.getUTCMinutes());
  }

  var toastTimer = 0;
  function toast(msg) {
    var el = $('hcToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hcToast';
      el.className = 'hc-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 1900);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function fetchJSON(name) {
    var url = name + (name.indexOf('?') >= 0 ? '&' : '?') + 'v=' + Date.now();
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(name + ' ' + r.status);
      return r.json();
    });
  }

  /* ------------------------------------------------------------ mode bar */
  var MODES = ['work', 'home', 'study', 'ai'];

  function setMode(mode, remember) {
    if (MODES.indexOf(mode) < 0) mode = 'study';
    var bar = $('hcBar');
    if (bar) {
      var tabs = bar.querySelectorAll('[data-hc-mode]');
      for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.toggle('on', tabs[i].getAttribute('data-hc-mode') === mode);
      }
    }
    var study = $('hcStudy');
    var work = $('hcWork');
    var home = $('hcHome');
    var ai = $('hcAi');
    if (study) study.style.display = (mode === 'study') ? '' : 'none';
    if (work) work.hidden = (mode !== 'work');
    if (home) home.hidden = (mode !== 'home');
    if (ai) ai.hidden = (mode !== 'ai');
    document.body.classList.toggle('hc-mode-alt', mode !== 'study');
    if (remember !== false) { try { localStorage.setItem(K.mode, mode); } catch (e) {} }
    try { window.scrollTo(0, 0); } catch (e) {}
    if (mode === 'work') { renderNewsBody(); renderMonitor(); renderCartel(); renderItems(); renderArticle(); renderMyArt(); renderDrafts(); if (S.workSec === 'policy') renderPolicy(); }
    if (mode === 'home') { renderEvents(); renderMemos(); renderKids(); renderShop(); renderSyncSummary(); }
    if (mode === 'ai') { renderAi(); }
    try {
      if (mode !== 'ai' && location.hash && location.hash.indexOf('#ai') === 0) history.replaceState(null, '', location.pathname + location.search);
    } catch (e) {}
  }

  /* ------------------------------------------------------------ 🤖 AI협업 (v130 · 발주/실시간 v131 · 발주 토글 v132) */
  var AI_TABS = ['talk', 'plan', 'board'];
  var AI_ORDER_TYPES = ['실용·업무 기획 & 이행', '토론·비교 분석', '일상·생활 해결', '조사·요약 정리'];
  var AI_EV_TABLE = '/rest/v1/ai_collab_events';
  var AI_POLL_MS = 5000;
  var AI_WHO_LABEL = { boss: '대장님', dots: 'Dots (ChatGPT)', claude: 'Claude (Claude Pro)', muse: 'Muse (muse.ai)', pickle: '비서 준혁 (Pickle)' };
  var AI_ST_LABEL = { open: '📬 접수', picked: '🛠 진행 중', done: '✅ 완료' };
  var AI_TH_BADGE = { wait: '대기', active: '진행중', done: '완료' };
  var aiPollTimer = 0;
  var aiFlushAt = 0;

  function aiNormTab(t) {
    if (t === 'plan' || t === 'board') return t;
    return 'talk';   /* talk · (옛)order · 빈 값 → 발주 목록 */
  }

  function aiHTML() {
    return '<div class="hc-head"><div><h2>🤖 AI협업</h2><p class="hc-sub">발주별로 접어 둔 드림팀 토론 · 최고 비서 기획안 · 이행 보드</p></div>' +
      '<button type="button" class="hc-refresh" data-act="ai-refresh">↻ 새로고침</button></div>' +
      '<div id="hcAiSummary"></div>' +
      '<div class="hc-seg hc-ai-seg" id="hcAiSeg" role="tablist" aria-label="AI협업 보기">' +
      '<button type="button" data-ai-tab="talk">📥 발주 목록</button>' +
      '<button type="button" data-ai-tab="plan">📋 기획안</button>' +
      '<button type="button" data-ai-tab="board">✅ 이행 보드</button></div>' +
      '<div id="hcAiBody"><div class="hc-empty">불러오는 중…</div></div>' +
      '<p class="hc-note">2026-12-28 실제 계정(ChatGPT · Claude Pro · Muse) 대화를 토대로 정리 · 개인 정보 없음</p>';
  }

  function renderAi() {
    var el = $('hcAiBody');
    if (!el) return;
    var seg = $('hcAiSeg');
    var tab = aiNormTab(S.aiTab);
    S.aiTab = tab;
    if (seg) {
      var bs = seg.querySelectorAll('[data-ai-tab]');
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-ai-tab') === tab);
    }
    var d = S.ai;
    var sum = $('hcAiSummary');
    var needD = (tab === 'plan' || tab === 'board');
    if (needD && (!d || !d.rounds)) {
      if (sum) sum.innerHTML = '';
      el.innerHTML = '<div class="hc-empty">토론 자료를 불러오지 못했어요.<br>위의 <b>↻ 새로고침</b>을 눌러 보세요.</div>';
      return;
    }
    if (sum) {
      if (!needD || !d) sum.innerHTML = '';
      else {
        var sh = '<div class="hc-card hc-ai-sum"><div class="hc-card-head"><h3>🎯 한눈에</h3><span class="hc-tiny">' + esc(d.updated || '') + ' 기준</span></div>';
        var sm = d.summary || [];
        for (var k = 0; k < sm.length; k++) sh += '<p class="hc-ai-sumline">' + esc(sm[k]) + '</p>';
        sh += '</div>';
        sum.innerHTML = sh;
      }
    }
    if (tab === 'plan') el.innerHTML = aiPlanHTML(d);
    else if (tab === 'board') el.innerHTML = aiBoardHTML(d);
    else el.innerHTML = aiTalkHTML();
    aiRefreshLiveViews(true);
    aiStartPoll();
  }

  /* ---------- 📥 발주 목록 화면: 위에 작성 칸, 아래에 발주별 아코디언 토글 ---------- */
  function aiComposeHTML() {
    var opts = '';
    for (var i = 0; i < AI_ORDER_TYPES.length; i++) {
      opts += '<option value="' + esc(AI_ORDER_TYPES[i]) + '"' + (i === 0 ? ' selected' : '') + '>' + esc(AI_ORDER_TYPES[i]) + '</option>';
    }
    return '<section class="hc-card hc-ai-form hc-ai-compose">' +
      '<div class="hc-card-head"><h3>📝 새 발주 · 🙋‍♀️ 한마디</h3><span class="hc-tiny" id="hcAiDbState"></span></div>' +
      '<div class="hc-field"><label for="hcAiOrdType">출력 성격</label>' +
      '<select class="hc-sel" id="hcAiOrdType">' + opts + '</select></div>' +
      '<div class="hc-field"><label for="hcAiOrdText">발주 — 주제 · 지시</label>' +
      '<textarea class="hc-ta" id="hcAiOrdText" rows="2" maxlength="2000" placeholder="예: 이번 주 다낭 짐싸기 동선을 가족 일정에 맞춰 실용적으로 짜 줘. 꼭 챙길 것 체크리스트까지."></textarea></div>' +
      '<div class="hc-row"><button type="button" class="hc-btn primary" data-act="ai-order-save">📤 발주 넣기</button>' +
      '<button type="button" class="hc-btn ghost" data-act="ai-order-clear">🧹 비우기</button></div>' +
      '<div class="hc-ai-bossline"><label for="hcAiBossText">🙋‍♀️ 한마디 — 토론 중 끼어들기</label>' +
      '<div class="hc-ai-bossrow"><input class="hc-input" id="hcAiBossText" type="text" maxlength="1000" autocomplete="off" placeholder="예: 그건 빼고 실제 비용만 따져 줘">' +
      '<button type="button" class="hc-btn" data-act="ai-boss-send">💬 보내기</button></div></div>' +
      '<p class="hc-note" id="hcAiBossNote"></p>' +
      (!S.aiDb ? '<details class="hc-ai-sql"><summary>☁️ 실시간 연결 켜는 법 (SQL 1회)</summary>' +
        '<p class="hc-note">Supabase 대시보드 → SQL Editor 에서 <a href="supabase_ai_events.sql" target="_blank" rel="noopener">supabase_ai_events.sql</a> 내용을 붙여넣고 RUN 하면 5초마다 실시간으로 바뀌어요.</p></details>' : '') +
      '</section>';
  }

  function aiTalkHTML() {
    return aiComposeHTML() +
      '<div class="hc-ai-listhead"><b>📥 내가 넣은 발주 · 한마디</b><span class="hc-tiny" id="hcAiOrdCnt"></span></div>' +
      '<div id="hcAiThreadList">' + aiThreadListHTML() + '</div>' +
      '<p class="hc-note" id="hcAiOrdNote"></p>';
  }

  function aiPlanHTML(d) {
    var h = '<p class="hc-ai-lead">일반론이 아니라 5가지 실제 병목에 1:1로 붙는 실행안이야. 적용 대상·최소 변경·성공 판정까지 있어야 실행안으로 인정.</p>';
    for (var i = 0; i < (d.plan || []).length; i++) {
      var p = d.plan[i];
      h += '<section class="hc-card hc-ai-plan">' +
        '<div class="ph"><span class="rk">' + esc(p.rank) + '</span><div class="pt"><b>' + esc(p.title) + '</b><em>' + esc(p.tag) + '</em></div></div>' +
        '<div class="ba"><div class="b"><span>Before</span>' + esc(p.before) + '</div>' +
        '<div class="a"><span>After</span>' + esc(p.after) + '</div></div>' +
        '<dl><dt>적용 대상</dt><dd>' + esc(p.target) + '</dd>' +
        '<dt>이번 주 최소 변경</dt><dd>' + esc(p.min) + '</dd>' +
        '<dt>성공 판정</dt><dd>' + esc(p.metric) + '</dd>' +
        '<dt>ChatGPT 안과 다른 점</dt><dd>' + esc(p.diff) + '</dd></dl></section>';
    }
    return h;
  }

  function aiBoardHTML(d) {
    var b = d.board || {};
    function lst(arr, cls, mark) {
      var out = '';
      for (var i = 0; i < (arr || []).length; i++) {
        var it = arr[i];
        out += '<div class="hc-ai-item ' + cls + '"><span class="mk" aria-hidden="true">' + mark + '</span>' +
          '<div class="tx"><b>' + esc(it.t) + '</b><span>' + esc(it.d) + '</span>' +
          (it.ev ? '<em>근거 · ' + esc(it.ev) + '</em>' : '') +
          (it.why ? '<em>승인 사유 · ' + esc(it.why) + '</em>' : '') + '</div></div>';
      }
      return out;
    }
    return '<div class="hc-card"><div class="hc-card-head"><h3>✅ 오늘 이행 완료</h3><span class="hc-tiny">' + ((b.done || []).length) + '건</span></div>' + lst(b.done, 'done', '✅') + '</div>' +
      '<div class="hc-card"><div class="hc-card-head"><h3>⏳ 대장님 확인 후 실행</h3><span class="hc-tiny">' + ((b.pending || []).length) + '건</span></div>' + lst(b.pending, 'pend', '⏳') + '</div>';
  }

  /* ---------- 📝 발주 · 실시간 토론 (v131 → v132 발주별 토글)
     저장 경로: ① 이 폰(localStorage hotcho_ai_orders_v1 / hotcho_ai_boss_v1)에 먼저 100%
     ② Supabase ai_collab_events 표가 있으면 그대로 올려 실시간 공유(5초 폴링).
     서버 표에는 발주↔답변 연결 칸이 따로 없어서, 대장님 입력(order·boss) 뒤에 이어지는
     말풍선(bubble·message·chat)을 한 묶음(스레드)으로 묶는다. 3분 안에 이어 넣은 입력만 한 묶음. */
  function aiFmtKst(iso) {
    var t = iso ? new Date(iso) : new Date();
    if (isNaN(t.getTime())) return '';
    t = new Date(t.getTime() + 9 * 3600 * 1000);
    return (t.getUTCMonth() + 1) + '/' + t.getUTCDate() + ' ' + pad(t.getUTCHours()) + ':' + pad(t.getUTCMinutes());
  }
  function aiFindOrder(id) {
    for (var i = 0; i < S.aiOrders.length; i++) if (S.aiOrders[i].id === id) return S.aiOrders[i];
    return null;
  }
  function aiOrderCopyText(o) {
    return ['[드림팀 발주]',
      '· 성격: ' + (o.type || AI_ORDER_TYPES[0]),
      '· 요청: ' + String(o.text || ''),
      '· 보낸 때: ' + aiFmtKst(o.at) + ' · 초희'].join('\n');
  }
  function aiBossCopyText(m) {
    return '[드림팀 한마디] ' + String(m.text || '') + ' (' + aiFmtKst(m.at) + ' · 대장님)';
  }
  function aiSaveOrders() { save(K.aiOrders, S.aiOrders); }
  function aiSaveBoss() { save(K.aiBoss, S.aiBoss); }

  /* 서버에서 받은 발주 행까지 합친 목록 — 이 폰에서 보낸 것이 먼저, 다른 기기에서 보낸 것은 뒤에 */
  function aiOrderRows() {
    var out = [], seen = {}, i;
    for (i = 0; i < S.aiOrders.length; i++) { out.push(S.aiOrders[i]); seen[S.aiOrders[i].id] = 1; }
    for (i = S.aiEvents.length - 1; i >= 0; i--) {
      var ev = S.aiEvents[i];
      if (ev.kind !== 'order') continue;
      if (ev.client_id && seen[ev.client_id]) continue;
      out.push({ id: ev.client_id || ('srv-' + ev.id), srv: true, text: (ev.body && ev.body[0]) || '', type: ev.output_type || ev.headline || AI_ORDER_TYPES[0], at: ev.created_at, synced: true, status: ev.status || 'open' });
    }
    return out;
  }
  function aiOrderById(id) {
    var all = aiOrderRows();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* ---------- 발주별 스레드 묶기 ---------- */
  function aiIsBossEntry(ev) {
    var k = (ev && ev.kind) || 'bubble';
    return k === 'order' || k === 'boss';
  }

  /* 서버 행 + 아직 안 올라간 이 폰 저장(로컬) + hotcho_ai.json static live → 시간순 한 줄기 */
  function aiAllEventRows() {
    var rows = [], seen = {}, i;
    for (i = 0; i < S.aiEvents.length; i++) {
      var ev = S.aiEvents[i];
      rows.push({ src: 'srv', key: 'srv-' + ev.id, ev: ev, at: ev.created_at || '', sid: ev.id });
      if (ev.client_id) seen[ev.client_id] = 1;
    }
    for (i = 0; i < S.aiOrders.length; i++) {
      var o = S.aiOrders[i];
      if (seen[o.id]) continue;
      rows.push({ src: 'loc', key: o.id, at: o.at, ev: { kind: 'order', author: 'boss', speaker: '대장님', headline: o.type, body: [o.text], output_type: o.type, status: o.status || 'open', created_at: o.at, client_id: o.id } });
    }
    for (i = 0; i < S.aiBoss.length; i++) {
      var m = S.aiBoss[i];
      if (seen[m.id]) continue;
      rows.push({ src: 'loc', key: m.id, at: m.at, ev: { kind: 'boss', author: 'boss', speaker: '대장님', body: [m.text], created_at: m.at, client_id: m.id } });
    }
    var live = (S.ai && S.ai.live && S.ai.live.length) ? S.ai.live : [];
    for (i = 0; i < live.length; i++) rows.push({ src: 'json', key: 'json-' + i, at: live[i].created_at || live[i].at || '', ev: live[i] });
    rows.sort(function (x, y) {
      var tx = new Date(x.at || 0).getTime() || 0, ty = new Date(y.at || 0).getTime() || 0;
      if (tx !== ty) return tx - ty;
      return (Number(x.sid) || 0) - (Number(y.sid) || 0);
    });
    return rows;
  }

  function aiDecorateThread(t) {
    var i, authors = {}, dist = 0, anyDone = false, anyPicked = false;
    for (i = 0; i < t.entries.length; i++) {
      var es = (t.entries[i].ev && t.entries[i].ev.status) || '';
      if (es === 'done') anyDone = true;
      if (es === 'picked') anyPicked = true;
    }
    for (i = 0; i < t.answers.length; i++) {
      var a = t.answers[i].ev || {};
      var who = a.author || 'pickle';
      if (!authors[who]) { authors[who] = 1; dist++; }
    }
    var st = 'wait';
    if (anyDone || dist >= 4) st = 'done';            /* 발주 status=done 이거나 4인방이 다 답함 */
    else if (t.answers.length > 0 || anyPicked) st = 'active';
    t.st = st; t.dist = dist; t.nans = t.answers.length;
    t.at = t.entries[0].at;
    t.kind = ((t.entries[0].ev && t.entries[0].ev.kind) === 'order') ? 'order' : 'boss';
    var parts = [];
    for (i = 0; i < t.entries.length; i++) {
      var b = t.entries[i].ev && t.entries[i].ev.body;
      var txt = Array.isArray(b) ? b.join(' ') : (b || '');
      txt = String(txt).replace(/\s+/g, ' ').trim();
      if (txt) parts.push(txt);
    }
    t.summary = parts.join(' / ');
    return t;
  }

  /* 입력(order·boss) 하나마다 새 스레드. 단 답변이 아직 없는 연속 입력은 한 스레드로 묶는다. */
  function aiBuildThreads() {
    var rows = aiAllEventRows();
    var threads = [], orphans = [], cur = null, i;
    for (i = 0; i < rows.length; i++) {
      var r = rows[i], ev = r.ev || {};
      if (aiIsBossEntry(ev)) {
        /* 답변이 아직 없고 3분 안에 이어서 넣은 입력(예: 한마디 두 줄)만 한 묶음으로 */
        var sameTurn = false;
        if (cur && cur.answers.length === 0) {
          var prevAt = new Date(cur.entries[cur.entries.length - 1].at || 0).getTime() || 0;
          var nowAt = new Date(r.at || 0).getTime() || 0;
          if (prevAt && nowAt && nowAt >= prevAt && (nowAt - prevAt) <= 180000) sameTurn = true;
        }
        if (!sameTurn) {
          cur = { id: r.key, entries: [], answers: [] };
          threads.push(cur);
        }
        cur.entries.push(r);
      } else if (cur) {
        cur.answers.push(r);
      } else {
        orphans.push(r);
      }
    }
    for (i = 0; i < threads.length; i++) aiDecorateThread(threads[i]);
    return { threads: threads, orphans: orphans };
  }

  function aiDefaultOpenId(threadsNewestFirst) {
    for (var i = 0; i < threadsNewestFirst.length; i++) {
      if (threadsNewestFirst[i].st !== 'done') return threadsNewestFirst[i].id;
    }
    return threadsNewestFirst.length ? threadsNewestFirst[0].id : '';
  }
  function aiThreadIsOpen(t, defId) {
    if (Object.prototype.hasOwnProperty.call(S.aiOpen, t.id)) return !!S.aiOpen[t.id];
    return t.id === defId;
  }
  function aiThreadById(tid) {
    var built = aiBuildThreads();
    for (var i = 0; i < built.threads.length; i++) if (built.threads[i].id === tid) return built.threads[i];
    return null;
  }

  function aiThreadHTML(t, open) {
    var first = t.entries[0].ev || {};
    var kindTag = (first.kind === 'order') ? '📝 발주' : '🙋‍♀️ 한마디';
    if (t.entries.length > 1) kindTag += ' ' + t.entries.length + '건';
    var cntTxt = t.dist ? (t.dist + '명 답변') : '답변 전';
    var ty = (first.kind === 'order') ? (first.output_type || first.headline || '') : '';
    var canDel = false, q, rr;
    var all = t.entries.concat(t.answers);
    for (q = 0; q < all.length; q++) { if (all[q].src !== 'json') { canDel = true; break; } }
    var h = '<details class="hc-ai-thr th-' + t.st + '" data-tid="' + esc(t.id) + '"' + (open ? ' open' : '') + '>' +
      '<summary class="th-sum">' +
      '<span class="th-chev" aria-hidden="true">▸</span>' +
      '<span class="th-main">' +
      '<span class="th-top">' +
      '<span class="th-st ' + t.st + '">' + AI_TH_BADGE[t.st] + '</span>' +
      '<span class="th-kind">' + kindTag + '</span>' +
      (ty ? '<span class="th-ty">' + esc(ty) + '</span>' : '') +
      '<span class="th-at">' + esc(aiFmtKst(t.at)) + '</span>' +
      '<span class="th-cnt' + (t.dist ? '' : ' none') + '">' + cntTxt + '</span>' +
      '</span>' +
      '<span class="th-txt">' + esc(t.summary || '(내용 없음)') + '</span>' +
      '</span>' +
      (canDel ? '<button type="button" class="th-del" data-act="ai-thread-del" data-tid="' + esc(t.id) + '" aria-label="삭제" title="삭제">🗑 삭제</button>' : '') +
      '</summary>' +
      '<div class="th-body">';
    for (var i = 0; i < t.entries.length; i++) h += aiLiveEvHTML(t.entries[i]);
    if (t.answers.length) {
      h += '<div class="th-anshead">🤖 AI 4인방 답변 <span class="hc-tiny">말풍선 ' + t.nans + '개 · ' + t.dist + '명</span></div>';
      for (i = 0; i < t.answers.length; i++) h += aiLiveEvHTML(t.answers[i]);
    } else {
      h += '<div class="th-wait">아직 답변이 없어요' + (t.entries[0].src === 'loc' ? ' — 이 폰에만 저장돼 있어요.' : ' — 피클이 5분 안에 확인해요.') + '</div>';
    }
    h += '</div></details>';
    return h;
  }

  function aiStaticRoundsHTML(d) {
    var h = '';
    if (!d || !d.rounds) return '';
    for (var i = 0; i < d.rounds.length; i++) {
      var r = d.rounds[i];
      h += '<div class="hc-ai-round who-' + esc(r.who) + '"><span class="no">' + esc(r.no) + '</span><span class="who">' + esc(r.speaker) + '</span></div>' +
        '<div class="hc-ai-head who-' + esc(r.who) + '">' + esc(r.headline) + '</div>';
      for (var j = 0; j < r.msgs.length; j++) {
        var m = r.msgs[j];
        if (m.type === 'quote') {
          h += '<blockquote class="hc-ai-quote who-' + esc(r.who) + '">' + (m.p || []).map(esc).join('<br>') + '</blockquote>';
          continue;
        }
        h += '<div class="hc-ai-bubble who-' + esc(r.who) + '">' +
          (m.h ? '<div class="bh">' + esc(m.h) + '</div>' : '') +
          (m.p || []).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
          '</div>';
      }
    }
    return h;
  }

  function aiOrphanHTML(orphans) {
    var d = S.ai;
    var staticH = aiStaticRoundsHTML(d);
    if (!orphans.length && !staticH) return '';
    var cnt = [];
    if (staticH) cnt.push('초기 토론 ' + ((d && d.rounds) ? d.rounds.length : 0) + '라운드');
    if (orphans.length) cnt.push('말풍선 ' + orphans.length + '개');
    var h = '<details class="hc-ai-thr hc-ai-orph" data-tid="__orph__"' + (S.aiOpen.__orph__ ? ' open' : '') + '>' +
      '<summary class="th-sum"><span class="th-chev" aria-hidden="true">▸</span>' +
      '<span class="th-main"><span class="th-top"><span class="th-st misc">초기/기타 기록</span>' +
      '<span class="th-cnt">' + esc(cnt.join(' · ')) + '</span></span>' +
      '<span class="th-txt">발주에 묶이지 않는 초기 안내와 고정 대화록</span></span></summary>' +
      '<div class="th-body">';
    if (staticH) h += '<div class="th-sub">📚 초기 드림팀 토론 대화록 <span class="hc-tiny">' + esc((d && d.updated) || '') + ' 고정</span></div>' + staticH;
    for (var i = 0; i < orphans.length; i++) h += aiLiveEvHTML(orphans[i]);
    h += '</div></details>';
    return h;
  }

  function aiThreadListHTML() {
    var built = aiBuildThreads();
    var threads = built.threads.slice().reverse();   /* 최신 발주가 위로 */
    var defId = aiDefaultOpenId(threads);
    var h = '';
    if (!threads.length) {
      h += '<div class="hc-empty">아직 넣은 발주가 없어요.<br>위 칸에 하고 싶은 일을 적고 <b>📤 발주 넣기</b>를 눌러 보세요.</div>';
    }
    for (var i = 0; i < threads.length; i++) h += aiThreadHTML(threads[i], aiThreadIsOpen(threads[i], defId));
    h += aiOrphanHTML(built.orphans);
    return h;
  }

  /* 토글을 직접 여닫으면 그 상태를 기억(5초 폴링으로 다시 그려도 유지) */
  function aiBindThreadToggles() {
    var box = $('hcAiThreadList');
    if (!box) return;
    box.__aiBindAt = Date.now();
    var ds = box.querySelectorAll('details.hc-ai-thr[data-tid]');
    for (var i = 0; i < ds.length; i++) {
      ds[i].addEventListener('toggle', function () {
        /* 처음 그릴 때(open 속성 붙은 카드) 브라우저가 늦게 보내는 toggle 은 사용자 조작이 아니므로 무시 */
        if (Date.now() - (box.__aiBindAt || 0) < 300) return;
        var id = this.getAttribute('data-tid');
        if (id) S.aiOpen[id] = !!this.open;
      });
    }
  }

  function aiLiveEvHTML(row) {
    var ev = row.ev || {};
    var kind = ev.kind || 'bubble';
    var paras = (ev.body && ev.body.length != null) ? ev.body : (ev.p || []);
    if (typeof paras === 'string') paras = [paras];
    var body = '';
    for (var i = 0; i < paras.length; i++) body += '<p>' + esc(paras[i]) + '</p>';
    var when = esc(aiFmtKst(ev.created_at || ev.at));
    var pend = (row.src === 'loc') ? ' <span class="pend">📱 전송 대기</span>' : '';
    if (kind === 'order') {
      return '<div class="hc-ai-ev ord">' +
        '<div class="evh">📝 대장님 발주 <span class="ty">' + esc(ev.output_type || ev.headline || '') + '</span><span class="tm">' + when + pend + '</span></div>' +
        '<div class="evb">' + body + '</div>' +
        '<div class="evf"><span class="st">' + esc(AI_ST_LABEL[ev.status] || '📬 접수') + '</span>' +
        ((row.src === 'loc' && ev.client_id) ? '<button type="button" class="hc-btn ghost sm" data-act="ai-live-copy" data-kind="order" data-id="' + esc(ev.client_id) + '">📋 복사</button>' : '') +
        '</div></div>';
    }
    if (kind === 'boss') {
      return '<div class="hc-ai-bubble who-boss">' +
        '<div class="bh">🙋‍♀️ 대장님 한마디<span class="tm">' + when + pend + '</span></div>' + body +
        ((row.src === 'loc' && ev.client_id) ? '<div class="evf"><button type="button" class="hc-btn ghost sm" data-act="ai-live-copy" data-kind="boss" data-id="' + esc(ev.client_id) + '">📋 복사</button></div>' : '') +
        '</div>';
    }
    var who = ev.author || 'pickle';
    var spk = ev.speaker || AI_WHO_LABEL[who] || who;
    var rn = ev.round_no || '';
    return '<div class="hc-ai-round who-' + esc(who) + '">' +
      (rn ? '<span class="no">' + esc(rn) + '</span>' : '') +
      '<span class="who">' + esc(spk) + '</span><span class="tm">' + when + pend + '</span></div>' +
      (ev.headline ? '<div class="hc-ai-head who-' + esc(who) + '">' + esc(ev.headline) + '</div>' : '') +
      '<div class="hc-ai-bubble who-' + esc(who) + '">' + body + '</div>';
  }

  function aiUpdateStateLabels() {
    var ok = S.aiDb && S.aiChecked;
    var wait = !S.aiChecked;
    var stTxt = wait ? '☁️ 서버 확인 중…' : (ok ? '🟢 실시간 · 5초마다 새 말풍선' : '📱 기기 저장 — 서버 표 연결 대기');
    var ls = $('hcAiLiveState');
    if (ls) { ls.textContent = stTxt; ls.className = 'hc-tiny ' + (ok ? 'ok' : 'off'); }
    var ds = $('hcAiDbState');
    if (ds) { ds.textContent = stTxt; ds.className = 'hc-tiny ' + (ok ? 'ok' : 'off'); }
    var cnt = $('hcAiOrdCnt');
    if (cnt) cnt.textContent = aiBuildThreads().threads.length + '건';
    var bn = $('hcAiBossNote');
    if (bn) bn.textContent = ok ? '한마디는 토론방 말풍선에 바로 뜨고 Supabase로 전해져요.' : '지금은 이 폰에만 저장돼요. 표가 생기면 자동으로 올라가요.';
    var on = $('hcAiOrdNote');
    if (on) on.textContent = ok ? '☁️ 서버와 연결돼 있어요 — 피클이 새 발주를 바로 볼 수 있어요.' : '📱 이 폰에만 저장 중이에요. Supabase 표(ai_collab_events)가 생기면 자동으로 올라가요.';
  }

  function aiRefreshLiveViews(force) {
    var sig = '';
    try { sig = JSON.stringify(S.aiEvents) + JSON.stringify(S.aiOrders) + JSON.stringify(S.aiBoss) + (S.aiDb ? '1' : '0') + ((S.ai && S.ai.rounds) ? '|ai' + (S.ai.updated || '') : ''); } catch (e) {}
    if (!force && sig === S.aiViewSig) { aiUpdateStateLabels(); return; }
    S.aiViewSig = sig;
    var box = $('hcAiThreadList');
    if (box) { box.innerHTML = aiThreadListHTML(); aiBindThreadToggles(); }
    aiUpdateStateLabels();
  }

  /* 이 폰에서 보낸 기록과 서버 행을 client_id 로 맞춰 '전송됨' 표시 */
  function aiSyncLocalFlags() {
    var seenC = {}, i;
    for (i = 0; i < S.aiEvents.length; i++) if (S.aiEvents[i].client_id) seenC[S.aiEvents[i].client_id] = S.aiEvents[i];
    var ch = false;
    for (i = 0; i < S.aiOrders.length; i++) {
      var o = S.aiOrders[i], ev = seenC[o.id];
      if (ev) {
        if (!o.synced) { o.synced = true; ch = true; }
        if (ev.status && ev.status !== o.status) { o.status = ev.status; ch = true; }
      }
    }
    if (ch) aiSaveOrders();
    var cb = false;
    for (i = 0; i < S.aiBoss.length; i++) {
      var m = S.aiBoss[i];
      if (!m.synced && seenC[m.id]) { m.synced = true; cb = true; }
    }
    if (cb) aiSaveBoss();
  }

  function aiPull() {
    if (S.aiPulling || !S.aiDb || typeof fetch !== 'function') return Promise.resolve(false);
    S.aiPulling = true;
    var q = AI_EV_TABLE + '?select=id,client_id,kind,author,speaker,round_no,headline,body,output_type,status,created_at&order=id.desc&limit=200';
    try {
      return sbReq(q, {}).then(function (res) {
        if (res && res.status === 404) { S.aiDb = false; S.aiChecked = true; throw new Error('no-table'); }
        if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
        return res.json();
      }).then(function (rows) {
        S.aiPulling = false;
        S.aiChecked = true;
        if (!Array.isArray(rows)) rows = [];
        rows.reverse();   /* 오래된 것 → 새 것 */
        S.aiEvents = rows;
        aiSyncLocalFlags();
        aiRefreshLiveViews();
        aiFlushPending();
        return true;
      }, function () {
        S.aiPulling = false;
        S.aiChecked = true;
        aiRefreshLiveViews();
        return false;
      });
    } catch (e) {
      S.aiPulling = false;
      return Promise.resolve(false);
    }
  }

  function aiPushRow(payload) {
    if (!S.aiDb || typeof fetch !== 'function') return Promise.resolve(false);
    try {
      return sbReq(AI_EV_TABLE + '?on_conflict=client_id', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=representation',
        body: [payload]
      }).then(function (res) {
        if (res && res.status === 404) { S.aiDb = false; throw new Error('no-table'); }
        if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
        return res.json();
      }).then(function (rows) {
        if (Array.isArray(rows) && rows[0]) {
          /* 방금 올린 행을 목록에 바로 반영 */
          var found = false;
          for (var i = 0; i < S.aiEvents.length; i++) if (S.aiEvents[i].id === rows[0].id) { S.aiEvents[i] = rows[0]; found = true; break; }
          if (!found) S.aiEvents.push(rows[0]);
          aiSyncLocalFlags();
        }
        aiRefreshLiveViews();
        return true;
      }, function () {
        aiRefreshLiveViews();
        return false;
      });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  /* 연결이 끊겼거나 표가 없던 동안 이 폰에만 쌓인 발주·한마디를 올려준다(15초에 한 번) */
  function aiFlushPending() {
    if (!S.aiDb || typeof fetch !== 'function') return;
    var now = Date.now();
    if (now - aiFlushAt < 15000) return;
    var pend = 0, i;
    for (i = 0; i < S.aiOrders.length; i++) if (!S.aiOrders[i].synced) pend++;
    for (i = 0; i < S.aiBoss.length; i++) if (!S.aiBoss[i].synced) pend++;
    if (!pend) return;
    aiFlushAt = now;
    var chain = Promise.resolve();
    S.aiOrders.forEach(function (o) {
      if (o.synced) return;
      chain = chain.then(function () {
        return aiPushRow({ client_id: o.id, kind: 'order', author: 'boss', speaker: '대장님', round_no: '', headline: o.type, body: [o.text], output_type: o.type, status: o.status || 'open' }).then(function (ok) {
          if (ok) { o.synced = true; aiSaveOrders(); aiRefreshLiveViews(); }
        });
      });
    });
    S.aiBoss.forEach(function (m) {
      if (m.synced) return;
      chain = chain.then(function () {
        return aiPushRow({ client_id: m.id, kind: 'boss', author: 'boss', speaker: '대장님', round_no: '', headline: '', body: [m.text], output_type: '', status: 'open' }).then(function (ok) {
          if (ok) { m.synced = true; aiSaveBoss(); aiRefreshLiveViews(); }
        });
      });
    });
  }

  function aiStartPoll() {
    aiPull();
    if (aiPollTimer) return;
    aiPollTimer = setInterval(function () {
      try {
        var aiEl = $('hcAi');
        if (!aiEl || aiEl.hidden) return;
        if (document.visibilityState && document.visibilityState !== 'visible') return;
        if (!S.aiDb) return;
        aiPull();
      } catch (e) {}
    }, AI_POLL_MS);
  }

  function aiSaveOrder() {
    var ta = $('hcAiOrdText'), sel = $('hcAiOrdType');
    if (!ta) return;
    var text = String(ta.value || '').replace(/\s+$/, '');
    if (!text.replace(/\s/g, '')) { toast('발주 내용을 먼저 적어 주세요'); try { ta.focus(); } catch (e) {} return; }
    if (text.length > 2000) text = text.slice(0, 2000);
    var type = (sel && sel.value) ? sel.value : AI_ORDER_TYPES[0];
    var o = { id: 'o-' + uid(), text: text, type: type, at: new Date().toISOString(), synced: false, status: 'open' };
    S.aiOrders.unshift(o);
    aiSaveOrders();
    ta.value = '';
    toast('📥 발주를 담았어요' + (S.aiDb && S.aiChecked ? ' — 피클에 전달 중' : ' — 이 폰에 저장했어요'));
    aiRefreshLiveViews(true);
    aiPushRow({ client_id: o.id, kind: 'order', author: 'boss', speaker: '대장님', round_no: '', headline: type, body: [text], output_type: type, status: 'open' }).then(function (ok) {
      if (ok) { o.synced = true; aiSaveOrders(); toast('☁️ 발주를 보냈어요 — 피클이 확인해요'); aiRefreshLiveViews(); }
    });
  }

  function aiSendBoss() {
    var ta = $('hcAiBossText');
    if (!ta) return;
    var text = String(ta.value || '').replace(/\s+$/, '');
    if (!text.replace(/\s/g, '')) { toast('끼어들 말을 먼저 적어 주세요'); try { ta.focus(); } catch (e) {} return; }
    if (text.length > 1000) text = text.slice(0, 1000);
    var m = { id: 'b-' + uid(), text: text, at: new Date().toISOString(), synced: false };
    S.aiBoss.push(m);
    aiSaveBoss();
    ta.value = '';
    toast('🙋‍♀️ 한마디를 띄웠어요');
    aiRefreshLiveViews(true);
    aiPushRow({ client_id: m.id, kind: 'boss', author: 'boss', speaker: '대장님', round_no: '', headline: '', body: [text], output_type: '', status: 'open' }).then(function (ok) {
      if (ok) { m.synced = true; aiSaveBoss(); aiRefreshLiveViews(); }
    });
  }

  /* 발주/한마디 한 건 삭제 — 그 묶음의 답변까지 화면·이 폰 저장·Supabase 에서 함께 지운다 */
  function aiDelThread(tid) {
    var t = aiThreadById(tid);
    if (!t) return;
    var label = (t.kind === 'order') ? '발주' : '한마디';
    var what = label + (t.entries.length > 1 ? ' ' + t.entries.length + '건' : '');
    var joiner = (t.entries.length > 1) ? '과' : '와';
    var msg = '이 ' + what + (t.answers.length ? joiner + ' 답변 말풍선 ' + t.nans + '개' : '') + '를 지울까요?\n지우면 되돌릴 수 없어요.';
    if (typeof confirm === 'function' && !confirm(msg)) return;
    var all = t.entries.concat(t.answers), delIds = [], delCid = {}, i;
    for (i = 0; i < all.length; i++) {
      var r = all[i], ev = r.ev || {};
      if (r.src === 'srv' && ev.id != null) delIds.push(ev.id);
      if (ev.client_id) delCid[ev.client_id] = 1;
      if (r.src === 'loc' && r.key) delCid[r.key] = 1;
    }
    /* 화면에 바로 반영 */
    var beforeO = S.aiOrders.length, beforeB = S.aiBoss.length;
    S.aiOrders = S.aiOrders.filter(function (x) { return !delCid[x.id]; });
    S.aiBoss = S.aiBoss.filter(function (x) { return !delCid[x.id]; });
    if (beforeO !== S.aiOrders.length) { try { aiSaveOrders(); } catch (e1) {} }
    if (beforeB !== S.aiBoss.length) { try { aiSaveBoss(); } catch (e2) {} }
    if (delIds.length) {
      var idSet = {};
      for (i = 0; i < delIds.length; i++) idSet[delIds[i]] = 1;
      S.aiEvents = S.aiEvents.filter(function (x) { return !idSet[x.id]; });
    }
    try { delete S.aiOpen[tid]; } catch (e3) {}
    aiRefreshLiveViews(true);
    if (delIds.length && S.aiDb && typeof fetch === 'function') {
      try {
        sbReq(AI_EV_TABLE + '?id=in.(' + delIds.join(',') + ')', { method: 'DELETE', prefer: 'return=minimal' }).then(function (res) {
          if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
          toast('🗑 ' + label + '를 지웠어요');
          aiPull();
        }, function () {
          toast('지우지 못했어요 — 연결을 확인하고 다시 해 주세요');
          aiPull();
        });
      } catch (e4) { toast('지우지 못했어요'); aiPull(); }
    } else {
      toast('🗑 ' + label + '를 지웠어요');
    }
  }

  function aiCopyOrder(id) {
    var o = aiOrderById(id);
    if (!o) return;
    copyText(aiOrderCopyText(o)).then(function (ok) { toast(ok ? '📋 발주 문구를 복사했어요 — 피클에 붙여넣기' : '복사가 안 됐어요 — 길게 눌러 복사해 주세요'); });
  }
  function aiCopyBoss(id) {
    for (var i = 0; i < S.aiBoss.length; i++) {
      if (S.aiBoss[i].id === id) {
        var t = aiBossCopyText(S.aiBoss[i]);
        copyText(t).then(function (ok) { toast(ok ? '📋 한마디를 복사했어요 — 피클에 붙여넣기' : '복사가 안 됐어요 — 길게 눌러 복사해 주세요'); });
        return;
      }
    }
  }

  function onAiClick(e) {
    var t = e.target.closest ? e.target.closest('[data-ai-tab]') : null;
    if (t) {
      var tab = aiNormTab(t.getAttribute('data-ai-tab'));
      S.aiTab = tab;
      renderAi();
      try { history.replaceState(null, '', location.pathname + location.search + '#ai-' + tab); } catch (err) {}
      try { window.scrollTo(0, 0); } catch (err2) {}
      return;
    }
    var actEl = e.target.closest ? e.target.closest('[data-act]') : null;
    var act = actEl ? actEl.getAttribute('data-act') : '';
    if (act === 'ai-thread-del') {
      /* 토글 헤더 안의 삭제 버튼 — 펼침/접힘과 겹치지 않게 기본 동작을 막는다 */
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      aiDelThread(actEl.getAttribute('data-tid'));
      return;
    }
    if (act === 'ai-order-save') { aiSaveOrder(); return; }
    if (act === 'ai-order-clear') { var ta = $('hcAiOrdText'); if (ta) { ta.value = ''; try { ta.focus(); } catch (errC) {} } return; }
    if (act === 'ai-order-copy') { aiCopyOrder(actEl.getAttribute('data-id')); return; }
    if (act === 'ai-boss-send') { aiSendBoss(); return; }
    if (act === 'ai-live-copy') {
      var ck = actEl.getAttribute('data-kind'), cid = actEl.getAttribute('data-id');
      if (ck === 'boss') aiCopyBoss(cid); else if (ck === 'order') aiCopyOrder(cid);
      return;
    }
    var r = e.target.closest ? e.target.closest('[data-act="ai-refresh"]') : null;
    if (r) { refreshData(false, r); aiPull(); }
  }

  /* ------------------------------------------------------------ 뉴스 */
  function renderNewsTabs() {
    var el = $('hcNewsTabs');
    if (!el) return;
    var cats = (S.news && S.news.categories) || {};
    var order = ['world', 'nation', 'gangwon'];
    var html = '';
    for (var i = 0; i < order.length; i++) {
      var key = order[i];
      var c = cats[key];
      var n = (c && c.items) ? c.items.length : 0;
      html += '<button type="button" data-news-tab="' + key + '" class="' + (S.newsTab === key ? 'on' : '') + '">' +
        (c && c.label ? esc(c.label) : { world: '세계', nation: '전국', gangwon: '강원' }[key]) +
        '<span class="n">' + (n || '') + '</span></button>';
    }
    el.innerHTML = html;
  }

  /* 📌 오늘의 뉴스 브리핑 — hotcho_news.json 의 daily_brief 를 그대로 그립니다.
     { date, context(줄 배열 또는 줄바꿈 문자열), questions: [..] } · 없으면 카드를 조용히 숨깁니다. */
  function briefLines(ctx) {
    if (ctx == null) return [];
    var arr = (Object.prototype.toString.call(ctx) === '[object Array]') ? ctx : String(ctx).split(/\n+/);
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var s = String(arr[i] == null ? '' : arr[i]).replace(/\s+$/, '');
      if (s.replace(/\s/g, '')) out.push(s);
    }
    return out;
  }

  function renderDailyBrief() {
    var el = $('hcDailyBrief');
    if (!el) return;
    var b = S.news && S.news.daily_brief;
    var lines = b ? briefLines(b.context) : [];
    var qs = b ? briefLines(b.questions) : [];
    var date = b ? String(b.date || '').slice(0, 10) : '';
    if (!b || (!lines.length && !qs.length)) { el.hidden = true; el.innerHTML = ''; return; }
    var today = kstToday();
    var title = date ? date : today;
    var html = '<div class="hc-card-head"><h3>📌 오늘의 뉴스 브리핑</h3>' +
      '<span class="hc-tiny">' + esc(title) + (date && date !== today ? ' · 최근 정리본' : '') + '</span></div>';
    if (lines.length) {
      html += '<div class="hc-lines">';
      for (var i = 0; i < lines.length; i++) html += '<p class="hc-line">' + esc(lines[i]) + '</p>';
      html += '</div>';
    }
    if (qs.length) {
      html += '<div class="hc-q"><div class="hc-q-h">🤔 생각해 볼 문제</div><ol>';
      for (var j = 0; j < qs.length; j++) html += '<li>' + esc(qs[j]) + '</li>';
      html += '</ol></div>';
    }
    el.innerHTML = html;
    el.hidden = false;
  }

  function renderNews() {
    var listEl = $('hcNewsList');
    var updEl = $('hcNewsUpd');
    renderDailyBrief();
    lpRender();
    if (!listEl) return;
    if (updEl) updEl.textContent = S.news && S.news.updated ? S.news.updated + ' 기준' : '불러오는 중…';
    renderNewsTabs();
    var cat = S.news && S.news.categories && S.news.categories[S.newsTab];
    var items = (cat && cat.items) || [];
    if (!items.length) {
      listEl.innerHTML = '<div class="hc-empty">뉴스를 불러오지 못했어요.<br>위의 <b>↻ 새로고침</b>을 눌러 보세요.</div>';
      return;
    }
    var html = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var picked = S.pickedNews[S.newsTab + ':' + it.link];
      html += '<div class="hc-news">' +
        '<a class="hc-news-t" href="' + esc(it.link) + '" target="_blank" rel="noopener">' + esc(it.title) + '</a>' +
        '<div class="hc-news-m"><span class="src">' + esc(it.source) + '</span><span class="tm">' + esc(it.when) + '</span>' +
        '<button type="button" class="hc-btn sm' + (picked ? ' picked' : '') + '" data-add-news="' + i + '">' +
        (picked ? '✓ 담았어요' : '💡 아이템으로 담기') + '</button></div></div>';
    }
    listEl.innerHTML = html;
  }

  function addNewsItem(idx) {
    var cat = S.news && S.news.categories && S.news.categories[S.newsTab];
    var it = cat && cat.items && cat.items[idx];
    if (!it) return;
    var catName = S.newsTab === 'gangwon' ? '강원' : '전국';
    var item = {
      id: uid(),
      title: it.title,
      cat: catName,
      status: '아이디어',
      facts: '',
      sources: '',
      url: it.link,
      from: it.source + ' · ' + it.when,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    S.items.unshift(item);
    save(K.items, S.items);
    S.pickedNews[S.newsTab + ':' + it.link] = 1;
    renderNews();
    renderItems();
    toast('아이템 구상에 담았어요 · 아래에서 다듬어 보세요');
  }

  /* ------------------------------------------------------------ 언론·정책 모니터 */
  /* hotcho_monitor.json — 정부·국회·통계·언론의 공개 출처를 하루 몇 번 모아 둔 목록.
     갈래(정책·부처 / 입법 / 국회 / 통계 / 지자체 / 강원언론 / 전국언론) × 관심 키워드로
     걸러 보고, 마음에 드는 항목을 누르면 그대로 [💡 아이템으로 담기] → [✍️ 기사로 쓰기]로 이어집니다. */
  var MON_LIMIT = 50;
  var monView = [];

  function monKinds() { return (S.mon && S.mon.kinds) || MON_KINDS; }

  function monKeywords() {
    var base = (S.mon && S.mon.keywords) || [];
    var all = base.concat(S.monKwCustom), out = [], seen = {};
    for (var i = 0; i < all.length; i++) {
      var k = String(all[i] == null ? '' : all[i]).trim();
      if (!k || seen[k]) continue;
      seen[k] = 1; out.push(k);
    }
    return out;
  }
  function isMyKw(k) { return S.monKwCustom.indexOf(k) >= 0; }

  /* 제목·요약·기관·분야에서 걸린 관심 키워드 */
  function monMatch(it) {
    var hay = [it.title, it.summary, it.org, it.field, it.source].join(' ');
    var kws = monKeywords(), out = [];
    for (var i = 0; i < kws.length; i++) if (hay.indexOf(kws[i]) >= 0) out.push(kws[i]);
    return out;
  }

  function saveMon() {
    save(K.mon, {
      kw: S.monKwCustom,
      picked: S.monPicked,
      tab: S.monTab,
      kwSel: S.monKw,
      only: S.monOnly
    });
  }

  function renderMonitor() {
    var listEl = $('hcMonList');
    if (!listEl) return;
    var upd = $('hcMonUpd'), tabsEl = $('hcMonTabs'), kwEl = $('hcMonKw'), srcEl = $('hcMonSrc');
    if (upd) upd.textContent = (S.mon && S.mon.updated) ? S.mon.updated + ' 수집' : '불러오는 중…';
    var items = (S.mon && S.mon.items) || [];

    /* ---- 갈래 탭 (전체 + 있는 갈래만) ---- */
    if (tabsEl) {
      var kinds = monKinds(), counts = {};
      for (var i = 0; i < items.length; i++) counts[items[i].kind] = (counts[items[i].kind] || 0) + 1;
      var th = '<button type="button" data-mon-tab="all" class="' + (S.monTab === 'all' ? 'on' : '') + '">전체<span class="n">' + items.length + '</span></button>';
      var order = MON_ORDER.filter(function (k) { return counts[k]; });
      for (var j = 0; j < order.length; j++) {
        var kk = order[j], meta = kinds[kk] || { label: kk };
        th += '<button type="button" data-mon-tab="' + kk + '" class="' + (S.monTab === kk ? 'on' : '') + '">' +
          (meta.emoji ? meta.emoji + ' ' : '') + esc(meta.label) + '<span class="n">' + counts[kk] + '</span></button>';
      }
      tabsEl.innerHTML = th;
    }

    /* ---- 관심 키워드 줄 (지금 자료에 걸린 것 + 내가 더한 것만) ---- */
    if (kwEl) {
      var kws = monKeywords(), kwHits = {};
      for (var a = 0; a < items.length; a++) {
        if (S.monTab !== 'all' && items[a].kind !== S.monTab) continue;
        var hh = monMatch(items[a]);
        for (var b = 0; b < hh.length; b++) kwHits[hh[b]] = (kwHits[hh[b]] || 0) + 1;
      }
      var show = kws.filter(function (k) { return kwHits[k] || isMyKw(k) || S.monKw === k; });
      show.sort(function (x, y) { return (kwHits[y] || 0) - (kwHits[x] || 0); });
      var kh = '<button type="button" class="hc-kw' + (S.monOnly ? ' on' : '') + '" data-mon-only="1">🔎 키워드만</button>';
      for (var q = 0; q < show.length; q++) {
        var kw = show[q];
        kh += '<button type="button" class="hc-kw' + (S.monKw === kw ? ' on' : '') + '" data-mon-kw="' + esc(kw) + '">' +
          esc(kw) + (kwHits[kw] ? '<span class="n">' + kwHits[kw] + '</span>' : '') +
          (isMyKw(kw) ? '<i data-mon-kwdel="' + esc(kw) + '" title="빼기">✕</i>' : '') + '</button>';
      }
      kh += '<button type="button" class="hc-kw add" data-mon-kwadd="1">＋ 내 키워드</button>';
      kwEl.innerHTML = kh;
    }

    /* ---- 목록 ---- */
    var view = [], only = S.monOnly || !!S.monKw;
    for (var n = 0; n < items.length; n++) {
      var it = items[n];
      if (S.monTab !== 'all' && it.kind !== S.monTab) continue;
      var hits = monMatch(it);
      if (S.monKw && hits.indexOf(S.monKw) < 0) continue;
      if (S.monOnly && !hits.length) continue;
      view.push({ it: it, hits: hits });
    }
    monView = view;

    if (!items.length) {
      listEl.innerHTML = '<div class="hc-empty">모니터 자료를 불러오지 못했어요.<br>위의 <b>↻ 새로고침</b>을 눌러 보세요.</div>';
    } else if (!view.length) {
      listEl.innerHTML = '<div class="hc-empty">' + (only ? '이 갈래·키워드에 걸린 항목이 없어요.<br>키워드를 한 번 더 눌러 풀어 보세요.' : '이 갈래에 새 소식이 없어요.') + '</div>';
    } else {
      var html = '';
      for (var v = 0; v < view.length && v < MON_LIMIT; v++) {
        var row = view[v], x = row.it, meta2 = monKinds()[x.kind] || { label: x.kind, emoji: '•' };
        var picked = !!S.monPicked[x.url];
        var tags = '';
        for (var t = 0; t < row.hits.length && t < 3; t++) tags += '<span class="hc-mon-tag">' + esc(row.hits[t]) + '</span>';
        html += '<div class="hc-mon">' +
          '<div class="hc-mon-top"><span class="hc-mon-kind k-' + esc(x.kind) + '">' + (meta2.emoji || '') + ' ' + esc(meta2.label) + '</span>' +
          (x.org ? '<span class="hc-mon-org">' + esc(x.org) + '</span>' : '') +
          '<span class="hc-mon-d">' + esc(monDay(x.date) + (x.time ? ' ' + x.time : '')) + '</span></div>' +
          '<div class="hc-mon-t">' + esc(x.title) + '</div>' +
          (x.summary ? '<div class="hc-mon-s">' + esc(x.summary) + '</div>' : '') +
          ((tags || x.status) ? '<div class="hc-mon-tags">' + tags +
            (x.status ? '<span class="hc-mon-due">' + esc(x.status) + '</span>' : '') + '</div>' : '') +
          '<div class="hc-mon-act">' +
          '<button type="button" class="hc-btn sm' + (picked ? ' picked' : '') + '" data-mon-add="' + v + '">' +
            (picked ? '✓ 담았어요' : '💡 아이템으로 담기') + '</button>' +
          '<a class="hc-btn sm ghost" href="' + esc(x.url) + '" target="_blank" rel="noopener">원문 ↗</a>' +
          '</div></div>';
      }
      if (view.length > MON_LIMIT) html += '<p class="hc-note">' + num(view.length - MON_LIMIT) + '건 더 있어요 — 갈래나 키워드로 좁혀 보세요.</p>';
      listEl.innerHTML = html;
    }

    /* ---- 출처·고지 ---- */
    if (srcEl) {
      var srcs = (S.mon && S.mon.sources) || [];
      var okList = [], badList = [];
      for (var s = 0; s < srcs.length; s++) (srcs[s].ok ? okList : badList).push(srcs[s].label);
      var sh = '';
      if (okList.length) sh += '출처: ' + esc(okList.join(' · '));
      if (badList.length) sh += (sh ? '<br>' : '') + '이번에 못 받은 곳: ' + esc(badList.join(' · ')) + ' (이전 자료 유지)';
      if (S.mon && S.mon.disclaimer) sh += (sh ? '<br>' : '') + esc(S.mon.disclaimer);
      srcEl.innerHTML = sh;
    }
  }

  /* 2026-11-24 → 11/24, 올해가 아니면 2026.11.24 */
  function monDay(iso) {
    var d = String(iso || '');
    if (!d) return '';
    var p = d.split('-');
    if (p.length !== 3) return d;
    var y = kstToday().slice(0, 4);
    return (p[0] === y ? (+p[1]) + '/' + (+p[2]) : d);
  }

  /* ============================================================ 메뉴 버튼 전환 */
  var WORK_SECS = ['news', 'policy', 'cartel', 'items', 'article', 'myart'];
  var HOME_SECS = ['events', 'kids', 'money', 'fridge', 'gratitude', 'clean', 'prompts'];
  /* ⚙️ 백업/이동은 11/24부터 세 모드 공통 맨 아래 바(#hcShared)로 나갔습니다.
     예전에 저장된 homeSec 이 'backup' 이어도 그 바를 열어 주기만 하게 처리. */

  function showWorkSec(sec) {
    if (WORK_SECS.indexOf(sec) < 0) sec = 'news';
    S.workSec = sec; saveUi();
    var menu = $('hcWorkMenu');
    if (menu) {
      var bs = menu.querySelectorAll('[data-work-sec]');
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-work-sec') === sec);
    }
    for (var j = 0; j < WORK_SECS.length; j++) {
      var el = $('hcSec-' + WORK_SECS[j]);
      if (el) el.hidden = (WORK_SECS[j] !== sec);
    }
    if (sec === 'news') renderNewsBody();
    if (sec === 'policy') renderPolicy();
    if (sec === 'cartel') renderCartel();
    if (sec === 'items') renderItems();
    if (sec === 'article') renderArticle();
    if (sec === 'myart') renderMyArt();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function showHomeSec(sec) {
    var jumpSync = (sec === 'backup');
    if (jumpSync) sec = 'events';
    if (HOME_SECS.indexOf(sec) < 0) sec = 'events';
    S.homeSec = sec; saveUi();
    var menu = $('hcHomeMenu');
    if (menu) {
      var bs = menu.querySelectorAll('[data-home-sec]');
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-home-sec') === sec);
    }
    for (var j = 0; j < HOME_SECS.length; j++) {
      var el = $('hcHSec-' + HOME_SECS[j]);
      if (el) el.hidden = (HOME_SECS[j] !== sec);
    }
    if (sec === 'events') { renderEvents(); renderMemos(); }
    if (sec === 'kids') renderKids();
    if (sec === 'money') renderMoney();
    if (sec === 'fridge') { renderShop(); frEnter(); }
    if (sec === 'clean') renderClean();
    if (sec === 'prompts') renderPrompts();
    if (sec === 'gratitude') { grFill(); grRender(); grOpen(); }
    if (jumpSync) { openSyncPanel(true); return; }
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  /* ============================================================ 일일브리핑 데이터 */
  function briefDays() { return (S.brief && S.brief.days) || []; }
  function briefDay(date) {
    var ds = briefDays();
    for (var i = 0; i < ds.length; i++) if (ds[i].date === date) return ds[i];
    return null;
  }
  function briefLatest() {
    var ds = briefDays().slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    return ds.length ? ds[0].date : '';
  }
  function briefAllItems() {
    var out = [], ds = briefDays();
    for (var i = 0; i < ds.length; i++) {
      var its = ds[i].items || [];
      for (var j = 0; j < its.length; j++) out.push(its[j]);
    }
    return out;
  }
  function briefPolicy() { return (S.brief && S.brief.policy) || []; }
  function dayAdd(iso, n) {
    var p = String(iso).split('-');
    var d = new Date(+p[0], (+p[1]) - 1, (+p[2]) + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function isPicked(url) {
    for (var i = 0; i < S.items.length; i++) if (S.items[i].url && S.items[i].url === url) return true;
    return false;
  }
  function srcLink(url, label) {
    if (!url) return '';
    return '<a class="hc-src-link" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + ' ↗</a>';
  }

  /* ============================================================ 📰 뉴스 · 언론모니터 (하위 3탭) */
  /* 실시간 뉴스 · 일일브리핑(옛 언론 모니터) · 누적/추가취재를 한 메뉴 안에서 탭으로 오갑니다.
     🏛 정책 모니터는 따로 떼어 낸 메뉴라 renderPolicy()가 그립니다. */
  var NEWS_SUBS = [
    { k: 'live', l: '📰 실시간 뉴스' },
    { k: 'daily', l: '📅 일일브리핑' },
    { k: 'acc', l: '🔁 누적·추가취재' }
  ];

  function newsSubKey(k) {
    for (var i = 0; i < NEWS_SUBS.length; i++) if (NEWS_SUBS[i].k === k) return k;
    return 'live';
  }

  function renderNewsSeg() {
    var el = $('hcNewsSeg');
    if (!el) return;
    var h = '';
    for (var i = 0; i < NEWS_SUBS.length; i++) {
      var t = NEWS_SUBS[i];
      h += '<button type="button" data-news-sub="' + t.k + '" class="' + (S.newsSub === t.k ? 'on' : '') + '">' + t.l + '</button>';
    }
    el.innerHTML = h;
  }

  /* 지금 고른 하위 탭 한 칸만 그린다(달력·목록은 그때그때 새로) */
  function renderNewsBody() {
    S.newsSub = newsSubKey(S.newsSub);
    renderNewsSeg();
    var live = $('hcNewsPane-live'), daily = $('hcNewsPane-daily'), acc = $('hcNewsPane-acc');
    if (live) live.hidden = (S.newsSub !== 'live');
    if (daily) {
      daily.hidden = (S.newsSub !== 'daily');
      if (!daily.hidden) { daily.innerHTML = dailyHTML(); renderDailyParts(); }
    }
    if (acc) {
      acc.hidden = (S.newsSub !== 'acc');
      if (!acc.hidden) acc.innerHTML = accHTML();
    }
    renderNews();
  }

  /* ============================================================ 🏛 정책 모니터 (메뉴 하나) */
  function renderPolicy() {
    if (!$('hcPolTabs')) return;
    renderPolTabs();
    renderPolBody();
  }

  /* ---------- 📅 일일브리핑 ---------- */
  function dailyHTML() {
    var upd = (S.brief && S.brief.updated) ? esc(S.brief.updated) + ' 갱신' : '불러오는 중…';
    var cat = (S.news && S.news.categories) ? S.news.categories[S.newsTab] : null;
    var list = (cat && cat.items) || [];
    var head = '<div class="hc-live-top">';
    for (var i = 0; i < list.length && i < 3; i++) {
      head += '<a class="hc-live-a" href="' + esc(list[i].link) + '" target="_blank" rel="noopener">' +
        '<span class="src">' + esc(list[i].source) + '</span>' + esc(list[i].title) + '</a>';
    }
    if (!list.length) head += '<p class="hc-note">실시간 뉴스를 불러오지 못했어요. [↻ 새로고침]을 눌러 주세요.</p>';
    head += '</div>';

    return '' +
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📡 오늘의 실시간 헤드라인</h3><span class="hc-tiny" id="hcDailyUpd">' +
      ((S.news && S.news.updated) ? esc(S.news.updated) + ' 기준' : '') + '</span></div>' +
      head +
      '<div class="hc-row" style="margin-top:8px">' +
      '<button type="button" class="hc-btn sm" data-act="refresh">↻ 새로고침</button>' +
      '<button type="button" class="hc-btn sm ghost" data-news-sub="live">📰 실시간 뉴스 전체</button></div>' +
      '</section>' +

      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📅 날짜별 브리핑</h3><span class="hc-tiny" id="hcCalUpd">' + upd + '</span></div>' +
      '<div id="hcCal">' + calHTML() + '</div>' +
      '</section>' +

      '<section class="hc-card" id="hcDayCard">' + dayHTML() + '</section>' +

      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📊 보도 흐름</h3><span class="hc-tiny" id="hcTrendUpd"></span></div>' +
      '<div id="hcTrend">' + trendHTML() + '</div>' +
      '</section>';
  }

  /* 일일브리핑 안쪽 조각만 다시 그린다(달력·날짜·보도흐름) */
  function renderDailyParts() {
    var cal = $('hcCal');
    if (cal) cal.innerHTML = calHTML();
    var dayCard = $('hcDayCard');
    if (dayCard) dayCard.innerHTML = dayHTML();
    var tr = $('hcTrend');
    if (tr) tr.innerHTML = trendHTML();
  }

  var WEEK_NAME = ['일', '월', '화', '수', '목', '금', '토'];
  function calHTML() {
    var today = kstToday();
    if (S.calY < 0 || S.calM < 0) {
      var sel = S.briefDate || today;
      var sp = sel.split('-');
      S.calY = +sp[0]; S.calM = (+sp[1]) - 1;
    }
    var ds = briefDays(), has = {};
    for (var i = 0; i < ds.length; i++) has[ds[i].date] = 1;
    if (!S.briefDate) S.briefDate = has[today] ? today : briefLatest();

    var first = new Date(S.calY, S.calM, 1);
    var startW = first.getDay();
    var lastDay = new Date(S.calY, S.calM + 1, 0).getDate();
    var h = '<div class="hc-cal-head">' +
      '<button type="button" data-cal-nav="-1" aria-label="이전 달">‹</button>' +
      '<span>' + S.calY + '년 ' + (S.calM + 1) + '월</span>' +
      '<button type="button" data-cal-nav="1" aria-label="다음 달">›</button></div>' +
      '<div class="hc-cal">';
    for (var w = 0; w < 7; w++) h += '<div class="w">' + WEEK_NAME[w] + '</div>';
    for (var b = 0; b < startW; b++) h += '<div></div>';
    for (var d = 1; d <= lastDay; d++) {
      var iso = S.calY + '-' + pad(S.calM + 1) + '-' + pad(d);
      var cls = 'hc-cal-d' + (iso === S.briefDate ? ' on' : '') + (iso === today ? ' today' : '') + (has[iso] ? ' has' : '');
      h += '<button type="button" class="' + cls + '" data-cal-day="' + iso + '">' + d + '</button>';
    }
    h += '</div>';
    h += '<p class="hc-note">점이 있는 날은 브리핑이 쌓인 날이에요 · 누르면 그날 브리핑으로 바뀝니다</p>';
    return h;
  }

  /* 줄글을 빈 줄 기준 문단으로 나누고, 문단 주제와 같은 기사 링크를 그 문단 밑에 붙인다 */
  function splitNarrative(day) {
    var items = day.items || [], used = {};
    var blocks = String(day.narrative || '').split(/\n{2,}/);
    var out = blocks.map(function (block) {
      var header = (block.split('\n')[0] || '').replace(/^[^\p{L}\p{N}]+/u, '').split('—')[0].trim();
      var links = [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].url && items[i].topic === header) { links.push(items[i]); used[items[i].id] = 1; }
      }
      return { block: block, links: links };
    });
    var left = [];
    for (var j = 0; j < items.length; j++) if (items[j].url && !used[items[j].id]) left.push(items[j]);
    return { blocks: out, leftover: left };
  }

  function dayHTML() {
    var date = S.briefDate || briefLatest();
    var day = briefDay(date);
    if (!day) {
      return '<div class="hc-card-head"><h3>📄 ' + esc(date ? monDay(date) + ' 브리핑' : '브리핑') + '</h3></div>' +
        '<div class="hc-empty">이 날짜에는 아직 브리핑이 없어요.<br>아침 자동 갱신이 돌면 여기에 쌓입니다.</div>';
    }
    var sp = splitNarrative(day), h = '';
    h += '<div class="hc-card-head"><h3>📄 ' + esc(day.label || monDay(day.date)) + ' 브리핑</h3>' +
      '<span class="hc-tiny">' + (day.items ? day.items.length + '건' : '') + '</span></div>';
    if (day.generated) h += '<p class="hc-note" style="margin:0 2px 10px">' + esc(day.generated) + '</p>';
    for (var i = 0; i < sp.blocks.length; i++) {
      var blk = sp.blocks[i];
      h += '<div class="hc-br-block"><p>' + esc(blk.block) + '</p>';
      if (blk.links.length) {
        h += '<ul class="hc-br-src">';
        for (var k = 0; k < blk.links.length; k++) {
          var it = blk.links[k];
          h += '<li>' + srcLink(it.url, it.source + ' 원문 보기') + '</li>';
        }
        h += '</ul>';
      }
      h += '</div>';
    }
    if (sp.leftover.length) {
      h += '<div class="hc-fold" style="border-top:1px solid rgba(255,255,255,.1)"><div class="hc-br-etc-h">기타 출처</div><ul class="hc-br-src">';
      for (var m = 0; m < sp.leftover.length; m++) {
        var lo = sp.leftover[m];
        h += '<li>' + srcLink(lo.url, '[' + lo.topic + '] ' + lo.title + ' — ' + lo.source) + '</li>';
      }
      h += '</ul></div>';
    }
    if (S.brief && S.brief.note) h += '<p class="hc-note">' + esc(S.brief.note) + '</p>';
    return h;
  }

  function trendCounts(kind) {
    var span = (kind === 'month') ? 30 : 7;
    var to = kstToday(), from = dayAdd(to, -(span - 1));
    var counts = {}, total = 0, all = briefAllItems();
    for (var i = 0; i < all.length; i++) {
      var d = all[i].date;
      if (!d || d < from || d > to) continue;
      total++;
      var t = all[i].topic || '기타';
      counts[t] = (counts[t] || 0) + 1;
    }
    var ent = [];
    for (var k in counts) ent.push([k, counts[k]]);
    ent.sort(function (a, b) { return b[1] - a[1]; });
    return { from: from, to: to, total: total, ent: ent };
  }

  function trendHTML() {
    var t = trendCounts(S.trendKind || 'week');
    var h = '<div class="hc-row" style="margin-bottom:10px">' +
      '<button type="button" class="hc-btn sm' + (S.trendKind === 'week' ? ' primary' : ' ghost') + '" data-trend="week">주간</button>' +
      '<button type="button" class="hc-btn sm' + (S.trendKind === 'month' ? ' primary' : ' ghost') + '" data-trend="month">월간</button>' +
      '<span class="hc-tiny" style="margin-left:auto;align-self:center">' + monDay(t.from) + '~' + monDay(t.to) + ' · ' + num(t.total) + '건</span>' +
      '</div>';
    if (!t.total) {
      return h + '<div class="hc-empty">이 기간에 쌓인 브리핑이 없어요.</div>';
    }
    var max = t.ent.length ? t.ent[0][1] : 1;
    h += '<div class="hc-bars">';
    for (var i = 0; i < t.ent.length; i++) {
      var w = Math.round((t.ent[i][1] / max) * 100);
      h += '<div class="hc-bar-row"><span class="lb">' + esc(t.ent[i][0]) + '</span>' +
        '<span class="tr"><i style="width:' + Math.max(w, 6) + '%"></i></span>' +
        '<span class="ct">' + t.ent[i][1] + '</span></div>';
    }
    h += '</div>';
    var top2 = t.ent.slice(0, 2).map(function (e) { return "'" + e[0] + "'(" + e[1] + '건)'; }).join(', ');
    h += '<p class="hc-note">' + (S.trendKind === 'month' ? '최근 30일' : '최근 7일') + ' 쌓인 브리핑 ' +
      num(t.total) + '건 기준 · 가장 많이 다룬 주제는 ' + esc(top2) + '예요.</p>';
    return h;
  }

  /* ---------- 🔁 뉴스데이터 누적 / 추가취재 제안 ---------- */
  function accTopics() {
    var all = briefAllItems(), cnt = {}, order = [];
    for (var i = 0; i < all.length; i++) {
      var ts = all[i].tags || [];
      for (var j = 0; j < ts.length; j++) {
        if (!cnt[ts[j]]) order.push(ts[j]);
        cnt[ts[j]] = (cnt[ts[j]] || 0) + 1;
      }
    }
    return { order: order, cnt: cnt };
  }

  function accHTML() {
    var t = accTopics();
    var all = briefAllItems();
    var chips = '<button type="button" class="hc-kw' + (S.accTopic ? '' : ' on') + '" data-acc-topic="">전체<span class="n">' + all.length + '</span></button>';
    for (var i = 0; i < t.order.length; i++) {
      var k = t.order[i];
      chips += '<button type="button" class="hc-kw' + (S.accTopic === k ? ' on' : '') + '" data-acc-topic="' + esc(k) + '">' +
        esc(k) + '<span class="n">' + t.cnt[k] + '</span></button>';
    }
    return '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🔁 뉴스데이터 누적</h3><span class="hc-tiny">' + all.length + '건</span></div>' +
      '<p class="hc-note" style="margin:0 2px 8px">지금까지 쌓인 브리핑 항목을 주제·검색어로 모아 봅니다. 카드마다 추가 취재 제안이 붙어 있어요.</p>' +
      '<div class="hc-mon-kws">' + chips + '</div>' +
      '<div class="hc-add-row"><input class="hc-input" id="hcAccQ" value="' + esc(S.accQ) + '" placeholder="제목·요약·취재제안 검색">' +
      '<button type="button" class="hc-btn primary" data-acc-search="1">검색</button></div>' +
      '</section><div id="hcAccList">' + accListHTML() + '</div>';
  }

  function accListHTML() {
    var q = String(S.accQ || '').trim();
    var all = briefAllItems(), rows = [];
    for (var i = 0; i < all.length; i++) {
      var x = all[i];
      if (S.accTopic && (x.tags || []).indexOf(S.accTopic) < 0) continue;
      if (q) {
        var hay = [x.title, x.summary, x.follow_up, x.topic, x.source].join(' ');
        if (hay.indexOf(q) < 0) continue;
      }
      rows.push(x);
    }
    rows.sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
    if (!rows.length) return '<div class="hc-empty">조건에 맞는 항목이 없어요.<br>주제를 풀거나 검색어를 지워 보세요.</div>';
    var h = '';
    /* 폰에서 한 번에 너무 많이 그리지 않도록 40건까지 — 나머지는 주제·검색어로 좁힘 */
    var limit = Math.min(rows.length, 40);
    for (var j = 0; j < limit; j++) {
      var it = rows[j];
      var picked = isPicked(it.url);
      h += '<div class="hc-acc">' +
        '<div class="hc-acc-top"><span class="hc-mon-tag">' + esc(it.topic) + '</span>' +
        '<span class="hc-acc-d">' + esc(monDay(it.date)) + ' · ' + esc(it.source) + '</span></div>' +
        '<div class="hc-acc-t">' + esc(it.title) + '</div>' +
        (it.summary ? '<div class="hc-acc-s"><b class="k">원문 사실</b>' + esc(it.summary) + '</div>' : '') +
        (it.follow_up ? '<div class="hc-follow"><b>추가 취재 제안</b><p>' + esc(it.follow_up) + '</p></div>' : '') +
        '<div class="hc-mon-act">' + srcLink(it.url, '원문 보기') +
        '<button type="button" class="hc-btn sm' + (picked ? ' picked' : '') + '" data-brief-add="' + esc(it.id) + '">' +
        (picked ? '✓ 담았어요' : '💡 아이템으로 담기') + '</button></div></div>';
    }
    if (rows.length > limit) {
      h += '<p class="hc-note">' + num(rows.length - limit) + '건 더 있어요 — 위 주제나 검색어로 좁혀 보세요.</p>';
    }
    return h;
  }

  /* ============================================================ 🏛 정책 모니터 (2단) */
  var POL_TABS = [
    { k: 'all', l: '전체' },
    { k: 'today', l: '오늘의 변화' },
    { k: 'press', l: '정책브리핑' },
    { k: 'assembly', l: '국회' },
    { k: 'mods', l: '국가데이터처' },
    { k: 'local', l: '🏔 춘천·강원' },
    { k: 'history', l: '정책 히스토리' },
    { k: 'live', l: '실시간 소식' }
  ];

  function renderPolTabs() {
    var el = $('hcPolTabs');
    if (!el) return;
    var h = '';
    for (var i = 0; i < POL_TABS.length; i++) {
      var t = POL_TABS[i];
      h += '<button type="button" data-pol-tab="' + t.k + '" class="' + (S.polTab === t.k ? 'on' : '') + '">' + t.l + '</button>';
    }
    el.innerHTML = h;
  }

  /* 🏔 춘천·강원 판정용 — 강원 18개 시·군 이름까지 포함 */
  var POL_LOCAL_RE = /춘천|강원|원주|강릉|속초|동해|태백|삼척|홍천|횡성|영월|평창|정선|철원|화천|양구|인제|고성|양양/;
  /* 카드 '자체'가 춘천·강원을 다루는지 = 기관명(org)·제목(title)·원문 사실(summary)로 판단.
     [전후 비교·장단점](analysis)·[추가 취재 방향](reporting)은 초희 시각의 '강원 연결 아이디어'라
     거의 모든 카드에 강원이 등장해(전체 90건 중 reporting 87건) 필터로서 의미가 없어져 제외한다. */
  function polIsLocal(p) {
    return POL_LOCAL_RE.test([p.org, p.title, p.summary].join(' '));
  }

  function polCards(filter) {
    var src = briefPolicy(), out = [], today = kstToday();
    for (var i = 0; i < src.length; i++) {
      var p = src[i];
      if (filter === 'all') out.push(p);
      else if (filter === 'today') { if (p.date === today) out.push(p); }
      else if (filter === 'local') { if (polIsLocal(p)) out.push(p); }
      else if (p.tab === filter) out.push(p);
    }
    out.sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
    return out;
  }

  function polCardHTML(p) {
    var picked = isPicked(p.url);
    return '<div class="hc-pol">' +
      '<div class="hc-pol-top">' +
      '<span class="hc-src s-' + esc(p.tab) + '">' + esc(p.source) + '</span>' +
      (p.field ? '<span class="hc-field-b">' + esc(p.field) + '</span>' : '') +
      '<span class="hc-pol-org">' + esc(p.org || '') + '</span>' +
      '<span class="hc-pol-d">' + esc(monDay(p.date)) + '</span></div>' +
      '<div class="hc-pol-t">' + esc(p.title) + '</div>' +
      (p.summary ? '<div class="hc-pol-blk"><b>[원문 사실]</b><p>' + esc(p.summary) + '</p></div>' : '') +
      (p.analysis ? '<div class="hc-pol-blk cmp"><b>[전후 비교·장단점]</b><p>' + esc(p.analysis) + '</p></div>' : '') +
      (p.reporting ? '<div class="hc-pol-blk rep-b"><b>[추가 취재 방향]</b><p>' + esc(p.reporting) + '</p></div>' : '') +
      '<div class="hc-mon-act">' + srcLink(p.url, '원문 보기') +
      '<button type="button" class="hc-btn sm' + (picked ? ' picked' : '') + '" data-pol-add="' + esc(p.id) + '">' +
      (picked ? '✓ 담았어요' : '💡 아이템으로 담기') + '</button></div></div>';
  }

  function renderPolBody() {
    var body = $('hcPolBody');
    if (!body) return;
    if (S.polTab === 'live') {
      body.innerHTML = '<section class="hc-card">' +
        '<div class="hc-card-head"><h3>📡 실시간 원문 소식</h3><span class="hc-tiny" id="hcMonUpd">불러오는 중…</span></div>' +
        '<div class="hc-seg wrap" id="hcMonTabs"></div>' +
        '<div class="hc-mon-kws" id="hcMonKw"></div>' +
        '<div class="hc-mon-list" id="hcMonList"></div>' +
        '<p class="hc-note" id="hcMonSrc"></p></section>';
      renderMonitor();
      return;
    }
    if (S.polTab === 'history') {
      var all = polCards('all');
      var h = '<section class="hc-card"><div class="hc-card-head"><h3>🗓 정책 히스토리</h3>' +
        '<span class="hc-tiny">' + all.length + '건</span></div>';
      for (var i = 0; i < all.length; i++) {
        var p = all[i];
        h += '<div class="hc-hist"><div class="hc-hist-d">' + esc(monDay(p.date)) + '</div>' +
          '<div class="hc-hist-b"><span class="hc-src s-' + esc(p.tab) + '">' + esc(p.source) + '</span>' +
          '<div class="hc-hist-t">' + esc(p.title) + '</div>' +
          '<div class="hc-hist-m">' + esc(p.org || '') + (p.field ? ' · ' + esc(p.field) : '') + '</div>' +
          srcLink(p.url, '원문 보기') + '</div></div>';
      }
      h += '</section>';
      body.innerHTML = h;
      return;
    }
    var list = polCards(S.polTab);
    var fallback = '';
    if (!list.length && S.polTab === 'today') {
      list = polCards('all');
      fallback = '<p class="hc-note" style="margin:0 2px 10px">오늘 새로 나온 항목은 아직 없어서, 최근 정책 카드를 보여 드려요.</p>';
    }
    if (!list.length) {
      body.innerHTML = '<div class="hc-empty">이 탭에 해당하는 정책 카드가 없어요.</div>';
      return;
    }
    var out = '';
    for (var j = 0; j < list.length; j++) out += polCardHTML(list[j]);
    if (S.polTab === 'local') {
      out = '<p class="hc-note" style="margin:0 2px 10px">기관명·제목·원문 사실에 춘천·강원(원주·강릉·속초·동해·태백·삼척·홍천·횡성·영월·평창·정선·철원·화천·양구·인제·고성·양양)이 나오는 카드 ' +
        list.length + '건이에요.</p>' + out;
    }
    if (S.polTab === 'today') {
      out = (fallback || ('<p class="hc-note" style="margin:0 2px 10px">' + esc(monDay(kstToday())) +
        ' 기준으로 새로 나온 정책·입법·통계·지자체 항목입니다. 카드마다 [원문 사실] · [전후 비교·장단점] · [추가 취재 방향]이 붙어 있어요.</p>')) + out;
    }
    body.innerHTML = out;
  }

  /* ---------- 아이템으로 담기 (브리핑·정책) ---------- */
  function addFromBrief(id) {
    var all = briefAllItems();
    for (var i = 0; i < all.length; i++) {
      var x = all[i];
      if (x.id !== id) continue;
      if (isPicked(x.url)) { toast('이미 아이템 구상에 담겨 있어요'); return; }
      var tags = x.tags || [];
      S.items.unshift({
        id: uid(), title: x.title,
        cat: (tags.indexOf('강원') >= 0 || x.topic === '강원 종합' || x.topic === '지방자치') ? '강원' : '전국',
        status: '아이디어', facts: x.summary || '', sources: x.follow_up || '',
        url: x.url, from: x.source + ' · ' + x.date,
        createdAt: Date.now(), updatedAt: Date.now()
      });
      save(K.items, S.items);
      renderItems(); renderMgBodyIfNeeded();
      toast('아이템 구상에 담았어요 · ✍️ 기사로 쓰기로 이어져요');
      return;
    }
  }

  function addFromPolicy(id) {
    var src = briefPolicy();
    for (var i = 0; i < src.length; i++) {
      var p = src[i];
      if (p.id !== id) continue;
      if (isPicked(p.url)) { toast('이미 아이템 구상에 담겨 있어요'); return; }
      S.items.unshift({
        id: uid(), title: p.title,
        cat: (p.tab === 'today' && (p.org || '').indexOf('춘천') >= 0) ? '강원' : '전국',
        status: '아이디어', facts: p.summary || '',
        sources: [p.reporting || '', p.org || ''].filter(Boolean).join(' · '),
        url: p.url, from: p.source + ' · ' + p.date,
        createdAt: Date.now(), updatedAt: Date.now()
      });
      save(K.items, S.items);
      renderItems(); renderMgBodyIfNeeded();
      toast('아이템 구상에 담았어요 · ✍️ 기사로 쓰기로 이어져요');
      return;
    }
  }

  /* 아이템으로 담은 뒤, 담긴 자리 화면만 새로 그린다 */
  function renderMgBodyIfNeeded() {
    if (S.workSec === 'news' && (S.newsSub === 'acc' || S.newsSub === 'daily')) renderNewsBody();
    else if (S.workSec === 'policy') renderPolBody();
  }

  function addMonitorItem(idx) {
    var row = monView[idx];
    if (!row) return;
    var it = row.it;
    for (var i = 0; i < S.items.length; i++) {
      if (S.items[i].url && S.items[i].url === it.url) {
        S.monPicked[it.url] = 1; saveMon(); renderMonitor();
        toast('이미 아이템 구상에 담겨 있어요');
        return;
      }
    }
    var cat = (it.kind === 'gangwon' || it.kind === 'local') ? '강원' : '전국';
    S.items.unshift({
      id: uid(),
      title: it.title,
      cat: cat,
      status: '아이디어',
      facts: it.summary || '',
      sources: [it.org, it.source].filter(Boolean).join(' · '),
      url: it.url,
      from: it.source + (it.date ? ' · ' + it.date : ''),
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    save(K.items, S.items);
    S.monPicked[it.url] = 1;
    saveMon();
    renderMonitor();
    renderItems();
    toast('아이템 구상에 담았어요 · 아래에서 ✍️ 기사로 쓰기');
  }

  function addMonitorKeyword() {
    var inp = window.prompt('감시할 키워드를 적어 주세요 (예: 교육청, 재개발, 채용비리)');
    var k = String(inp == null ? '' : inp).trim();
    if (!k) return;
    if (monKeywords().indexOf(k) >= 0) { toast('이미 있는 키워드예요'); return; }
    S.monKwCustom.push(k);
    S.monKw = k; S.monOnly = false;
    saveMon(); renderMonitor();
    toast('“' + k + '” 키워드를 더했어요');
  }

  function removeMonitorKeyword(k) {
    S.monKwCustom = S.monKwCustom.filter(function (x) { return x !== k; });
    if (S.monKw === k) S.monKw = '';
    saveMon(); renderMonitor();
    toast('키워드를 뺐어요');
  }

  /* ------------------------------------------------------------ 카르텔워치 */
  function renderCartel() {
    var el = $('hcCartelCard');
    if (!el) return;
    var c = S.hub && S.hub.cartelwatch;
    if (!c || !c.collected) {
      el.innerHTML = '<div class="hc-card-head"><h3>🕵️ 카르텔워치</h3><span class="hc-tiny">요약 없음</span></div>' +
        '<div class="hc-empty">요약을 불러오지 못했어요.</div>' +
        '<a class="hc-open" href="' + CARTEL_APP + '" target="_blank" rel="noopener"><span class="e">🕵️</span><span class="b"><b>카르텔워치 열기</b><span>강원 공공계약 이상징후 감시</span></span><span class="go">›</span></a>';
      return;
    }
    var recent = c.recent || [];
    var html = '<div class="hc-card-head"><h3>🕵️ 카르텔워치</h3><span class="hc-tiny">' + esc(c.updated || '') + ' 수집분</span></div>' +
      '<div class="hc-stats">' +
      '<div class="hc-stat"><b>' + num(c.collected) + '</b><span>수집 계약 건</span></div>' +
      '<div class="hc-stat" title="' + esc(money(c.total_amount)) + '"><b>' + moneyShort(c.total_amount) + '</b><span>계약 총액</span></div>' +
      '<div class="hc-stat"><b>' + num(c.anomaly_count) + '</b><span>이상징후</span></div>' +
      '</div>' +
      '<div class="hc-tiny" style="font-size:11px;color:var(--muted2,#7f74b3);margin:-6px 2px 8px">총액 ' + money(c.total_amount) +
      (c.period && c.period.from ? ' · ' + esc(c.period.from) + '~' + esc(c.period.to) : '') + '</div>';
    if (recent.length) {
      html += '<div class="hc-tiny" style="font-size:11px;color:var(--muted2,#7f74b3);margin:0 2px 4px">최근 이상징후 ' + recent.length + '건</div>';
      for (var i = 0; i < recent.length; i++) {
        var a = recent[i];
        var typeCls = (a.type_label || '').indexOf('쪼개기') >= 0 ? 't-split' : 't-new';
        html += '<div class="hc-anom">' +
          '<div class="hc-anom-top"><span class="hc-badge ' + typeCls + '">' + esc(a.type_label) + '</span>' +
          (a.severity ? '<span class="hc-badge sev">위험도 ' + esc(a.severity) + '</span>' : '') +
          (a.amount ? '<span class="hc-badge sev">' + money(a.amount) + '</span>' : '') + '</div>' +
          '<div class="hc-anom-t">' + (a.url ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener" style="color:inherit">' + esc(a.title) + '</a>' : esc(a.title)) + '</div>' +
          '<div class="hc-anom-s">' + esc(a.summary) + '</div></div>';
      }
    }
    html += '<a class="hc-open" href="' + CARTEL_APP + '" target="_blank" rel="noopener" style="margin:12px 0 0"><span class="e">🕵️</span><span class="b"><b>카르텔워치 전체 보기</b><span>' + esc((c.period && c.period.from ? c.period.from + ' ~ ' + c.period.to : '최근 수집분')) + '</span></span><span class="go">›</span></a>';
    el.innerHTML = html;
  }

  /* ------------------------------------------------------------ 아이템 구상 */
  function statusInfo(k) {
    for (var i = 0; i < STATUS.length; i++) if (STATUS[i].k === k) return STATUS[i];
    return STATUS[0];
  }
  function nextStatus(k) {
    for (var i = 0; i < STATUS.length; i++) if (STATUS[i].k === k) return STATUS[(i + 1) % STATUS.length].k;
    return STATUS[0].k;
  }

  function renderItems() {
    var el = $('hcItemList');
    if (!el) return;
    var cnt = $('hcItemCnt');
    if (cnt) cnt.textContent = S.items.length ? S.items.length + '개' : '';
    if (!S.items.length) {
      el.innerHTML = '<div class="hc-empty">아직 담은 소재가 없어요.<br>위 뉴스에서 <b>💡 아이템으로 담기</b>를 눌러도 여기에 쌓여요.</div>';
      return;
    }
    var html = '';
    for (var i = 0; i < S.items.length; i++) {
      var it = S.items[i];
      var st = statusInfo(it.status);
      html += '<div class="hc-item">' +
        '<div class="hc-item-top"><div class="hc-item-t">' + esc(it.title) + '</div></div>' +
        '<div class="hc-item-tags"><span class="hc-tag">' + esc(it.cat || '강원') + '</span>' +
        '<span class="hc-tag ' + st.cls + '">' + esc(st.k) + '</span></div>' +
        (it.from ? '<div class="hc-item-memo"><span class="k">출처</span> ' + esc(it.from) + '</div>' : '') +
        (it.facts ? '<div class="hc-item-memo"><span class="k">팩트</span> ' + esc(it.facts) + '</div>' : '') +
        (it.sources ? '<div class="hc-item-memo"><span class="k">취재처</span> ' + esc(it.sources) + '</div>' : '') +
        (it.url ? '<div class="hc-item-memo"><a href="' + esc(it.url) + '" target="_blank" rel="noopener" style="color:#c4b5fd">🔗 원문 열기</a></div>' : '') +
        '<div class="hc-item-act">' +
        '<button type="button" class="hc-btn sm" data-item-write="' + it.id + '">✍️ 기사로 쓰기</button>' +
        '<button type="button" class="hc-btn sm" data-item-next="' + it.id + '">→ ' + esc(nextStatus(it.status)) + '</button>' +
        '<button type="button" class="hc-btn sm ghost" data-item-edit="' + it.id + '">수정</button>' +
        '<button type="button" class="hc-btn sm ghost danger" data-item-del="' + it.id + '">삭제</button>' +
        '</div></div>';
    }
    el.innerHTML = html;
  }

  function fillItemForm(it) {
    $('hcItemTitle').value = it ? it.title : '';
    $('hcItemCat').value = it ? (it.cat || '강원') : '강원';
    $('hcItemStatus').value = it ? (it.status || '아이디어') : '아이디어';
    $('hcItemFacts').value = it ? (it.facts || '') : '';
    $('hcItemSrc').value = it ? (it.sources || '') : '';
    S.editing = it ? it.id : '';
    $('hcItemAddBtn').textContent = it ? '💾 수정 저장' : '＋ 소재 추가';
    $('hcItemCancelBtn').hidden = !it;
    if (it) { $('hcItemTitle').focus(); }
  }

  function submitItem() {
    var title = ($('hcItemTitle').value || '').trim();
    if (!title) { toast('소재 제목을 적어 주세요'); $('hcItemTitle').focus(); return; }
    var rec = {
      title: title,
      cat: $('hcItemCat').value,
      status: $('hcItemStatus').value,
      facts: ($('hcItemFacts').value || '').trim(),
      sources: ($('hcItemSrc').value || '').trim()
    };
    if (S.editing) {
      for (var i = 0; i < S.items.length; i++) {
        if (S.items[i].id === S.editing) {
          for (var k in rec) S.items[i][k] = rec[k];
          S.items[i].updatedAt = Date.now();
          delete S.items[i].from; delete S.items[i].url;   /* 직접 고친 소재는 출처 표시를 지움 */
        }
      }
      toast('소재를 고쳤어요');
    } else {
      rec.id = uid();
      rec.createdAt = Date.now();
      rec.updatedAt = Date.now();
      S.items.unshift(rec);
      toast('소재를 담았어요');
    }
    save(K.items, S.items);
    fillItemForm(null);
    renderItems();
  }

  function writeArticleFromItem(id) {
    var it = null;
    for (var i = 0; i < S.items.length; i++) if (S.items[i].id === id) it = S.items[i];
    if (!it) return;
    var cur = S.article.brief || {};
    var has = (cur.title || cur.lead || cur.body || cur.check) ? true : false;
    if (has && cur.title !== it.title) {
      if (!window.confirm('지금 기사작성에 쓰고 있는 단신 내용을 이 소재로 바꿀까요?\n(필요하면 먼저 💾 초안 저장함에 넣어 두세요)')) return;
    }
    S.article.brief = {
      title: it.title,
      lead: '',
      body: (it.facts || ''),
      check: (it.sources || '')
    };
    S.linkedUrl = it.url || '';
    save(K.article, S.article);
    if (it.status === '아이디어') {
      it.status = '작성중';
      it.updatedAt = Date.now();
      save(K.items, S.items);
      renderItems();
    }
    S.linkedItem = it.title;
    S.artTab = 'brief';
    renderArticle();
    showWorkSec('article');
    var card = $('hcArticleCard');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('소재를 기사작성으로 옮겼어요');
  }

  /* ------------------------------------------------------------ 기사작성 */
  function renderArticle() {
    var tabsEl = $('hcArtTabs');
    var fieldsEl = $('hcArtFields');
    if (!tabsEl || !fieldsEl) return;
    tabsEl.innerHTML = ['brief', 'report'].map(function (k) {
      return '<button type="button" data-art-tab="' + k + '" class="' + (S.artTab === k ? 'on' : '') + '">' +
        (k === 'brief' ? '📄 단신' : '🎙️ 리포트') + '</button>';
    }).join('');

    var def = DRAFT_DEFS[S.artTab];
    var data = S.article[S.artTab] || {};
    var html = '';
    for (var i = 0; i < def.fields.length; i++) {
      var f = def.fields[i];
      var val = data[f.k] || '';
      html += '<div class="hc-field"><label>' + esc(f.label) + '</label>' +
        (f.rows > 1
          ? '<textarea class="hc-ta" rows="' + f.rows + '" data-art="' + f.k + '" placeholder="' + esc(f.ph || '') + '">' + esc(val) + '</textarea>'
          : '<input class="hc-input" data-art="' + f.k + '" value="' + esc(val) + '" placeholder="' + esc(f.ph || '') + '">') +
        '<div class="hc-count" data-count="' + f.k + '">' + val.length + '자</div></div>';
    }
    fieldsEl.innerHTML = html;
    var link = $('hcArtLink');
    if (link) {
      link.innerHTML = S.linkedItem
        ? '소재: ' + esc(S.linkedItem) + (S.linkedUrl ? ' · <a href="' + esc(S.linkedUrl) + '" target="_blank" rel="noopener" style="color:#c4b5fd">🔗 원문</a>' : '')
        : '';
    }
    updateArticleCount();
  }

  function updateArticleCount() {
    var el = $('hcArtCount');
    if (!el) return;
    var data = S.article[S.artTab] || {};
    var total = 0;
    for (var k in data) if (typeof data[k] === 'string') total += data[k].length;
    var bodyLen = (data.body || '').length + (data.anchor || '').length;
    var sec = Math.round((bodyLen / READ_CHARS_PER_MIN) * 60);
    var mm = Math.floor(sec / 60), ss = sec % 60;
    var est = (bodyLen && S.artTab === 'report') ? (' · 예상 방송 길이 약 ' + (mm ? mm + '분 ' : '') + ss + '초') : '';
    el.textContent = '전체 ' + num(total) + '자' + est;
  }

  function artText() {
    var def = DRAFT_DEFS[S.artTab];
    var data = S.article[S.artTab] || {};
    var lines = ['[' + def.label + ']'];
    for (var i = 0; i < def.fields.length; i++) {
      var f = def.fields[i];
      var v = (data[f.k] || '').trim();
      if (!v) continue;
      lines.push((i === 0 ? '' : f.label + ': ') + v);
    }
    if (lines.length === 1) return '';
    return lines.join('\n');
  }

  function saveDraft() {
    var text = artText();
    if (!text) { toast('먼저 내용을 적어 주세요'); return; }
    var data = S.article[S.artTab] || {};
    var title = (data.title || '').trim() || ('제목 없는 ' + DRAFT_DEFS[S.artTab].label);
    var d = {
      id: uid(),
      kind: S.artTab,
      title: title,
      fields: JSON.parse(JSON.stringify(data)),
      savedAt: Date.now()
    };
    S.drafts.unshift(d);
    if (S.drafts.length > 60) S.drafts.length = 60;
    save(K.drafts, S.drafts);
    renderDrafts();
    toast('초안 저장함에 넣었어요');
  }

  function renderDrafts() {
    var el = $('hcDraftList');
    if (!el) return;
    var cnt = $('hcDraftCnt');
    if (cnt) cnt.textContent = String(S.drafts.length);
    if (!S.drafts.length) { el.innerHTML = '<div class="hc-empty">저장한 초안이 없어요.</div>'; return; }
    var html = '';
    for (var i = 0; i < S.drafts.length; i++) {
      var d = S.drafts[i];
      var t = new Date(d.savedAt);
      var label = pad(t.getMonth() + 1) + '/' + pad(t.getDate()) + ' ' + pad(t.getHours()) + ':' + pad(t.getMinutes());
      html += '<div class="hc-draft"><div style="flex:1;min-width:0">' +
        '<div class="t">' + esc(d.title) + '</div>' +
        '<div class="d">' + (d.kind === 'report' ? '🎙️ 리포트' : '📄 단신') + ' · ' + label + '</div></div>' +
        '<button type="button" class="hc-btn sm" data-draft-load="' + d.id + '">불러오기</button>' +
        '<button type="button" class="hc-btn sm ghost danger" data-draft-del="' + d.id + '">삭제</button></div>';
    }
    el.innerHTML = html;
  }

  /* ------------------------------------------------------------ 가족일정 */
  function renderEvents() {
    var el = $('hcEvList');
    if (!el) return;
    var upd = $('hcEvUpd');
    if (upd) upd.textContent = S.family && S.family.updated ? S.family.updated + ' 기준' : '';
    var note = $('hcEvNote');
    if (note) note.textContent = (S.family && S.family.note) || '';
    var evs = (S.family && S.family.events) || [];
    if (!evs.length) {
      el.innerHTML = '<div class="hc-empty">앞으로 2주 일정이 비어 있어요.<br>캘린더에 일정이 생기면 아침에 자동으로 채워져요.</div>';
      return;
    }
    var html = '';
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i];
      var dd = dday(ev.date);
      /* v89: 지난 일정 — 1~3일 지난 것은 회색(D+1~D+3), 나흘째부터는 아예 숨긴다 */
      if (dd <= -4) continue;
      var today = dd === 0;
      var fade = dd < 0;
      html += '<div class="hc-ev' + (fade ? ' fade' : '') + '">' +
        '<div class="hc-dd' + (today ? ' today' : (fade ? ' past' : '')) + '"><b>' + esc(ddayLabel(ev.date)) + '</b><span>' + esc(dayLabel(ev.date)) + '</span></div>' +
        '<div class="hc-ev-b"><div class="hc-ev-t">' + esc(ev.title) + '</div>' +
        '<div class="hc-ev-m">' + (ev.allday ? '하루 종일' : esc(ev.time || '') + (ev.end ? '~' + esc(ev.end) : '')) +
        (ev.place ? ' · ' + esc(ev.place) : '') + '</div></div></div>';
    }
    if (!html) {
      el.innerHTML = '<div class="hc-empty">앞으로 2주 일정이 비어 있어요.<br>캘린더에 일정이 생기면 아침에 자동으로 채워져요.</div>';
      return;
    }
    el.innerHTML = html;
  }

  /* ------------------------------------------------------------ 집안 메모 */
  function renderMemos() {
    var el = $('hcMemoList');
    if (!el) return;
    var cnt = $('hcMemoCnt');
    var open = S.home.memos.filter(function (m) { return !m.done; }).length;
    if (cnt) cnt.textContent = open ? open + '개 남음' : '';
    if (!S.home.memos.length) { el.innerHTML = '<div class="hc-empty">집안일 메모를 적어 두면 체크하며 지워요.</div>'; return; }
    var list = S.home.memos.slice().sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.ts - a.ts; });
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      html += '<div class="hc-check"><input type="checkbox" data-memo-toggle="' + m.id + '"' + (m.done ? ' checked' : '') + '>' +
        '<span class="t' + (m.done ? ' done' : '') + '">' + esc(m.text) + '</span>' +
        '<button type="button" class="x" data-memo-del="' + m.id + '" aria-label="지우기">✕</button></div>';
    }
    el.innerHTML = html;
  }

  /* ------------------------------------------------------------ 찬우학업 */
  function renderKids() {
    var topEl = $('hcKidsTopics');
    var chkEl = $('hcKidsChecks');
    var dayEl = $('hcKidsDay');
    if (!topEl || !chkEl) return;
    var kids = S.family && S.family.kids;
    if (dayEl) dayEl.textContent = kids && kids.day ? 'Day ' + kids.day : '';
    if (!kids) {
      topEl.innerHTML = '<div class="hc-empty">오늘의 주제를 불러오지 못했어요.</div>';
    } else {
      var html = '';
      var topics = kids.topics || [];
      for (var i = 0; i < topics.length; i++) {
        html += '<div class="hc-topic"><span class="s">' + esc(topics[i].subject) + '</span><span class="v">' + esc(topics[i].topic) + '</span></div>';
      }
      if (kids.volume) html += '<div class="hc-topic"><span class="s">🧮 오늘 분량</span><span class="v">' + esc(kids.volume) + '</span></div>';
      topEl.innerHTML = html;
    }
    var today = kstToday();
    var rec = S.home.checks[today] || {};
    var ch = '';
    for (var j = 0; j < CHECKS.length; j++) {
      var c = CHECKS[j];
      ch += '<div class="hc-check"><input type="checkbox" data-check="' + c.k + '"' + (rec[c.k] ? ' checked' : '') + '>' +
        '<span class="t' + (rec[c.k] ? ' done' : '') + '">' + esc(c.label) + '</span></div>';
    }
    chkEl.innerHTML = ch;
  }

  /* ------------------------------------------------------------ 냉파 */
  function renderShop() {
    var el = $('hcShopList');
    var ta = $('hcFridgeMemo');
    if (ta && ta.value !== S.home.fridge.memo) ta.value = S.home.fridge.memo || '';
    if (!el) return;
    var list = S.home.fridge.shop || [];
    if (!list.length) { el.innerHTML = '<div class="hc-empty">장 볼 것을 적어 두세요.</div>'; return; }
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      html += '<div class="hc-check"><input type="checkbox" data-shop-toggle="' + s.id + '"' + (s.done ? ' checked' : '') + '>' +
        '<span class="t' + (s.done ? ' done' : '') + '">' + esc(s.text) + '</span>' +
        '<button type="button" class="x" data-shop-del="' + s.id + '" aria-label="지우기">✕</button></div>';
    }
    el.innerHTML = html;
  }

  /* ------------------------------------------------------------ 🍳 냉파 — 재료로 요리 찾기
     1,018개 레시피(recipes.json)를 이 앱 안에서 바로 매칭합니다. AI·인터넷 없이도 100% 동작.
     
     저장 키(기기 옮기기 hotcho_* 에 자동 포함):
       hotcho_fridge_ing_v1  — 마지막에 적은 재료
       hotcho_fridge_prio_v1 — '먼저 먹어야 할 재료'
       hotcho_gemini_key_v1  — 구글 Gemini 무료 키(선택) */
  var FR_TOP = ['대파', '계란', '양파', '두부', '김치', '감자', '당근', '밥', '돼지고기', '닭고기', '우유', '치즈', '버터', '밀가루', '마요네즈', '오이'];
  /* 🥗 클린 모드에서 자주 쓰는 재료 — 클린 기준에 걸리는 것은 빼 둡니다 */
  var FR_CLEAN_TOP = ['닭가슴살', '닭고기', '오리고기', '연어', '고등어', '양파', '당근', '애호박', '양배추',
    '브로콜리', '알배추', '청경채', '시금치', '버섯', '오이', '단호박', '고구마', '대파', '깻잎',
    '현미밥', '병아리콩', '렌틸콩', '아보카도', '레몬', '미역'];
  /* 클린 레시피북 카테고리(원문 순서) */
  var FR_CATS = ['닭고기', '오리', '양고기', '생선', '밥·김밥', '면', '채소·드레싱', '콩', '한식', '수프'];
  var FR_BASIC_TXT = '소금, 후추, 간장, 설탕, 식용유, 참기름, 고춧가루, 다진마늘, 고추장, 된장, 물, 식초, 맛술';
  /* 모델 이름이 바뀌거나 내 계정에서 막힐 때를 대비한 순서(2026-11 확인: 3.5-flash-lite → 200) */
  var FR_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'];
  var FR_PAGE = 20;

  var FR = {
    recipes: null, loading: false, fail: '',
    ing: '', prio: '', filter: 'all', q: '', shown: FR_PAGE, open: -1, results: [],
    clean: false, showBad: false, cat: '', rule: '',
    ai: { busy: false, outHTML: '', err: '', editing: false, model: '' }
  };

  function rawGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function frInit() {
    /* 저장해 둔 재료는 앞뒤 공백만 다듬어 그대로 살립니다(잃지 않게). */
    FR.ing = String(rawGet(K.frIng, '') || '').trim();
    FR.prio = String(rawGet(K.frPrio, '') || '').trim();
    FR.clean = rawGet(K.frClean, '') === '1';
    FR.showBad = rawGet(K.frShowBad, '') === '1';
    FR.cat = String(rawGet(K.frCat, '') || '');
  }

  function frTokens() {
    return String(FR.ing || '').split(/[,\n;，、·\/]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function frHasChip(name) {
    var toks = frTokens();
    for (var i = 0; i < toks.length; i++) if (toks[i].replace(/\s+/g, '') === name) return true;
    return false;
  }

  function frSaveIng() {
    rawSet(K.frIng, FR.ing || '');
    rawSet(K.frPrio, FR.prio || '');
  }

  /* 냉파 탭에 들어올 때 */
  function frEnter() {
    var a = $('hcFrHeld'), b = $('hcFrPrio'), c = $('hcFrQ');
    if (a && document.activeElement !== a) a.value = FR.ing;
    if (b && document.activeElement !== b) b.value = FR.prio;
    if (c && document.activeElement !== c) c.value = FR.q;
    frRenderClean();
    frRenderCats();
    frRenderChips();
    frRenderAi();
    if (FR.recipes) frRender();
    else {
      frRenderCount();
      frRenderList();
      frLoad();
    }
  }

  function frLoad() {
    if (FR.recipes || FR.loading) return;
    if (!window.FridgeEngine) { FR.fail = '엔진을 못 읽었어요'; frRender(); return; }
    FR.loading = true;
    frRenderCount();
    frRenderList();
    fetch('recipes.json')
      .then(function (r) { if (!r || !r.ok) throw new Error('HTTP ' + (r && r.status)); return r.json(); })
      .then(function (rows) {
        FR.recipes = window.FridgeEngine.parseRecipes(rows);
        FR.loading = false; FR.fail = '';
        var bd = $('hcFrBadge');
        if (bd) bd.textContent = '레시피 ' + FR.recipes.length.toLocaleString('ko-KR') + ' · 클린 ' + frCleanCount();
        frRender();
      })
      .catch(function (e) {
        FR.loading = false;
        FR.fail = '레시피를 못 받았어요 (' + String((e && e.message) || e) + ') — 인터넷이 되면 다시 열어 주세요';
        frRender();
      });
  }

  function frCleanCount() {
    if (!FR.recipes) return 39;
    var n = 0;
    for (var i = 0; i < FR.recipes.length; i++) if (FR.recipes[i].clean) n++;
    return n;
  }

  /* 재료 하나하나가 클린에서 쉬어가는지 — {k, why, alt} 또는 null */
  function frCleanHit(name) {
    var E = window.FridgeEngine;
    return (E && E.cleanHit) ? E.cleanHit(name) : null;
  }

  /* ---------- 🥗 21일 클린 모드 카드 ---------- */
  function frRenderClean() {
    var btn = $('hcClToggle'), st = $('hcClState'), bd = $('hcClBadge'), rules = $('hcClRules'), alt = $('hcClAlt');
    if (btn) {
      btn.classList.toggle('on', !!FR.clean);
      btn.setAttribute('aria-pressed', FR.clean ? 'true' : 'false');
    }
    if (bd) bd.textContent = '레시피 39 · 21일'; 
    if (st) {
      st.innerHTML = FR.clean
        ? '<b>클린 모드 켜짐</b> — 클린 ' + frCleanCount() + '개 안에서 먼저 골라 드려요. 재료 중 쉬어가는 것은 아래에 표시해요.'
        : '<b>클린 모드 꺼짐</b> — 지금은 모든 레시피를 봐요. 켜면 클린 레시피 39개 안에서만 골라 드려요.';
    }
    if (rules) rules.innerHTML = frRulesHTML();
    var badRow = $('hcClBadRow'), sb = $('hcClShowBad');
    if (badRow) badRow.hidden = !FR.clean;
    if (sb) {
      sb.textContent = FR.showBad ? '🥗 클린 요리만 보기' : '⚠️ 클린 아닌 요리도 보기';
      sb.classList.toggle('on', !!FR.showBad);
    }
    if (alt) {
      var r = frRule(FR.rule);
      alt.hidden = !r;
      alt.innerHTML = r ? ('<b>' + esc(r.k) + '</b> — ' + esc(r.why) + '<br>대신 <b>' + esc(r.alt) + '</b>') : '';
    }
  }

  function frRule(key) {
    var E = window.FridgeEngine, rs = (E && E.CLEAN_RULES) || [];
    for (var i = 0; i < rs.length; i++) if (rs[i].k === key) return rs[i];
    return null;
  }

  function frRulesHTML() {
    var E = window.FridgeEngine, rs = (E && E.CLEAN_RULES) || [];
    if (!rs.length) return '<p class="hc-note">클린 규칙을 불러오는 중…</p>';
    var h = '<p class="hc-cl-lbl">21일간 쉬어가는 것 <span class="hc-tiny">(누르면 대체 재료)</span></p><div class="hc-cl-chips">';
    for (var i = 0; i < rs.length; i++) {
      h += '<button type="button" class="hc-cl-chip' + (FR.rule === rs[i].k ? ' on' : '') + '" data-act="fr-rule" data-k="' + esc(rs[i].k) + '">' + esc(rs[i].k) + '</button>';
    }
    h += '</div>';
    h += '<p class="hc-cl-lbl" style="margin-top:10px">허용 식품</p>';
    h += '<p class="hc-cl-ok">무가당 과일(사과·배·키위·베리류·레몬·라임) · 신선 채소·해조류·아보카도·올리브 · 현미·기장·퀴노아·메밀(100%) · 익힌 생선(연어·고등어·광어·틸라피아) · 닭·오리·양고기 · 콩류(병아리콩·렌틸콩) · 견과·씨앗 · 냉압착 올리브유·들기름·참기름 · 국간장·천일염·허브·스테비아</p>';
    return h;
  }

  /* 입력한 재료 중 클린에서 쉬어가는 것 — 경고 배지 */
  function frRenderWarn() {
    var el = $('hcFrWarn');
    if (!el) return;
    if (!FR.clean) { el.hidden = true; el.innerHTML = ''; return; }
    var toks = frTokens(), bad = [], seen = {};
    for (var i = 0; i < toks.length; i++) {
      var h = frCleanHit(toks[i]);
      if (h && !seen[toks[i]]) { bad.push({ n: toks[i], k: h.k, alt: h.alt }); seen[toks[i]] = 1; }
    }
    if (!bad.length) {
      el.hidden = false;
      el.className = 'hc-fr-warn ok';
      el.innerHTML = toks.length ? '✓ 입력한 재료는 모두 클린 통과 — 이대로 찾아 드릴게요.' : '클린 모드 — 재료를 적으면 클린 레시피에서 골라 드려요.';
      return;
    }
    var h2 = '<b>⚠️ 클린에서 쉬어가는 재료</b>';
    for (var j = 0; j < bad.length && j < 4; j++) {
      h2 += '<span class="w"><b>' + esc(bad[j].n) + '</b> · ' + esc(bad[j].k) + ' → ' + esc(bad[j].alt) + '</span>';
    }
    el.hidden = false;
    el.className = 'hc-fr-warn';
    el.innerHTML = h2;
  }

  /* 클린 레시피북 카테고리 칩 (클린 모드에서만) */
  function frRenderCats() {
    var box = $('hcFrCats');
    if (!box) return;
    if (!FR.clean) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var h = '<button type="button" class="hc-fr-chip' + (FR.cat === '' ? ' on' : '') + '" data-act="fr-cat" data-k="">전체</button>';
    for (var i = 0; i < FR_CATS.length; i++) {
      h += '<button type="button" class="hc-fr-chip' + (FR.cat === FR_CATS[i] ? ' on' : '') + '" data-act="fr-cat" data-k="' + esc(FR_CATS[i]) + '">' + esc(FR_CATS[i]) + '</button>';
    }
    box.innerHTML = h;
  }

  function frRenderChips() {
    var el = $('hcFrChips');
    if (!el) return;
    var list = FR.clean ? FR_CLEAN_TOP : FR_TOP;
    var h = '';
    for (var i = 0; i < list.length; i++) {
      var on = frHasChip(list[i]);
      h += '<button type="button" class="hc-fr-chip' + (on ? ' on' : '') + '" data-act="fr-chip" data-n="' + esc(list[i]) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(list[i]) + '</button>';
    }
    el.innerHTML = h;
  }

  function frRenderFilters() {
    var box = $('hcFrFilters');
    if (!box) return;
    var bs = box.querySelectorAll('[data-fr-f]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-fr-f') === FR.filter);
  }

  function frRenderCount() {
    var el = $('hcFrCount');
    if (!el) return;
    if (!FR.recipes) {
      el.textContent = FR.loading ? '레시피 1,057개를 준비하고 있어요…' : (FR.fail || '레시피를 불러오는 중…');
      return;
    }
    if (!frTokens().length && !FR.q) {
      el.textContent = FR.clean
        ? '클린 레시피 ' + frCleanCount() + '개 — 카테고리를 고르거나 냉장고 재료를 적어 보세요.'
        : '재료를 적으면 만들 수 있는 요리를 찾아 드려요. (요리 이름으로만 찾아도 돼요)';
      return;
    }
    if (!FR.results.length) {
      el.textContent = FR.filter === 'ready'
        ? (FR.clean ? '클린 레시피 중 지금 재료로 바로 되는 게 없어요. “전체”로 바꾸거나 클린 아닌 요리도 보기를 켜 보세요.'
                    : '지금 있는 재료로 바로 되는 요리가 없어요. “전체”로 바꾸면 부족한 재료를 알려 드려요.')
        : (FR.clean ? '조건에 맞는 클린 요리가 없어요. 재료를 줄이거나 “클린 아닌 요리도 보기”를 켜 보세요.'
                    : '조건에 맞는 요리가 없어요. 재료를 줄이거나 “전체”로 바꿔 보세요.');
      return;
    }
    var ready = 0, cl = 0;
    for (var i = 0; i < FR.results.length; i++) {
      if (FR.results[i].missingCount === 0) ready++;
      if (FR.results[i].recipe.clean) cl++;
    }
    el.textContent = (FR.clean ? '🥗 클린 추천 ' + FR.results.length + '개 (클린 레시피 ' + cl + '개)' : '추천 ' + FR.results.length + '개') +
      ' · 지금 바로 만들 수 있는 요리 ' + ready + '개';
  }

  function frRenderList() {
    var el = $('hcFrList');
    if (!el) return;
    if (!FR.recipes) {
      el.innerHTML = '<div class="hc-empty">' + esc(FR.loading ? '레시피 1,057개를 준비하고 있어요…' : (FR.fail || '준비 중…')) + '</div>';
      var mb0 = $('hcFrMore'); if (mb0) mb0.hidden = true;
      return;
    }
    if (!FR.results.length) {
      el.innerHTML = '<div class="hc-empty">' + (frTokens().length || FR.q ? '맞는 요리가 없어요.' : '위에 재료를 적거나 자주 쓰는 재료를 눌러 주세요.') + '</div>';
    } else {
      var h = '';
      var n = Math.min(FR.shown, FR.results.length);
      for (var i = 0; i < n; i++) h += frCardHTML(FR.results[i], i);
      el.innerHTML = h;
    }
    var mb = $('hcFrMore');
    if (mb) {
      if (FR.results.length > FR.shown) { mb.hidden = false; mb.textContent = '더 보기 (' + FR.shown + '/' + FR.results.length + ')'; }
      else mb.hidden = true;
    }
  }

  function frCardHTML(r, i) {
    var open = FR.open === i;
    var isClean = !!r.recipe.clean;
    var h = '<div class="hc-fr-card' + (open ? ' open' : '') + (isClean && FR.clean ? ' clean' : '') + '">';
    h += '<button type="button" class="hc-fr-btn" data-act="fr-open" data-i="' + i + '" aria-expanded="' + (open ? 'true' : 'false') + '">';
    h += '<span class="hc-fr-nm">' + esc(r.recipe.name) +
      (isClean ? ' <span class="cl">🥗 클린</span>' : '') +
      (FR.clean && !isClean && r.cleanBad && r.cleanBad.length ? ' <span class="warn">⚠️ 클린 제외</span>' : '') +
      (FR.clean && !isClean && !(r.cleanBad && r.cleanBad.length) ? ' <span class="ok">✓ 규칙 통과</span>' : '') +
      (i === 0 && r.missingCount === 0 && r.have.length >= 2 && !FR.q ? ' <span class="cr">👑 오늘 추천</span>' : '') + '</span>';
    h += '<span class="hc-fr-meta">⏱ ' + r.recipe.minutes + '분 · ' + esc(r.recipe.difficulty) +
      (r.recipe.category ? ' · ' + esc(r.recipe.category) : '') +
      ' · 보유 ' + r.have.length + '개 · ' + (open ? '접기' : '조리법') + '</span>';
    h += '<span class="hc-fr-ing">';
    if (r.have.length) h += '<b class="have">보유 ' + esc(r.have.join(', ')) + '</b>';
    if (r.need.length) h += '<b class="need">' + (r.have.length ? ' · ' : '') + '부족 ' + esc(r.need.join(', ')) + '</b>';
    else if (r.have.length) h += ' <b class="have">· 재료 다 있어요!</b>';
    h += '</span></button>';
    if (open) {
      h += '<div class="hc-fr-steps">';
      if (FR.clean && r.cleanBad && r.cleanBad.length) {
        h += '<div class="hc-fr-badbox"><b>⚠️ 클린에서 쉬어가는 재료</b>';
        for (var b = 0; b < r.cleanBad.length; b++) {
          h += '<span class="w"><b>' + esc(r.cleanBad[b].name) + '</b> · ' + esc(r.cleanBad[b].k) + ' → ' + esc(r.cleanBad[b].alt) + '</span>';
        }
        h += '</div>';
      }
      if (r.recipe.fullIngredients) {
        h += '<p class="hc-fr-full"><b>재료</b> ' + esc(r.recipe.fullIngredients) + '</p>';
      }
      if (r.recipe.steps.length) {
        h += '<ol>';
        for (var j = 0; j < r.recipe.steps.length; j++) h += '<li>' + esc(r.recipe.steps[j]) + '</li>';
        h += '</ol>';
      } else {
        h += '<p class="hc-fr-note">조리법이 짧게 정리돼 있지 않아요. 유튜브에서 확인해 보세요.</p>';
      }
      if (r.recipe.tips && r.recipe.tips.length) {
        h += '<ul class="hc-fr-tips">';
        for (var t = 0; t < r.recipe.tips.length; t++) h += '<li>' + esc(r.recipe.tips[t]) + '</li>';
        h += '</ul>';
      }
      if (r.viaSub && r.viaSub.length) h += '<p class="hc-fr-note">대체 재료: ' + esc(r.viaSub.join(', ')) + '</p>';
      if (FR.clean && r.cleanWarn && r.cleanWarn.length) {
        h += '<p class="hc-fr-note">📋 성분표 확인 — ' + esc(r.cleanWarn.map(function (w) { return w.name + ': ' + w.note; }).join(' / ')) + '</p>';
      }
      h += '<a class="hc-fr-yt" href="https://www.youtube.com/results?search_query=' +
        encodeURIComponent(r.recipe.name + ' 만드는 법') + '" target="_blank" rel="noopener noreferrer">▶ 유튜브에서 ' +
        esc(r.recipe.name) + ' 만드는 법</a></div>';
    }
    h += '</div>';
    return h;
  }

  function frRender() {
    frRenderClean();
    frRenderFilters();
    frRenderCats();
    frRenderChips();
    frRenderWarn();
    if (FR.recipes) {
      var toks = frTokens();
      var browse = FR.clean && !toks.length && !FR.q;   /* 클린 목록 둘러보기 */
      FR.results = window.FridgeEngine.recommend(FR.recipes, FR.ing, FR.prio, {
        query: FR.q, onlyReady: FR.filter === 'ready', maxMinutes: FR.filter === 'quick' ? 15 : 0,
        /* 재료를 적었으면 그 재료가 하나라도 드는 요리만(전체를 다 늘어놓지 않게).
           요리 이름으로만 찾을 땐 이름이 걸린 요리를 모두 보여 줍니다. */
        allowEmpty: toks.length === 0,
        cleanMode: FR.clean, cleanOnly: FR.clean && !FR.showBad,
        cleanTagged: FR.clean && browse && !FR.showBad,
        listAll: browse,
        category: FR.clean ? FR.cat : ''
      });
    } else {
      FR.results = [];
    }
    frRenderCount();
    frRenderList();
  }

  function frToggleChip(name) {
    var toks = frTokens(), at = -1;
    for (var i = 0; i < toks.length; i++) if (toks[i].replace(/\s+/g, '') === name) { at = i; break; }
    if (at >= 0) toks.splice(at, 1); else toks.push(name);
    FR.ing = toks.join(', ');
    var el = $('hcFrHeld');
    if (el) el.value = FR.ing;
    FR.shown = FR_PAGE; FR.open = -1;
    frSaveIng();
    frRender();
  }

  /* ---------- 🤖 Gemini AI 추천(선택) ---------- */
  function frKey() { return String(rawGet(K.frKey, '') || '').trim(); }

  function frRenderAi() {
    var box = $('hcFrAiKey');
    if (!box) return;
    var key = frKey(), h = '';
    if (!key || FR.ai.editing) {
      h += '<div class="hc-fr-ai-in"><input class="hc-input" id="hcFrAiKeyIn" type="password" placeholder="AIza… (붙여넣기)" autocomplete="off" spellcheck="false" enterkeyhint="done"></div>';
      h += '<div class="hc-row" style="margin-top:8px"><button type="button" class="hc-btn primary sm" data-act="fr-ai-save">🔑 키 저장</button>' +
        '<a class="hc-btn ghost sm" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">무료 키 발급 ↗</a>' +
        (key ? '<button type="button" class="hc-btn ghost sm" data-act="fr-ai-cancel">취소</button>' : '') + '</div>';
      h += '<p class="hc-fr-note">키를 넣으면 구글 Gemini가 1,018개에 없는 다른 요리도 제안해 줘요. 키는 이 폰에만 저장되고 기기 옮기기에도 따라가요. <b>키가 없어도 위 1,018개 추천은 그대로 동작해요.</b></p>';
    } else {
      h += '<p class="hc-fr-note" style="margin-top:0">🔑 키 저장됨 <b>…' + esc(key.slice(-4)) + '</b> · 이 폰에만 저장 · 기기 옮기기에 포함</p>';
      h += '<div class="hc-row"><button type="button" class="hc-btn primary sm" data-act="fr-ai-run"' + (FR.ai.busy ? ' disabled' : '') + '>🤖 AI 추천 받기</button>' +
        '<button type="button" class="hc-btn ghost sm" data-act="fr-ai-key">🔑 키 바꾸기</button>' +
        '<button type="button" class="hc-btn ghost sm danger" data-act="fr-ai-del">지우기</button></div>';
    }
    box.innerHTML = h;
    var out = $('hcFrAiOut');
    if (out) {
      if (FR.ai.busy) out.innerHTML = '<div class="hc-empty">🤖 AI가 재료를 보고 요리를 고르는 중… (5~15초)</div>';
      else out.innerHTML = (FR.ai.err ? '<p class="hc-fr-note err">' + esc(FR.ai.err) + '</p>' : '') + (FR.ai.outHTML || '');
    }
  }

  function frAiPrompt() {
    var toks = frTokens();
    var p = [];
    p.push('너는 냉장고 재료로 한국 집밥을 추천하는 요리 도우미야.');
    p.push('보유 재료: ' + (toks.length ? toks.join(', ') : '(없음)'));
    if (FR.prio) p.push('먼저 먹어야 할 재료: ' + FR.prio);
    p.push('집에 있다고 가정할 기본 양념: ' + FR_BASIC_TXT);
    p.push('조건: 지금 바로 만들 수 있는 요리 3~5가지, 20분 안쪽 위주, 초보도 가능한 가정식, 요리 이름은 실제로 쓰는 한국어 이름.');
    p.push('출력은 아래 형식의 JSON 배열만. 설명·인사말·코드블록 표시 없이 JSON만.');
    p.push('[{"name":"요리 이름","minutes":15,"have":["보유 재료"],"need":["더 필요한 재료"],"steps":["1단계","2단계","3단계"]}]');
    return p.join('\n');
  }

  function frAiErrMsg(status, msg) {
    if (status === 400) return '키가 올바르지 않거나 요청이 거부됐어요. 키를 다시 확인해 주세요.';
    if (status === 403) return '이 키로는 쓸 수 없어요 (Generative Language API 사용 설정 필요).';
    if (status === 429) return '무료 사용량을 다 썼어요. 1분 뒤(또는 내일) 다시 시도해 주세요.';
    if (status >= 500) return '구글 AI가 잠시 바쁘대요. 조금 뒤 다시 시도해 주세요.';
    return 'AI 오류: ' + String(msg || ('HTTP ' + status)).slice(0, 140);
  }

  function frAiRun() {
    var key = frKey();
    if (!key) { FR.ai.editing = true; frRenderAi(); return; }
    if (!frTokens().length) {
      toast('먼저 냉장고 재료를 적어 주세요');
      var el = $('hcFrHeld'); if (el) { try { el.scrollIntoView({ block: 'center' }); el.focus(); } catch (e) {} }
      return;
    }
    if (FR.ai.busy) return;
    FR.ai.busy = true; FR.ai.err = ''; FR.ai.outHTML = '';
    frRenderAi();
    frAiCall(key, 0);
  }

  function frAiCall(key, mi) {
    var model = FR_MODELS[mi];
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent';
    var body = {
      contents: [{ role: 'user', parts: [{ text: frAiPrompt() }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 2048 }
    };
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = JSON.parse(txt); } catch (e) {}
        if (!res.ok) {
          var msg = (data && data.error && data.error.message) || txt.slice(0, 160);
          if ((res.status === 404 || /not found|not supported|unsupported/i.test(String(msg))) && mi + 1 < FR_MODELS.length) {
            return frAiCall(key, mi + 1);
          }
          throw new Error(frAiErrMsg(res.status, msg));
        }
        var cand = data && data.candidates && data.candidates[0];
        var text = cand && cand.content && cand.content.parts
          ? cand.content.parts.map(function (p) { return p.text || ''; }).join('') : '';
        if (!text) {
          if (cand && cand.finishReason) throw new Error('AI가 답을 끝까지 못 만들었어요 (' + cand.finishReason + '). 다시 시도해 주세요.');
          throw new Error('AI가 답을 비워 보냈어요. 다시 시도해 주세요.');
        }
        FR.ai.model = model;
        FR.ai.outHTML = frAiRenderResult(text);
        FR.ai.busy = false;
        frRenderAi();
      });
    }).catch(function (e) {
      if (!FR.ai.busy) return;   /* 이미 성공한 뒤라면 건드리지 않음 */
      FR.ai.busy = false;
      FR.ai.err = (e && e.message) || 'AI 추천에 실패했어요. 조금 뒤 다시 시도해 주세요.';
      frRenderAi();
    });
  }

  function frAiPickJSON(text) {
    var s = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var a = s.indexOf('['), b = s.lastIndexOf(']');
    if (a >= 0 && b > a) {
      try {
        var arr = JSON.parse(s.slice(a, b + 1));
        if (arr && arr.length) return arr;
      } catch (e) {}
    }
    return null;
  }

  function frAiRenderResult(text) {
    var arr = frAiPickJSON(text);
    if (!arr) {
      return '<div class="hc-fr-ai-txt">' + esc(String(text).slice(0, 1600)).replace(/\n/g, '<br>') + '</div>';
    }
    var h = '<div class="hc-fr-ai-head">🤖 AI 추천 ' + arr.length + '가지</div><div class="hc-fr-list">';
    for (var i = 0; i < Math.min(arr.length, 6); i++) {
      var it = arr[i] || {};
      var name = String(it.name || it.title || ('추천 ' + (i + 1)));
      var mins = it.minutes || it.time || '';
      var have = Array.isArray(it.have) ? it.have : [];
      var need = Array.isArray(it.need) ? it.need : [];
      var steps = Array.isArray(it.steps) ? it.steps : [];
      h += '<div class="hc-fr-card open ai"><div class="hc-fr-ai-c">';
      h += '<div class="hc-fr-nm">' + esc(name) + '</div>';
      h += '<div class="hc-fr-meta">' + (mins ? '⏱ ' + esc(String(mins)) + '분' : '⏱ 시간 미정') + '</div>';
      h += '<div class="hc-fr-ing">';
      if (have.length) h += '<b class="have">보유 ' + esc(have.join(', ')) + '</b>';
      if (need.length) h += '<b class="need">' + (have.length ? ' · ' : '') + '부족 ' + esc(need.join(', ')) + '</b>';
      else if (have.length) h += ' <b class="have">· 재료 다 있어요!</b>';
      h += '</div>';
      if (steps.length) {
        h += '<ol class="hc-fr-ai-steps">';
        for (var j = 0; j < steps.length; j++) h += '<li>' + esc(String(steps[j])) + '</li>';
        h += '</ol>';
      }
      h += '<a class="hc-fr-yt" href="https://www.youtube.com/results?search_query=' +
        encodeURIComponent(name + ' 만드는 법') + '" target="_blank" rel="noopener noreferrer">▶ 유튜브에서 만드는 법</a>';
      h += '</div></div>';
    }
    h += '</div><p class="hc-fr-note">AI가 만든 참고용 제안이에요. 재료 상태·알레르기·익힘 정도는 직접 확인해 주세요.</p>';
    return h;
  }

  function frAct(act, t) {
    if (act === 'fr-chip') { frToggleChip(t.getAttribute('data-n')); return; }
    if (act === 'fr-clean') {
      FR.clean = !FR.clean;
      FR.cat = ''; FR.shown = FR_PAGE; FR.open = -1;
      rawSet(K.frClean, FR.clean ? '1' : '0');
      if (!FR.clean) FR.showBad = false;
      rawSet(K.frShowBad, FR.showBad ? '1' : '0');
      rawSet(K.frCat, '');
      frRender();
      toast(FR.clean ? '🥗 클린 모드 — 클린 레시피 39개로 골라 드릴게요' : '클린 모드를 껐어요 — 전체 레시피');
      return;
    }
    if (act === 'fr-showbad') {
      FR.showBad = !FR.showBad;
      FR.shown = FR_PAGE; FR.open = -1;
      rawSet(K.frShowBad, FR.showBad ? '1' : '0');
      frRender();
      return;
    }
    if (act === 'fr-rule') {
      var key = t.getAttribute('data-k') || '';
      FR.rule = (FR.rule === key ? '' : key);
      frRenderClean();
      return;
    }
    if (act === 'fr-cat') {
      FR.cat = t.getAttribute('data-k') || '';
      FR.shown = FR_PAGE; FR.open = -1;
      rawSet(K.frCat, FR.cat);
      frRender();
      return;
    }
    if (act === 'fr-f') {
      FR.filter = t.getAttribute('data-fr-f') || 'all';
      FR.shown = FR_PAGE; FR.open = -1;
      frRender();
      return;
    }
    if (act === 'fr-open') {
      var i = parseInt(t.getAttribute('data-i'), 10);
      FR.open = (FR.open === i ? -1 : i);
      frRenderList();
      if (FR.open >= 0) {
        var cards = $('hcFrList') ? $('hcFrList').querySelectorAll('.hc-fr-card') : null;
        if (cards && cards[FR.open]) { try { cards[FR.open].scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      }
      return;
    }
    if (act === 'fr-more') { FR.shown += FR_PAGE; frRenderList(); return; }
    if (act === 'fr-ai-save') {
      var inp = $('hcFrAiKeyIn');
      var k = (inp && inp.value || '').trim().replace(/^["']|["']$/g, '');
      if (k.length < 20 || k.indexOf(' ') >= 0) { toast('키를 다시 확인해 주세요'); if (inp) inp.focus(); return; }
      rawSet(K.frKey, k);
      FR.ai.editing = false; FR.ai.err = '';
      if (inp) inp.value = '';
      frRenderAi();
      toast('키를 저장했어요 — AI 추천 받기를 눌러 보세요');
      return;
    }
    if (act === 'fr-ai-key') { FR.ai.editing = true; frRenderAi(); return; }
    if (act === 'fr-ai-cancel') { FR.ai.editing = false; frRenderAi(); return; }
    if (act === 'fr-ai-del') {
      try { localStorage.removeItem(K.frKey); } catch (e) {}
      FR.ai.editing = false; FR.ai.err = ''; FR.ai.outHTML = '';
      frRenderAi();
      toast('키를 지웠어요');
      return;
    }
    if (act === 'fr-ai-run') { frAiRun(); return; }
  }

  /* ------------------------------------------------------------ 백업 · 기기 옮기기 */
  /* 똑똑핫초(tmq_*) + 뿌듯·행복핫초(hotcho_*) 기록을 한 번에 담는다.
     기기마다 다른 '화면 취향'(보던 모드·소리)만 빼고 나머지는 전부 옮긴다. */
  var SYNC_PREFIX = ['tmq_', 'hotcho_'];
  var SYNC_LOCAL = ['hotcho_mode_v1', 'tmq_sound_v1'];   /* 이 기기에서만 쓰는 설정 */
  var CODE_RAW = 'HOTCHO-SYNC-1:';    /* 압축 없이 */
  var CODE_GZIP = 'HOTCHO-SYNC-G1:';  /* gzip 압축(있으면 이쪽) */

  function syncableKey(k) {
    if (!k || SYNC_LOCAL.indexOf(k) >= 0) return false;
    for (var i = 0; i < SYNC_PREFIX.length; i++) if (k.indexOf(SYNC_PREFIX[i]) === 0) return true;
    return false;
  }
  function collectStore() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!syncableKey(k)) continue;
        var v = localStorage.getItem(k);
        if (v == null) continue;
        out[k] = v;
      }
    } catch (e) {}
    return out;
  }
  function summarizeStore(store) {
    function j(k, d) { try { var v = store[k]; return (v == null ? d : JSON.parse(v)) || d; } catch (e) { return d; } }
    var deck = j('tmq_btsdeck_v1', {});
    var wrong = j('tmq_wrong_v1', {});
    var items = j('hotcho_items_v1', []);
    var drafts = j('hotcho_drafts_v1', []);
    var myart = j('hotcho_my_articles_v1', []);
    var fin = j('hotcho_finance_v1', {});
    var keys = 0, bytes = 0;
    for (var k in store) {
      if (!Object.prototype.hasOwnProperty.call(store, k)) continue;
      keys++; bytes += String(store[k]).length + k.length;
    }
    return {
      deck: (deck && typeof deck === 'object') ? Object.keys(deck).length : 0,
      wrong: (wrong && typeof wrong === 'object') ? Object.keys(wrong).length : 0,
      items: (items && items.length) || 0,
      drafts: (drafts && drafts.length) || 0,
      myart: (myart && myart.length) || 0,
      spend: (fin && fin.spend && fin.spend.length) || 0,
      dday: (fin && fin.ddays && fin.ddays.length) || 0,
      keys: keys,
      kb: Math.max(1, Math.round(bytes / 1024))
    };
  }
  function summaryText(st) {
    return 'BTS ' + st.deck + '/7 · 오답 ' + st.wrong + '개 · 소재 ' + st.items + '개 · 초안 ' + st.drafts + '개 · 내 기사 ' + (st.myart || 0) + '편 · 지출 ' + (st.spend || 0) + '건 · 마감일 ' + (st.dday || 0) + '개 · 저장 항목 ' + st.keys + '개 (' + st.kb + 'KB)';
  }

  /* 코드 글자 ↔ 기록: base64(가능하면 gzip) */
  function utf8ToB64(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }
  function b64ToUtf8(b64) {
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function gzipB64(str) {
    if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined') {
      return Promise.reject(new Error('no-compression'));
    }
    var stream = new Blob([new TextEncoder().encode(str)]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Response(stream).arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf), bin = '';
      for (var i = 0; i < bytes.length; i += 0x8000) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      }
      return btoa(bin);
    });
  }
  function gunzipB64(b64) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('no-decompression'));
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).text();
  }

  function makeSyncCode() {
    var json = JSON.stringify(collectStore());
    return gzipB64(json).then(
      function (b64) { return CODE_GZIP + b64; },
      function () { return CODE_RAW + utf8ToB64(json); }
    );
  }
  /* 붙여넣은 글자 → 기록 묶음. JSON 파일 내용을 그대로 붙여도 받아 준다. */
  function readSyncCode(text) {
    try { return readSyncCodeIn(text); }
    catch (e) { return Promise.reject(e); }
  }
  function readSyncCodeIn(text) {
    var raw = String(text == null ? '' : text).trim();
    var t = raw.replace(/\s+/g, '');
    if (!t) return Promise.reject(new Error('empty'));
    if (t.indexOf(CODE_GZIP) === 0) {
      return gunzipB64(t.slice(CODE_GZIP.length)).then(function (s) { return pickStore(JSON.parse(s)); });
    }
    if (t.indexOf(CODE_RAW) === 0) {
      return Promise.resolve(pickStore(JSON.parse(b64ToUtf8(t.slice(CODE_RAW.length)))));
    }
    try { return Promise.resolve(pickStore(JSON.parse(raw))); }
    catch (e) { return Promise.reject(new Error('format')); }
  }
  function pickStore(d) {
    if (!d || typeof d !== 'object') throw new Error('format');
    if (d.store && typeof d.store === 'object') return d.store;   /* 백업 파일(JSON) 통째로 */
    var out = {}, n = 0;
    for (var k in d) {
      if (!Object.prototype.hasOwnProperty.call(d, k)) continue;
      if (!syncableKey(k)) continue;
      if (typeof d[k] !== 'string') continue;
      out[k] = d[k]; n++;
    }
    if (!n) throw new Error('format');
    return out;
  }

  function applyStore(store) {
    var applied = 0, removed = 0, cur = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (syncableKey(k)) cur.push(k);
      }
    } catch (e) {}
    for (var c = 0; c < cur.length; c++) {
      if (!Object.prototype.hasOwnProperty.call(store, cur[c])) {
        try { localStorage.removeItem(cur[c]); removed++; } catch (e) {}
      }
    }
    for (var key in store) {
      if (!Object.prototype.hasOwnProperty.call(store, key)) continue;
      if (!syncableKey(key)) continue;
      try { localStorage.setItem(key, String(store[key])); applied++; } catch (e) {}
    }
    return { applied: applied, removed: removed };
  }

  /* 옮기기 전에 무엇이 바뀌는지 확인받고, 옮긴 뒤에는 화면을 새로 고쳐
     도감·공부방 진도·오답노트·아이템·초안·메모를 한 번에 다시 읽게 한다. */
  function confirmApplyStore(store, label) {
    var st = summarizeStore(store);
    if (!st.keys) { toast('옮길 기록이 없어요'); return false; }
    var msg = '이 기기의 기록을 ' + label + ' 내용으로 바꿀까요?\n\n' +
      '· BTS 도감 ' + st.deck + '/7\n' +
      '· 오답 ' + st.wrong + '개 · 소재 ' + st.items + '개 · 초안 ' + st.drafts + '개\n' +
      '· 저장 항목 ' + st.keys + '개 (' + st.kb + 'KB)\n\n' +
      '이 기기에 지금 있는 기록은 지워져요.';
    if (!window.confirm(msg)) return false;
    var r = applyStore(store);
    toast('기록 ' + r.applied + '개를 옮겼어요 · 화면을 새로 고칩니다');
    setTimeout(function () { try { location.reload(); } catch (e) {} }, 1200);
    return true;
  }

  function copySyncCode() {
    toast('기록 코드 만드는 중…');
    makeSyncCode().then(function (code) {
      return copyText(code).then(function (ok) {
        var kb = Math.max(1, Math.round(code.length / 1024));
        if (ok) {
          toast(code.length > 6000
            ? '기록 코드를 복사했어요 (' + kb + 'KB) — 길어서 카톡에선 잘릴 수 있어요. 메모·메일로 보내 주세요'
            : '기록 코드를 복사했어요 (' + kb + 'KB) — 카톡·메모로 보내세요');
        } else {
          openSyncBox(code);
          toast('복사가 안 됐어요 — 아래 칸의 코드를 길게 눌러 복사해 주세요');
        }
      });
    }, function () { toast('기록 코드를 만들지 못했어요 — 백업 파일을 써 주세요'); });
  }
  function openSyncBox(prefill) {
    var det = $('hcSyncDetails'); if (det) det.open = true;   /* 접힌 채로는 칸이 안 보이니 펴 준다 */
    var box = $('hcSyncBox'); if (!box) return;
    box.hidden = false;
    var ta = $('hcSyncText');
    if (ta) {
      ta.value = prefill || '';
      if (!prefill && navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function (t) {
          if (ta && !ta.value && t) ta.value = String(t).trim();
        }, function () {});
      }
      try { ta.focus(); } catch (e) {}
    }
    var info = $('hcSyncInfo');
    if (info && prefill) info.innerHTML = '위 코드를 전부 선택해 복사한 뒤, 옮길 기기에서 [📥 기록 코드 붙여넣기]에 넣어 주세요.<br>코드가 길면 카톡이 중간에 자를 수 있으니 메모·메일이 안전해요.';
  }
  function applySyncText() {
    var ta = $('hcSyncText');
    var text = ta ? ta.value : '';
    if (!text || !text.trim()) { toast('기록 코드를 먼저 붙여넣어 주세요'); return; }
    toast('코드 확인 중…');
    readSyncCode(text).then(function (store) {
      if (!store || !Object.keys(store).length) { toast('기록이 비어 있는 코드예요'); return; }
      if (!confirmApplyStore(store, '붙여넣은 코드')) toast('그대로 두었어요');
    }, function () {
      toast('코드를 읽지 못했어요 — 처음부터 다시 복사해 주세요');
    });
  }
  function renderSyncSummary() {
    var el = $('hcSyncSummary'); if (!el) return;
    el.textContent = '이 기기에 지금 있는 기록 — ' + summaryText(summarizeStore(collectStore()));
  }

  function exportAll() {
    var data = {
      app: 'hotcho-hub',
      version: 2,
      exportedAt: new Date().toISOString(),
      items: S.items,
      drafts: S.drafts,
      article: S.article,
      home: S.home,
      store: collectStore()
    };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '핫초-백업-' + kstToday().replace(/-/g, '') + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('백업 파일을 내려받았어요 (전체 기록)');
  }

  function importAll(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = JSON.parse(String(reader.result));
        if (!d || (!d.store && !d.items && !d.drafts && !d.home)) throw new Error('형식이 달라요');
        /* 새 백업(v2): 전체 기록을 그대로 옮긴다 */
        if (d.store && typeof d.store === 'object') {
          confirmApplyStore(d.store, '백업 파일');
          return;
        }
        if (!window.confirm('지금 기록을 백업 파일 내용으로 바꿀까요?\n(아이템 ' + ((d.items || []).length) + '개 · 초안 ' + ((d.drafts || []).length) + '개)')) return;
        if (d.items) S.items = d.items;
        if (d.drafts) S.drafts = d.drafts;
        if (d.article) S.article = d.article;
        if (d.home) {
          S.home = d.home;
          if (!S.home.fridge) S.home.fridge = { memo: '', shop: [] };
          if (!S.home.fridge.shop) S.home.fridge.shop = [];
          if (!S.home.checks) S.home.checks = {};
        }
        save(K.items, S.items); save(K.drafts, S.drafts); save(K.article, S.article); save(K.home, S.home);
        renderItems(); renderDrafts(); renderArticle(); renderMemos(); renderKids(); renderShop(); renderSyncSummary();
        toast('불러왔어요');
      } catch (e) {
        toast('백업 파일을 읽지 못했어요');
      }
    };
    reader.readAsText(file);
  }

  /* ============================================================ 🎬 내 기사 */
  var MA_PAGE = 40;
  var MA_CAT_ORDER = ['교육', '지방자치행정', '지역경제', '의료보건', '사회안전', '날씨재난', '환경재해', '문화축제', '정치선거', '기타'];

  function maNorm(s) { return String(s || '').replace(/[^0-9a-z가-힣]/g, '').toLowerCase(); }
  function maDate(d) { var p = String(d || '').split('-'); return p.length === 3 ? p[0] + '.' + p[1] + '.' + p[2] : String(d || ''); }
  function maCatCls(c) { var i = MA_CAT_ORDER.indexOf(c); return 'hc-ma-cat c' + (i < 0 ? 10 : i + 1); }

  /* 서버 목록 + 이 폰에서 추가한 기사 합치기 (같은 날 같은 제목은 내가 적은 것 우선) */
  function maAll() {
    var base = (S.myart && S.myart.items) || [];
    var out = [], seen = {}, i;
    for (i = 0; i < S.myArticles.length; i++) {
      var m = S.myArticles[i];
      out.push({ date: m.date, title: m.title, cat: m.cat || '기타', url: m.url || '', rerun: m.rerun || 0, prog: m.prog || '', mine: true, id: m.id });
      seen[maNorm(m.title) + '|' + m.date] = 1;
    }
    for (i = 0; i < base.length; i++) {
      var b = base[i];
      if (seen[maNorm(b.title) + '|' + b.date]) continue;
      out.push({ date: b.date, title: b.title, cat: b.cat || '기타', url: b.url || '', rerun: b.rerun || 0, prog: b.prog || '' });
    }
    out.sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : (a.title < b.title ? 1 : -1)); });
    return out;
  }

  function maFiltered() {
    var all = maAll(), out = [], q = maNorm(S.maQ);
    for (var i = 0; i < all.length; i++) {
      var it = all[i];
      if (S.maYear !== 'all' && it.date.slice(0, 4) !== S.maYear) continue;
      if (S.maCat !== 'all' && it.cat !== S.maCat) continue;
      if (q && maNorm(it.title).indexOf(q) < 0) continue;
      out.push(it);
    }
    return out;
  }

  function maItemHTML(it) {
    var url = esc(it.url || '');
    return '<div class="hc-ma">' +
      '<div class="hc-ma-top">' +
      '<span class="hc-ma-d">' + esc(maDate(it.date)) + '</span>' +
      '<span class="' + maCatCls(it.cat) + '">' + esc(it.cat) + '</span>' +
      (it.prog ? '<span class="hc-ma-prog">' + esc(it.prog) + '</span>' : '') +
      (it.rerun ? '<span class="hc-ma-re">재방송 ' + num(it.rerun) + '회</span>' : '') +
      (it.mine ? '<span class="hc-ma-mine">내가 추가</span>' : '') +
      '</div>' +
      (url
        ? '<div class="hc-ma-body"><a class="hc-ma-t" href="' + url + '" target="_blank" rel="noopener">' + esc(it.title) + '</a>' +
          '<a class="hc-ma-go" href="' + url + '" target="_blank" rel="noopener">다시보기 ↗</a></div>'
        : '<div class="hc-ma-body"><span class="hc-ma-t">' + esc(it.title) + '</span>' +
          '<span class="hc-ma-nolink">링크 없음</span></div>') +
      '</div>';
  }

  function renderMyLocal() {
    var el = $('hcMaMine');
    if (!el) return;
    if (!S.myArticles.length) {
      el.innerHTML = '<div class="hc-empty">아직 직접 추가한 기사가 없어요.<br>위 [＋ 새 기사 추가]에서 담으면 여기에 쌓여요.</div>';
      return;
    }
    var h = '<div class="hc-ma-minehead">내가 추가한 기사 ' + num(S.myArticles.length) + '편</div>';
    for (var i = 0; i < S.myArticles.length; i++) {
      var m = S.myArticles[i];
      h += '<div class="hc-ma-minerow"><span class="hc-ma-d">' + esc(maDate(m.date)) + '</span>' +
        '<span class="hc-ma-mt">' + esc(m.title) + '</span>' +
        '<button type="button" class="hc-ma-del" data-ma-del="' + esc(m.id) + '" aria-label="지우기">✕</button></div>';
    }
    el.innerHTML = h;
  }

  function renderMyArt() {
    var kpi = $('hcMaKpi');
    if (!kpi) return;
    var yrs = $('hcMaYears'), cats = $('hcMaCats'), list = $('hcMaList'), cnt = $('hcMaCnt'), upd = $('hcMaUpd'), more = $('hcMaMore');
    var all = maAll(), years = {}, catN = {}, i;
    for (i = 0; i < all.length; i++) {
      var y = all[i].date.slice(0, 4);
      years[y] = (years[y] || 0) + 1;
      catN[all[i].cat] = (catN[all[i].cat] || 0) + 1;
    }
    var range = all.length ? maDate(all[all.length - 1].date) + ' ~ ' + maDate(all[0].date) : '';
    if (upd) upd.textContent = (S.myart && S.myart.updated) ? S.myart.updated + ' 기준' : '이 폰 기록만';
    kpi.innerHTML = '<div class="hc-ma-big"><b>' + num(all.length) + '</b>편</div>' +
      '<div class="hc-ma-sub">' + esc(range) + (S.myArticles.length ? ' · 내가 추가 ' + num(S.myArticles.length) + '편' : '') + '</div>';

    var ykeys = Object.keys(years).sort().reverse();
    var yh = '<button type="button" data-ma-year="all" class="' + (S.maYear === 'all' ? 'on' : '') + '">전체<span class="n">' + num(all.length) + '</span></button>';
    for (i = 0; i < ykeys.length; i++) {
      yh += '<button type="button" data-ma-year="' + ykeys[i] + '" class="' + (S.maYear === ykeys[i] ? 'on' : '') + '">' + ykeys[i] + '<span class="n">' + num(years[ykeys[i]]) + '</span></button>';
    }
    if (yrs) yrs.innerHTML = yh;

    var ch = '<button type="button" data-ma-cat="all" class="' + (S.maCat === 'all' ? 'on' : '') + '">전체 분류<span class="n">' + num(all.length) + '</span></button>';
    for (i = 0; i < MA_CAT_ORDER.length; i++) {
      var k = MA_CAT_ORDER[i];
      if (!catN[k]) continue;
      ch += '<button type="button" data-ma-cat="' + k + '" class="' + (S.maCat === k ? 'on' : '') + '">' + k + '<span class="n">' + num(catN[k]) + '</span></button>';
    }
    if (cats) cats.innerHTML = ch;

    var f = maFiltered();
    if (cnt) cnt.textContent = num(f.length) + '편';
    if (!list) return;
    if (!f.length) {
      list.innerHTML = '<div class="hc-empty">조건에 맞는 기사가 없어요.<br>검색어를 지우거나 다른 분류를 골라 보세요.</div>';
      if (more) more.hidden = true;
      renderMyLocal();
      return;
    }
    var show = Math.min(f.length, S.maShown || MA_PAGE), h = '';
    for (i = 0; i < show; i++) h += maItemHTML(f[i]);
    list.innerHTML = h;
    if (more) {
      more.hidden = !(f.length > show);
      more.textContent = '더 보기 (' + num(f.length - show) + '편) — 누적 ' + num(show) + '/' + num(f.length);
    }
    renderMyLocal();
  }

  function addMyArticle() {
    var di = $('hcMaDate'), ti = $('hcMaTitle'), ci = $('hcMaCat'), ui = $('hcMaUrl');
    var d = (di && di.value) || '';
    var t = ((ti && ti.value) || '').replace(/^\s+|\s+$/g, '');
    var c = (ci && ci.value) || '기타';
    var u = ((ui && ui.value) || '').replace(/^\s+|\s+$/g, '');
    if (!t) { toast('기사 제목을 적어 주세요'); if (ti) ti.focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { toast('방송 날짜를 골라 주세요'); if (di) di.focus(); return; }
    if (u && !/^https?:\/\//i.test(u)) { toast('다시보기 주소는 http로 시작해야 해요'); if (ui) ui.focus(); return; }
    S.myArticles.unshift({ id: uid(), date: d, title: t, cat: c, url: u, rerun: 0, ts: Date.now() });
    save(K.myart, S.myArticles);
    if (ti) ti.value = '';
    if (ui) ui.value = '';
    S.maYear = 'all'; S.maCat = 'all'; S.maQ = ''; S.maShown = MA_PAGE;
    var q = $('hcMaQ'); if (q) q.value = '';
    renderMyArt();
    toast('내 기사에 담았어요 · 이 폰에 저장');
  }

  /* ============================================================ 💰 재정 (v36)
     초희 승인: 🏠 행복핫초 → 💰 재정 (4개 기능)
       ① 노션 가계부 바로가기  ② 이번 달 예산 · 오늘 지출  ③ 마감일 D-day  ④ 이자/대출/절세 계산기
     · 공개 저장소라 통장 잔액·순자산·계좌/카드번호·기프티콘 바코드는 코드에도 JSON에도 넣지 않는다.
     · 숫자는 이 폰의 localStorage(hotcho_finance_v1)에만 저장되고, hotcho_ 접두사라
       ⚙️ 백업·기기 옮기기 코드·파일에도 그대로 담긴다. */
  function finMonthKey(d) { return String(d || kstToday()).slice(0, 7); }
  function finMonthName(mk) { var p = String(mk).split('-'); return p[0] + '년 ' + (+p[1]) + '월'; }
  function finNum(v) {
    var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }
  function finWon(n) { return num(Math.round(n || 0)) + '원'; }
  function finDiffDays(fromIso, toIso) {
    function t(s) { var p = String(s).split('-'); return Date.UTC(+p[0], (+p[1]) - 1, +p[2]); }
    return Math.round((t(toIso) - t(fromIso)) / 86400000);
  }
  function finDaysLeftInMonth(today) {
    var p = String(today || kstToday()).split('-');
    var last = new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate();
    return Math.max(1, last - (+p[2]) + 1);
  }
  function finBudget(mk) { return +S.fin.budgets[mk] || 0; }
  function finMonthSpend(mk) {
    var out = [], a = S.fin.spend || [];
    for (var i = 0; i < a.length; i++) if (finMonthKey(a[i].d) === mk) out.push(a[i]);
    return out;
  }
  function finIn(id, d) {
    var ci = S.fin.calcIn || {};
    if (d == null) d = FIN_CALC_DEF[id];
    return (ci[id] == null || ci[id] === '') ? (d == null ? '' : d) : ci[id];
  }

  /* ============================================================ 📊 가계부 그래프 (v44)
     초희 요청(11/25): 💰 재정 탭 맨 위에 '내 가계부 그래프 보기' 잠금 카드.
       · 공개 저장소(hachohee/quiz)라 숫자는 절대 평문으로 두지 않는다.
         finance_charts.enc.json = PBKDF2-SHA256(60만 회) + AES-GCM-256 암호문.
       · 비밀번호는 코드·저장소 어디에도 없다. 이 폰에서 WebCrypto 로만 풀린다.
       · 성공하면 ① 월별 수입 vs 순수지출 막대 ② 11월 지출 비중 원그래프를 SVG 로 그린다.
       · '이 폰에 기억하기'를 켜면 비밀번호가 아니라 **복호화된 숫자만** localStorage에 남는다.
         (비밀번호를 저장하지 않는 이유: 다른 곳과 같은 번호를 쓸 수 있어서) */
  var FIN_CHARTS_SRC = './finance_charts.enc.json';
  var CHART_PAYLOAD_V = 4;      /* v4 = 재정 3종 도구 실제 기록(fin_points·fin_cashflow·fin_networth) 포함 — 옛 저장분(v1~v3)은 새로 풀게 한다 */
  var CHART_DATA = null;        /* 복호화된 가계부 숫자 — 메모리에만 */
  var CHART_BUSY = false;
  var CHART_PIE_COLORS = ['#8b5cf6', '#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#fb923c',
    '#a3e635', '#22d3ee', '#c084fc', '#f87171', '#fde047', '#38bdf8', '#94a3b8'];

  function finChartLoad() {
    try {
      var d = JSON.parse(localStorage.getItem(K.finCharts) || 'null');
      /* 보험 8건이 없던 옛 저장분(v1)은 버리고 다시 풀게 한다 */
      if (d && +d.v < CHART_PAYLOAD_V) return null;
      return d;
    } catch (e) { return null; }
  }
  function finChartSave(data) {
    try { localStorage.setItem(K.finCharts, JSON.stringify(data)); } catch (e) {}
  }
  function finChartForget() {
    try { localStorage.removeItem(K.finCharts); } catch (e) {}
  }
  function finChartB64(s) {
    var bin = atob(String(s || '').replace(/\s+/g, '')), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function finChartErr(msg) {
    var el = $('hcFinChartErr');
    if (!el) { if (msg) toast(msg); return; }
    el.textContent = msg || '';
    el.hidden = !msg;
  }
  function finChartBusy(on) {
    var b = $('hcFinChartOpenBtn');
    if (b) { b.disabled = !!on; b.textContent = on ? '푸는 중…' : '열기'; }
    var inp = $('hcFinChartPw');
    if (inp) inp.disabled = !!on;
  }

  /* 암호문 풀기 — 서버로 아무것도 보내지 않는다(전부 이 폰 안에서) */
  function finChartDecrypt(pw) {
    if (!(window.crypto && crypto.subtle && crypto.subtle.importKey)) {
      return Promise.reject(new Error('이 브라우저는 암호 풀기를 지원하지 않아 (주소가 https 인지 확인해줘)'));
    }
    return fetch(FIN_CHARTS_SRC + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('암호 파일을 못 받았어 (' + r.status + ')');
        return r.json();
      })
      .then(function (env) {
        var salt = finChartB64(env.salt), iv = finChartB64(env.iv), ct = finChartB64(env.ct);
        var bytes = new TextEncoder().encode(pw);
        return crypto.subtle.importKey('raw', bytes, { name: 'PBKDF2' }, false, ['deriveKey'])
          .then(function (base) {
            return crypto.subtle.deriveKey(
              { name: 'PBKDF2', salt: salt, iterations: env.iter || 600000, hash: 'SHA-256' },
              base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
          })
          .then(function (key) {
            return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, ct);
          })
          .then(function (buf) {
            return JSON.parse(new TextDecoder().decode(buf));
          });
      })
      .catch(function (e) {
        if (e && (e.name === 'OperationError' || e.name === 'DataError')) {
          throw new Error('비밀번호가 맞지 않아');
        }
        throw e;
      });
  }

  function finChartUnlock() {
    var inp = $('hcFinChartPw');
    if (!inp || CHART_BUSY) return;
    var pw = (inp.value || '').trim();
    finChartErr('');
    if (!pw) { finChartErr('비밀번호를 넣어줘'); inp.focus(); return; }
    CHART_BUSY = true; finChartBusy(true);
    finChartDecrypt(pw).then(function (data) {
      CHART_BUSY = false; finChartBusy(false);
      CHART_DATA = data;
      var rem = $('hcFinChartRemember');
      if (!rem || rem.checked) finChartSave(data); else finChartForget();
      var autoN = finSeedAuto(data);
      renderFinCharts();
      toast(autoN ? ('가계부 그래프를 열고 재정 3종 도구 기록 ' + autoN + '칸도 채웠어 · 이 폰에서만 보여')
                  : '가계부 그래프·보험 8건·삼성전자 2주를 열었어 · 이 폰에서만 보여');
    }).catch(function (e) {
      CHART_BUSY = false; finChartBusy(false);
      finChartErr((e && e.message) ? e.message : '열리지 않았어 — 비밀번호를 확인해줘');
      if (inp) { try { inp.select(); } catch (err) {} }
    });
  }

  function finChartLock() {
    CHART_DATA = null; finChartForget(); renderFinCharts();
    toast('가계부 그래프를 다시 잠갔어 · 이 폰에 남긴 숫자도 지웠어');
  }

  function finChartMan(v) { return String(Math.round((+v || 0) / 10000)); }

  /* ① 월별 막대 — 순수 지출(분홍) vs 들어온 돈(초록) */
  function finChartBarSvg(data) {
    var rows = (data && data.monthly) || [];
    if (!rows.length) return '';
    var W = 340, H = 186, padL = 24, padR = 4, padT = 18, padB = 40;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var max = 0;
    for (var i = 0; i < rows.length; i++) max = Math.max(max, +rows[i].pure || 0, +rows[i].inc || 0);
    var top = Math.max(1000000, Math.ceil(max / 500000) * 500000);
    var y = function (v) { return padT + plotH - (Math.max(0, +v || 0) / top) * plotH; };
    var slot = plotW / rows.length;
    var bw = Math.max(5, Math.min(9, slot * 0.32));
    var s = '<svg class="hc-chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="월별 수입과 순수 지출 막대그래프">';
    /* 가로 눈금 50만원 간격 */
    for (var g = 0; g <= top; g += 500000) {
      var gy = y(g).toFixed(1);
      s += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="rgba(255,255,255,' + (g === 0 ? '.22' : '.07') + ')" stroke-width=".8"/>';
      s += '<text x="' + (padL - 3) + '" y="' + (+gy + 2.1) + '" font-size="5.4" fill="#8f85bd" text-anchor="end">' + Math.round(g / 10000) + '</text>';
    }
    var janAt = -1, firstYear = String(rows[0].m).slice(2, 4);
    for (var j = 0; j < rows.length; j++) {
      var r = rows[j], cx = padL + slot * j + slot / 2;
      var px = cx - bw - 1, ix = cx + 1;
      var ph = padT + plotH - y(r.pure), ih = padT + plotH - y(r.inc);
      s += '<rect x="' + px.toFixed(1) + '" y="' + y(r.pure).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0.8, ph).toFixed(1) + '" rx="1.2" fill="#fb7185"/>';
      if ((+r.inc || 0) > 0) {
        s += '<rect x="' + ix.toFixed(1) + '" y="' + y(r.inc).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0.8, ih).toFixed(1) + '" rx="1.2" fill="#34d399"/>';
        if (+r.inc >= 200000) {
          s += '<text x="' + (ix + bw / 2).toFixed(1) + '" y="' + (y(r.inc) - 2).toFixed(1) + '" font-size="5" fill="#a7f3d0" text-anchor="middle" stroke="#160f2b" stroke-width="1.5" paint-order="stroke">' + finChartMan(r.inc) + '</text>';
        }
      }
      s += '<text x="' + (px + bw / 2).toFixed(1) + '" y="' + (y(r.pure) - 2).toFixed(1) + '" font-size="5" fill="#e6e1f7" text-anchor="middle" stroke="#160f2b" stroke-width="1.5" paint-order="stroke">' + finChartMan(r.pure) + '</text>';
      s += '<text x="' + cx.toFixed(1) + '" y="' + (padT + plotH + 11) + '" font-size="5.6" fill="#b9b0e0" text-anchor="middle">' + String(r.m).slice(5) + '</text>';
      if (String(r.m).slice(5) === '01' && janAt < 0) janAt = j;
    }
    /* 연도 줄 */
    var mid25 = padL + (slot * (janAt < 0 ? rows.length : janAt)) / 2;
    s += '<text x="' + mid25.toFixed(1) + '" y="' + (padT + plotH + 21) + '" font-size="5.2" fill="#8f85bd" text-anchor="middle">20' + firstYear + '년</text>';
    if (janAt >= 0) {
      var mid26 = padL + slot * janAt + (slot * (rows.length - janAt)) / 2;
      s += '<text x="' + mid26.toFixed(1) + '" y="' + (padT + plotH + 21) + '" font-size="5.2" fill="#8f85bd" text-anchor="middle">20' + String(rows[janAt].m).slice(2, 4) + '년</text>';
    }
    s += '<text x="' + padL + '" y="' + (padT - 6) + '" font-size="5.6" fill="#8f85bd">만원</text>';
    s += '</svg>';
    return s;
  }

  /* ② 11월 원그래프 */
  function finChartPieSvg(nov) {
    var cats = (nov && nov.cats) || [];
    var total = (nov && nov.total) || 0;
    if (!cats.length || !total) return '';
    var W = 300, H = 170, cx = W / 2, cy = H / 2, r = 56, sw = 26;
    var C = 2 * Math.PI * r, off = 0;
    var s = '<svg class="hc-chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="11월 지출 비중 원그래프">';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="' + sw + '"/>';
    for (var i = 0; i < cats.length; i++) {
      var frac = (+cats[i].v || 0) / total;
      var len = Math.max(0, frac * C - 1.1);   /* 조각 사이 1px 틈 */
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + CHART_PIE_COLORS[i % CHART_PIE_COLORS.length] + '"' +
        ' stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '"' +
        ' stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
      off += frac * C;
    }
    s += '<text x="' + cx + '" y="' + (cy - 7) + '" font-size="8" fill="#a79cd4" text-anchor="middle">순수 지출</text>';
    s += '<text x="' + cx + '" y="' + (cy + 8) + '" font-size="12.5" fill="#f3f0ff" text-anchor="middle" font-weight="700">' + num(Math.round(total)) + '원</text>';
    s += '<text x="' + cx + '" y="' + (cy + 21) + '" font-size="6.4" fill="#8f85bd" text-anchor="middle">' + esc((nov.range || '') + ' · ' + (nov.n || 0) + '건') + '</text>';
    s += '</svg>';
    return s;
  }

  /* ③ 내 보험 8건 · 종신 2건 전략 (v88, 2026-12-09 확정)
     · 같은 암호문(payload.ins) 안에 들어 있어 🔒 잠금을 풀어야만 화면에 닿는다.
     · 금액은 초희 확인값(ABL 12/8 · DB 12/9). 공개 저장소에는 암호문만 있고 여기 숫자는 코드에 없다. */
  function finInsHtml(ins) {
    if (!ins || !ins.items || !ins.items.length) return '';
    var total = +ins.total_month || 0;
    var gs = ins.groups || [], items = ins.items, i, j;
    var h = '<div class="hc-chart-block"><div class="hc-chart-title">③ 내 보험 8건 <span>' +
      esc(ins.updated || '') + ' 확정 · 월 ' + num(total) + '원</span></div>';
    h += '<div class="hc-ins-hero"><div><b>' + num(total) + '</b><span>원 / 달</span></div>' +
      '<div><b>' + (ins.total_n || items.length) + '건</b><span>보장 5 · 연금 1 · 종신 2</span></div></div>';
    if (gs.length && total) {
      h += '<div class="hc-ins-bar">';
      for (i = 0; i < gs.length; i++) {
        var w = Math.max(3, (+gs[i].v || 0) / total * 100);
        h += '<i style="width:' + w.toFixed(1) + '%;background:' + (gs[i].color || '#a78bfa') + '"></i>';
      }
      h += '</div><div class="hc-ins-leg">';
      for (i = 0; i < gs.length; i++) {
        h += '<span><i style="background:' + (gs[i].color || '#a78bfa') + '"></i>' + esc(gs[i].k) +
          ' <b>' + num(gs[i].v) + '원</b> · ' + (((+gs[i].v || 0) / total) * 100).toFixed(1) + '%</span>';
      }
      h += '</div>';
    }
    if (ins.headline) h += '<p class="hc-chart-cap">' + esc(ins.headline) + '</p>';
    for (i = 0; i < gs.length; i++) {
      var gk = gs[i].k, rows = [];
      for (j = 0; j < items.length; j++) if (items[j].g === gk) rows.push(items[j]);
      if (!rows.length) continue;
      h += '<div class="hc-ins-grp"><span>' + esc(gk) + '</span><em>' + rows.length + '건 · ' + num(gs[i].v) + '원</em>' +
        (gs[i].note ? '<u>' + esc(gs[i].note) + '</u>' : '') + '</div>';
      for (j = 0; j < rows.length; j++) {
        var it = rows[j];
        h += '<div class="hc-ins-row"><span class="nm"><b>' + esc(it.co) + '</b> ' + esc(it.name) +
          (it.memo ? '<em>' + esc(it.memo) + '</em>' : '') + '</span>' +
          '<span class="v">' + num(it.v) + '</span>' +
          '<span class="st' + (it.st === '유지' ? '' : ' alt') + '">' + esc(it.st) + '</span></div>';
      }
    }
    var wh = ins.whole || [];
    for (i = 0; i < wh.length; i++) {
      var c = wh[i];
      h += '<div class="hc-ins-card"><div class="hc-ins-ch"><b>' + esc(c.k) + '</b><span>월 ' + num(c.month) + '원</span></div>' +
        '<p class="hc-ins-full">' + esc(c.full || '') + '</p>' +
        '<div class="hc-ins-kv">' +
        '<div><span>지금까지 납입</span><b>' + num(c.paid) + '원</b></div>' +
        '<div><span>지금 해지하면</span><b>' + num(c.refund) + '원 <em>' + c.rate + '%</em></b></div>' +
        (c.sched ? '<div><span>납입</span><b>' + esc(c.sched) + '</b></div>' : '') +
        (c.loss ? '<div><span>중도 해지 손실</span><b class="warn">-' + num(c.loss) + '원</b></div>' : '') +
        (c.loan ? '<div><span>계약대출 가능</span><b>' + num(c.loan) + '원</b></div>' : '') +
        '</div>';
      if (c.cover && c.cover.length) {
        h += '<div class="hc-ins-cover">';
        for (j = 0; j < c.cover.length; j++) h += '<span>' + esc(c.cover[j]) + '</span>';
        h += '</div>';
      }
      if (c.public && c.public.length) {
        h += '<div class="hc-ins-pub"><div class="hd">공시 환급률</div>';
        for (j = 0; j < c.public.length; j++) {
          h += '<div><span>' + esc(c.public[j].k) + '</span><b>' + esc(c.public[j].v) + '</b></div>';
        }
        h += '</div>';
      }
      h += '<div class="hc-ins-plan">' + (i ? '💰 ' : '✅ ') + esc(c.verdict) + '</div>' +
        '<p class="hc-ins-why">' + esc(c.why) + '</p></div>';
    }
    h += '<p class="hc-chart-cap">보험료·환급금은 초희 확인값(ABL 12/8 · DB 12/9)이야. 해지는 초희 결정이고, 실제 해약환급금은 해지하는 날 회사 조회값으로 한 번 더 확인해야 해.</p>';
    h += '</div>';
    return h;
  }

  /* ④ 내 주식 — 삼성전자 1주 부분 익절 (같은 암호문 안의 inv)
     초희 요청(12/10): 3주 중 1주만 익절하고 2주는 홀딩 → 재정 탭에 보유·실현손익을 남긴다.
     금액은 새 코드가 아니라 finance_charts.enc.json(payload.inv) 안에만 있다. */
  function finInvHtml(inv) {
    if (!inv || !inv.hold) return '';
    var hold = inv.hold, sale = inv.sale || {}, re = inv.realized || {};
    var items = re.items || [], i;
    var h = '<div class="hc-chart-block hc-inv"><div class="hc-chart-title">④ 내 주식 · 삼성전자 <span>' +
      esc(inv.asof || '') + ' 확인 · ' + num(hold.q) + '주 홀딩</span></div>';
    h += '<div class="hc-ins-hero"><div><b>' + num(hold.q) + '주</b><span>남음 · 평단 ' + num(hold.avg) + '원</span></div>' +
      '<div><b class="up">+' + num(sale.net) + '원</b><span>' + esc(String(sale.d || '').replace(/-/g, '.')) +
      ' 1주 익절 · ' + (+sale.rate || 0).toFixed(2) + '%</span></div></div>';
    h += '<div class="hc-ins-kv">' +
      '<div><span>보유 매입원금</span><b>' + num(hold.cost) + '원</b></div>' +
      '<div><span>오늘 판 값</span><b>' + num(sale.sell) + '원 <em>' + num(sale.buy) + '원에 삼</em></b></div>' +
      '<div><span>예수금으로</span><b>+' + num(sale.proceeds) + '원</b></div>' +
      '<div><span>실현손익 누적</span><b class="up">+' + num(re.sum) + '원 <em>' + (+re.win || 0) + '/' + (+re.n || 0) +
      '승 · ' + (+re.rate || 0).toFixed(2) + '%</em></b></div>' +
      '</div>';
    if (items.length) {
      h += '<div class="hc-ins-grp"><span>실현손익 ' + items.length + '건</span><em>' + esc(re.since || '') + '~</em></div>';
      for (i = 0; i < items.length; i++) {
        var it = items[i];
        h += '<div class="hc-ins-row"><span class="nm"><b>' + esc(it.k) + '</b>' +
          '<em>' + esc(String(it.d || '').replace(/-/g, '.')) + ' · 단가 ' + num(it.buy) + ' → ' + num(it.sell) + '</em></span>' +
          '<span class="v">+' + num(it.v) + '</span>' +
          '<span class="st">+' + (+it.r || 0).toFixed(2) + '%</span></div>';
      }
    }
    if (inv.cash_note) h += '<p class="hc-chart-cap">' + esc(inv.cash_note) + '</p>';
    if (inv.note) h += '<p class="hc-chart-cap">' + esc(inv.note) + '</p>';
    h += '</div>';
    return h;
  }

  function finChartOpenHtml(d) {
    var nov = d.nov || {};
    var cats = nov.cats || [];
    var total = +nov.total || 0;
    var h = '';
    h += '<div class="hc-chart-top"><span class="hc-tiny">' + esc(d.range || '') + ' · ' + esc(d.source || '') + '</span>' +
      '<button type="button" class="hc-btn ghost sm" data-act="fin-charts-lock">🔒 잠그기</button></div>';
    if (d.headline && d.headline.length) {
      h += '<ul class="hc-chart-head">';
      for (var i = 0; i < d.headline.length; i++) h += '<li>' + esc(d.headline[i]) + '</li>';
      h += '</ul>';
    }
    /* ① 월별 */
    h += '<div class="hc-chart-block"><div class="hc-chart-title">① 월별 수입 vs 순수 지출 <span>큰 덩어리 제외 · 만원</span></div>';
    h += finChartBarSvg(d);
    h += '<div class="hc-chart-legend"><span><i style="background:#fb7185"></i>순수 지출</span><span><i style="background:#34d399"></i>들어온 돈</span></div>';
    var last = (d.monthly || [])[(d.monthly || []).length - 1] || {};
    if (last.m) {
      h += '<p class="hc-chart-cap">맨 끝 ' + esc(String(last.m).replace('-', '년 ') + '월' + (last.part ? ' (' + last.part + ')' : '')) +
        ' — 순수 지출 <b>' + num(last.pure) + '원</b>' + (last.inc ? ' · 들어온 돈 <b>' + num(last.inc) + '원</b>' : '') + '</p>';
    }
    h += '</div>';
    /* ② 11월 비중 */
    h += '<div class="hc-chart-block"><div class="hc-chart-title">② 11월 지출 비중 <span>순수 지출 기준</span></div>';
    h += finChartPieSvg(nov);
    h += '<div class="hc-chart-pie-leg">';
    for (var k = 0; k < cats.length; k++) {
      var pct = total ? ((+cats[k].v || 0) / total * 100) : 0;
      h += '<div class="hc-chart-pie-row"><i style="background:' + CHART_PIE_COLORS[k % CHART_PIE_COLORS.length] + '"></i>' +
        '<span class="n">' + esc(cats[k].k) + '</span>' +
        '<span class="a">' + num(cats[k].v) + '</span>' +
        '<span class="p">' + pct.toFixed(1) + '%</span></div>';
    }
    h += '</div>';
    if (nov.reclass) h += '<p class="hc-chart-cap">※ ' + esc(nov.reclass) + '</p>';
    h += '</div>';
    /* ③ 보험 8건 · 종신 2건 전략 — 같은 암호문 안의 ins */
    h += finInsHtml(d.ins);
    /* ④ 내 주식 · 삼성전자(2주 홀딩, 12/10 1주 익절) — 같은 암호문 안의 inv */
    h += finInvHtml(d.inv);
    h += '<p class="hc-note">이 숫자는 이 폰에서만 풀립니다 · 서버로는 아무것도 보내지 않아요 · 🔒 잠그기를 누르면 이 폰에 남긴 숫자도 지워요</p>';
    return h;
  }

  function renderFinCharts() {
    var el = $('hcFinChartBody');
    if (!el) return;
    var meta = $('hcFinChartMeta');
    if (!CHART_DATA) CHART_DATA = finChartLoad();
    if (CHART_DATA) {
      el.innerHTML = finChartOpenHtml(CHART_DATA);
      if (meta) meta.textContent = '열림 · ' + (CHART_DATA.updated || '');
      return;
    }
    if (meta) meta.textContent = '암호화 · 이 폰에서만';
    el.innerHTML =
      '<p class="hc-chart-lead">뱅크샐러드 1년 원장과 11월 토스 결산을 그래프로, <b>보험 8건·종신 2건 전략</b>과 <b>삼성전자 2주·실현손익</b>까지 같은 열쇠로 담아 뒀어. 공개 저장소라 <b>AES 암호</b>로 잠가 두고, 이 폰에서만 풀려.</p>' +
      '<div class="hc-add-row" style="margin-top:0">' +
      '<input class="hc-input" id="hcFinChartPw" type="password" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="뱅샐 비밀번호 4자리">' +
      '<button type="button" class="hc-btn primary" id="hcFinChartOpenBtn" data-act="fin-charts-open" style="flex:0 0 auto">열기</button></div>' +
      '<label class="hc-chart-remember"><input type="checkbox" id="hcFinChartRemember" checked>' +
      '<span>이 폰에 기억하기 <em>(비밀번호는 저장하지 않고 그래프 숫자만)</em></span></label>' +
      '<div class="hc-chart-err" id="hcFinChartErr" hidden></div>';
  }

  function renderMoney() {
    var mk = finMonthKey();
    var mEl = $('hcFinMonth'); if (mEl) mEl.textContent = finMonthName(mk) + ' 기준';
    var bi = $('hcFinBudgetIn'); if (bi) bi.value = finBudget(mk) ? String(finBudget(mk)) : '';
    var dd = $('hcFinDDate'); if (dd && !dd.value) dd.value = kstToday();
    finGauge(); finSpendList(); finDDayList(); finCalc(); renderFinCharts(); renderPaper();
    renderPoints(); renderCashflow(); renderNetworth();
  }

  /* ② 이번 달 누적 · 남은 예산 게이지 */
  function finGauge() {
    var el = $('hcFinGauge'); if (!el) return;
    var mk = finMonthKey(), today = kstToday();
    var budget = finBudget(mk), list = finMonthSpend(mk);
    var used = 0, todayUsed = 0;
    for (var i = 0; i < list.length; i++) {
      var a = +(list[i].amt) || 0;
      used += a;
      if (list[i].d === today) todayUsed += a;
    }
    var left = budget - used;
    var pct = budget > 0 ? Math.round(used / budget * 100) : 0;
    var cls = (budget > 0 && used > budget) ? 'over' : (pct >= 80 ? 'warn' : '');
    var h = '<div class="hc-fin-top"><b>' + num(used) + '원</b>' +
      '<span class="of">' + (budget > 0 ? '/ ' + num(budget) + '원' : '/ 예산 미설정') + '</span>' +
      '<span class="pct" style="color:' + (budget > 0 && used > budget ? '#fb7185' : (pct >= 80 ? '#fbbf24' : '#6ee7b7')) + '">' +
      (budget > 0 ? pct + '%' : '—') + '</span></div>' +
      '<div class="hc-fin-bar"><i class="' + cls + '" style="width:' + Math.min(100, Math.max(0, pct)) + '%"></i></div>' +
      '<div class="hc-fin-sub">';
    if (budget > 0) {
      h += left >= 0
        ? '<span>남은 돈 <b>' + num(left) + '원</b></span>'
        : '<span style="color:#fb7185">예산 <b style="color:#fb7185">' + num(-left) + '원</b> 넘었어</span>';
    }
    h += '<span>오늘 <b>' + num(todayUsed) + '원</b></span>';
    if (budget > 0 && left > 0) h += '<span>이번 달 ' + finDaysLeftInMonth() + '일 남아 하루 <b>' + num(Math.round(left / finDaysLeftInMonth())) + '원</b>씩</span>';
    if (!list.length) h += '<span>아직 적은 지출이 없어</span>';
    h += '</div>';
    el.innerHTML = h;
  }

  function finSpendList() {
    var el = $('hcFinList'); if (!el) return;
    var mk = finMonthKey();
    var list = finMonthSpend(mk).slice().sort(function (a, b) {
      if (a.d !== b.d) return a.d < b.d ? 1 : -1;
      return (b.ts || 0) - (a.ts || 0);
    });
    if (!list.length) {
      el.innerHTML = '<div class="hc-empty">이번 달 지출이 아직 없어요.<br>위에 적고 ＋추가를 누르면 이 폰에만 저장돼요</div>';
      return;
    }
    var h = '', sum = 0;
    for (var i = 0; i < list.length; i++) {
      var it = list[i], amt = +(it.amt) || 0;
      sum += amt;
      h += '<div class="hc-fin-row">' +
        '<span class="hc-fin-cat">' + (FIN_CAT_E[it.cat] || '🧾') + ' ' + esc(it.cat || '기타') + '</span>' +
        '<span class="lb">' + esc(it.label || '지출') +
        '<span class="d">' + esc(String(it.d || '').slice(5).replace('-', '/')) + '</span></span>' +
        '<span class="amt">' + num(amt) + '</span>' +
        '<button type="button" class="x" data-act="fin-del" data-fin-del="' + it.id + '" aria-label="이 지출 지우기">✕</button></div>';
    }
    h += '<p class="hc-note">이번 달 ' + list.length + '건 · 합계 ' + finWon(sum) + '</p>';
    el.innerHTML = h;
  }

  function finSetBudget() {
    var el = $('hcFinBudgetIn'); if (!el) return;
    var v = Math.max(0, Math.round(finNum(el.value)));
    var mk = finMonthKey();
    if (!S.fin.budgets) S.fin.budgets = {};
    if (v > 0) S.fin.budgets[mk] = v; else delete S.fin.budgets[mk];
    finSave(); finGauge();
    toast(v > 0 ? finMonthName(mk) + ' 예산 ' + finWon(v) + '으로 잡았어' : '이번 달 예산을 비웠어');
  }

  function finAddSpend() {
    var li = $('hcFinLabel'), ai = $('hcFinAmt'), ci = $('hcFinCat');
    var label = ((li && li.value) || '').replace(/^\s+|\s+$/g, '');
    var amt = Math.round(finNum(ai && ai.value));
    var cat = (ci && ci.value) || '기타';
    if (!amt) { toast('금액을 적어 주세요'); if (ai) ai.focus(); return; }
    if (!label) label = cat + ' 지출';
    S.fin.spend.unshift({ id: uid(), d: kstToday(), label: label, amt: amt, cat: cat, ts: Date.now() });
    if (S.fin.spend.length > 3000) S.fin.spend = S.fin.spend.slice(0, 3000);   /* 오래된 것 정리 */
    finSave();
    if (li) li.value = '';
    if (ai) ai.value = '';
    finGauge(); finSpendList();
    toast(finWon(amt) + ' 담았어 · 이 폰에만 저장');
  }

  function finDelSpend(id) {
    var before = (S.fin.spend || []).length;
    S.fin.spend = (S.fin.spend || []).filter(function (x) { return x.id !== id; });
    if (S.fin.spend.length === before) return;
    finSave(); finGauge(); finSpendList();
  }

  /* ③ 마감일 D-day
     v89: 지난 항목 규칙 — 1~3일 지난 것은 회색(D+1·D+2·D+3)으로 남기고,
     나흘째부터는 목록에서 숨기고 저장 데이터(S.fin.ddays)에서도 지운다. */
  function finDDayList() {
    var el = $('hcFinDDayList'); if (!el) return;
    var today = kstToday();
    var all = S.fin.ddays || [];
    /* 나흘 이상 지난 것은 저장 데이터에서도 정리 — 화면을 안 열어도 다음 열람 때 반영된다 */
    var kept = [], purged = 0;
    for (var q = 0; q < all.length; q++) {
      if (finDiffDays(today, all[q].d) <= -4) purged++;
      else kept.push(all[q]);
    }
    if (purged) { S.fin.ddays = kept; finSave(); }
    var list = kept.slice().sort(function (a, b) {
      if (!!a.done !== !!b.done) return a.done ? 1 : -1;
      var da = finDiffDays(today, a.d), db = finDiffDays(today, b.d);
      /* 다가오는 것 먼저(오늘부터), 그다음 지난 1~3일, 맨 끝 완료 */
      var ga = (da < 0 ? 1 : 0), gb = (db < 0 ? 1 : 0);
      if (ga !== gb) return ga - gb;
      if (ga === 0) return a.d < b.d ? -1 : (a.d > b.d ? 1 : 0);
      return a.d > b.d ? -1 : (a.d < b.d ? 1 : 0);   /* 최근 지난 날짜부터 */
    });
    var cnt = $('hcFinDDayCnt');
    if (cnt) {
      var soon = 0;
      for (var k = 0; k < list.length; k++) {
        var dd0 = finDiffDays(today, list[k].d);
        if (!list[k].done && dd0 >= 0 && dd0 <= 7) soon++;
      }
      cnt.textContent = soon ? '이번 주 ' + soon + '건' : (list.length ? list.length + '건' : '');
    }
    if (!list.length) {
      el.innerHTML = '<div class="hc-empty">마감일이 비어 있어요.<br>아래에 날짜와 이름을 적으면 D-day로 세어 드려요</div>';
      return;
    }
    var h = '';
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var diff = finDiffDays(today, it.d);
      var badge, bcls, rowcls = '';
      if (it.done) { badge = '완료'; bcls = 'past'; rowcls = ' done'; }
      else if (diff === 0) { badge = 'D-day'; bcls = 'today'; }
      else if (diff > 0) { badge = 'D-' + diff; bcls = diff <= 7 ? 'soon' : ''; }
      else { badge = 'D+' + Math.abs(diff); bcls = 'past'; rowcls = ' fade'; }   /* 1~3일 지난 것 — 회색 */
      h += '<div class="hc-dday' + rowcls + '">' +
        '<input type="checkbox" data-fin-ddone="' + it.id + '"' + (it.done ? ' checked' : '') + ' aria-label="마감 챙김">' +
        '<span class="b"><span class="t' + (it.done ? ' done' : '') + '">' + esc(it.label) + '</span>' +
        '<span class="m" style="display:block">' + esc(it.d) + '</span></span>' +
        '<span class="dd ' + bcls + '">' + badge + '</span>' +
        '<button type="button" class="x" data-act="fin-dday-del" data-fin-dday-del="' + it.id + '" aria-label="지우기">✕</button></div>';
    }
    el.innerHTML = h;
  }

  function finAddDDay() {
    var li = $('hcFinDLabel'), di = $('hcFinDDate');
    var label = ((li && li.value) || '').replace(/^\s+|\s+$/g, '');
    var d = (di && di.value) || '';
    if (!label) { toast('무엇인지 적어 주세요'); if (li) li.focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { toast('날짜를 골라 주세요'); if (di) di.focus(); return; }
    S.fin.ddays.push({ id: uid(), d: d, label: label, done: false });
    finSave();
    if (li) li.value = '';
    finDDayList();
    var dleft = finDiffDays(kstToday(), d);
    toast('마감일 담았어 · ' + (dleft >= 0 ? 'D-' + dleft : 'D+' + Math.abs(dleft)));
  }

  function finToggleDDay(id, done) {
    var a = S.fin.ddays || [];
    for (var i = 0; i < a.length; i++) if (a[i].id === id) a[i].done = !!done;
    finSave(); finDDayList();
  }

  function finDelDDay(id) {
    S.fin.ddays = (S.fin.ddays || []).filter(function (x) { return x.id !== id; });
    finSave(); finDDayList();
  }

  /* ============================================================ 🎫 포인트 · 마일리지 관리판 (v115)
     초희 요청(12/16): 항공 마일리지 · 호텔 포인트 · 카드 포인트 · 간편결제 포인트를 한곳에.
       · 상단 요약: 총 가치(원) · 프로그램 수 · 곧 소멸 개수(90일 이내)
       · 항목마다 잔액 · 원화 환산 가치(환산 단가 적용) · 소멸일 · 색 배지
         (임박 ≤30일 빨강 / 3달 내 31~90일 노랑 / 여유 91일 이상·소멸 없음 초록)
       · 추가·수정·삭제, 소멸 임박순/가치순 정렬, 분류 필터
     · 공개 저장소라 실제 잔액·금액은 코드에 두지 않는다. 처음 기본 틀은 이름만, 잔액은 모두 0.
     · 저장: hotcho_points_v1 (이 폰) — hotcho_ 접두사라 ⚙️ 백업·기기 옮기기에도 함께 담긴다. */
  function ptUnit(cat) { return cat === '항공 마일리지' ? '마일' : 'P'; }
  function ptVal(it) { return Math.round((+it.bal || 0) * (+it.rate || 0)); }
  function ptDefRate(cat) { return cat === '항공 마일리지' ? 15 : 1; }
  function ptFind(id) {
    var a = S.points.items || [];
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function ptDue(it) {
    if (!it.exp) return { cls: 'grn', txt: '소멸 없음', diff: null };
    var diff = finDiffDays(kstToday(), it.exp);
    if (diff < 0) return { cls: 'red', txt: '만료 D+' + Math.abs(diff), diff: diff };
    if (diff === 0) return { cls: 'red', txt: '오늘 소멸', diff: 0 };
    if (diff <= 30) return { cls: 'red', txt: '임박 D-' + diff, diff: diff };
    if (diff <= 90) return { cls: 'yel', txt: '3달 내 D-' + diff, diff: diff };
    return { cls: 'grn', txt: '여유 D-' + diff, diff: diff };
  }
  function ptFillForm(it) {
    var n = $('hcPtName'), c = $('hcPtCat'), b = $('hcPtBal'), r = $('hcPtRate'), e = $('hcPtExp');
    var cat = it ? it.cat : PT_DEFAULT_CAT;
    if (n) n.value = it ? it.name : '';
    if (c) c.value = cat;
    if (b) b.value = (it && +it.bal) ? String(it.bal) : '';
    if (r) { r.value = it ? String(it.rate || ptDefRate(cat)) : ''; r.placeholder = String(ptDefRate(cat)); }
    if (e) e.value = it ? (it.exp || '') : '';
    var sb = $('hcPtSaveBtn'), cb = $('hcPtCancelBtn');
    if (sb) sb.textContent = it ? '💾 수정 저장' : '＋ 추가';
    if (cb) cb.hidden = !it;
  }
  function renderPoints() {
    if (!$('hcPtSummary')) return;
    var ptMeta = $('hcPtMeta');
    if (ptMeta) ptMeta.textContent = S.points.seed ? ('잠금해제 기록 · ' + (S.points.asof || '')) : '';
    var items = S.points.items || [], i;
    var total = 0, soon = 0;
    for (i = 0; i < items.length; i++) {
      total += ptVal(items[i]);
      var dd = ptDue(items[i]);
      if (dd.diff !== null && dd.diff >= 0 && dd.diff <= 90) soon++;
    }
    $('hcPtSummary').innerHTML =
      '<div><b>' + num(total) + '원</b><span>총 가치</span></div>' +
      '<div><b>' + items.length + '개</b><span>프로그램 수</span></div>' +
      '<div' + (soon ? ' class="warn"' : '') + '><b>' + soon + '개</b><span>곧 소멸 (90일)</span></div>';

    /* 분류 필터 */
    var catsEl = $('hcPtCats');
    if (catsEl) {
      var cnt = {}, fl = S.points.filter || 'all';
      cnt.all = items.length;
      for (i = 0; i < PT_CATS.length; i++) cnt[PT_CATS[i]] = 0;
      for (i = 0; i < items.length; i++) if (cnt[items[i].cat] != null) cnt[items[i].cat]++;
      var ch = '<button type="button" data-act="pt-filter" data-v="all" class="' + (fl === 'all' ? 'on' : '') + '">전체<span class="n">' + cnt.all + '</span></button>';
      for (i = 0; i < PT_CATS.length; i++) {
        var cn = PT_CATS[i];
        ch += '<button type="button" data-act="pt-filter" data-v="' + esc(cn) + '" class="' + (fl === cn ? 'on' : '') + '">' +
          PT_CAT_E[cn] + ' ' + esc(cn) + '<span class="n">' + cnt[cn] + '</span></button>';
      }
      catsEl.innerHTML = ch;
    }
    /* 정렬 */
    var sortEl = $('hcPtSort');
    if (sortEl) {
      var so = S.points.sort === 'value' ? 'value' : 'expiry';
      sortEl.innerHTML =
        '<button type="button" class="hc-btn sm ' + (so === 'expiry' ? 'primary' : 'ghost') + '" data-act="pt-sort" data-v="expiry">⏳ 소멸 임박순</button>' +
        '<button type="button" class="hc-btn sm ' + (so === 'value' ? 'primary' : 'ghost') + '" data-act="pt-sort" data-v="value">💰 가치순</button>';
    }
    /* 목록 */
    var listEl = $('hcPtList');
    if (!listEl) return;
    var list = [], flt = S.points.filter || 'all';
    for (i = 0; i < items.length; i++) if (flt === 'all' || items[i].cat === flt) list.push(items[i]);
    if (S.points.sort === 'value') {
      list.sort(function (a, b) { return ptVal(b) - ptVal(a); });
    } else {
      list.sort(function (a, b) {
        var da = ptDue(a).diff, db = ptDue(b).diff;
        if (da === null && db === null) return 0;
        if (da === null) return 1;
        if (db === null) return -1;
        return da - db;
      });
    }
    if (!list.length) {
      listEl.innerHTML = '<div class="hc-empty">' + (items.length ? '이 분류엔 아직 항목이 없어요.' : '아직 포인트 항목이 없어요.<br>아래에서 추가해 보세요') + '</div>';
      return;
    }
    var h = '';
    for (i = 0; i < list.length; i++) {
      var it = list[i], due = ptDue(it), val = ptVal(it);
      var cidx = PT_CATS.indexOf(it.cat) + 1;
      h += '<div class="hc-pt-item">' +
        '<div class="hc-pt-l1">' +
          '<b class="hc-pt-nm">' + esc(it.name) + '</b>' +
          (it.memo ? '<em class="hc-pt-memo">' + esc(it.memo) + '</em>' : '') +
          '<span class="hc-pt-cat c' + (cidx > 0 ? cidx : 1) + '">' + (PT_CAT_E[it.cat] || '🎫') + ' ' + esc(it.cat || '기타') + '</span>' +
          '<span class="hc-pt-due ' + due.cls + '">' + due.txt + '</span>' +
        '</div>' +
        '<div class="hc-pt-l2">' +
          '<span class="hc-pt-bal">' + num(+it.bal || 0) + ' ' + ptUnit(it.cat) + '</span>' +
          '<span class="hc-pt-rate">× ' + (+it.rate || 0) + '원</span>' +
          '<span class="hc-pt-won">' + num(val) + '원</span>' +
        '</div>' +
        '<div class="hc-pt-l3">' +
          '<span>' + (it.exp ? '소멸일 ' + esc(String(it.exp).replace(/-/g, '.')) : '소멸일 없음') + '</span>' +
          '<span class="act">' +
            '<button type="button" class="hc-pt-mini" data-act="pt-edit" data-id="' + esc(it.id) + '">✏️ 수정</button>' +
            '<button type="button" class="hc-pt-mini del" data-act="pt-del" data-id="' + esc(it.id) + '" aria-label="항목 지우기">✕</button>' +
          '</span>' +
        '</div></div>';
    }
    listEl.innerHTML = h;
  }
  function ptSaveItem() {
    var ni = $('hcPtName'), ci = $('hcPtCat'), bi = $('hcPtBal'), ri = $('hcPtRate'), ei = $('hcPtExp');
    var name = ((ni && ni.value) || '').replace(/^\s+|\s+$/g, '');
    if (!name) { toast('프로그램 이름을 적어 주세요'); if (ni) ni.focus(); return; }
    var cat = (ci && ci.value) || PT_DEFAULT_CAT;
    if (PT_CATS.indexOf(cat) < 0) cat = PT_DEFAULT_CAT;
    var bal = Math.max(0, finNum(bi && bi.value));
    var rate = finNum(ri && ri.value);
    if (!(rate > 0)) rate = ptDefRate(cat);
    var exp = (ei && ei.value) || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(exp)) exp = '';
    if (S.ptEdit) {
      var it = ptFind(S.ptEdit);
      if (it) { it.name = name; it.cat = cat; it.bal = bal; it.rate = rate; it.exp = exp; }
      S.ptEdit = '';
      toast('「' + name + '」 수정했어');
    } else {
      S.points.items.push({ id: uid(), name: name, cat: cat, bal: bal, rate: rate, exp: exp, memo: '' });
      S.points.filter = 'all';
      toast('「' + name + '」 추가했어 · 이 폰에만 저장');
    }
    ptSave(); ptFillForm(null); renderPoints();
  }
  function ptDel(id) {
    var it = ptFind(id);
    if (!it) return;
    if (!window.confirm('「' + it.name + '」 항목을 지울까요?')) return;
    S.points.items = (S.points.items || []).filter(function (x) { return x.id !== id; });
    if (S.ptEdit === id) { S.ptEdit = ''; ptFillForm(null); }
    ptSave(); renderPoints(); toast('지웠어');
  }

  /* ============================================================ 📅 월급날 현금흐름 달력 (v115)
     초희 요청(12/16): 이번 달(월 이동 가능) 달력에 수입(초록)·고정지출(빨강)을 날짜별 칩으로.
       · 요약 4칸: 수입 합계 · 지출 합계 · 남는 돈 · 잔고 최저점
       · 기초 잔액 입력 → 일별 누적 잔고, 주차별(1~5주차) 예상 잔고 막대 + 빠듯한 주 강조
       · 항목(날짜 1~31 · 이름 · 금액 · 수입/지출) 추가·수정·삭제, 매달 같은 날 반복으로 계산
     · 공개 저장소라 금액은 코드에 두지 않는다. 처음 기본 틀은 이름만, 금액은 모두 0.
     · 저장: hotcho_cashflow_v1 (이 폰) — hotcho_ 접두사라 ⚙️ 백업·기기 옮기기에도 함께 담긴다. */
  function cfYM() {
    var y = String(S.cashflow.ym || '');
    return /^\d{4}-\d{2}$/.test(y) ? y : finMonthKey();
  }
  function cfShift(ym, n) {
    var p = ym.split('-'), d = new Date(Date.UTC(+p[0], (+p[1]) - 1 + n, 1));
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1);
  }
  function cfLastDay(ym) {
    var p = ym.split('-');
    return new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate();
  }
  function cfFind(id) {
    var a = S.cashflow.items || [];
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function cfCompute(ym) {
    ym = ym || cfYM();
    var last = cfLastDay(ym), items = S.cashflow.items || [], i, d;
    var days = [];
    for (i = 0; i <= last; i++) days.push({ inc: 0, out: 0, list: [] });
    var inc = 0, out = 0;
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      d = Math.min(last, Math.max(1, Math.round(+it.day || 1)));
      var amt = +it.amt || 0;
      if (it.kind === 'in') { days[d].inc += amt; inc += amt; }
      else { days[d].out += amt; out += amt; }
      days[d].list.push(it);
    }
    var base = +S.cashflow.base || 0;
    var bal = base, min = base, minDay = 0;
    for (d = 1; d <= last; d++) {
      bal += days[d].inc - days[d].out;
      days[d].bal = bal;
      if (bal < min) { min = bal; minDay = d; }
    }
    var weeks = [];
    for (var w = 0; w < 5; w++) {
      var s = w * 7 + 1, e = Math.min(last, (w + 1) * 7);
      if (s > last) break;
      var wmin = Infinity, wminDay = s;
      for (d = s; d <= e; d++) if (days[d].bal < wmin) { wmin = days[d].bal; wminDay = d; }
      weeks.push({ w: w + 1, s: s, e: e, end: days[e].bal, min: wmin, minDay: wminDay });
    }
    var tightIdx = -1;
    for (i = 0; i < weeks.length; i++) {
      if (minDay >= weeks[i].s && minDay <= weeks[i].e) { tightIdx = i; break; }
    }
    if (minDay === 0 && weeks.length) tightIdx = 0;   /* 기초 잔액이 가장 낮으면 1주차 시작이 최저점 */
    return { ym: ym, last: last, days: days, inc: inc, out: out, net: inc - out, base: base, min: min, minDay: minDay, weeks: weeks, tightIdx: tightIdx };
  }
  function cfFillForm(it) {
    var d = $('hcCfDay'), n = $('hcCfName'), a = $('hcCfAmt'), k = $('hcCfKind');
    if (d) d.value = it ? String(it.day) : '';
    if (n) n.value = it ? it.name : '';
    if (a) a.value = (it && +it.amt) ? String(it.amt) : '';
    if (k) k.value = it ? (it.kind === 'in' ? 'in' : 'out') : 'out';
    var sb = $('hcCfSaveBtn'), cb = $('hcCfCancelBtn');
    if (sb) sb.textContent = it ? '💾 수정 저장' : '＋ 추가';
    if (cb) cb.hidden = !it;
  }
  function renderCfStats(ym) {
    var el = $('hcCfSummary'); if (!el) return;
    var c = cfCompute(ym);
    var netCls = c.net < 0 ? 'bad' : (c.net > 0 ? 'good' : '');
    var minCls = c.min < 0 ? 'bad' : '';
    var minDayTxt = c.minDay > 0 ? (+c.ym.slice(5)) + '/' + c.minDay : '시작';
    el.innerHTML =
      '<div><span>수입 합계</span><b class="good">+' + num(c.inc) + '원</b></div>' +
      '<div><span>지출 합계</span><b class="bad">-' + num(c.out) + '원</b></div>' +
      '<div><span>남는 돈</span><b class="' + netCls + '">' + (c.net > 0 ? '+' : '') + num(c.net) + '원</b></div>' +
      '<div><span>잔고 최저점 <em>' + minDayTxt + '</em></span><b class="' + minCls + '">' + num(c.min) + '원</b></div>';

    var wk = $('hcCfWeeks'), cap = $('hcCfWeekCap');
    if (wk) {
      var maxAbs = 0, i;
      for (i = 0; i < c.weeks.length; i++) maxAbs = Math.max(maxAbs, Math.abs(c.weeks[i].end), Math.abs(c.weeks[i].min));
      var h = '';
      for (i = 0; i < c.weeks.length; i++) {
        var W = c.weeks[i];
        var isTight = (i === c.tightIdx);
        var isBad = (W.min < 0);
        var cls = isBad ? 'bad' : (isTight ? 'warn' : '');
        var pct = maxAbs > 0 ? Math.max(2, Math.round(Math.abs(W.end) / maxAbs * 100)) : 0;
        h += '<div class="hc-cf-wk' + (isTight ? ' tight' : '') + (isBad ? ' bad' : '') + '">' +
          '<span class="lb">' + W.w + '주차' + (isTight ? '<em>⚠ 빠듯</em>' : (isBad ? '<em>⚠ 마이너스</em>' : '')) + '</span>' +
          '<div class="track"><i class="' + cls + '" style="width:' + pct + '%"></i></div>' +
          '<span class="v">' + (W.end > 0 ? '+' : '') + moneyShort(W.end) + '원</span>' +
          '</div>';
      }
      wk.innerHTML = h || '<div class="hc-empty">이 달에 표시할 주가 없어요</div>';
      if (cap) {
        cap.textContent = maxAbs === 0 ? '금액을 넣으면 주차별 잔고 막대가 그려져요' :
          '가장 낮은 날 ' + (c.minDay > 0 ? (+c.ym.slice(5)) + '/' + c.minDay : '시작') + ' · ' + num(c.min) +
          '원 — 노랑·빨강 막대는 돈이 가장 빠듯한 주예요';
      }
    }
  }
  function renderCfCal(ym) {
    var el = $('hcCfCal'); if (!el) return;
    var c = cfCompute(ym), today = kstToday();
    var p = ym.split('-'), first = new Date(Date.UTC(+p[0], (+p[1]) - 1, 1)).getUTCDay();
    var h = '', wd = ['일', '월', '화', '수', '목', '금', '토'], i, d, j;
    for (i = 0; i < 7; i++) h += '<div class="hc-cf-wd' + (i === 0 ? ' sun' : '') + '">' + wd[i] + '</div>';
    for (i = 0; i < first; i++) h += '<div class="hc-cf-day blank"></div>';
    for (d = 1; d <= c.last; d++) {
      var iso = ym + '-' + pad(d), chips = '';
      for (j = 0; j < c.days[d].list.length; j++) {
        var it = c.days[d].list[j], isIn = it.kind === 'in', amt = +it.amt || 0;
        chips += '<span class="hc-cf-chip ' + (isIn ? 'in' : 'out') + '">' + esc(it.name) +
          (amt ? ' ' + (isIn ? '+' : '−') + moneyShort(amt) : '') + '</span>';
      }
      h += '<div class="hc-cf-day' + (iso === today ? ' today' : '') + '">' +
        '<span class="dn">' + d + '</span>' + chips + '</div>';
    }
    el.innerHTML = h;
  }
  function renderCfList() {
    var el = $('hcCfList'); if (!el) return;
    var items = (S.cashflow.items || []).slice().sort(function (a, b) {
      if ((+a.day || 0) !== (+b.day || 0)) return (+a.day || 0) - (+b.day || 0);
      return a.kind === b.kind ? 0 : (a.kind === 'in' ? -1 : 1);
    });
    if (!items.length) {
      el.innerHTML = '<div class="hc-empty">수입·고정지출 항목이 없어요.<br>아래에서 추가해 보세요</div>';
      return;
    }
    var h = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i], isIn = it.kind === 'in';
      h += '<div class="hc-cf-row">' +
        '<span class="day">' + (+it.day || 1) + '일</span>' +
        '<span class="kind ' + (isIn ? 'in' : 'out') + '">' + (isIn ? '수입' : '지출') + '</span>' +
        '<span class="nm">' + esc(it.name) + '</span>' +
        '<span class="amt ' + (isIn ? 'in' : 'out') + '">' + (+it.amt ? (isIn ? '+' : '-') + num(+it.amt) : '—') + '</span>' +
        '<button type="button" class="hc-pt-mini" data-act="cf-edit" data-id="' + esc(it.id) + '" aria-label="수정">✏️</button>' +
        '<button type="button" class="hc-pt-mini del" data-act="cf-del" data-id="' + esc(it.id) + '" aria-label="항목 지우기">✕</button>' +
        '</div>';
    }
    el.innerHTML = h;
  }
  function renderCashflow() {
    if (!$('hcCfSummary')) return;
    var ym = cfYM();
    var ml = $('hcCfMonth'); if (ml) ml.textContent = finMonthName(ym) + (ym === finMonthKey() ? '' : ' · 이번 달로 ↺');
    var bi = $('hcCfBase');
    if (bi && document.activeElement !== bi) bi.value = (+S.cashflow.base) ? String(S.cashflow.base) : '';
    renderCfStats(ym); renderCfCal(ym); renderCfList();
    var meta = $('hcCfMeta'); if (meta) meta.textContent = ym === finMonthKey() ? '이번 달' : '다른 달 보기 중';
    var cfNote = $('hcCfNote'); if (cfNote) cfNote.textContent = S.cashflow.note || '';
  }
  function cfSaveItem() {
    var di = $('hcCfDay'), ni = $('hcCfName'), ai = $('hcCfAmt'), ki = $('hcCfKind');
    var day = Math.round(finNum(di && di.value));
    var name = ((ni && ni.value) || '').replace(/^\s+|\s+$/g, '');
    var amt = Math.max(0, Math.round(finNum(ai && ai.value)));
    var kind = (ki && ki.value) === 'in' ? 'in' : 'out';
    if (!name) { toast('이름을 적어 주세요 (예: 월급, 카드값)'); if (ni) ni.focus(); return; }
    if (!(day >= 1 && day <= 31) || day !== Math.round(day)) { toast('날짜는 1~31 사이로 적어 주세요'); if (di) di.focus(); return; }
    if (S.cfEdit) {
      var it = cfFind(S.cfEdit);
      if (it) { it.day = day; it.name = name; it.amt = amt; it.kind = kind; }
      S.cfEdit = '';
      toast('「' + name + '」 수정했어');
    } else {
      S.cashflow.items.push({ id: uid(), day: day, name: name, amt: amt, kind: kind });
      toast('「' + name + '」 추가했어 · 이 폰에만 저장');
    }
    cfSave(); cfFillForm(null); renderCashflow();
  }
  function cfDel(id) {
    var it = cfFind(id);
    if (!it) return;
    if (!window.confirm('「' + it.name + '」 항목을 지울까요?')) return;
    S.cashflow.items = (S.cashflow.items || []).filter(function (x) { return x.id !== id; });
    if (S.cfEdit === id) { S.cfEdit = ''; cfFillForm(null); }
    cfSave(); renderCashflow(); toast('지웠어');
  }

  /* ============================================================ 📊 순자산 계산기 (v115)
     초희 요청(12/16): 자산 칸 · 부채 칸에 금액을 넣으면 맨 위에 내 순자산을 크게,
       지난달 대비 변화(▲▼ 금액·%)와 최근 6개월 추이 선 그래프(SVG)를 그린다.
       · 이번 달 스냅샷 저장 → 월별 기록(localStorage)에 누적
       · 이전 달 스냅샷도 직접 편집 가능 · 지난 달 기록 추가 가능
     · 공개 저장소라 금액은 코드에 두지 않는다. 처음 기본 틀은 이름만, 금액은 모두 0.
     · 저장: hotcho_networth_v1 (이 폰) — hotcho_ 접두사라 ⚙️ 백업·기기 옮기기에도 함께 담긴다. */
  function nwTotals() {
    var a = 0, d = 0, i, arr = S.networth.assets || [], arr2 = S.networth.debts || [];
    for (i = 0; i < arr.length; i++) a += +arr[i].amt || 0;
    for (i = 0; i < arr2.length; i++) d += +arr2[i].amt || 0;
    return { a: a, d: d, n: a - d };
  }
  function nwMonths(n) {
    var cur = finMonthKey(), p = cur.split('-'), out = [];
    for (var i = n - 1; i >= 0; i--) {
      var dt = new Date(Date.UTC(+p[0], (+p[1]) - 1 - i, 1));
      out.push(dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1));
    }
    return out;
  }
  function nwMonthLabel(ym) { var p = String(ym).split('-'); return p[0] + '.' + p[1]; }
  function nwAxisLabel(v) {
    v = Math.round(v || 0);
    if (v === 0) return '0';
    if (Math.abs(v) >= 100000000) return (v / 100000000).toFixed(1).replace(/\.0$/, '') + '억';
    if (Math.abs(v) >= 10000) return num(Math.round(v / 10000)) + '만';
    return num(v);
  }
  function nwGraphSvg() {
    var months = nwMonths(6), cur = finMonthKey(), vals = [], i;
    var t = nwTotals(), hasSnap = false;
    for (i = 0; i < months.length; i++) {
      var ym = months[i];
      if (ym === cur) vals.push(t.n);
      else {
        var s = S.networth.snaps[ym];
        if (s && typeof s.n === 'number' && isFinite(s.n)) { vals.push(s.n); hasSnap = true; }
        else vals.push(null);
      }
    }
    if (!hasSnap && t.a === 0 && t.d === 0) {
      return '<div class="hc-empty">스냅샷을 저장하거나 금액을 넣으면<br>최근 6개월 추이 선 그래프가 그려져요</div>';
    }
    var pts = [];
    for (i = 0; i < vals.length; i++) if (vals[i] !== null) pts.push({ i: i, v: vals[i] });
    if (!pts.length) return '';
    var W = 340, H = 176, padL = 44, padR = 14, padT = 18, padB = 26;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var vmin = pts[0].v, vmax = pts[0].v;
    for (i = 1; i < pts.length; i++) { vmin = Math.min(vmin, pts[i].v); vmax = Math.max(vmax, pts[i].v); }
    var lo, hi, span = vmax - vmin;
    if (vmin === vmax) {
      var pd = Math.max(Math.abs(vmin) * 0.1, 1);
      lo = vmin - pd; hi = vmax + pd;
      if (vmin > 0 && lo < 0) lo = 0;
    } else if (vmin > 0) {
      /* 전부 +면 0을 넣지 않고 추이 변화가 잘 보이게 */
      lo = Math.max(0, vmin - span * 0.2); hi = vmax + span * 0.18;
    } else if (vmax < 0) {
      hi = Math.min(0, vmax + span * 0.2); lo = vmin - span * 0.18;
    } else {
      lo = vmin - span * 0.18; hi = vmax + span * 0.18;
    }
    var xs = function (idx) { return padL + (plotW * idx) / 5; };
    var y = function (v) { return padT + plotH - ((v - lo) / (hi - lo)) * plotH; };
    var s = '<svg class="hc-chart-svg hc-nw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="최근 6개월 순자산 추이 선 그래프">';
    var gv = [hi, (hi + lo) / 2, lo];
    for (var g = 0; g < 3; g++) {
      var gy = y(gv[g]).toFixed(1);
      s += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="rgba(255,255,255,' + (g === 2 ? '.18' : '.08') + ')" stroke-width=".8"/>';
      s += '<text x="' + (padL - 4) + '" y="' + (+gy + 2.2) + '" font-size="5.6" fill="#8f85bd" text-anchor="end">' + esc(nwAxisLabel(gv[g])) + '</text>';
    }
    if (lo < 0 && hi > 0) {
      var zy = y(0).toFixed(1);
      s += '<line x1="' + padL + '" y1="' + zy + '" x2="' + (W - padR) + '" y2="' + zy + '" stroke="rgba(251,113,133,.45)" stroke-width=".8" stroke-dasharray="2 2"/>';
    }
    /* 선 — 기록이 붙어 있는 달끼리만 이어 그린다 */
    var segs = [], seg = [];
    for (i = 0; i < vals.length; i++) {
      if (vals[i] === null) { if (seg.length) { segs.push(seg); seg = []; } }
      else seg.push({ i: i, v: vals[i] });
    }
    if (seg.length) segs.push(seg);
    for (var si = 0; si < segs.length; si++) {
      if (segs[si].length < 2) continue;
      var dstr = '';
      for (var pi = 0; pi < segs[si].length; pi++) {
        dstr += (pi ? ' L' : 'M') + xs(segs[si][pi].i).toFixed(1) + ' ' + y(segs[si][pi].v).toFixed(1);
      }
      s += '<path d="' + dstr + '" fill="none" stroke="#c4b5fd" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    for (i = 0; i < pts.length; i++) {
      var p0 = pts[i], cx = xs(p0.i), cy = y(p0.v), isCur = (p0.i === 5);
      s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (isCur ? 4 : 3) + '" fill="' + (isCur ? '#f472b6' : '#a78bfa') + '" stroke="#160f2b" stroke-width="1"/>';
      var ly = cy - 6; if (ly < padT - 2) ly = cy + 10;
      s += '<text x="' + cx.toFixed(1) + '" y="' + ly.toFixed(1) + '" font-size="5.8" font-weight="700" fill="' + (isCur ? '#fbcfe8' : '#ddd6fe') + '" text-anchor="middle" stroke="#160f2b" stroke-width="1.6" paint-order="stroke">' + esc(nwAxisLabel(p0.v)) + '</text>';
    }
    for (i = 0; i < 6; i++) {
      var isLast = (i === 5);
      s += '<text x="' + (isLast ? (W - 4) : xs(i).toFixed(1)) + '" y="' + (padT + plotH + 15) + '" font-size="6" fill="' + (isLast ? '#fbcfe8' : '#8f85bd') + '" text-anchor="' + (isLast ? 'end' : 'middle') + '">' + (isLast ? '이번 달' : (+months[i].slice(5)) + '월') + '</text>';
    }
    s += '</svg>';
    return s;
  }
  function renderNwSummary() {
    var el = $('hcNwSummary'); if (!el) return;
    var t = nwTotals();
    var curYm = finMonthKey(), prevYm = cfShift(curYm, -1);
    var prev = S.networth.snaps[prevYm];
    var chg = '', cls = 'none';
    if (prev && typeof prev.n === 'number' && isFinite(prev.n)) {
      var dv = t.n - prev.n;
      var pct = prev.n !== 0 ? (dv / Math.abs(prev.n) * 100) : null;
      cls = dv > 0 ? 'up' : (dv < 0 ? 'down' : 'none');
      chg = (dv > 0 ? '▲ +' : (dv < 0 ? '▼ ' : '－ ')) + num(dv) + '원' +
        (pct !== null ? ' (' + (dv > 0 ? '+' : '') + pct.toFixed(1) + '%)' : '') + ' <em>지난달 대비</em>';
    } else {
      chg = '<em>지난달 스냅샷이 없어요 — 이번 달을 저장하면 다음 달부터 비교돼요</em>';
    }
    el.innerHTML = '<div class="hc-nw-hero">' +
      '<div class="hc-nw-label">내 순자산</div>' +
      '<div class="hc-nw-big' + (t.n < 0 ? ' neg' : '') + '">' + num(t.n) + '<small>원</small></div>' +
      '<div class="hc-nw-chg ' + cls + '">' + chg + '</div></div>' +
      '<div class="hc-nw-mini">' +
      '<div><span>💚 총 자산</span><b>' + num(t.a) + '원</b></div>' +
      '<div><span>❤️ 총 부채</span><b>' + num(t.d) + '원</b></div></div>';
  }
  function renderNwCols() {
    var el = $('hcNwCols'); if (!el) return;
    var t = nwTotals();
    function col(side, title, cls, list, total) {
      var h = '<div class="hc-nw-col ' + cls + '"><h4><span>' + title + '</span>' +
        '<b class="hc-nw-tot" id="hcNwTot' + (side === 'a' ? 'A' : 'D') + '">' + num(total) + '원</b></h4>';
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        h += '<div class="hc-nw-row">' +
          '<div class="hc-nw-h"><span>' + esc(it.name) + '</span>' +
          '<button type="button" class="hc-nw-del" data-act="nw-del" data-side="' + side + '" data-id="' + esc(it.id) + '" aria-label="항목 지우기">✕</button></div>' +
          '<input class="hc-input hc-nw-in" type="number" inputmode="numeric" min="0" placeholder="0" data-nw-side="' + side + '" data-nw-id="' + esc(it.id) + '" value="' + (+it.amt ? esc(String(it.amt)) : '') + '">' +
          '</div>';
      }
      h += '<div class="hc-nw-addrow"><input class="hc-input" id="hcNwAdd' + (side === 'a' ? 'A' : 'D') + '" placeholder="＋ 항목 (예: 예금)" autocomplete="off">' +
        '<button type="button" class="hc-btn sm" data-act="nw-add" data-side="' + side + '">추가</button></div></div>';
      return h;
    }
    el.innerHTML = col('a', '💚 자산', 'asset', S.networth.assets || [], t.a) +
      col('d', '❤️ 부채 (빚)', 'debt', S.networth.debts || [], t.d);
  }
  function renderNwSnaps() {
    var el = $('hcNwSnaps'); if (!el) return;
    var keys = Object.keys(S.networth.snaps || {}).sort().reverse();
    if (!keys.length) {
      el.innerHTML = '<div class="hc-empty">아직 저장한 달별 기록이 없어요.<br>[💾 이번 달 스냅샷 저장]을 누르거나 아래에서 지난 달을 추가해 보세요</div>';
      return;
    }
    var h = '', cur = finMonthKey();
    for (var i = 0; i < keys.length; i++) {
      var mk = keys[i], s = S.networth.snaps[mk] || {};
      var a = +s.a || 0, d = +s.d || 0, n = (typeof s.n === 'number' ? s.n : (a - d));
      h += '<div class="hc-nw-snap' + (mk === cur ? ' cur' : '') + '">' +
        '<div class="hc-nw-snap-h"><b>' + esc(nwMonthLabel(mk)) + (mk === cur ? ' <em>이번 달</em>' : '') + '</b>' +
        '<span class="net" data-nw-snet="' + esc(mk) + '">' + num(n) + '원</span>' +
        '<button type="button" class="hc-nw-del" data-act="nw-snap-del" data-mk="' + esc(mk) + '" aria-label="이 달 기록 지우기">✕</button></div>' +
        '<div class="hc-nw-snap-in">' +
          '<label>자산 <input class="hc-input" type="number" inputmode="numeric" min="0" placeholder="0" data-nw-snap="' + esc(mk) + '" data-nw-field="a" value="' + (a ? esc(String(a)) : '') + '"></label>' +
          '<label>부채 <input class="hc-input" type="number" inputmode="numeric" min="0" placeholder="0" data-nw-snap="' + esc(mk) + '" data-nw-field="d" value="' + (d ? esc(String(d)) : '') + '"></label>' +
        '</div></div>';
    }
    el.innerHTML = h;
  }
  function renderNetworth() {
    if (!$('hcNwSummary')) return;
    var nwMeta = $('hcNwMeta');
    if (nwMeta) nwMeta.textContent = S.networth.seed ? ('잠금해제 기록 · ' + (S.networth.asof || '')) : '';
    renderNwSummary();
    var g = $('hcNwGraph'); if (g) g.innerHTML = nwGraphSvg();
    renderNwCols();
    renderNwSnaps();
    var am = $('hcNwAddMonth');
    if (am && !am.value) am.value = cfShift(finMonthKey(), -1);
    var snn = $('hcNwSnapNote'); if (snn) snn.textContent = S.networth.snapsNote || '';
  }
  function nwStatsLive() {
    var t = nwTotals();
    var ta = $('hcNwTotA'), td = $('hcNwTotD');
    if (ta) ta.textContent = num(t.a) + '원';
    if (td) td.textContent = num(t.d) + '원';
    renderNwSummary();
    var g = $('hcNwGraph'); if (g) g.innerHTML = nwGraphSvg();
  }
  function nwSaveSnap() {
    var t = nwTotals(), cur = finMonthKey();
    if (!S.networth.snaps) S.networth.snaps = {};
    S.networth.snaps[cur] = { a: t.a, d: t.d, n: t.n, at: Date.now() };
    nwSave(); renderNwSnaps(); nwStatsLive();
    toast(finMonthName(cur) + ' 스냅샷 저장 · 순자산 ' + num(t.n) + '원');
  }
  function nwAddItem(side) {
    side = side === 'd' ? 'd' : 'a';
    var inp = $('hcNwAdd' + (side === 'a' ? 'A' : 'D'));
    var name = ((inp && inp.value) || '').replace(/^\s+|\s+$/g, '');
    if (!name) { toast('추가할 항목 이름을 적어 주세요'); if (inp) inp.focus(); return; }
    (side === 'a' ? S.networth.assets : S.networth.debts).push({ id: uid(), name: name, amt: 0 });
    nwSave(); renderNetworth(); toast('「' + name + '」 추가했어');
  }
  function nwDelItem(side, id) {
    side = side === 'd' ? 'd' : 'a';
    var list = side === 'a' ? (S.networth.assets || []) : (S.networth.debts || []), hit = null, i;
    for (i = 0; i < list.length; i++) if (list[i].id === id) hit = list[i];
    if (!hit) return;
    if (!window.confirm('「' + hit.name + '」 항목을 지울까요?')) return;
    var next = list.filter(function (x) { return x.id !== id; });
    if (side === 'a') S.networth.assets = next; else S.networth.debts = next;
    nwSave(); renderNetworth(); toast('지웠어');
  }
  function nwDelSnap(mk) {
    if (!mk || !S.networth.snaps || !S.networth.snaps[mk]) return;
    if (!window.confirm(nwMonthLabel(mk) + ' 스냅샷을 지울까요?')) return;
    delete S.networth.snaps[mk];
    nwSave(); renderNetworth(); toast('그 달 기록 지웠어');
  }
  function nwAddMonth() {
    var ami = $('hcNwAddMonth'), v = (ami && ami.value) || '';
    if (!/^\d{4}-\d{2}$/.test(v)) { toast('연월을 골라 주세요'); if (ami) ami.focus(); return; }
    if (S.networth.snaps[v]) { toast(nwMonthLabel(v) + ' 기록은 이미 있어요 — 아래에서 고치면 돼'); return; }
    S.networth.snaps[v] = { a: 0, d: 0, n: 0, at: Date.now() };
    nwSave(); renderNwSnaps(); toast(nwMonthLabel(v) + ' 기록 칸을 추가했어 · 자산·부채를 적어 주세요');
  }

  /* ============================================================ 🔐 암호문 → 재정 3종 도구 실제 기록 (v116)
     finance_charts.enc.json(payload.fin_points · fin_cashflow · fin_networth) 안의
     실제 기록을 잠금 해제했을 때 이 폰의 도구 저장소(localStorage)로 옮긴다.
       · 처음에는 기본 틀(이름만 있고 금액·잔액 전부 0)이라 비어 있으면 자동으로 한 번 채운다.
       · 이미 한 번 채웠거나 초희가 직접 고친 숫자가 있으면 자동으로 덮지 않는다.
       · 각 카드의 「🔄 내 최신 기록 다시 불러오기」로 언제든 최신 암호문 기록으로 다시 채운다.
       · 공개 저장소의 코드에는 금액이 없다 — 복호화된 메모리 값에서만 채운다. */
  function finSeedKey(d) { return String((d && d.updated) || '') + '|' + String((d && d.v) || ''); }
  function ptBlank() {
    var a = S.points.items || [], i;
    for (i = 0; i < a.length; i++) if (+a[i].bal) return false;
    return true;
  }
  function cfBlank() {
    if (+S.cashflow.base) return false;
    var a = S.cashflow.items || [], i;
    for (i = 0; i < a.length; i++) if (+a[i].amt) return false;
    return true;
  }
  function nwBlank() {
    var a = S.networth.assets || [], b = S.networth.debts || [], i;
    for (i = 0; i < a.length; i++) if (+a[i].amt) return false;
    for (i = 0; i < b.length; i++) if (+b[i].amt) return false;
    if (S.networth.snaps && Object.keys(S.networth.snaps).length) return false;
    return true;
  }
  function ptApplySeed(p) {
    if (!p || !Array.isArray(p.items) || !p.items.length) return false;
    var out = [];
    for (var i = 0; i < p.items.length; i++) {
      var it = p.items[i];
      var cat = PT_CATS.indexOf(it.cat) >= 0 ? it.cat : PT_DEFAULT_CAT;
      out.push({ id: uid(), name: it.name, cat: cat, bal: +it.bal || 0,
        rate: +it.rate || ptDefRate(cat), exp: it.exp || '', memo: it.memo || '' });
    }
    S.points.items = out;
    S.points.filter = 'all';
    S.points.seed = finSeedKey(CHART_DATA);
    S.points.asof = p.asof || '';
    ptSave(); renderPoints();
    return true;
  }
  function cfApplySeed(c) {
    if (!c || !Array.isArray(c.items) || !c.items.length) return false;
    var out = [];
    for (var i = 0; i < c.items.length; i++) {
      var it = c.items[i];
      out.push({ id: uid(), day: Math.min(31, Math.max(1, Math.round(+it.day || 1))), name: it.name,
        amt: Math.max(0, Math.round(+it.amt || 0)), kind: it.kind === 'in' ? 'in' : 'out' });
    }
    S.cashflow.base = Math.max(0, Math.round(+c.base || 0));
    S.cashflow.items = out;
    S.cashflow.note = c.note || '';
    S.cashflow.seed = finSeedKey(CHART_DATA);
    S.cashflow.asof = c.asof || '';
    cfSave(); renderCashflow();
    return true;
  }
  function nwApplySeed(n) {
    if (!n || !Array.isArray(n.assets) || !n.assets.length) return false;
    var i, outA = [], outD = [];
    for (i = 0; i < n.assets.length; i++) outA.push({ id: uid(), name: n.assets[i].name, amt: Math.max(0, Math.round(+n.assets[i].amt || 0)) });
    var dd = n.debts || [];
    for (i = 0; i < dd.length; i++) outD.push({ id: uid(), name: dd[i].name, amt: Math.max(0, Math.round(+dd[i].amt || 0)) });
    S.networth.assets = outA; S.networth.debts = outD;
    S.networth.snaps = {};
    if (n.snaps && typeof n.snaps === 'object') {
      Object.keys(n.snaps).forEach(function (mk) {
        if (!/^\d{4}-\d{2}$/.test(mk)) return;
        var s = n.snaps[mk] || {};
        var a = +s.a || 0, d = +s.d || 0;
        S.networth.snaps[mk] = { a: a, d: d, n: a - d, at: Date.now() };
      });
    }
    S.networth.snapsNote = n.snaps_note || '';
    S.networth.seed = finSeedKey(CHART_DATA);
    S.networth.asof = n.asof || '';
    nwSave(); renderNetworth();
    return true;
  }
  /* 잠금 해제 직후 — 아직 시드 전이고 기본 틀(0)일 때만 자동으로 채운다 */
  function finSeedAuto(d) {
    if (!d) return 0;
    var n = 0;
    if (d.fin_points && !S.points.seed && ptBlank() && ptApplySeed(d.fin_points)) n++;
    if (d.fin_cashflow && !S.cashflow.seed && cfBlank() && cfApplySeed(d.fin_cashflow)) n++;
    if (d.fin_networth && !S.networth.seed && nwBlank() && nwApplySeed(d.fin_networth)) n++;
    return n;
  }
  /* 「🔄 내 최신 기록 다시 불러오기」 — 잠금 해제된 상태에서만, 확인 후 덮어쓴다 */
  function finReseed(kind) {
    if (!CHART_DATA) CHART_DATA = finChartLoad();
    if (!CHART_DATA) {
      toast('🔒 먼저 위의 「📊 내 가계부 그래프」를 비밀번호로 열어줘');
      var box = $('hcFinChartBody');
      if (box && box.scrollIntoView) { try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
      return;
    }
    var field = 'fin_' + kind;
    var name = kind === 'points' ? '포인트·마일리지' : (kind === 'cashflow' ? '현금흐름 달력' : '순자산 계산기');
    var src = CHART_DATA[field];
    if (!src) { toast('암호문에 ' + name + ' 기록이 없어 — 새 암호문을 받은 뒤 다시 불러와줘'); return; }
    if (!window.confirm('이 폰에 적어 둔 ' + name + ' 기록을 암호문의 최신 기록(' + ((CHART_DATA.updated || '').replace(/-/g, '.')) + ')으로 바꿀까? 지금 고친 숫자는 덮어써져.')) return;
    var ok = kind === 'points' ? ptApplySeed(src) : (kind === 'cashflow' ? cfApplySeed(src) : nwApplySeed(src));
    if (ok) toast('🔄 ' + name + '을(를) 최신 기록으로 다시 채웠어');
  }

  /* ============================================================ 📰 매경·한경 신문보기 (v89)
     초희 요청(12/9): 💰 재정 탭에 「📰 매일경제 · 한국경제 신문보기」.
       · 최근 3일 지면 — 매경 1·2면 / 한경 A1·A2면 제목·부제·원문 링크
       · 기사마다 읽음 체크(날짜별 3/14 같은 진행률) · 날짜별 한 줄 메모 — 이 폰에만 저장
       · 실시간 경제 헤드라인(매경·한경 경제 RSS) + 각 사 지면·섹션 직행 링크
     데이터: economy_papers.json — scripts/update_economy_papers.py 가 매일 아침 갱신. */
  var PAPER_SRC = './economy_papers.json';
  var PAPER_BUSY = false;

  function paperFetch() {
    if (PAPER_BUSY) return;
    PAPER_BUSY = true;
    var el = $('hcPaperBody');
    if (el && !S.paperData) el.innerHTML = '<div class="hc-empty">신문 지면을 받아 오는 중…</div>';
    fetch(PAPER_SRC + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { S.paperData = d; PAPER_BUSY = false; renderPaper(); })
      .catch(function () {
        PAPER_BUSY = false;
        var box = $('hcPaperBody');
        if (!box) return;
        box.innerHTML = '<div class="hc-empty">신문 데이터를 못 받았어요.<br>인터넷을 확인하고 다시 눌러 주세요.</div>' +
          '<div class="hc-row"><button type="button" class="hc-btn primary" data-act="paper-reload">↻ 다시 받기</button></div>';
      });
  }

  function paperSelDay(d) {
    if (S.paper.day) return S.paper.day;
    return (d && d.days && d.days[0]) ? d.days[0].date : '';
  }

  function paperDayObj(d) {
    d = d || S.paperData;
    if (!d || !d.days || !d.days.length) return null;
    var sel = paperSelDay(d), hit = null;
    for (var i = 0; i < d.days.length; i++) if (d.days[i].date === sel) hit = d.days[i];
    if (!hit) { hit = d.days[0]; S.paper.day = hit.date; }
    return hit;
  }

  function paperKey(a) { return (a && a.u) ? a.u : ''; }

  function paperDayCount(day) {
    var n = 0, done = 0, ps = (day && day.papers) || [];
    for (var i = 0; i < ps.length; i++) {
      var pgs = ps[i].pages || [];
      for (var j = 0; j < pgs.length; j++) {
        var as = pgs[j].arts || [];
        for (var k = 0; k < as.length; k++) {
          n++;
          if (S.paper.checks[paperKey(as[k])]) done++;
        }
      }
    }
    return { n: n, done: done };
  }

  function paperTabsHtml(d) {
    var h = '<div class="hc-seg hc-paper-tabs">', today = kstToday(), sel = paperSelDay(d);
    for (var i = 0; i < d.days.length; i++) {
      var day = d.days[i];
      h += '<button type="button" data-paper-day="' + esc(day.date) + '"' + (day.date === sel ? ' class="on"' : '') + '>' +
        esc(day.label) + (day.date === today ? '<span class="n">오늘</span>' : '') + '</button>';
    }
    return h + '</div>';
  }

  function paperArtHtml(a) {
    var key = paperKey(a), on = !!S.paper.checks[key];
    var h = '<div class="hc-paper-art' + (on ? ' on' : '') + '">' +
      '<label class="hc-paper-lb"><input type="checkbox" data-paper-chk="' + esc(key) + '"' + (on ? ' checked' : '') +
      ' aria-label="읽음 표시"><span class="t">' + esc(a.t) + '</span></label>';
    if (a.d && a.d.length) h += '<p class="d">' + esc(a.d.join(' · ')) + '</p>';
    if (a.s) h += '<p class="d sum">' + esc(a.s) + '</p>';
    var u = a.u2 || a.u;
    if (u) h += '<a class="go" href="' + esc(u) + '" target="_blank" rel="noopener">기사 보기 ↗</a>';
    return h + '</div>';
  }

  function paperBlockHtml(p) {
    var h = '<div class="hc-paper-p"><div class="hc-paper-ph"><b>' + esc(p.name) + '</b>' +
      (p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">지면 보기 ↗</a>' : '') + '</div>';
    if (p.missing || !(p.pages || []).length) {
      return h + '<div class="hc-paper-miss">이 날 지면 정보를 확인하지 못했어 — 위 ‘지면 보기’에서 직접 확인해 줘</div></div>';
    }
    h += paperStripHtml(p);
    var pgs = p.pages || [];
    for (var i = 0; i < pgs.length; i++) {
      h += '<div class="hc-paper-pg">' + esc(pgs[i].page) + '면' +
        (pgs[i].sec ? ' <em>' + esc(pgs[i].sec) + '</em>' : '') + '</div>';
      var as = pgs[i].arts || [];
      for (var j = 0; j < as.length; j++) h += paperArtHtml(as[j]);
    }
    if (p.stale) h += '<p class="hc-note" style="margin:6px 2px 0">오늘 새로 받지 못해 지난번 수집분을 보여 줘요</p>';
    return h + '</div>';
  }

  /* 📄 지면 크게 보기 (v93) — 카드의 지면 썸네일을 누르면 화면 가득 지면 이미지.
     확대는 핀치 대신 －/＋ 버튼(모든 브라우저에서 똑같이 동작), ‹ › 로 같은 신문 1면↔2면 이동.
     상태는 저장하지 않는다(이 화면에서만) — 새로고침하면 그냥 닫힌다. */
  var PV = null;
  var PV_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5];

  function paperStripHtml(p) {
    var pgs = p.pages || [], h = '', any = false, i, pg;
    for (i = 0; i < pgs.length; i++) {
      if (pgs[i].img && (pgs[i].page === 1 || pgs[i].page === 2)) any = true;
    }
    if (!any) return '';
    h = '<div class="hc-paper-strip">';
    for (i = 0; i < pgs.length; i++) {
      pg = pgs[i];
      if (pg.page !== 1 && pg.page !== 2) continue;
      if (pg.img) {
        h += '<button type="button" class="hc-paper-thumb" data-pv-paper="' + esc(p.id) + '" data-pv-page="' + esc(pg.page) + '"' +
          ' aria-label="' + esc(p.name + ' ' + pg.page + '면 지면 크게 보기') + '">' +
          '<img src="' + esc(pg.thumb || pg.img) + '" alt="' + esc(p.name + ' ' + pg.page + '면 지면') + '"' +
          (pg.iw && pg.ih ? ' width="' + pg.iw + '" height="' + pg.ih + '"' : '') +
          ' loading="lazy" decoding="async">' +
          '<span><b>📄 ' + esc(pg.page) + '면</b><em>' + esc(pg.sec || '지면') + '</em></span>' +
          '<i class="zin">⤢</i></button>';
      } else {
        h += '<div class="hc-paper-thumb none"><span><b>📄 ' + esc(pg.page) + '면</b><em>지면 이미지 없음</em></span></div>';
      }
    }
    return h + '</div>';
  }

  function paperViewHit() {
    if (!PV) return null;
    var day = paperDayObj();
    if (!day) return null;
    var ps = day.papers || [], p = null, pg = null, i, j;
    for (i = 0; i < ps.length; i++) if (ps[i].id === PV.pid) p = ps[i];
    if (!p) return null;
    var pgs = p.pages || [];
    for (j = 0; j < pgs.length; j++) if (pgs[j].page === PV.page) pg = pgs[j];
    if (!pg || !pg.img) return null;
    return { day: day, paper: p, pg: pg };
  }

  function paperViewPages() {
    var hit = paperViewHit(), out = [], i;
    if (!hit) return out;
    var pgs = hit.paper.pages || [];
    for (i = 0; i < pgs.length; i++) if (pgs[i].img) out.push(pgs[i].page);
    return out;
  }

  function paperViewClose() {
    PV = null;
    var box = $('hcPaperViewer');
    if (box) { box.className = 'hc-pv'; box.innerHTML = ''; }
    if (document.body) document.body.classList.remove('hc-pv-lock');
  }

  function paperViewOpen(pid, page) {
    PV = { pid: pid, page: Number(page) || 1, step: 0 };
    if (!paperViewHit()) { PV = null; return; }
    paperViewRender();
    if (document.body) document.body.classList.add('hc-pv-lock');
  }

  function paperViewStep(dir) {
    if (!PV) return;
    var n = PV.step + dir;
    if (n < 0) n = 0;
    if (n > PV_STEPS.length - 1) n = PV_STEPS.length - 1;
    if (n === PV.step) return;
    PV.keep = paperScrollRatio();
    PV.step = n;
    paperViewRender();
  }

  /* 확대·축소할 때 보던 자리를 잃지 않게 — 지금 스크롤 위치를 비율로 기억 */
  function paperScrollRatio() {
    var sc = $('hcPvScroll');
    if (!sc) return null;
    var h = sc.scrollHeight - sc.clientHeight, w = sc.scrollWidth - sc.clientWidth;
    return { y: h > 0 ? sc.scrollTop / h : 0, x: w > 0 ? sc.scrollLeft / w : 0 };
  }

  function paperViewFlip(dir) {
    if (!PV) return;
    var pages = paperViewPages(), idx = pages.indexOf(PV.page), n = pages[idx + dir];
    if (n == null) return;
    PV.page = n; PV.step = 0; PV.keep = null;
    paperViewRender();
  }

  function paperViewRender() {
    var hit = paperViewHit();
    if (!hit) { paperViewClose(); return; }
    var box = $('hcPaperViewer');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hcPaperViewer';
      box.className = 'hc-pv';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target.closest('[data-pv]') : null;
        if (!t) return;
        var act = t.getAttribute('data-pv');
        if (act === 'close') { paperViewClose(); return; }
        if (act === 'in') { paperViewStep(1); return; }
        if (act === 'out') { paperViewStep(-1); return; }
        if (act === 'fit') { PV.keep = paperScrollRatio(); PV.step = 0; paperViewRender(); return; }
        if (act === 'flip') { paperViewFlip(Number(t.getAttribute('data-pv-dir')) || 0); return; }
      });
      box.addEventListener('click', function (e) {
        if (e.target && e.target.id === 'hcPvImg') {
          /* 지면을 한 번 톡 치면 폭 맞춤 ↔ 2배 */
          PV.step = PV.step ? 0 : 2;
          PV.keep = paperScrollRatio();
          paperViewRender();
        }
      });
    }
    box.className = 'hc-pv on';
    var p = hit.paper, pg = hit.pg, day = hit.day;
    var pages = paperViewPages(), idx = pages.indexOf(pg.page);
    var prev = idx > 0 ? pages[idx - 1] : 0;
    var next = (idx > -1 && idx < pages.length - 1) ? pages[idx + 1] : 0;
    var scale = PV_STEPS[PV.step] || 1;
    var h = '<div class="hc-pv-top">' +
      '<div class="t"><b>' + esc(p.name) + '</b> <span>' + esc(day.label) + ' · ' + esc(pg.page) + '면' +
      (pg.sec ? ' <em>' + esc(pg.sec) + '</em>' : '') + '</span></div>' +
      '<button type="button" class="x" data-pv="close" aria-label="닫기">✕</button></div>' +
      '<div class="hc-pv-bar">' +
      '<button type="button" class="hc-btn ghost sm" data-pv="flip" data-pv-dir="-1"' + (prev ? '' : ' disabled') + '>‹ ' + (prev ? esc(prev) + '면' : '이전') + '</button>' +
      '<button type="button" class="hc-btn ghost sm zbtn" data-pv="out" aria-label="축소"' + (PV.step ? '' : ' disabled') + '>－</button>' +
      '<button type="button" class="hc-btn ghost sm zfit" data-pv="fit">' + Math.round(scale * 100) + '%</button>' +
      '<button type="button" class="hc-btn ghost sm zbtn" data-pv="in" aria-label="확대"' + (PV.step < PV_STEPS.length - 1 ? '' : ' disabled') + '>＋</button>' +
      '<button type="button" class="hc-btn ghost sm" data-pv="flip" data-pv-dir="1"' + (next ? '' : ' disabled') + '>' + (next ? esc(next) + '면' : '다음') + ' ›</button></div>' +
      '<div class="hc-pv-scroll" id="hcPvScroll">' +
      '<img class="hc-pv-img" id="hcPvImg" src="' + esc(pg.img) + '" alt="' + esc(p.name + ' ' + day.label + ' ' + pg.page + '면 지면') + '"' +
      ' style="width:' + Math.round(scale * 100) + '%" decoding="async">' +
      '<div class="hc-pv-load" id="hcPvLoad">지면 이미지를 불러오는 중…</div></div>' +
      '<div class="hc-pv-foot">' +
      (pg.isrc ? '<a href="' + esc(pg.isrc) + '" target="_blank" rel="noopener">원본 화질로 열기 ↗</a>' : '') +
      '<span>톡 치면 200% · ＋로 더 크게 · 밀어서 이동</span></div>';
    box.innerHTML = h;
    var img = $('hcPvImg'), ld = $('hcPvLoad');
    function done() { if (ld && ld.parentNode) ld.style.display = 'none'; }
    if (img) {
      if (img.complete && img.naturalWidth) done();
      img.addEventListener('load', done);
      img.addEventListener('error', function () {
        var sc = $('hcPvScroll');
        if (sc) sc.innerHTML = '<div class="hc-pv-err">지면 이미지를 못 불러왔어.<br>인터넷을 확인하거나 아래 ‘원본 화질로 열기’로 봐 줘.</div>';
      });
    }
    var sc2 = $('hcPvScroll');
    if (sc2) {
      if (PV.keep) {
        sc2.scrollTop = PV.keep.y * Math.max(0, sc2.scrollHeight - sc2.clientHeight);
        sc2.scrollLeft = PV.keep.x * Math.max(0, sc2.scrollWidth - sc2.clientWidth);
      } else {
        sc2.scrollTop = 0; sc2.scrollLeft = 0;
      }
      PV.keep = null;
    }
  }

  /* ============================================================ 🗞 지역 신문 지면 (v96)
     초희 요청(12/10): 📰 실시간 뉴스 바로 뒤에 강원일보·강원도민일보 지면을 **최근 발행 2일치 전 면**으로.
       · 강원일보 — 면마다 지면 이미지(3,227px HD)를 화면 가득 열어 확대해 읽고, 그 면 원본 PDF 바로 열기
       · 강원도민일보 — 위고뷰가 로그인(카카오)을 요구해 자동 수집이 막혀, 날짜를 누르면 그 날 지면이 열리게
     데이터: local_papers.json — scripts/update_local_papers.py 가 매일 아침 갱신.
     썸네일만 저장소(papers_kw/)에 있고 큰 지면·PDF 는 신문사 CDN 주소를 그대로 씁니다. */
  var LP_SRC = './local_papers.json';
  var LP_BUSY = false;
  var LPS = { pid: 'kw', day: '' };   /* 지금 고른 신문 · 날짜 */
  var LV = null;                      /* 지면 크게 보기 상태 */
  var LV_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5];

  function lpFetch() {
    if (LP_BUSY) return;
    LP_BUSY = true;
    var el = $('hcLpBody');
    if (el && !S.lpData) el.innerHTML = '<div class="hc-empty">지면을 받아 오는 중…</div>';
    fetch(LP_SRC + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { S.lpData = d; LP_BUSY = false; lpRender(); })
      .catch(function () {
        LP_BUSY = false;
        var box = $('hcLpBody');
        if (!box) return;
        box.innerHTML = '<div class="hc-empty">지면 데이터를 못 받았어.<br>인터넷을 확인하고 다시 눌러 줘.</div>' +
          '<div class="hc-row"><button type="button" class="hc-btn primary" data-lp="reload">↻ 다시 받기</button></div>';
      });
  }

  function lpPaper() {
    var ps = (S.lpData && S.lpData.papers) || [], i;
    for (i = 0; i < ps.length; i++) if (ps[i].id === LPS.pid) return ps[i];
    return ps[0] || null;
  }

  function lpDay() {
    var p = lpPaper(), ds = (p && p.days) || [], i;
    for (i = 0; i < ds.length; i++) if (ds[i].date === LPS.day) return ds[i];
    return ds[0] || null;
  }

  function lpGridHtml(p, day) {
    var pgs = (day && day.pages) || [], h = '', i;
    if (!pgs.length) {
      return '<div class="hc-empty" style="padding:8px 2px">이 날 지면을 확인하지 못했어 — 위 ‘지면 보기’에서 직접 봐 줘</div>';
    }
    h = '<div class="hc-lp-grid">';
    for (i = 0; i < pgs.length; i++) {
      var pg = pgs[i];
      h += '<button type="button" class="hc-lp-th" data-lp-page="' + pg.n + '" aria-label="' + esc(p.name + ' ' + day.label + ' ' + pg.label + ' 크게 보기') + '">' +
        (pg.thumb
          ? '<img src="' + esc(pg.thumb) + '" alt="' + esc(p.name + ' ' + pg.label) + '"' +
            (pg.tw && pg.th ? ' width="' + pg.tw + '" height="' + pg.th + '"' : '') + ' loading="lazy" decoding="async">'
          : '<i class="noimg">지면 이미지<br>없음</i>') +
        '<b class="pg">' + (pg.page ? pg.page + '면' : esc(pg.label)) + '</b></button>';
    }
    return h + '</div>';
  }

  function lpPdfHtml(p, day) {
    var pgs = (day && day.pages) || [], h = '', i, n = 0;
    for (i = 0; i < pgs.length; i++) if (pgs[i].pdf_ok !== false) n++;
    if (!n) return '';
    h = '<details class="hc-fold hc-lp-pdf"><summary>📄 면별 PDF 열기 · 저장 (' + n + '면)</summary><div class="hc-lp-pdfs">';
    for (i = 0; i < pgs.length; i++) {
      if (pgs[i].pdf_ok === false) continue;
      h += '<a href="' + esc(pgs[i].pdf) + '" target="_blank" rel="noopener">' +
        (pgs[i].page ? pgs[i].page + '면' : esc(pgs[i].label)) + '</a>';
    }
    return h + '</div><p class="hc-note">PDF 를 누르면 원본 PDF 가 열려 — 열린 화면의 저장(⬇)을 누르면 폰에 내려받아.</p></details>';
  }

  function lpDayTabsHtml(p, day) {
    var ds = (p && p.days) || [], h = '', i, today = kstToday();
    if (ds.length < 2) return '';
    h = '<div class="hc-seg hc-paper-tabs">';
    for (i = 0; i < ds.length; i++) {
      h += '<button type="button" data-lp-day="' + esc(ds[i].date) + '"' + (day && ds[i].date === day.date ? ' class="on"' : '') + '>' +
        esc(ds[i].label) + (ds[i].date === today ? '<span class="n">오늘</span>' : '') + '</button>';
    }
    return h + '</div>';
  }

  function lpKdHtml(p) {
    var ds = (p && p.days) || [], labels = [], i;
    for (i = 0; i < ds.length; i++) if (ds[i].label) labels.push(ds[i].label);
    var guide = p.guide || p.home || (ds[0] && ds[0].url) || '';
    var h = '<div class="hc-lp-notice">🔒 ' + esc(p.note || '로그인이 있어야 지면이 열립니다.') + '</div>';
    h += '<div class="hc-row" style="margin-top:9px">';
    if (guide) h += '<a class="hc-btn ghost sm" href="' + esc(guide) + '" target="_blank" rel="noopener">🗞 강원도민일보 지면보기 ↗</a>';
    h += '</div>';
    if (labels.length) h += '<p class="hc-note">' + esc(labels.join(' · ')) + ' 지면이 여기서 열려요</p>';
    return h;
  }

  function lpHtml() {
    var d = S.lpData;
    if (!d) return '<div class="hc-empty">지면을 받아 오는 중…</div>';
    var ps = d.papers || [], p = lpPaper(), h = '', i;
    if (!ps.length) return '<div class="hc-empty">지면 데이터가 비어 있어</div>';
    h += '<div class="hc-seg hc-paper-tabs">';
    for (i = 0; i < ps.length; i++) {
      h += '<button type="button" data-lp-paper="' + esc(ps[i].id) + '"' + (p && ps[i].id === p.id ? ' class="on"' : '') + '>' +
        esc(ps[i].name) + '</button>';
    }
    h += '</div>';
    if (p && p.id === 'kw') {
      var day = lpDay();
      h += lpDayTabsHtml(p, day);
      if (day) {
        h += '<div class="hc-paper-ph"><b>' + esc(p.name) + ' ' + esc(day.label) + '</b>' +
          (day.list_url ? '<a href="' + esc(day.list_url) + '" target="_blank" rel="noopener">신문사 지면 보기 ↗</a>' : '') + '</div>';
        h += lpGridHtml(p, day);
        h += lpPdfHtml(p, day);
        h += '<p class="hc-note">면을 누르면 화면 가득 지면이 열려요 — ＋로 더 크게, ‹ ›로 앞뒤 면 · 원본 PDF 도 바로 열려</p>';
        if (day.via === 'cdn') h += '<p class="hc-note">신문사 목록 페이지가 잠시 막혀 지면 주소로 면 수를 세어 담았어(면 이름표는 파일 이름 그대로)</p>';
      }
    } else if (p) {
      h += lpKdHtml(p);
    }
    return h;
  }

  function lpRender() {
    var el = $('hcLpBody'), meta = $('hcLpUpd');
    if (!el) return;
    if (!S.lpData) { if (meta) meta.textContent = ''; lpFetch(); return; }
    if (meta) meta.textContent = (S.lpData.updated ? S.lpData.updated + ' 갱신' : '');
    el.innerHTML = lpHtml();
  }

  /* ---------- 🗞 지면 크게 보기 ---------- */
  function lpPageHit() {
    if (!LV) return null;
    var p = lpPaper(), day = lpDay(), pgs = (day && day.pages) || [], i;
    if (!p || !day) return null;
    for (i = 0; i < pgs.length; i++) if (pgs[i].n === LV.n) return { paper: p, day: day, pg: pgs[i], idx: i };
    return null;
  }

  function lpViewClose() {
    LV = null;
    var box = $('hcLpViewer');
    if (box) { box.className = 'hc-pv'; box.innerHTML = ''; }
    if (document.body) document.body.classList.remove('hc-pv-lock');
  }

  function lpOpen(n) {
    LV = { pid: LPS.pid, day: LPS.day, n: Number(n) || 1, step: 0, q: 'hd', keep: null };
    if (!lpPageHit()) { LV = null; return; }
    lpViewRender();
    if (document.body) document.body.classList.add('hc-pv-lock');
  }

  function lpScrollRatio() {
    var sc = $('hcLpScroll');
    if (!sc) return null;
    var h = sc.scrollHeight - sc.clientHeight, w = sc.scrollWidth - sc.clientWidth;
    return { y: h > 0 ? sc.scrollTop / h : 0, x: w > 0 ? sc.scrollLeft / w : 0 };
  }

  function lpStep(dir) {
    if (!LV) return;
    var n = LV.step + dir;
    if (n < 0) n = 0;
    if (n > LV_STEPS.length - 1) n = LV_STEPS.length - 1;
    if (n === LV.step) return;
    LV.keep = lpScrollRatio();
    LV.step = n;
    lpViewRender();
  }

  function lpFlip(dir) {
    var hit = lpPageHit();
    if (!hit) return;
    var pgs = hit.day.pages || [], next = pgs[hit.idx + dir];
    if (!next) return;
    LV.n = next.n; LV.step = 0; LV.keep = null;
    lpViewRender();
  }

  function lpQuality() {
    if (!LV) return;
    LV.q = (LV.q === 'hd') ? 'low' : 'hd';
    LV.step = 0; LV.keep = null;
    lpViewRender();
  }

  function lpViewRender() {
    var hit = lpPageHit();
    if (!hit) { lpViewClose(); return; }
    var box = $('hcLpViewer');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hcLpViewer';
      box.className = 'hc-pv';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target.closest('[data-lv]') : null;
        if (!t) return;
        var act = t.getAttribute('data-lv');
        if (act === 'close') { lpViewClose(); return; }
        if (act === 'in') { lpStep(1); return; }
        if (act === 'out') { lpStep(-1); return; }
        if (act === 'fit') { LV.keep = lpScrollRatio(); LV.step = 0; lpViewRender(); return; }
        if (act === 'flip') { lpFlip(Number(t.getAttribute('data-lv-dir')) || 0); return; }
        if (act === 'q') { lpQuality(); return; }
      });
      box.addEventListener('click', function (e) {
        if (e.target && e.target.id === 'hcLpImg') {
          LV.step = LV.step ? 0 : 2;
          LV.keep = lpScrollRatio();
          lpViewRender();
        }
      });
    }
    box.className = 'hc-pv on';
    var p = hit.paper, day = hit.day, pg = hit.pg, pgs = day.pages || [];
    var prev = hit.idx > 0 ? pgs[hit.idx - 1] : null;
    var next = hit.idx < pgs.length - 1 ? pgs[hit.idx + 1] : null;
    var scale = LV_STEPS[LV.step] || 1;
    var src = (LV.q === 'hd' && pg.img) ? pg.img : (pg.jpg || pg.img);
    var pgName = pg.page ? pg.page + '면' : pg.label;
    var h = '<div class="hc-pv-top"><div class="t"><b>' + esc(p.name) + '</b> <span>' + esc(day.label) + ' · ' + esc(pgName) +
      (pg.label && pg.page ? ' <em>' + esc(pg.label) + '</em>' : '') + '</span></div>' +
      '<button type="button" class="x" data-lv="close" aria-label="닫기">✕</button></div>' +
      '<div class="hc-pv-bar">' +
      '<button type="button" class="hc-btn ghost sm" data-lv="flip" data-lv-dir="-1"' + (prev ? '' : ' disabled') + '>‹ ' + (prev ? esc(prev.page ? prev.page + '면' : prev.label) : '이전') + '</button>' +
      '<button type="button" class="hc-btn ghost sm zbtn" data-lv="out" aria-label="축소"' + (LV.step ? '' : ' disabled') + '>－</button>' +
      '<button type="button" class="hc-btn ghost sm zfit" data-lv="fit">' + Math.round(scale * 100) + '%</button>' +
      '<button type="button" class="hc-btn ghost sm zbtn" data-lv="in" aria-label="확대"' + (LV.step < LV_STEPS.length - 1 ? '' : ' disabled') + '>＋</button>' +
      '<button type="button" class="hc-btn ghost sm" data-lv="flip" data-lv-dir="1"' + (next ? '' : ' disabled') + '>' + (next ? esc(next.page ? next.page + '면' : next.label) : '다음') + ' ›</button></div>' +
      '<div class="hc-pv-scroll" id="hcLpScroll"' + (pg.thumb ? ' style="background-image:url(' + esc(pg.thumb) + ')"' : '') + '>' +
      '<img class="hc-pv-img" id="hcLpImg" src="' + esc(src) + '" alt="' + esc(p.name + ' ' + day.label + ' ' + pgName) + '"' +
      ' style="width:' + Math.round(scale * 100) + '%" decoding="async">' +
      '<div class="hc-pv-load" id="hcLpLoad">지면을 불러오는 중… (원본 화질은 조금 걸려)</div></div>' +
      '<div class="hc-pv-foot">' +
      (pg.pdf_ok !== false && pg.pdf ? '<a href="' + esc(pg.pdf) + '" target="_blank" rel="noopener">📄 이 면 PDF ↗</a>' : '') +
      '<button type="button" class="hc-btn ghost sm" data-lv="q">' + (LV.q === 'hd' ? '가볍게 보기' : '원본 화질') + '</button>' +
      '<span>톡 치면 200% · ＋로 더 크게</span></div>';
    box.innerHTML = h;
    var img = $('hcLpImg'), ld = $('hcLpLoad');
    function done() { if (ld && ld.parentNode) ld.style.display = 'none'; }
    if (img) {
      if (img.complete && img.naturalWidth) done();
      img.addEventListener('load', done);
      img.addEventListener('error', function () {
        if (LV && LV.q === 'hd' && pg.jpg) { LV.q = 'low'; lpViewRender(); return; }
        var sc = $('hcLpScroll');
        if (sc) sc.innerHTML = '<div class="hc-pv-err">지면 이미지를 못 불러왔어.<br>인터넷을 확인하거나 아래 ‘PDF’로 열어 봐.</div>';
      });
    }
    var sc2 = $('hcLpScroll');
    if (sc2) {
      if (LV.keep) {
        sc2.scrollTop = LV.keep.y * Math.max(0, sc2.scrollHeight - sc2.clientHeight);
        sc2.scrollLeft = LV.keep.x * Math.max(0, sc2.scrollWidth - sc2.clientWidth);
      } else {
        sc2.scrollTop = 0; sc2.scrollLeft = 0;
      }
      LV.keep = null;
    }
  }

  function onLpClick(e) {
    var t = e.target.closest ? e.target.closest('[data-lp-paper],[data-lp-day],[data-lp-page],[data-lp]') : null;
    if (!t) return;
    var pap = t.getAttribute('data-lp-paper');
    if (pap) { LPS.pid = pap; LPS.day = ''; lpRender(); return; }
    var day = t.getAttribute('data-lp-day');
    if (day) { LPS.day = day; lpRender(); return; }
    var page = t.getAttribute('data-lp-page');
    if (page) { lpOpen(page); return; }
    if (t.getAttribute('data-lp') === 'reload') { S.lpData = null; lpFetch(); return; }
  }

  function paperMemoHtml(date) {
    var list = (S.paper.memos[date] || []).slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    if (!list.length) return '<div class="hc-empty" style="padding:8px 2px">아직 메모가 없어 — 읽은 기사 감상이나 아이디어를 한 줄 남겨 봐</div>';
    var h = '';
    for (var i = 0; i < list.length; i++) {
      h += '<div class="hc-paper-mrow"><span>' + esc(list[i].text) + '</span>' +
        '<button type="button" class="x" data-paper-memodel="' + esc(list[i].id) + '" aria-label="메모 지우기">✕</button></div>';
    }
    return h;
  }

  function paperLiveHtml(L) {
    if (!L) return '';
    var h = '<div class="hc-paper-live"><div class="hc-paper-mt">⚡ 실시간 경제 헤드라인' +
      (L.updated ? ' <em>' + esc(L.updated) + ' 기준</em>' : '') + '</div>';
    function group(arr, tag) {
      if (!arr || !arr.length) {
        return (L.mk && L.mk.length) || (L.hk && L.hk.length)
          ? '<div class="hc-paper-lgh">' + esc(tag) + '</div><div class="hc-paper-lnone">지금은 헤드라인을 못 받았어 — 아래 바로가기로 봐 줘</div>'
          : '';
      }
      var s = '<div class="hc-paper-lgh">' + esc(tag) + '</div>';
      for (var i = 0; i < arr.length && i < 6; i++) {
        s += '<a class="hc-paper-lrow" href="' + esc(arr[i].u) + '" target="_blank" rel="noopener">' +
          '<span>' + esc(arr[i].t) + '</span>' + (arr[i].ts ? '<b>' + esc(arr[i].ts) + '</b>' : '') + '</a>';
      }
      return s;
    }
    h += group(L.mk, '매일경제');
    h += group(L.hk, '한국경제' + (L.hk_src === '구글뉴스 경유' ? ' · 구글뉴스 경유' : ''));
    if (!(L.mk || []).length && !(L.hk || []).length) {
      h += '<div class="hc-empty" style="padding:8px 2px">지금은 헤드라인을 못 받았어 — 아래 바로가기로 봐 줘</div>';
    }
    var lk = L.links || {};
    h += '<div class="hc-row" style="margin-top:8px">';
    if (lk.mk_live) h += '<a class="hc-btn ghost sm" href="' + esc(lk.mk_live) + '" target="_blank" rel="noopener">매경 경제 ↗</a>';
    if (lk.hk_live) h += '<a class="hc-btn ghost sm" href="' + esc(lk.hk_live) + '" target="_blank" rel="noopener">한경 경제 ↗</a>';
    if (lk.mk_paper) h += '<a class="hc-btn ghost sm" href="' + esc(lk.mk_paper) + '" target="_blank" rel="noopener">매경 지면 ↗</a>';
    if (lk.hk_paper) h += '<a class="hc-btn ghost sm" href="' + esc(lk.hk_paper) + '" target="_blank" rel="noopener">한경 지면 ↗</a>';
    return h + '</div></div>';
  }

  function renderPaper() {
    var el = $('hcPaperBody');
    if (!el) return;
    var meta = $('hcPaperMeta');
    var d = S.paperData;
    if (!d) { if (meta) meta.textContent = ''; paperFetch(); return; }
    var day = paperDayObj(d);
    if (meta) meta.textContent = (d.updated ? d.updated + ' 갱신' : '');
    var keep = '';
    var old = $('hcPaperMemo');
    if (old) keep = old.value || '';
    var h = paperTabsHtml(d);
    if (!day) { el.innerHTML = h + '<div class="hc-empty">지면 데이터가 비어 있어</div>'; return; }
    var c = paperDayCount(day);
    var pct = c.n ? Math.round(c.done / c.n * 100) : 0;
    h += '<div class="hc-paper-prog"><div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<span><b>' + c.done + '</b>/' + c.n + ' 읽음</span></div>';
    var ps = day.papers || [];
    for (var i = 0; i < ps.length; i++) h += paperBlockHtml(ps[i]);
    h += '<div class="hc-paper-memo"><div class="hc-paper-mt">✍️ ' + esc(day.label) + ' 한 줄 메모</div>' +
      '<div id="hcPaperMemoList">' + paperMemoHtml(day.date) + '</div>' +
      '<div class="hc-add-row"><input class="hc-input" id="hcPaperMemo" placeholder="예: 원전 기사 — 2040년 발주, 나중에 취재 메모" autocomplete="off" maxlength="120" enterkeyhint="done">' +
      '<button type="button" class="hc-btn primary" data-act="paper-memo" style="flex:0 0 auto">저장</button></div></div>';
    h += paperLiveHtml(d.live);
    h += '<p class="hc-note">지면 1·2면은 위 썸네일을 눌러 원본 지면으로 바로 볼 수 있어(확대·1면↔2면 이동) · 아래는 그 지면의 제목과 부제 · 읽음 체크와 메모는 이 폰에만 저장돼요</p>';
    el.innerHTML = h;
    var inp = $('hcPaperMemo');
    if (inp && keep) inp.value = keep;
  }

  function paperToggle(key, on) {
    if (!key) return;
    if (on) S.paper.checks[key] = 1; else delete S.paper.checks[key];
    paperSave();
    renderPaper();
  }

  function paperAddMemo() {
    var inp = $('hcPaperMemo'), d = paperDayObj();
    var t = ((inp && inp.value) || '').replace(/^\s+|\s+$/g, '');
    if (!d) return;
    if (!t) { if (inp) inp.focus(); return; }
    if (!S.paper.memos[d.date]) S.paper.memos[d.date] = [];
    S.paper.memos[d.date].push({ id: uid(), text: t, ts: Date.now() });
    paperSave();
    renderPaper();
    var box = $('hcPaperMemo');
    if (box) box.value = '';
    toast('메모 저장했어 · 이 폰에만');
  }

  function paperDelMemo(id) {
    var d = paperDayObj();
    if (!d || !S.paper.memos[d.date]) return;
    S.paper.memos[d.date] = S.paper.memos[d.date].filter(function (m) { return m.id !== id; });
    paperSave();
    renderPaper();
  }

  /* ④ 계산기 — 2026년 현행 세율만 쓴다(바뀌면 이 화면 문구부터 고친다) */
  function finCalc() {
    var tab = S.fin.calc || 'saving';
    var tabs = $('hcFinCalcTabs');
    if (tabs) {
      var bs = tabs.querySelectorAll('[data-fin-calc]');
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-fin-calc') === tab);
    }
    var body = $('hcFinCalcBody'); if (!body) return;
    var h = '', fieldW = 'flex:1;min-width:82px;margin-bottom:0';
    if (tab === 'saving') {
      h += '<div class="hc-field"><label>넣는 방식</label><select class="hc-sel fin-cin" id="hcFinSvMode">' +
        '<option value="lump"' + (finIn('hcFinSvMode', 'lump') === 'lump' ? ' selected' : '') + '>거치식 — 한 번에 넣고 만기까지</option>' +
        '<option value="monthly"' + (finIn('hcFinSvMode', 'lump') === 'monthly' ? ' selected' : '') + '>적립식 — 매달 같은 금액</option></select></div>' +
        '<div class="hc-row">' +
        '<div class="hc-field" style="' + fieldW + '"><label>금액 (만원 · 적립식은 매달)</label><input class="hc-input fin-cin" id="hcFinSvAmt" type="number" inputmode="decimal" value="' + esc(finIn('hcFinSvAmt', '100')) + '"></div>' +
        '<div class="hc-field" style="' + fieldW + '"><label>연이율 (%)</label><input class="hc-input fin-cin" id="hcFinSvRate" type="number" inputmode="decimal" value="' + esc(finIn('hcFinSvRate', '3.5')) + '"></div>' +
        '<div class="hc-field" style="' + fieldW + '"><label>기간 (개월)</label><input class="hc-input fin-cin" id="hcFinSvMon" type="number" inputmode="numeric" value="' + esc(finIn('hcFinSvMon', '12')) + '"></div></div>' +
        '<p class="hc-note">이자소득세 15.4%(소득세 14% + 지방세 1.4%)를 떼고 알려 줘요 · 적립식은 은행 적금처럼 매달 넣은 돈에 월 단리로 붙여요</p>';
    } else if (tab === 'loan') {
      h += '<div class="hc-row">' +
        '<div class="hc-field" style="' + fieldW + '"><label>빌린 원금 (만원)</label><input class="hc-input fin-cin" id="hcFinLoAmt" type="number" inputmode="decimal" value="' + esc(finIn('hcFinLoAmt', '3000')) + '"></div>' +
        '<div class="hc-field" style="' + fieldW + '"><label>연이율 (%)</label><input class="hc-input fin-cin" id="hcFinLoRate" type="number" inputmode="decimal" value="' + esc(finIn('hcFinLoRate', '4.5')) + '"></div>' +
        '<div class="hc-field" style="' + fieldW + '"><label>기간 (개월)</label><input class="hc-input fin-cin" id="hcFinLoMon" type="number" inputmode="numeric" value="' + esc(finIn('hcFinLoMon', '60')) + '"></div></div>' +
        '<p class="hc-note">원리금균등(매달 같은 금액) 기준이에요 · 중도상환·인지세·보증료는 빼고 계산했어요</p>';
    } else {
      h += '<div class="hc-row">' +
        '<div class="hc-field" style="flex:1;min-width:120px;margin-bottom:0"><label>총급여 (만원)</label><input class="hc-input fin-cin" id="hcFinTxSal" type="number" inputmode="decimal" value="' + esc(finIn('hcFinTxSal', '5000')) + '"></div>' +
        '<div class="hc-field" style="' + fieldW + '"><label>연금저축 (만원/년)</label><input class="hc-input fin-cin" id="hcFinTxPen" type="number" inputmode="decimal" value="' + esc(finIn('hcFinTxPen', '600')) + '"></div>' +
        '<div class="hc-field" style="' + fieldW + '"><label>IRP (만원/년)</label><input class="hc-input fin-cin" id="hcFinTxIrp" type="number" inputmode="decimal" value="' + esc(finIn('hcFinTxIrp', '300')) + '"></div></div>' +
        '<div class="hc-row" style="margin-top:8px">' +
        '<div class="hc-field" style="' + fieldW + '"><label>ISA 순이익 (만원)</label><input class="hc-input fin-cin" id="hcFinTxIsa" type="number" inputmode="decimal" value="' + esc(finIn('hcFinTxIsa', '300')) + '"></div>' +
        '<div class="hc-field" style="flex:1;min-width:110px;margin-bottom:0"><label>ISA 종류</label><select class="hc-sel fin-cin" id="hcFinTxIsaType">' +
        '<option value="normal"' + (finIn('hcFinTxIsaType', 'normal') === 'normal' ? ' selected' : '') + '>일반형 (200만)</option>' +
        '<option value="seomin"' + (finIn('hcFinTxIsaType', 'normal') === 'seomin' ? ' selected' : '') + '>서민형 (400만)</option></select></div></div>' +
        '<p class="hc-note">2026년 현행 기준 — 연금저축 600만·IRP 합산 900만 한도, 총급여 5,500만 이하면 16.5% · 넘으면 13.2% · ISA 비과세 200만(서민 400만), 넘는 이익은 9.9%</p>';
    }
    h += '<div class="hc-fin-out" id="hcFinCalcOut"></div>';
    body.innerHTML = h;
    var outEl = $('hcFinCalcOut');
    if (outEl) outEl.innerHTML = finCalcOutHTML();   /* 화면에 실제로 들어간 값으로 계산 */
  }

  function finCalcOutHTML() {
    var tab = S.fin.calc || 'saving';
    function g(id, d) { var el = $(id); return el ? el.value : finIn(id, d); }
    var rows = [], i;
    if (tab === 'saving') {
      var mode = g('hcFinSvMode', FIN_CALC_DEF.hcFinSvMode);
      var per = Math.max(0, finNum(g('hcFinSvAmt', FIN_CALC_DEF.hcFinSvAmt || '100'))) * 10000;
      var rate = Math.max(0, finNum(g('hcFinSvRate', FIN_CALC_DEF.hcFinSvRate || '3.5')));
      var mon = Math.max(0, Math.round(finNum(g('hcFinSvMon', FIN_CALC_DEF.hcFinSvMon || '12'))));
      var principal = mode === 'monthly' ? per * mon : per;
      var interest = mode === 'monthly'
        ? per * (rate / 100 / 12) * (mon * (mon + 1) / 2)   /* 매달 넣은 돈 × 남은 개월 */
        : per * (rate / 100) * (mon / 12);
      var tax = interest * FIN_INT_TAX;
      rows = [
        ['넣는 원금', finWon(principal)],
        ['세전 이자', finWon(interest)],
        ['이자소득세 15.4%', '-' + finWon(tax)],
        ['세후 이자', finWon(interest - tax), 'hl'],
        ['만기 수령액 (세후)', finWon(principal + interest - tax), 'big']
      ];
    } else if (tab === 'loan') {
      var p = Math.max(0, finNum(g('hcFinLoAmt', FIN_CALC_DEF.hcFinLoAmt || '3000'))) * 10000;
      var r = Math.max(0, finNum(g('hcFinLoRate', FIN_CALC_DEF.hcFinLoRate || '4.5')));
      var n = Math.max(1, Math.round(finNum(g('hcFinLoMon', FIN_CALC_DEF.hcFinLoMon || '60'))));
      var mi = r / 100 / 12;
      var m = mi > 0 ? p * mi / (1 - Math.pow(1 + mi, -n)) : p / n;
      rows = [
        ['빌린 원금', finWon(p)],
        ['매달 갚는 돈', finWon(m), 'big'],
        ['총 갚는 돈', finWon(m * n)],
        ['그중 이자', finWon(m * n - p), 'hl']
      ];
    } else {
      var sal = Math.max(0, finNum(g('hcFinTxSal', FIN_CALC_DEF.hcFinTxSal || '5000'))) * 10000;
      var pen = Math.max(0, finNum(g('hcFinTxPen', FIN_CALC_DEF.hcFinTxPen || '0'))) * 10000;
      var irp = Math.max(0, finNum(g('hcFinTxIrp', FIN_CALC_DEF.hcFinTxIrp || '0'))) * 10000;
      var crate = sal <= 55000000 ? 0.165 : 0.132;
      var base = Math.min(Math.min(pen, 6000000) + irp, 9000000);
      var isaP = Math.max(0, finNum(g('hcFinTxIsa', FIN_CALC_DEF.hcFinTxIsa || '300'))) * 10000;
      var isaLim = (g('hcFinTxIsaType', FIN_CALC_DEF.hcFinTxIsaType) === 'seomin') ? 4000000 : 2000000;
      var isaTax = Math.max(0, isaP - isaLim) * 0.099;
      var normTax = isaP * FIN_INT_TAX;
      rows = [
        ['세액공제 받는 납입액', finWon(base) + ' / 900만'],
        ['공제율', Math.round(crate * 1000) / 10 + '% · 총급여 ' + (sal <= 55000000 ? '5,500만 이하' : '5,500만 초과')],
        ['돌려받는 세금', finWon(base * crate), 'big'],
        ['한도까지 더 넣을 돈', finWon(Math.max(0, 9000000 - base))],
        ['ISA 비과세 한도', finWon(isaLim)],
        ['ISA 이익에 붙는 세금', finWon(isaTax) + ' (9.9%)'],
        ['같은 돈을 일반계좌에 넣으면', finWon(normTax) + ' (15.4%)'],
        ['ISA로 아끼는 세금', finWon(Math.max(0, normTax - isaTax)), 'hl']
      ];
    }
    var h = '<div class="hc-fin-out-t">결과</div>';
    for (i = 0; i < rows.length; i++) {
      h += '<div class="hc-fin-or' + (rows[i][2] ? ' ' + rows[i][2] : '') + '">' +
        '<span class="k">' + esc(rows[i][0]) + '</span><span class="v">' + rows[i][1] + '</span></div>';
    }
    return h;
  }

  /* ============================================================ 🙏 감사일기 (v61) */
  /* 초희 요청(12/2): 🏠 행복핫초 안에 매일 감사일기 3줄.
     저장은 두 갈래로 한다.
      ① 이 폰(localStorage hotcho_gratitude_v1) — 인터넷·서버가 없어도 반드시 남는다.
      ② Supabase hotcho_gratitude(entry_date · items · updated_at) — 밤 23:50 노션 1분 일지가
         scripts/fetch_gratitude.py 로 받아 '2장 오늘'에 함께 적는다.
     서버가 늦거나 없어도 ①은 먼저 끝나므로 저장 버튼은 언제나 즉시 반응한다. */
  var GR_MAX_SHOW = 30;      /* 최근 기록 리스트에 펼쳐 보일 최대 날짜 수 */
  var GR_WD = ['일', '월', '화', '수', '목', '금', '토'];
  var grPulled = false;      /* 이번에 화면을 열 때 서버에서 한 번만 당겨 오기 */

  function grNormalize(items) {
    var a = (items && items.length != null) ? items : [], out = [];
    for (var i = 0; i < 3; i++) out.push(String(a[i] == null ? '' : a[i]).trim());
    return out;
  }
  function grFilled(items) {
    var a = grNormalize(items), n = 0;
    for (var i = 0; i < 3; i++) if (a[i]) n++;
    return n;
  }
  function grEntry(date) {
    var e = S.gratitude.entries[date];
    return (e && Array.isArray(e.items)) ? e : null;
  }
  function grHas(date) { var e = grEntry(date); return !!(e && grFilled(e.items)); }
  function grTodayItems() {
    var e = grEntry(kstToday());
    return e ? grNormalize(e.items) : ['', '', ''];
  }
  function grDates() {
    var ks = Object.keys(S.gratitude.entries || {}), out = [];
    for (var i = 0; i < ks.length; i++) if (grHas(ks[i])) out.push(ks[i]);
    return out.sort().reverse();
  }
  /* 🔥 연속 기록 — 오늘 아직 안 썼으면 어제까지 이어진 날을 센다(오늘이 아직 안 끝났으니까) */
  function grStreak() {
    var d = kstToday();
    if (!grHas(d)) d = dayAdd(d, -1);
    var n = 0;
    while (grHas(d)) { n++; d = dayAdd(d, -1); }
    return n;
  }
  function grWd(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return '';
    return GR_WD[new Date(Date.UTC(+p[0], (+p[1]) - 1, +p[2])).getUTCDay()] || '';
  }
  function grWeekName(iso) { return grWd(iso) ? grWd(iso) + '요일' : ''; }
  function grDayLabel(iso) {
    var p = String(iso).split('-');
    if (p.length !== 3) return String(iso);
    var y = kstToday().slice(0, 4);
    return (p[0] === y ? (+p[1]) + '/' + (+p[2]) : p[0] + '.' + (+p[1]) + '.' + (+p[2])) + ' (' + grWd(iso) + ')';
  }

  /* 연동 상태 배지 — ☁️ 노션 연동 완료 / 대기 / 📱 기기 저장 */
  function grSyncState() {
    var pending = (S.gratitude.queue || []).length;
    if (!SB_READY) return {
      cls: 'off', txt: '📱 기기 저장',
      tip: '서버 테이블(hotcho_gratitude)이 아직 없어 이 폰에만 저장하고 있어요. supabase_gratitude.sql 을 한 번 실행하면 자동으로 올라가요.'
    };
    if (pending) return {
      cls: 'wait', txt: '☁️ 노션 연동 대기',
      tip: pending + '일치가 서버에 아직 안 올라갔어요. 인터넷이 되면 자동으로 다시 올려요.'
    };
    if (S.gratitude.syncedAt) return {
      cls: 'ok', txt: '☁️ 노션 연동 완료',
      tip: '서버에 올라가 있어요 — 밤 11:50 노션 1분 일지가 이 감사일기를 함께 적어요.'
    };
    return { cls: 'off', txt: '📱 기기 저장', tip: '이 폰에만 저장돼 있어요. 한 번 저장하면 서버로도 올려요.' };
  }
  function grBadge() {
    var el = $('hcGrSync');
    if (!el) return;
    var st = grSyncState();
    el.textContent = st.txt;
    el.className = 'hc-tiny hc-gr-sync ' + st.cls;
    try { el.title = st.tip; } catch (e) {}
    /* 툴팁은 폰에서 안 보이니, 손이 필요한 경우만 버튼 밑에 한 줄로 안내한다 */
    var hint = $('hcGrHint');
    if (hint) {
      if (!SB_READY) {
        hint.textContent = '☁️ 서버 표가 아직 없어요 — Supabase SQL Editor 에서 supabase_gratitude.sql 을 한 번 실행하면 노션 연동이 시작돼요.';
        hint.hidden = false;
      } else if ((S.gratitude.queue || []).length) {
        hint.textContent = '☁️ 아직 서버에 못 올렸어요. 인터넷이 되면 자동으로 다시 올려요.';
        hint.hidden = false;
      } else {
        hint.textContent = '';
        hint.hidden = true;
      }
    }
  }

  function sbReq(path, opts) {
    opts = opts || {};
    var headers = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY };
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (opts.prefer) headers.Prefer = opts.prefer;
    return fetch(SB_URL + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store'
    });
  }

  /* 오늘(또는 고른 날) 한 줄을 서버에 올린다. 성공하면 대기 줄에서 뺀다. */
  function grPush(date) {
    var e = grEntry(date);
    if (!e) return Promise.resolve(false);
    if (!SB_READY || typeof fetch !== 'function') { grBadge(); return Promise.resolve(false); }
    try {
      return sbReq('/rest/v1/hotcho_gratitude?on_conflict=entry_date', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=minimal',
        body: [{ entry_date: date, items: grNormalize(e.items), updated_at: new Date().toISOString() }]
      }).then(function (res) {
        if (!res || !res.ok) {
          if (res && res.status === 404) SB_READY = false;   /* 테이블 없음 — 조용히 기다린다 */
          throw new Error('HTTP ' + (res ? res.status : '?'));
        }
        var i = (S.gratitude.queue || []).indexOf(date);
        if (i >= 0) S.gratitude.queue.splice(i, 1);
        S.gratitude.syncedAt = new Date().toISOString();
        grSave();
        return true;
      }).then(function (ok) { grBadge(); return ok; }, function () { grBadge(); return false; });
    } catch (e2) {
      grBadge();
      return Promise.resolve(false);
    }
  }
  /* 아직 못 올린 날짜들을 차례로 다시 올린다(인터넷이 돌아왔을 때) */
  function grFlush() {
    if (!SB_READY) { grBadge(); return; }
    var q = (S.gratitude.queue || []).slice();
    if (!q.length) { grBadge(); return; }
    grBadge();
    (function next(k) {
      if (k >= q.length) { grBadge(); return; }
      grPush(q[k]).then(function (ok) { if (ok) next(k + 1); else grBadge(); });
    })(0);
  }
  /* 서버에만 있는 날을 이 폰으로 가져온다 — 이 폰에 이미 있는 날은 건드리지 않는다(내가 고친 오늘을 서버가 덮지 않게) */
  function grPull() {
    if (!SB_READY || typeof fetch !== 'function') return;
    var since = dayAdd(kstToday(), -60);
    try {
      sbReq('/rest/v1/hotcho_gratitude?select=entry_date,items,updated_at&entry_date=gte.' + since + '&order=entry_date.desc', {})
        .then(function (res) {
          if (!res || !res.ok) {
            if (res && res.status === 404) SB_READY = false;
            throw new Error('HTTP ' + (res ? res.status : '?'));
          }
          return res.json();
        })
        .then(function (rows) {
          if (!Array.isArray(rows)) return;
          var changed = false;
          for (var i = 0; i < rows.length; i++) {
            var d = String(rows[i].entry_date || '').slice(0, 10);
            if (!d || grEntry(d)) continue;
            if (!grFilled(rows[i].items)) continue;
            S.gratitude.entries[d] = { items: grNormalize(rows[i].items), updated_at: String(rows[i].updated_at || '') };
            changed = true;
          }
          if (changed) { grSave(); grFill(); grRender(); }
        })
        .then(function () { grBadge(); }, function () { grBadge(); });
    } catch (e) { grBadge(); }
  }
  function grOpen() {
    if (grPulled) return;
    grPulled = true;
    grPull();
    grFlush();
  }

  /* 입력칸 채우기 — 아직 저장 안 한 글(draft)이 있으면 그걸 살려 둔다 */
  function grFill() {
    var items = grTodayItems(), dr = S.gratitude.draft;
    if (dr && dr.date === kstToday() && dr.items && dr.items.length != null) items = grNormalize(dr.items);
    for (var i = 1; i <= 3; i++) {
      var el = $('hcGr' + i);
      if (el && document.activeElement !== el) el.value = items[i - 1] || '';
    }
  }

  function grRender() {
    var day = $('hcGrDate'), wd = $('hcGrWeek'), badges = $('hcGrBadges'), list = $('hcGrList'), cnt = $('hcGrCnt');
    var today = kstToday();
    if (day) day.textContent = today;
    if (wd) wd.textContent = grWeekName(today);
    if (badges) {
      var st = grStreak(), total = grDates().length, n = grFilled(grTodayItems());
      badges.innerHTML =
        '<span class="hc-gr-badge fire' + (st > 1 ? ' hot' : '') + '">🔥 연속 ' + st + '일</span>' +
        '<span class="hc-gr-badge">📚 누적 ' + total + '일</span>' +
        '<span class="hc-gr-badge' + (n ? ' done' : '') + '">' + (n ? '✓ 오늘 ' + n + '/3' : '오늘 0/3') + '</span>';
    }
    grBadge();
    var ds = grDates();
    if (cnt) cnt.textContent = ds.length ? ds.length + '일' : '';
    if (!list) return;
    if (!ds.length) {
      list.innerHTML = '<div class="hc-empty">아직 감사일기가 없어요.<br>오늘 고마웠던 일 세 가지를 적어 보세요 🙏</div>';
      return;
    }
    var h = '', shown = Math.min(ds.length, GR_MAX_SHOW);
    for (var i = 0; i < shown; i++) {
      var d = ds[i], a = grNormalize(grEntry(d).items), isToday = (d === today);
      h += '<div class="hc-gr-row' + (isToday ? ' today' : '') + '">' +
        '<div class="hc-gr-rowhead"><span class="d">' + esc(grDayLabel(d)) + '</span>' +
        (isToday ? '<span class="t">오늘</span>' : '') + '</div><ol class="hc-gr-items">';
      for (var j = 0; j < 3; j++) {
        if (!a[j]) continue;
        h += '<li><span class="n">' + (j + 1) + '</span><span class="t">' + esc(a[j]) + '</span></li>';
      }
      h += '</ol></div>';
    }
    if (ds.length > shown) h += '<p class="hc-note">' + (ds.length - shown) + '일 더 있어요 — ⚙️ 백업·기기 옮기기 기록에는 전부 담겨요.</p>';
    list.innerHTML = h;
  }

  function grSaveToday() {
    var items = [], i, el;
    for (i = 1; i <= 3; i++) { el = $('hcGr' + i); items.push(el ? String(el.value || '') : ''); }
    items = grNormalize(items);
    var n = grFilled(items);
    if (!n) {
      toast('한 줄이라도 적어 주세요 — 오늘 고마웠던 일');
      var f = $('hcGr1');
      if (f) { try { f.focus(); } catch (e) {} }
      return;
    }
    var d = kstToday();
    S.gratitude.entries[d] = { items: items, updated_at: new Date().toISOString() };
    S.gratitude.draft = null;
    if (S.gratitude.queue.indexOf(d) < 0) S.gratitude.queue.push(d);
    grSave();            /* ① 이 폰에는 무조건 먼저 — 서버를 기다리지 않는다 */
    grRender();          /* ② 화면도 먼저 */
    toast(n === 3 ? '오늘 감사 3개 저장 🙏' : n + '줄 저장했어 — 한 줄 더 채우면 더 좋아 🙏');
    grPush(d);           /* ③ 서버는 따라온다(실패해도 ①은 그대로) */
  }

  /* ------------------------------------------------------------ 🥗 클린 하루일정표 */
  /* 원천: 소마토 웰니스 큐레이션 「클린 식단 가이드」(PART 1) + 「클린 점심 고형식
     레시피북」(PART 2) — work/clean_diet_21days/guide_and_recipes.md 원문 그대로.
     화면에는 원문 문구를 줄이지 않고 옮기고, 시각(≈07:00 등)만 '예시'로 붙였습니다. */
  var CL_TIMELINE = [
    {
      t: '≈07:00', m: 7 * 60, h: '기상 · 공복 유지',
      p: '미온수 한 잔으로 시작해요. 체중계 숫자보다 오늘 아침의 가벼움 · 피부 톤 · 편안한 배변을 먼저 살펴요.'
    },
    {
      t: '≈07:30', m: 7 * 60 + 30, h: '아침 — 액상식 (스무디 / 수프)',
      p: '소화기 부담 없는 액상 식사. 단호박 스프 · 야채 스프 · 베리 스무디처럼 클린 재료로 한 잔.'
    },
    {
      t: '10:00~12:00', m: 10 * 60, h: '낮 활동 & 수분',
      p: '미온수 · 허브티 · 루이보스티 · 녹차를 수시로. 틈틈이 호흡과 스트레칭으로 몸을 깨워요. (차·커피는 하루 1.5~2L에 넣지 않아요)'
    },
    {
      t: '≈12:30', m: 12 * 60 + 30, h: '점심 — 고형식 (자연식)',
      p: '채소를 먼저, 단백질 다음, 통곡물은 조금. 동물성(닭·오리·생선)과 식물성(콩류) 단백질은 한 끼에 한 가지만 담아요.',
      plate: 1
    },
    {
      t: '≈13:00', m: 13 * 60, h: '식후 루틴',
      p: '식사 직후 눕지 말고 15분 산책. 이어서 부드러운 체성감각 요가 수련 20~30분.'
    },
    {
      t: '≈18:00', m: 18 * 60, h: '저녁 — 액상식 (스무디 / 수프)',
      p: '잠들기 전 소화기 부담을 줄이는 한 잔. 저녁을 마친 시각부터 12시간 공복이 시작돼요.'
    }
  ];
  /* 06장 클린 라이프스타일 데일리 체크리스트 — 6가지 */
  var CL_CHECKS = [
    { k: 'water', label: '수분 — 하루 1.5~2L 미온수를 수시로 (차·커피 제외)' },
    { k: 'walk', label: '식후 움직임 — 식사 직후 눕지 않고 10~15분 산책' },
    { k: 'yoga', label: '체성감각요가 — 부드러운 이완·호흡·요가 20~30분' },
    { k: 'sleep', label: '수면 리듬 — 밤 11시 이전 잠자리, 7~8시간 숙면' },
    { k: 'full', label: '적정 포만감 — 기분 좋은 80%에서 수저 내려놓기' },
    { k: 'body', label: '컨디션 중심 — 체중계보다 아침 가벼움·피부 톤·편안한 배변' }
  ];
  var CL_ROADMAP = [
    { n: '1', s: '준비기', d: '2일', p: '제거식 식단 안에서 하루 세 끼 건강한 고형식으로 몸이 클렌즈를 맞이할 준비를 합니다.' },
    { n: '2', s: '클렌즈기', d: '21일', p: '아침 액상 · 점심 고형식 · 저녁 액상 리듬으로 장기와 세포를 쉬게 합니다.' },
    { n: '3', s: '재도입기', d: '4일', p: '쉬었던 음식을 하나씩 다시 먹어보며 내 몸에 진짜 맞는 식재료를 찾습니다.' }
  ];
  /* 03장 식재료 가이드 — 핵심만 (원문 목록을 줄이지 않고 그대로) */
  var CL_FOODS = [
    {
      t: '🍎 과일 · 채소',
      ok: '사과 · 배 · 키위 · 블루베리 · 블랙베리 · 라즈베리 · 냉동베리, 레몬 · 라임 / 신선한 채소 일체(생·찌기·볶기·굽기), 미역 · 다시마, 아보카도, 올리브, 고구마 · 단호박 · 밤',
      no: '오렌지 · 귤 · 한라봉 · 천혜향 · 자몽 · 시판 과일주스, 딸기 · 포도 · 바나나, 토마토 · 감자 · 가지 · 고추 · 피망 · 파프리카, 옥수수, 크림에 버무린 채소'
    },
    {
      t: '🌾 곡물',
      ok: '현미 · 적미 · 흑미 · 야생쌀, 기장 · 퀴노아 · 메밀(100%) · 아마란스 · 테프',
      no: '밀(밀가루 음식 일체) · 보리 · 호밀 · 스펠트 · 귀리(오트밀), 흰쌀(백미) · 옥수수'
    },
    {
      t: '🐟 단백질 · 견과',
      ok: '익힌 생선(연어·송어·광어·고등어·삼치·정어리·참치·물참치), 오리 · 양 · 유기농 닭 · 칠면조, 렌틸콩 · 병아리콩 · 말린 완두콩, 아몬드 · 호두 · 캐슈넛 · 호박씨 · 해바라기씨 · 참깨',
      no: '돼지고기 · 소고기 · 소시지 · 햄 · 스팸, 새우 · 게 · 조개 · 오징어 · 문어 · 낙지, 날것(회·초밥·육회), 두부 · 두유 · 콩기름 등 대두, 땅콩'
    },
    {
      t: '🫒 유제품 · 오일 · 음료 · 양념',
      ok: '무가당 아몬드 · 코코넛 · 헴프 밀크, 냉압착 엑스트라버진 올리브유 · 생들기름 · 참기름 · 코코넛오일, 물 · 무가당 탄산수 · 녹차 · 허브티 · 루이보스티 · 코코넛워터, 천일염 · 통후추 · 자연식초 · 레몬즙 · 허브 · 향신료 · 스테비아 · 현미시럽, 조선간장(국간장) 소량',
      no: '우유 · 치즈 · 버터 · 요거트 · 아이스크림 · 달걀, 마가린 · 쇼트닝 · 카놀라유 · 식용유 · 마요네즈 · 시판 드레싱, 커피(디카페인 포함) · 탄산음료 · 주류 · 시판 주스 · 보리차, 설탕 · 꿀 · 아가베시럽 · 인공 감미료 · 시판 소스 · MSG · 일반 간장'
    }
  ];
  var CL_SEASON_OK = '소금 · 후추 · 올리브유·들기름·참기름 · 식초 · 레몬 · 씨겨자 · 마늘·생강·허브·향신료 · 통깨 · 조선간장(국간장) 조금 · 스테비아·대체당 조금';
  var CL_SEASON_NO = '설탕 · 물엿 · 꿀 · 시판 양념·소스 · 밀이 들어간 일반 간장 · 화학조미료(MSG) · 맛술 · 달걀 · 우유·치즈·버터 · 두부·두유';

  /* 이 폰 시간대와 상관없이 한국 시간의 '지금 몇 분' */
  function kstMinutesNow() {
    var t = new Date(Date.now() + 9 * 3600 * 1000);
    return t.getUTCHours() * 60 + t.getUTCMinutes();
  }
  /* 지금이 하루 리듬의 어느 칸인지 — 없으면 -1(저녁 뒤 공복) */
  function clNowIdx(nowM) {
    var idx = -1;
    for (var i = 0; i < CL_TIMELINE.length; i++) if (nowM >= CL_TIMELINE[i].m) idx = i;
    return idx;
  }

  function cleanHTML() {
    var i, it, h = '';

    h += '<div class="hc-sec" id="hcHSec-clean" hidden>';

    /* 🥗 클린 탭 안 두 칸 — ① 🌿 21일 케어 일지(매일 쓰는 칸) ② 🥗 하루일정표(참고용) */
    h += '<div class="hc-seg hc-cl2-sub" id="hcClSub">' +
      '<button type="button" data-cl-sub="diary">🌿 21일 케어 일지</button>' +
      '<button type="button" data-cl-sub="plan">🥗 하루일정표</button></div>';
    h += '<div class="hc-cl2-pane" id="hcClPane-diary">' + careHTML() + '</div>';
    h += '<div class="hc-cl2-pane" id="hcClPane-plan" hidden>';

    /* ① 머리 — 오늘의 리듬 한 줄 */
    h += '<section class="hc-card hc-cl2-hero">' +
      '<div class="hc-card-head"><h3>🥗 클린 하루일정표</h3><span class="hc-tiny">21일 클렌즈기 기준</span></div>' +
      '<p class="hc-cl2-lead">아침 액상 → 점심 고형식 → 저녁 액상, 저녁을 마치면 <b>12시간 공복</b>. 21일 동안 같은 리듬으로 소화기를 쉬게 해요.</p>' +
      '<div class="hc-cl2-now" id="hcClNow"></div>' +
      '<p class="hc-cl2-seastxt" id="hcClSeason"></p>' +
      '<div class="hc-cl2-rule"><span>아침 <b>액상</b></span><span>점심 <b>고형식</b></span><span>저녁 <b>액상</b></span></div>' +
      '</section>';

    /* ①-2 🗓 시즌 일정 — 시즌2(장보기·준비 2/20 · 클렌즈 2/22~3/14 · 재도입 3/15~3/18)가 메인, 시즌1은 이력으로 */
    h += '<section class="hc-card hc-cl2-szcard">' +
      '<div class="hc-card-head"><h3>🗓 클린 시즌 일정</h3><span class="hc-tiny" id="hcClSeasonBadge">' + esc(clpSeasonNow(kstToday()).txt) + '</span></div>' +
      '<div id="hcClSeasonList">' + clpSeasonHTML() + '</div>' +
      '</section>';

    /* ② 하루 타임테이블 */
    h += '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>⏱ 하루 리듬</h3><span class="hc-tiny">시각은 예시 · 내 리듬대로</span></div>' +
      '<div class="hc-cl2-tl" id="hcClTl">';
    for (i = 0; i < CL_TIMELINE.length; i++) {
      it = CL_TIMELINE[i];
      h += '<div class="hc-cl2-step" data-step="' + i + '">' +
        '<div class="hc-cl2-time">' + esc(it.t) + '</div>' +
        '<div class="hc-cl2-body"><b>' + esc(it.h) + '</b><p>' + esc(it.p) + '</p>';
      if (it.plate) {
        h += '<div class="hc-cl2-plate">' +
          '<div class="hc-cl2-bar" aria-label="접시 나누기: 채소 반, 단백질 사분의 일, 통곡물 사분의 일">' +
          '<span class="veg">채소 ½</span><span class="pro">단백질 ¼</span><span class="carb">통곡물 ¼</span></div>' +
          '<p class="hc-cl2-plate-p">＋ 착한 오일 1~2큰술 (냉압착 올리브유 · 생들기름 · 참기름)</p>' +
          '<p class="hc-cl2-plate-n">레시피북 원문은 한 걸음 더 엄격하게 <b>신선한 채소 80% + 양질의 단백질 또는 건강한 지방 20%</b>를 권해요. 익숙해질수록 채소 쪽으로 더 기울이면 돼요.</p>' +
          '</div>' +
          '<button type="button" class="hc-btn primary hc-cl2-go" data-act="cl-fridge">🍳 냉파 탭(클린 모드)에서 점심 고르기 ›</button>';
      }
      h += '</div></div>';
    }
    h += '</div>' +
      '<p class="hc-note">시각은 내 리듬에 맞춰 옮겨도 돼요 — 순서(액상 → 고형식 → 액상)가 핵심이에요</p>' +
      '</section>';

    /* ③ 12시간 공복 도우미 */
    h += '<section class="hc-card hc-cl2-fast">' +
      '<div class="hc-card-head"><h3>⏳ 12시간 공복 휴식</h3><span class="hc-tiny" id="hcClFastBadge">저녁 완료 → 다음 날 첫 끼</span></div>' +
      '<p class="hc-cl2-p">저녁 식사를 마친 시각을 넣으면 <b>12시간 뒤 첫 끼 가능 시각</b>을 바로 계산해 드려요. (예: 19:00 완료 → 익일 07:00)</p>' +
      '<div class="hc-cl2-fastin">' +
      '<label for="hcClDinner">오늘 저녁 완료</label>' +
      '<input class="hc-input" type="time" id="hcClDinner" step="300" inputmode="numeric">' +
      '<button type="button" class="hc-btn ghost sm" data-act="cl-fast-clear">지우기</button></div>' +
      '<div class="hc-cl2-fastout" id="hcClFastOut"></div>' +
      '<p class="hc-note">소화 활동이 끝난 뒤에야 몸의 자가 정화가 시작돼요 · 시각은 이 폰에만 저장됩니다</p>' +
      '</section>';

    /* ④ 오늘의 데일리 체크 (06장 6가지) */
    h += '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>✅ 오늘의 데일리 체크</h3><span class="hc-tiny" id="hcClCnt">0/' + CL_CHECKS.length + '</span></div>' +
      '<div id="hcClChecks"></div>' +
      '<p class="hc-note">날짜별로 따로 저장돼요 — 어제 체크는 그대로 남고 오늘은 새로 시작해요</p>' +
      '</section>';

    /* ⑤ 3단계 로드맵 */
    h += '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🗺 3단계 로드맵</h3><span class="hc-tiny">준비 → 클렌즈 → 재도입 · 총 27일</span></div>' +
      '<div class="hc-cl2-road">';
    for (i = 0; i < CL_ROADMAP.length; i++) {
      it = CL_ROADMAP[i];
      h += '<div class="hc-cl2-rd"><span class="n">' + it.n + '</span>' +
        '<div class="b"><b>' + esc(it.s) + ' <em>' + esc(it.d) + '</em></b><p>' + esc(it.p) + '</p></div></div>';
    }
    h += '</div>' +
      '<p class="hc-note">21일이 끝나면 재도입기 4일 — 쉬었던 음식을 <b>하루에 하나씩</b> 다시 먹어 보고 몸의 반응을 살펴요 (시즌2는 3/15(월)~3/18(목) · 3/18 완주)</p>' +
      '</section>';

    /* ⑥ 허용 vs 21일 제외 식품 */
    h += '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🥦 허용 vs 21일 쉬기</h3><span class="hc-tiny">03장 식재료 가이드</span></div>';
    for (i = 0; i < CL_FOODS.length; i++) {
      it = CL_FOODS[i];
      h += '<div class="hc-cl2-food"><div class="hc-cl2-food-t">' + it.t + '</div>' +
        '<p class="hc-cl2-ok"><b>OK</b> ' + esc(it.ok) + '</p>' +
        '<p class="hc-cl2-no"><b>쉼</b> ' + esc(it.no) + '</p></div>';
    }
    h += '<div class="hc-cl2-food hc-cl2-season"><div class="hc-cl2-food-t">🧂 안심 양념 상자</div>' +
      '<p class="hc-cl2-ok"><b>OK</b> ' + esc(CL_SEASON_OK) + '</p>' +
      '<p class="hc-cl2-no"><b>쉼</b> ' + esc(CL_SEASON_NO) + '</p></div>' +
      '<p class="hc-note">간장은 국간장(조선간장)으로 · 미역국·나물은 설탕·물엿·맛술·MSG 없이 들기름과 국간장·천일염으로 담백하게</p>' +
      '</section>';

    /* ⑦ 안내 */
    h += '<p class="hc-cl2-caution">이 일정표는 「클린 식단 가이드 · 소마토 웰니스 큐레이션」 1~6장과 「클린 점심 고형식 레시피북」의 원칙을 그대로 옮긴 안내예요. 질병의 치료 중이거나 약을 복용 중이라면 담당 전문의와 먼저 상의하고, 발열·몸살 같은 증상이 이어지면 무리하지 말고 진료를 받아 주세요.</p>' +
      '</div>' +   /* 하루일정표 칸 */
      '</div>';    /* 클린 탭 */

    return h;
  }

  function renderClean() {
    var inp = $('hcClDinner');
    if (inp) inp.value = (S.clean.dinner && S.clean.dinner.time) || '';
    renderCleanNow();
    renderCleanFast();
    renderCleanChecks();
    clSub(S.clean.sub || 'diary');
  }

  /* 지금 어느 칸인지 한 줄 */
  function renderCleanNow() {
    var el = $('hcClNow');
    if (!el) return;
    var n = kstMinutesNow(), idx = clNowIdx(n), txt, sub;
    if (idx < 0) {
      txt = '지금은 · 공복 시간';
      sub = '다음 첫 끼까지 미온수만 — 소화기를 쉬게 하는 시간이에요';
    } else {
      txt = '지금은 · ' + CL_TIMELINE[idx].h;
      sub = '예시 시각 ' + CL_TIMELINE[idx].t + ' · ' + (idx === 3 ? '접시는 채소부터, 단백질은 한 가지' : '내 리듬에 맞춰 편하게');
    }
    el.innerHTML = '<b>' + esc(txt) + '</b><span>' + esc(sub) + '</span>';
    /* 🗓 시즌 줄·일정 카드도 오늘 날짜 기준으로 다시 (v139) */
    var sn = clpSeasonNow(kstToday()), se = $('hcClSeason');
    if (se) se.textContent = '🗓 ' + sn.txt;
    var sb = $('hcClSeasonBadge');
    if (sb) sb.textContent = sn.txt;
    var sl = $('hcClSeasonList');
    if (sl) sl.innerHTML = clpSeasonHTML();
    var tl = $('hcClTl');
    if (tl) {
      var steps = tl.querySelectorAll('[data-step]');
      for (var i = 0; i < steps.length; i++) steps[i].classList.toggle('now', (+steps[i].getAttribute('data-step')) === idx);
    }
  }

  /* 12시간 공복 계산 */
  function renderCleanFast() {
    var out = $('hcClFastOut'), bd = $('hcClFastBadge');
    if (!out) return;
    var d = S.clean.dinner || {};
    if (!d.time) {
      out.innerHTML = '<div class="hc-cl2-empty">아직 기록이 없어요 — 오늘 저녁을 마치면 위에 시각을 눌러 주세요</div>';
      if (bd) bd.textContent = '저녁 완료 → 다음 날 첫 끼';
      return;
    }
    var date = d.date || kstToday();
    var p = date.split('-'), q = d.time.split(':');
    var startMs = Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1, +q[0] || 0, +q[1] || 0) - 9 * 3600 * 1000;
    var endMs = startMs + 12 * 3600 * 1000;
    var e = new Date(endMs + 9 * 3600 * 1000);
    var endIso = e.getUTCFullYear() + '-' + pad(e.getUTCMonth() + 1) + '-' + pad(e.getUTCDate());
    var endTime = pad(e.getUTCHours()) + ':' + pad(e.getUTCMinutes());
    var rest = endMs - Date.now();
    var done = rest <= 0;
    var notYet = startMs > Date.now();   /* 저녁 시각이 아직 오지 않았을 때 */
    var pct = done ? 100 : Math.max(0, Math.min(100, (Date.now() - startMs) / (12 * 3600 * 1000) * 100));
    var hh = Math.floor(Math.abs(rest) / 3600000), mm = Math.floor((Math.abs(rest) % 3600000) / 60000);
    var dh = Math.round((endMs - startMs) / 3600000);
    var lbl = (endIso === kstToday()) ? '오늘' : (dayLabel(endIso));
    out.innerHTML = '<div class="hc-cl2-big">' + esc(lbl) + ' <b>' + endTime + '</b> <em>첫 끼 가능</em></div>' +
      '<div class="hc-cl2-sub">' + dayLabel(date) + ' ' + esc(d.time) + ' 완료 기준 · ' + dh + '시간 공복</div>' +
      '<div class="hc-cl2-prog"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
      '<div class="hc-cl2-rest' + (done ? ' done' : '') + '">' +
      (notYet ? '아직 저녁 전 — ' + esc(d.time) + '에 마치면 ' + endTime + ' 첫 끼'
        : done ? '✅ 12시간 공복 완료 — 첫 끼 드셔도 좋아요' : '남은 공복 ' + hh + '시간 ' + mm + '분') + '</div>';
    if (bd) bd.textContent = notYet ? '아직 시작 전' : done ? '완료' : hh + '시간 ' + mm + '분 남음';
  }

  function renderCleanChecks() {
    var box = $('hcClChecks'), cnt = $('hcClCnt');
    if (!box) return;
    var today = kstToday();
    var done = S.clean.checks[today] || {};
    var h = '', n = 0;
    for (var i = 0; i < CL_CHECKS.length; i++) {
      var c = CL_CHECKS[i], on = !!done[c.k];
      if (on) n++;
      h += '<label class="hc-check"><input type="checkbox" data-cl-check="' + c.k + '"' + (on ? ' checked' : '') + '>' +
        '<span class="t' + (on ? ' done' : '') + '">' + esc(c.label) + '</span></label>';
    }
    box.innerHTML = h;
    if (cnt) cnt.textContent = n + '/' + CL_CHECKS.length;
  }

  function clToggleCheck(key, on) {
    var today = kstToday();
    if (!S.clean.checks[today]) S.clean.checks[today] = {};
    S.clean.checks[today][key] = !!on;
    /* 40일이 지난 체크는 정리 */
    var keys = Object.keys(S.clean.checks);
    if (keys.length > 60) {
      keys.sort();
      for (var i = 0; i < keys.length - 60; i++) delete S.clean.checks[keys[i]];
    }
    cleanSave();
    renderCleanChecks();
  }

  function clSaveDinner(time) {
    S.clean.dinner = { date: kstToday(), time: time || '' };
    cleanSave();
    renderCleanFast();
  }

  /* ------------------------------------------------------------ 🌿 21일 소마토·아로마 케어 일지 */
  /* 원천: 1:1 요가·아로마 향 테스트 상담에서 받은 롤온 처방(편백·네롤리·베티버)과
     운동·호흡 처방 4가지, 일상 팁 3가지. 공개 화면이라 이름·약·병원·진단은 한 줄도 적지 않고
     매일 손으로 체크하는 칸만 둡니다.
     저장: hotcho_clean_v1 안의 care(시작일 · 날짜별 체크 · 한 줄 메모) — 클린 체크·감사일기와
     같은 이 폰 저장(hotcho_ 백업·기기 옮기기에 함께 담김). */
  var CARE_SPAN = 21;
  var CARE_AROMA = [
    { k: 'aroma_am', t: '아침', d: '귀 뒤 · 목 뒤' },
    { k: 'aroma_noon', t: '낮', d: '손목 · 명치' },
    { k: 'aroma_night', t: '밤', d: '발바닥 · 복부' }
  ];
  var CARE_BODY = [
    { k: 'bridge', t: '골반 앞뒤 움직임 & 브릿지', d: '허리 힘 빼고 골반으로 버티기' },
    { k: 'catcow', t: '고양이-소 & 척추 롤링', d: '등·어깨 긴장 풀기' },
    { k: 'bp', t: '기립성 저혈압 예방', d: '앉았다 천천히 일어나기 + 수분·전해질' },
    { k: 'breath', t: '내쉬는 호흡 길게', d: '4초 들이마시고 6초 내쉬기' }
  ];
  var CARE_ROUTINE = [
    { k: 'r_warm', t: '아침 따뜻한 물 한 잔', d: '공복에 천천히' },
    { k: 'r_water', t: '낮 카페인 줄이고 물·차', d: '허브티 · 루이보스 · 녹차' },
    { k: 'r_foot', t: '밤 족욕 & 발바닥 롤온', d: '따뜻한 물에 10분' }
  ];
  var CARE_KEYS = (function () {
    var out = [];
    var groups = [CARE_AROMA, CARE_BODY, CARE_ROUTINE];
    for (var i = 0; i < groups.length; i++) for (var j = 0; j < groups[i].length; j++) out.push(groups[i][j].k);
    return out;
  })();
  var CARE_TOTAL = CARE_KEYS.length;   /* 아로마 3 + 몸·호흡 4 + 루틴 3 = 10 */

  /* 저장 그릇 — 없으면 만들고, 시작일은 정해 둔 시작일(2026-12-12)로 */
  /* v84: 기본 시작일을 '처음 연 날'에서 '2026-12-10(목) 준비기 1일차'로 변경.
     v87: 12/10(목) 점심 쿠우쿠우 예외로 준비기가 12/11(금)~12(토) 2일로 밀려 기본값도 12/11(금).
     v105: 12/12(토) 확정 일정(준비기 12/12~13 고형식 → 클렌즈 21일 12/14~1/3 → 재도입 4일 1/4~7 → 1/8 다낭 출국)에
           맞춰 기본값을 준비기 1일차 12/12(토)로 옮깁니다.
     ⚙️에서 직접 골라 둔 값(startBy='user')은 건드리지 않습니다. */
  var CARE_START_DEF = '2026-12-12';
  function careStore() {
    if (!S.clean.care || typeof S.clean.care !== 'object') S.clean.care = {};
    var c = S.clean.care;
    if (!c.days || typeof c.days !== 'object') c.days = {};
    if (!c.start) { c.start = CARE_START_DEF; c.startBy = 'default'; }
    else if (!c.startBy) {
      /* v83은 처음 연 날(12/6~12/7)을 시작일로 박아 두었어요 — 그 값이면 새 기준일로 옮기고,
         그 밖의 날짜가 들어 있으면 사용자가 ⚙️에서 직접 고른 것으로 보고 그대로 둡니다. */
      if (c.start === '2026-12-06' || c.start === '2026-12-07' || c.start === '2026-12-10' || c.start === '2026-12-11') { c.start = CARE_START_DEF; c.startBy = 'default'; }
      else c.startBy = 'user';
    }
    /* v87/v105: v84가 기본값으로 박아 둔 12/10, v87이 박아 둔 12/11은 새 기본값으로 옮깁니다 — 사람이 고친 값은 그대로 */
    else if (c.startBy === 'default' && (c.start === '2026-12-10' || c.start === '2026-12-11')) { c.start = CARE_START_DEF; }
    return c;
  }
  /* 두 날짜 사이의 날 수 (한국 날짜 기준, 서머타임 상관없이) */
  function careDiff(a, b) {
    var p = String(a || '').split('-'), q = String(b || '').split('-');
    var t1 = Date.UTC(+p[0] || 1970, (+p[1] || 1) - 1, +p[2] || 1);
    var t2 = Date.UTC(+q[0] || 1970, (+q[1] || 1) - 1, +q[2] || 1);
    return Math.round((t2 - t1) / 86400000);
  }
  /* 🗓 케어 일지의 21일 창 — 시즌1 12/12(토)~1/1(금) · 시즌2 2/22(월)~3/14(일) (v139)
     ⚙️에서 직접 고른 시작일(startBy='user')은 그대로 쓰고, 기본값은 날짜에 따라 시즌 창을 따라간다.
     1/7까지는 시즌1, 1/8부터는 시즌2 창 — 시즌1에 체크한 기록(care.days[날짜])은 지우지 않고 그대로 보관. */
  var CARE_S1_START = '2026-12-12', CARE_S2_START = '2027-02-22';
  function careWindow() {
    var c = careStore();
    if (c.startBy === 'user') return { n: 0, start: c.start, end: dayAdd(c.start, CARE_SPAN - 1) };
    if (kstToday() <= '2027-01-07') return { n: 1, start: CARE_S1_START, end: dayAdd(CARE_S1_START, CARE_SPAN - 1) };
    return { n: 2, start: CARE_S2_START, end: dayAdd(CARE_S2_START, CARE_SPAN - 1) };
  }
  /* 시작일 = 1일차 */
  function careDayNo() { return careDiff(careWindow().start, kstToday()) + 1; }
  function careDayIso(n) { return dayAdd(careWindow().start, n - 1); }
  /* 그 시즌 창에서 10개를 다 채운 날 수 (시즌1 이력 표시용) */
  function careDoneIn(startIso) {
    var n = 0;
    for (var i = 0; i < CARE_SPAN; i++) if (careCount(dayAdd(startIso, i)) >= CARE_TOTAL) n++;
    return n;
  }
  function careRec(date) {
    var c = careStore(), r = c.days[date];
    if (!r || typeof r !== 'object') r = { c: {}, memo: '' };
    if (!r.c || typeof r.c !== 'object') r.c = {};
    if (!r.meal || typeof r.meal !== 'object') r.meal = {};
    if (typeof r.memo !== 'string') r.memo = '';
    return r;
  }
  function careCount(date) {
    var r = careRec(date), n = 0;
    for (var i = 0; i < CARE_KEYS.length; i++) if (r.c[CARE_KEYS[i]]) n++;
    return n;
  }
  function careGroupCount(list, rec) {
    var n = 0;
    for (var i = 0; i < list.length; i++) if (rec.c[list[i].k]) n++;
    return n;
  }
  function careCompleteDays() {
    var n = 0;
    for (var i = 1; i <= CARE_SPAN; i++) if (careCount(careDayIso(i)) >= CARE_TOTAL) n++;
    return n;
  }
  function careText(id, s) { var el = $(id); if (el) el.textContent = s; }

  /* 오늘 몇 개 했는지에 따른 한 줄 — 성취 압박 대신 몸 쪽으로 */
  function careMsg(n, no) {
    if (no > CARE_SPAN) return '21일을 다 채웠어. 기록은 그대로 두고, 다시 하고 싶으면 시작일만 바꿔.';
    if (no < 1) return dayLabel(careWindow().start) + '부터 1일차야 — 그전까지는 미온수부터 가볍게, 오늘은 아래 식단 보고 몸만 데워 둬.';
    if (n >= CARE_TOTAL) return '오늘 10개 다 채웠어. 이 정도면 충분해 — 더 잘하려고 애쓰지 않아도 돼.';
    if (n >= 7) return '거의 다 왔어. 남은 칸은 몸이 편한 만큼만.';
    if (n >= 4) return '절반을 넘었어. 지금 몸이 어떤지 한 줄만 남겨 봐.';
    if (n >= 1) return '시작했어. 하나만 해도 그날은 한 거야.';
    return '아직 비어 있어. 아침 롤온 하나부터 가볍게.';
  }

  /* ------------------------------------------------------------ 🍽️ 오늘의 추천 식단 */
  /* 원천: work/clean_diet_21days/guide_and_recipes.md (PART 1 허용·제외 식품 / PART 2 점심 고형식 39레시피)
     + scheduled-actions/🥗-일요일-밤-클린-장보기-리스트/notes.md (확정 메뉴).
     리듬 시즌1(2026-12-12 확정 · 기록 보존): 12/7~9 워밍업(고형식 3끼) → 12/10 쿠우쿠우 예외(점심만 자유식)
     → 12/12~13 준비기 2일(고형식 3끼) → 12/14~1/3 클렌즈 21일(아침·저녁 액상 · 점심 고형식)
     → 1/4~7 재도입기 4일(하루 한 가지 테스트) → 1/8 다낭 출국.
     리듬 시즌2(2027-01-02 밤 확정): 2/20(토) 장보기·준비일 → 2/22(월)~3/14(일) 클렌즈 21일
     → 3/15(월)~3/18(목) 재도입 4일 → 3/18(목) 완주.
     12/15(화)만 저녁 약속이 있어 점심 액상 · 저녁 고형식으로 순서를 바꿔 안내합니다.
     저장: hotcho_clean_v1 · care.days[날짜].meal(끼니 체크) · care.days[날짜].off(다른 메뉴로 돌린 횟수) */
  var CLP_START = '2026-12-12';           /* 시즌1 준비기 1일차 */
  var CLP_CLEANSE_FROM = '2026-12-14';    /* 시즌1 클렌즈 1일차 */
  var CLP_CLEANSE_TO = '2027-01-03';      /* 시즌1 클렌즈 21일차 */
  var CLP_REINTRO_FROM = '2027-01-04';
  var CLP_REINTRO_TO = '2027-01-07';
  var CLP_PARTY = '2026-12-15';           /* 저녁 약속 — 이 날만 점심 액상 · 저녁 고형식 */

  /* 🗓 시즌2 일정 (2027-01-02 밤 초희 확정) — 장보기·준비 2/20(토) · 클렌즈 21일 2/22(월)~3/14(일) · 재도입 4일 3/15(월)~3/18(목) 완주 */
  var CLP_S2_PREP = '2027-02-20';          /* 시즌2 장보기·준비일 */
  var CLP_S2_CLEANSE_FROM = '2027-02-22';  /* 시즌2 클렌즈 1일차 */
  var CLP_S2_CLEANSE_TO = '2027-03-14';    /* 시즌2 클렌즈 21일차 */
  var CLP_S2_REINTRO_FROM = '2027-03-15';
  var CLP_S2_REINTRO_TO = '2027-03-18';    /* 시즌2 완주일 */

  function CLM(k, t, d) { return { k: k, t: t, d: d }; }   /* k: liq 액상 / sol 고형식 */

  /* 클렌즈기 아침 — 액상(스무디) 7가지 */
  var CLP_SMOOTHIE = [
    CLM('liq', '블루베리 · 아보카도 스무디', '냉동 블루베리 한 줌 · 아보카도 반쪽 · 무가당 아몬드밀크 300ml · 호박씨 한 숟갈을 한 번에 갈아요'),
    CLM('liq', '사과 · 시금치 그린 스무디', '사과 1개 · 시금치 한 줌 · 오이 반쪽 · 레몬즙 · 물 200ml — 껍질째 갈아도 좋아요'),
    CLM('liq', '배 · 키위 스무디', '배 반쪽 · 키위 1개 · 무가당 아몬드밀크 250ml · 아마씨 한 숟갈'),
    CLM('liq', '라즈베리 · 코코넛 스무디', '냉동 라즈베리 한 줌 · 무가당 코코넛밀크 250ml · 캐슈넛 10알'),
    CLM('liq', '사과 · 당근 · 생강 스무디', '사과 1개 · 당근 반쪽 · 생강 톡 · 레몬즙 · 물 200ml'),
    CLM('liq', '블루베리 · 오이 스무디', '냉동 블루베리 한 줌 · 오이 반쪽 · 시금치 조금 · 물 250ml'),
    CLM('liq', '아보카도 · 키위 스무디', '아보카도 반쪽 · 키위 1개 · 시금치 한 줌 · 무가당 아몬드밀크 250ml')
  ];

  /* 클렌즈기 저녁 — 액상(수프) 8가지 */
  var CLP_SOUP = [
    CLM('liq', '단호박 스프', '찐 단호박 · 볶은 양파 · 물 2컵을 갈아 아몬드밀크로 농도를 맞추고 소금만'),
    CLM('liq', '야채 스프', '양파 · 당근 · 양배추 · 브로콜리 · 애호박을 볶아 20분 끓이고 곱게 갈아요'),
    CLM('liq', '브로콜리 · 애호박 스프', '브로콜리 한 송이와 애호박을 푹 익혀 갈고 통후추로 마무리'),
    CLM('liq', '미역 · 무 수프', '불린 미역을 들기름에 볶아 무와 함께 20분 끓이고 국간장으로만 간해요'),
    CLM('liq', '양배추 · 양파 스프', '양배추 4분의 1통 · 양파 2개를 약불에서 달게 볶아 물 붓고 20분'),
    CLM('liq', '버섯 · 양파 스프', '표고 · 양송이 · 양파를 볶아 15분 끓여 갈고 소금 · 후추로'),
    CLM('liq', '당근 · 생강 스프', '당근 2개 · 생강 조금 · 양파를 볶아 20분 끓여 갈아요'),
    CLM('liq', '시금치 · 완두콩 스프', '시금치 한 줌과 불린 완두콩을 익혀 갈고 레몬즙 몇 방울')
  ];

  /* 점심 고형식 21접시 — 레시피북 39개 중 21일 순환 */
  var CLP_LUNCH = [
    CLM('sol', '닭가슴살 알배추 쌈 샐러드', '삶은 닭가슴살을 결대로 찢어 알배추 · 깻잎 · 오이 · 당근에 올리고 만능 드레싱 2큰술'),
    CLM('sol', '연어 구이 아보카도 덮밥', '연어는 앞뒤 4분씩 속까지 익혀 현미밥 위에 — 아보카도 · 김 · 레몬즙 · 들기름 몇 방울'),
    CLM('sol', '클린식 야채 멸치 볶음밥 & 미역국', '당근 · 양파 · 애호박 · 잔멸치를 볶아 현미 · 기장밥과 섞고 마지막에 들기름'),
    CLM('sol', '오리 양파 · 야채 볶음 + 쌈채소', '오리 기름으로 양파 · 양배추 · 브로콜리를 볶아 소금 · 후추, 국간장 몇 방울'),
    CLM('sol', '병아리콩 후무스 + 야채 스틱', '삶은 병아리콩 · 간 참깨 · 레몬즙 · 올리브유를 갈아 오이 · 당근 · 양배추 스틱에'),
    CLM('sol', '나물 비빔밥 (현미)', '시금치 · 숙주 · 애호박 · 당근 나물에 국간장 · 들기름 양념장, 김 부셔서'),
    CLM('sol', '클린식 로스트 치킨 + 방울양배추', '닭다리살을 껍질 위로 먼저 익히고 마지막에 뚜껑 열어 껍질 아래로 바삭하게'),
    CLM('sol', '틸라피아 구이 + 구운 단호박', '에어프라이어 190도 10분 + 뒤집어 10분, 단호박은 전자레인지 5분 뒤 함께 구워요'),
    CLM('sol', '참치 구이 + 구운 야채 · 레몬', '두께 2cm 기준 앞뒤 3~4분, 속까지 익혀서 — 날것은 쉬어요'),
    CLM('sol', '김 · 깻잎 메밀국수', '메밀 100% 면에 국간장 · 들기름 · 레몬 양념, 김 · 깻잎 · 오이 채'),
    CLM('sol', '아몬드 크림 메밀면 파스타', '불린 아몬드 · 아몬드밀크 · 볶은 양파마늘을 갈아 브로콜리 · 닭가슴살과 버무려요'),
    CLM('sol', '닭 사브사브', '다시마 · 무 · 표고 육수에 알배추 · 청경채 · 버섯 · 닭고기를 익혀 레몬간장 소스로'),
    CLM('sol', '고등어 · 연어 생선구이 + 무구이', '소금 아주 약간만 뿌려 200도 12~15분, 무 · 애호박 구이 곁들임'),
    CLM('sol', '야채 김밥', '현미밥에 참기름 · 소금 약간, 클린식 피클 · 당근볶음 · 시금치 · 깻잎 · 아보카도'),
    CLM('sol', '깍둑 퀴노아 샐러드', '삶은 퀴노아 · 병아리콩에 오이 · 당근 · 브로콜리 · 아보카도를 깍둑 썰어 드레싱 넉넉히'),
    CLM('sol', '오리 수육 + 부추무침', '향채 넣은 물에 40~50분 삶아 썰고 부추 · 식초 · 들기름 무침과 쌈채소'),
    CLM('sol', '양고기 야채 꼬치', '한입 크기 양고기를 애호박 · 양파 · 버섯과 번갈아 꽂아 200도 15분 — 양고기는 소량만'),
    CLM('sol', '클린식 삼계탕 (야채 육수)', '현미 불려 닭과 대추 · 인삼을 1시간 푹, 간은 천일염으로만'),
    CLM('sol', '애호박 · 당근 채소국수 볶음 + 닭가슴살', '채칼로 길게 썰어 소금에 살짝 절였다 물기 짜고 센 불에 1~2분만'),
    CLM('sol', '씻은 김치 · 잔멸치 볶음밥 + 쌈밥', '김치는 물에 헹궈 물기 짜고 들기름에 볶아 현미밥 · 멸치와, 깻잎에 싸서'),
    CLM('sol', '단호박 · 브로콜리 샐러드 볼 + 닭가슴살', '구운 단호박 · 데친 브로콜리 · 아보카도에 찢은 닭가슴살, 드레싱은 따로 곁들여요')
  ];

  /* 워밍업 3일 — 12/8 · 12/9는 notes.md 확정 메뉴, 12/7은 시작 전 가벼운 하루 */
  var CLP_WARMUP = [
    {
      iso: '2026-12-07',
      meals: {
        am: CLM('sol', '따뜻한 물 한 잔 + 사과 반쪽 · 호두', '공복에 미온수부터 — 사과는 껍질째 씻어 썰고 호두는 한 줌만'),
        noon: CLM('sol', '닭가슴살 샐러드 볼', '알배추 · 오이 · 당근 · 깻잎에 삶은 닭가슴살, 만능 드레싱 2큰술'),
        pm: CLM('sol', '단호박 · 브로콜리 찜 + 아보카도', '단호박은 전자레인지 5분 뒤 에어프라이어 10분이면 단맛이 살아요')
      }
    },
    {
      iso: '2026-12-08',
      meals: {
        am: CLM('sol', '사과 반쪽 + 무가당 아몬드밀크 · 호두 한 줌', '사과는 껍질째, 아몬드밀크는 무가당으로'),
        noon: CLM('sol', '연어 · 아보카도 현미덮밥', '연어를 앞뒤로 익혀 현미밥 위에 아보카도 · 김 · 레몬즙 · 들기름 몇 방울'),
        pm: CLM('sol', '미역국 + 현미밥 반 공기 · 김', '미역을 들기름에 볶아 국간장으로만 간한 미역국 — 고기는 넣지 않아요')
      }
    },
    {
      iso: '2026-12-09',
      meals: {
        am: CLM('sol', '따뜻한 물 + 블루베리 · 무가당 아몬드밀크', '블루베리 한 줌에 아몬드밀크 250ml — 달게 익은 베리만으로 충분해요'),
        noon: CLM('sol', '오리 양파 · 부추 볶음 + 쌈채소', '오리고기를 먼저 볶아 기름을 내고 양파 · 부추를 더해 소금 · 후추로'),
        pm: CLM('sol', '찐 단호박 · 데친 브로콜리 + 아보카도 반쪽', '저녁은 가볍게 — 익힌 채소와 좋은 지방만')
      }
    }
  ];

  /* 12/10(목) — 점심 쿠우쿠우 예외 (워밍업 마무리)
     아침·저녁은 클린식 그대로, 점심만 자유식. 저녁을 가볍게 마치면 12시간 공복 → 다음 날 준비기 1일차. */
  var CLP_EXCEPT = {
    iso: '2026-12-10',
    meals: {
      am: CLM('sol', '현미밥 반 공기 + 들기름 구운 김 + 시금치 나물', '시금치는 데쳐 물기 짜고 들기름 · 국간장 · 통깨로만 무쳐요'),
      noon: CLM('sol', '쿠우쿠우 자유식 — 구운 생선 · 샐러드 · 과일 위주', '초밥 · 튀김 · 단 디저트는 조금만, 구운 생선 · 오리 · 샐러드 · 과일로 골라요'),
      pm: CLM('sol', '찐 고구마(소) 1개 + 오이 · 당근 스틱 + 병아리콩 후무스', '저녁은 가볍게 마치고 12시간 공복 — 준비기는 12/12(토)부터')
    }
  };

  /* 준비기 2일 (12/12~12/13) — 제거식 안에서 하루 세 끼 고형식 (notes.md 확정 메뉴)
     12/12은 오후 2시 결혼식이 있어 점심만 자리 식사로 바뀝니다 — 뷔페에서도 클린 픽으로. */
  var CLP_PREP = [
    {
      iso: '2026-12-12',
      note: '오늘은 결혼식이 있어 점심만 자리 식사 — 뷔페에서도 클린 픽으로 고르고, 저녁은 가볍게 마쳐 12시간 공복.',
      meals: {
        am: CLM('sol', '사과 · 키위 + 호두 · 아몬드 한 줌', '잘 씹어 천천히 — 오늘 저녁은 7시 전에 마무리'),
        noon: CLM('sol', '결혼식 뷔페 — 생선구이 · 채소 · 샐러드 · 과일 위주로', '구이 · 쪄진 채소 · 샐러드부터 담고, 튀김 · 단 소스 · 기름진 소스는 조금만. 음료는 물이나 무가당 탄산수로'),
        pm: CLM('sol', '병아리콩 후무스 + 데친 브로콜리 · 알배추 찜', '가볍게 마무리하고 내일 저녁까지 끝내면 모레부터 클렌즈 1일차 — 아침은 액상으로')
      }
    },
    {
      iso: '2026-12-13',
      meals: {
        am: CLM('sol', '블루베리 · 아보카도 스무디볼', '아몬드밀크로 갈아 그릇에 담고 호박씨 · 코코넛칩을 올려요 (바쁘면 현미밥 + 미역국으로)'),
        noon: CLM('sol', '닭가슴살 알배추 쌈 샐러드', '알배추에 깻잎 · 오이 · 당근 · 찢은 닭가슴살을 올리고 만능 드레싱'),
        pm: CLM('sol', '오리 · 양배추 찜 + 들기름 · 국간장 양념장', '오리 기름에 양배추가 달큰해져요 — 저녁 7시 전에 마치고 내일부터 클렌즈 1일차(아침 액상)')
      }
    }
  ];

  /* 재도입기 4일 (1/4~1/7) — 하루에 한 가지씩만 다시 먹어 보고 몸 반응을 살펴요 (1/8 출국 전 마무리) */
  var CLP_REINTRO = [
    {
      iso: '2027-01-04', test: '달걀',
      meals: {
        am: CLM('liq', '사과 · 블루베리 스무디', '클렌즈 때처럼 액상으로 하루를 열어요'),
        noon: CLM('sol', '현미밥 + 미역국 + 삶은 달걀 1개', '오늘의 테스트는 달걀 하나 — 다른 새 재료는 넣지 않아요'),
        pm: CLM('liq', '단호박 스프', '저녁은 여전히 가볍게, 12시간 공복은 그대로')
      }
    },
    {
      iso: '2027-01-05', test: '유제품',
      meals: {
        am: CLM('sol', '무가당 플레인 요거트 + 블루베리 · 호두', '오늘의 테스트는 유제품 — 설탕 든 제품은 고르지 않아요'),
        noon: CLM('sol', '닭가슴살 샐러드 + 현미밥 반 공기', '채소를 먼저, 단백질 다음, 밥은 조금'),
        pm: CLM('liq', '야채 스프', '속이 편한지 저녁에 한 줄 남겨 봐요')
      }
    },
    {
      iso: '2027-01-06', test: '귀리',
      meals: {
        am: CLM('sol', '귀리 오트밀 죽 + 사과', '오늘의 테스트는 귀리 — 물이나 아몬드밀크로 묽게 끓여요'),
        noon: CLM('sol', '생선구이 + 현미밥 + 나물', '익힌 생선과 데친 나물로 담백하게'),
        pm: CLM('liq', '단호박 스프', '복부 팽만 · 피부 · 수면을 살펴보는 날')
      }
    },
    {
      iso: '2027-01-07', test: '카페인',
      meals: {
        am: CLM('sol', '커피 한 잔 + 사과 · 아몬드', '오늘의 테스트는 카페인 — 한 잔만, 두근거리면 저녁에 적어 둬요'),
        noon: CLM('sol', '나물 비빔밥 (현미)', '국간장 · 들기름 양념장으로 가볍게'),
        pm: CLM('liq', '야채 스프', '내일 아침 출국 — 짐은 오늘 밤에 싸 두기')
      }
    }
  ];

  /* 목록에서 날짜 찾기 — 없으면 -1 */
  function clpIdx(list, iso) {
    for (var i = 0; i < list.length; i++) if (list[i].iso === iso) return i;
    return -1;
  }
  /* 🔄 다른 메뉴로 돌린 횟수 (날짜별) */
  function clpOffset(iso) {
    var r = careStore().days[iso];
    return (r && r.off) ? (r.off | 0) : 0;
  }

  /* 그날의 단계·메뉴 — off 만큼 같은 단계 안에서 돌려서 돌려줍니다 */
  function clpPlan(iso, off) {
    var i, j, d, no, party, pick;
    if (typeof off !== 'number') off = clpOffset(iso);

    /* ⓐ 워밍업 (12/7 ~ 12/9) — 고형식 3끼 */
    i = clpIdx(CLP_WARMUP, iso);
    if (i >= 0) {
      j = (i + off) % CLP_WARMUP.length;
      d = CLP_WARMUP[j];
      return {
        key: 'warm', label: (j === 0 ? '시작 전 · 가볍게' : '워밍업 ' + j + '일'),
        lead: '아직 클렌즈 전 — 하루 세 끼 고형식으로 몸을 데우는 구간이에요.',
        meals: d.meals, swap: CLP_WARMUP.length > 1, pos: j + 1, tot: CLP_WARMUP.length, posLabel: '메뉴 ' + (j + 1) + '/' + CLP_WARMUP.length,
        alt: (off && j !== i) ? dayLabel(d.iso) + ' 안으로 돌렸어요' : ''
      };
    }
    /* ⓑ 12/10(목) — 점심 쿠우쿠우 예외 (워밍업 마무리) — 고형식 3끼, 점심만 자유식 */
    if (iso === CLP_EXCEPT.iso) {
      return {
        key: 'except', label: '쿠우쿠우 예외 · 워밍업 마무리',
        lead: '점심만 자유식이에요 — 구운 생선 · 오리 · 샐러드 · 과일 위주로 고르고, 저녁은 가볍게 마쳐 12시간 공복. 준비기는 12/12(토)부터.',
        meals: CLP_EXCEPT.meals, swap: false, alt: ''
      };
    }
    /* ⓒ 준비기 2일 (12/12 ~ 12/13) — 고형식 3끼 */
    i = clpIdx(CLP_PREP, iso);
    if (i >= 0) {
      j = (i + off) % CLP_PREP.length;
      d = CLP_PREP[j];
      return {
        key: 'prep', label: '준비기 ' + (j + 1) + '일차 (' + CLP_PREP.length + '일 중)',
        lead: d.note || '제거식 안에서 하루 세 끼 고형식 — 클렌즈를 맞을 몸 만들기.',
        meals: d.meals, swap: CLP_PREP.length > 1, pos: j + 1, tot: CLP_PREP.length, posLabel: '메뉴 ' + (j + 1) + '/' + CLP_PREP.length,
        alt: (off && j !== i) ? '준비기 ' + (j + 1) + '일차 안으로 돌렸어요' : ''
      };
    }
    /* ⓓ 클렌즈 21일 (12/14 ~ 1/3) — 아침 액상 · 점심 고형식 · 저녁 액상 */
    if (iso >= CLP_CLEANSE_FROM && iso <= CLP_CLEANSE_TO) {
      no = careDiff(CLP_CLEANSE_FROM, iso) + 1;
      party = (iso === CLP_PARTY);
      pick = (no - 1 + off);
      var am = CLP_SMOOTHIE[pick % CLP_SMOOTHIE.length];
      var noon = party ? CLP_SMOOTHIE[(pick + 1) % CLP_SMOOTHIE.length] : CLP_LUNCH[pick % CLP_LUNCH.length];
      var pm = party
        ? CLM('sol', '저녁 약속 — 구이 · 채소 위주로 고르기', '술과 밀가루 · 단 양념은 빼고, 고기는 닭 · 오리 · 생선 구이로 골라요. 돼지 · 소고기 구이는 클린 기간엔 쉬고, 채소 · 쌈 위주로. 밥은 조금만, 마무리는 물이나 무가당 탄산수')
        : CLP_SOUP[pick % CLP_SOUP.length];
      return {
        key: 'cleanse', label: '시즌1 클렌즈 ' + no + '일차 (21일 중)',
        lead: party
          ? '오늘만 순서를 바꿔요 — 점심 액상 · 저녁 고형식(약속). 저녁은 12시간 공복 계산에 넣어 두세요.'
          : '아침 · 저녁은 액상 한 잔, 점심은 고형식 한 접시(채소 80%). 저녁을 마치면 12시간 공복.',
        meals: { am: am, noon: noon, pm: pm }, swap: true, pos: ((pick % CLP_LUNCH.length) + 1), tot: CLP_LUNCH.length, posLabel: '점심 레시피 ' + ((pick % CLP_LUNCH.length) + 1) + '/21',
        alt: (off && (pick % CLP_LUNCH.length) !== ((no - 1) % CLP_LUNCH.length)) ? '점심 ' + (((pick % CLP_LUNCH.length)) + 1) + '번 레시피로 돌렸어요' : '', party: party
      };
    }
    /* ⓔ 재도입기 시즌1 (1/4 ~ 1/7) — 하루 한 가지 테스트 (시즌1 기록 그대로) */
    i = clpIdx(CLP_REINTRO, iso);
    if (i >= 0) {
      d = CLP_REINTRO[i];
      return {
        key: 'reintro', label: '시즌1 재도입 ' + (i + 1) + '일차 · 오늘의 테스트: ' + d.test,
        lead: '쉬었던 재료를 하루에 하나씩만 — 속 쓰림 · 팽만 · 피부 · 수면을 저녁에 한 줄로 남겨요.',
        meals: d.meals, swap: false, pos: i + 1, tot: CLP_REINTRO.length, alt: ''
      };
    }
    /* ⓕ 시즌1과 시즌2 사이 (1/8 ~ 2/19) — 시즌1 완료, 시즌2 준비 전 (2027-01-02 밤 확정 일정) */
    if (iso > CLP_REINTRO_TO && iso < CLP_S2_PREP) {
      return {
        key: 'pre2', label: '시즌2 준비 전 · 2/22(월) 1일차',
        lead: '시즌1은 1/7(목) 재도입까지 마쳤어. 시즌2는 2/20(토) 장보기·준비 → 2/22(월) 1일차 → 3/14(일) 21일차 → 3/15(월)~3/18(목) 재도입 4일.',
        meals: null, swap: false, alt: ''
      };
    }
    /* ⓖ 시즌2 장보기·준비일 (2/20 토) — 하루 세 끼 고형식, 이틀 뒤 1일차 */
    if (iso === CLP_S2_PREP) {
      return {
        key: 'prep2', label: '시즌2 장보기 · 준비일',
        lead: '오늘 장 보고 몸을 데워요 — 하루 세 끼 고형식, 모레(2/22 월)부터 21일 클렌즈 1일차(아침 액상) 시작.',
        meals: CLP_PREP[1].meals, swap: false, alt: ''
      };
    }
    /* ⓗ 시즌2 클렌즈 21일 (2/22 ~ 3/14) — 아침 액상 · 점심 고형식 · 저녁 액상 */
    if (iso >= CLP_S2_CLEANSE_FROM && iso <= CLP_S2_CLEANSE_TO) {
      no = careDiff(CLP_S2_CLEANSE_FROM, iso) + 1;
      pick = (no - 1 + off);
      return {
        key: 'cleanse2', label: '시즌2 클렌즈 ' + no + '일차 (21일 중)',
        lead: '아침 · 저녁은 액상 한 잔, 점심은 고형식 한 접시(채소 80%). 저녁을 마치면 12시간 공복.',
        meals: { am: CLP_SMOOTHIE[pick % CLP_SMOOTHIE.length], noon: CLP_LUNCH[pick % CLP_LUNCH.length], pm: CLP_SOUP[pick % CLP_SOUP.length] },
        swap: true, pos: ((pick % CLP_LUNCH.length) + 1), tot: CLP_LUNCH.length,
        posLabel: '점심 레시피 ' + ((pick % CLP_LUNCH.length) + 1) + '/21',
        alt: (off && (pick % CLP_LUNCH.length) !== ((no - 1) % CLP_LUNCH.length)) ? '점심 ' + ((pick % CLP_LUNCH.length) + 1) + '번 레시피로 돌렸어요' : ''
      };
    }
    /* ⓘ 시즌2 재도입 4일 (3/15 ~ 3/18) — 하루 한 가지 테스트 */
    if (iso >= CLP_S2_REINTRO_FROM && iso <= CLP_S2_REINTRO_TO) {
      i = careDiff(CLP_S2_REINTRO_FROM, iso);
      d = CLP_REINTRO[i];
      return {
        key: 'reintro2', label: '시즌2 재도입 ' + (i + 1) + '일차 · 오늘의 테스트: ' + d.test,
        lead: '쉬었던 재료를 하루에 하나씩만 — 속 쓰림 · 팽만 · 피부 · 수면을 저녁에 한 줄로 남겨요.',
        meals: (i === CLP_REINTRO.length - 1)
          ? { am: d.meals.am, noon: d.meals.noon, pm: CLM('liq', '야채 스프', '재도입 마지막 날 — 내일부터는 몸에 맞는 재료로 골라 먹어요') }
          : d.meals,
        swap: false, pos: i + 1, tot: CLP_REINTRO.length, alt: ''
      };
    }
    /* ⓙ 시즌2까지 다 지난 날 */
    if (iso > CLP_S2_REINTRO_TO) {
      return { key: 'done2', label: '시즌2 클린 여정 마침', lead: '시즌2도 장보기·준비일 · 클렌즈 21일 · 재도입 4일을 다 지났어. 기록은 그대로 두고 몸에 맞는 재료로 골라 먹으면 돼.', meals: null, swap: false, alt: '' };
    }
    return { key: 'pre', label: '시작 전', lead: '12/12(토) 준비기 1일차부터 시작 — 그전까지는 가볍게.', meals: CLP_WARMUP[0].meals, swap: false, alt: '' };
  }

  /* ------------------------------------------------------------ 🗓 시즌 일정 (시즌2가 메인 · 시즌1은 이력으로 보관) */
  /* 날짜별로 지금이 어느 시즌의 어느 구간인지 한 줄 */
  function clpSeasonNow(iso) {
    if (iso < CLP_START) return { code: 'pre1', txt: '시즌1 준비 전' };
    if (iso < CLP_CLEANSE_FROM) return { code: 's1prep', txt: '시즌1 준비기' };
    if (iso <= CLP_CLEANSE_TO) return { code: 's1cleanse', txt: '시즌1 클렌즈 ' + (careDiff(CLP_CLEANSE_FROM, iso) + 1) + '일차' };
    if (iso <= CLP_REINTRO_TO) return { code: 's1reintro', txt: '시즌1 재도입 ' + (careDiff(CLP_REINTRO_FROM, iso) + 1) + '일차' };
    if (iso < CLP_S2_PREP) return { code: 's2wait', txt: '시즌2 D-' + careDiff(iso, CLP_S2_CLEANSE_FROM) + ' · 2/22(월) 1일차' };
    if (iso === CLP_S2_PREP) return { code: 's2prep', txt: '시즌2 장보기·준비일 · 모레 1일차' };
    if (iso <= CLP_S2_CLEANSE_TO) return { code: 's2cleanse', txt: '시즌2 클렌즈 ' + (careDiff(CLP_S2_CLEANSE_FROM, iso) + 1) + '일차 (21일 중)' };
    if (iso <= CLP_S2_REINTRO_TO) return { code: 's2reintro', txt: '시즌2 재도입 ' + (careDiff(CLP_S2_REINTRO_FROM, iso) + 1) + '일차 · 3/18(목) 완주' };
    return { code: 's2done', txt: '시즌2 완주 🎉' };
  }
  /* 시즌 일정 카드 — 시즌2(예정/진행/완료) + 시즌1 이력 */
  function clpSeasonHTML() {
    var today = kstToday(), h = '';
    var s2 = [
      { e: '🛒', t: '장보기 · 준비일', from: CLP_S2_PREP, to: CLP_S2_PREP, d: '1일차 전날 — 가볍게 장 보고 몸을 데워요' },
      { e: '🌿', t: '21일 클렌즈', from: CLP_S2_CLEANSE_FROM, to: CLP_S2_CLEANSE_TO, d: '아침·저녁 액상 · 점심 고형식 · 12시간 공복' },
      { e: '🍚', t: '재도입 4일', from: CLP_S2_REINTRO_FROM, to: CLP_S2_REINTRO_TO, d: '하루에 하나씩 — 달걀 · 유제품 · 귀리 · 카페인' },
      { e: '🎉', t: '시즌2 완주', from: CLP_S2_REINTRO_TO, to: CLP_S2_REINTRO_TO, d: '재도입 4일차까지 다 지나면 완주' }
    ];
    h += '<div class="hc-cl2-sz-h"><b>🥗 시즌2</b><em>' + esc(clpSeasonNow(today).txt) + '</em></div>';
    for (var i = 0; i < s2.length; i++) {
      var it = s2[i], st = (today > it.to) ? 'done' : (today >= it.from ? 'today' : 'next');
      var iso = it.from === it.to ? it.from : (it.from + ' ~ ' + it.to);
      var dl = dayLabel(it.from) + (it.to !== it.from ? ' ~ ' + dayLabel(it.to) : '');
      h += '<div class="hc-cl2-sz-row ' + st + '" data-iso="' + esc(iso) + '">' +
        '<span class="e">' + it.e + '</span>' +
        '<div class="b"><b>' + esc(it.t) + '</b><span>' + esc(dl) + ' <i>' + esc(iso) + '</i></span><p>' + esc(it.d) + '</p></div>' +
        '<span class="st">' + (st === 'done' ? '완료' : (st === 'today' ? '오늘' : '예정')) + '</span></div>';
    }
    h += '<div class="hc-cl2-sz-h s1"><b>📦 시즌1 이력</b><em>기록 보관 중</em></div>' +
      '<div class="hc-cl2-sz-row done" data-iso="2026-12-14 ~ 2027-01-03"><span class="e">📦</span><div class="b"><b>시즌1 클렌즈 21일 · 재도입 4일</b>' +
      '<span>' + esc(dayLabel(CLP_CLEANSE_FROM)) + ' ~ ' + esc(dayLabel(CLP_CLEANSE_TO)) + ' 클렌즈 · ' + esc(dayLabel(CLP_REINTRO_FROM)) + ' ~ ' + esc(dayLabel(CLP_REINTRO_TO)) + ' 재도입 <i>2026-12-14 ~ 2027-01-03 · 2027-01-04 ~ 2027-01-07</i></span>' +
      '<p>못 채운 날이 있어도 체크·메모는 그대로 — 지우지 않아요</p></div><span class="st">이력</span></div>' +
      '<p class="hc-note">시즌2는 2월 20일(토) 장보기·준비일 → 2월 22일(월) 1일차 → 3월 14일(일) 21일차 → 3월 15일(월)~18일(목) 재도입 4일.</p>';
    return h;
  }

  function clpRowHTML(k, it, on) {
    var em = k === 'am' ? '🌅 아침' : (k === 'noon' ? '☀️ 점심' : '🌙 저녁');
    return '<label class="hc-meal-row' + (on ? ' done' : '') + '">' +
      '<input type="checkbox" data-meal-chk="' + k + '"' + (on ? ' checked' : '') + '>' +
      '<span class="hc-meal-t"><b>' + em + ' <em class="' + (it.k === 'liq' ? 'liq' : 'sol') + '">' +
      (it.k === 'liq' ? '액상' : '고형식') + '</em></b>' +
      '<span class="hc-meal-n">' + esc(it.t) + '</span>' +
      '<span class="hc-meal-d">' + esc(it.d) + '</span></span></label>';
  }

  function clpNextHTML(iso) {
    var nx = dayAdd(iso, 1), p = clpPlan(nx, 0), h = '';
    if (!p.meals) return '<p class="hc-note">' + esc(p.lead) + '</p>';
    h += '<p class="hc-meal-next-h">' + esc(dayLabel(nx)) + ' · ' + esc(p.label) + '</p>';
    var ks = ['am', 'noon', 'pm'];
    for (var i = 0; i < ks.length; i++) {
      var it = p.meals[ks[i]];
      if (!it) continue;
      h += '<div class="hc-meal-nrow"><b>' + (ks[i] === 'am' ? '아침' : ks[i] === 'noon' ? '점심' : '저녁') + '</b>' +
        '<span>' + esc(it.t) + '</span></div>';
    }
    return h;
  }

  /* 카드 한 장 — 오늘 무엇을 먹는지 맨 위에서 끝내기 */
  function mealHTML(iso) {
    var p = clpPlan(iso), rec = careRec(iso), n = 0, k, ks = ['am', 'noon', 'pm'], h = '';
    for (k = 0; k < ks.length; k++) if (rec.meal[ks[k]]) n++;
    h += '<section class="hc-card hc-meal">' +
      '<div class="hc-card-head"><h3>🍽️ 오늘의 추천 식단</h3><span class="hc-tiny" id="hcMealCnt">' + n + '/3</span></div>' +
      '<p class="hc-meal-top"><b>' + esc(p.label) + '</b><span>' + esc(dayLabel(iso)) + (iso === kstToday() ? ' · 오늘' : '') + '</span></p>' +
      '<p class="hc-meal-lead">' + esc(p.lead) + '</p>';
    if (!p.meals) {
      /* 시즌 사이·시즌2 뒤에는 식단 대신 시즌 일정을 바로 보여줘요 */
      if (p.key === 'pre2' || p.key === 'done2') h += '<div class="hc-cl2-szwrap">' + clpSeasonHTML() + '</div>';
      h += '</section>'; return h;
    }
    for (k = 0; k < ks.length; k++) h += clpRowHTML(ks[k], p.meals[ks[k]], !!rec.meal[ks[k]]);
    h += '<div class="hc-meal-foot">' +
      (p.swap ? '<button type="button" class="hc-btn ghost sm" data-act="meal-swap">🔄 다른 메뉴</button>' : '') +
      '<button type="button" class="hc-btn ghost sm" data-act="meal-tom">' + (mealNextOpen ? '내일 식단 접기' : '내일 식단 미리보기') + '</button>' +
      (p.swap && p.posLabel ? '<span class="hc-meal-pos">' + esc(p.posLabel) + '</span>' : '') +
      '</div>';
    if (p.alt) h += '<p class="hc-meal-alt">' + esc(p.alt) + '</p>';
    if (mealNextOpen) h += '<div class="hc-meal-next" id="hcMealNext">' + clpNextHTML(iso) + '</div>';
    h += '<p class="hc-note">설탕 · 시판 소스 · 밀 · 유제품 · 가지과 · 갑각류는 빼고, 간은 국간장 · 천일염 · 들기름으로. 성분표는 한 번씩 확인해요.</p>' +
      '</section>';
    return h;
  }

  function renderMeal() {
    var wrap = $('hcMealWrap');
    if (wrap) wrap.innerHTML = mealHTML(kstToday());
  }

  /* 끼니 체크 — 날짜별로 이 폰에 저장 */
  function careMealToggle(key, on) {
    if (key !== 'am' && key !== 'noon' && key !== 'pm') return;
    var today = kstToday(), rec = careRec(today), c = careStore(), n = 0, ks = ['am', 'noon', 'pm'];
    rec.meal[key] = !!on;
    c.days[today] = rec;
    cleanSave();
    renderMeal();
    for (var i = 0; i < ks.length; i++) if (rec.meal[ks[i]]) n++;
    if (n >= 3) toast('오늘 세 끼 다 챙겼어 🍽️ 이 정도면 충분해');
  }

  /* 🔄 다른 메뉴 — 같은 단계 안에서 한 칸 돌리기 */
  function careMealSwap() {
    var today = kstToday(), c = careStore(), rec = careRec(today);
    rec.off = ((rec.off | 0) + 1) % 60;
    c.days[today] = rec;
    cleanSave();
    renderMeal();
    toast('다른 메뉴로 돌렸어 🔄 마음에 들면 그대로, 아니면 한 번 더');
  }

  var mealNextOpen = false;
  function careMealNext() {
    mealNextOpen = !mealNextOpen;
    renderMeal();
  }

  /* 21칸 도장판 — 7칸씩 세 줄(3주) */
  function careGridHTML() {
    var today = kstToday(), h = '';
    for (var d = 1; d <= CARE_SPAN; d++) {
      var iso = careDayIso(d), n = careCount(iso), cls = 'hc-care-st';
      if (n >= CARE_TOTAL) cls += ' ok';
      else if (n > 0) cls += ' part';
      if (iso === today) cls += ' today';
      else if (iso > today) cls += ' future';
      h += '<span class="' + cls + '" title="' + esc(d + '일차 · ' + dayLabel(iso) + ' · ' + n + '/' + CARE_TOTAL) + '">' +
        '<b>' + d + '</b><i>' + (n >= CARE_TOTAL ? '🌿' : (n ? n : '')) + '</i></span>';
    }
    return h;
  }

  function careGroupHTML(list, rec) {
    var h = '';
    for (var i = 0; i < list.length; i++) {
      var it = list[i], on = !!rec.c[it.k];
      h += '<label class="hc-check hc-care-chk"><input type="checkbox" data-care-chk="' + it.k + '"' + (on ? ' checked' : '') + '>' +
        '<span class="t' + (on ? ' done' : '') + '"><b>' + esc(it.t) + '</b><i>' + esc(it.d) + '</i></span></label>';
    }
    return h;
  }

  function careHTML() {
    var st = careWindow();   /* v139: 시즌 창(시즌1 12/12 · 시즌2 2/22) 또는 ⚙️에서 고른 시작일 */
    var h = '';

    /* ⓪ 🍽️ 오늘의 추천 식단 — 앱을 열자마자 오늘 뭘 먹는지 (2026-12-07 초희 요청) */
    h += '<div id="hcMealWrap">' + mealHTML(kstToday()) + '</div>';

    /* ① 오늘 · 21일 진행률 · 도장판 */
    h += '<section class="hc-card hc-care-hero">' +
      '<div class="hc-card-head"><h3>🌿 21일 소마토·아로마 케어 일지</h3><span class="hc-tiny" id="hcCareCnt">0/' + CARE_TOTAL + '</span></div>' +
      '<div class="hc-care-top"><div class="hc-care-day" id="hcCareDay">Day <b>1</b> / ' + CARE_SPAN + '</div>' +
      '<div class="hc-care-sub" id="hcCareSub">' + esc(dayLabel(st.start)) + ' 시작</div></div>' +
      '<p class="hc-care-season" id="hcCareSeason"></p>' +
      '<div class="hc-cl2-prog"><i id="hcCareBar" style="width:0%"></i></div>' +
      '<div class="hc-care-grid" id="hcCareGrid"></div>' +
      '<div class="hc-care-legend"><span class="lg ok">🌿 다 채운 날</span><span class="lg part">일부</span><span class="lg today">오늘</span><span class="lg">남은 날</span></div>' +
      '<p class="hc-care-msg" id="hcCareMsg"></p>' +
      '</section>';

    /* ② 아로마 롤온 — 하루 3회 */
    h += '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🧴 아로마 롤온</h3><span class="hc-tiny" id="hcCareAromaCnt">0/3</span></div>' +
      '<p class="hc-care-blend"><b>편백 · 네롤리 · 베티버</b> 블렌딩(호호바 10ml에 5%)을 하루 2~3회 — 자리만 바꿔서 발라요.</p>' +
      '<div id="hcCareAroma"></div>' +
      '<p class="hc-note">눈·점막·상처는 피하고, 개봉 후 3개월 안에 다 써요 · 피부가 붉어지거나 임신·수유 중이면 멈추고 전문가와 상의하세요</p>' +
      '</section>';

    /* ③ 몸·호흡 4가지 */
    h += '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🧘 몸·호흡 4가지</h3><span class="hc-tiny" id="hcCareBodyCnt">0/4</span></div>' +
      '<div id="hcCareBody"></div>' +
      '<p class="hc-note">더 세게 버티기보다 <b>힘을 빼는 쪽</b> — 통증이 생기면 바로 멈춰요</p>' +
      '</section>';

    /* ④ 하루 루틴 3가지 */
    h += '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🌤 하루 루틴</h3><span class="hc-tiny" id="hcCareRoutineCnt">0/3</span></div>' +
      '<div id="hcCareRoutine"></div>' +
      '</section>';

    /* ⑤ 오늘의 몸 감각 한 줄 */
    h += '<section class="hc-card hc-care-memo">' +
      '<div class="hc-card-head"><h3>📝 오늘의 몸 감각 한 줄</h3><span class="hc-tiny" id="hcCareMemoAt">이 폰에 저장</span></div>' +
      '<input class="hc-input" id="hcCareMemo" type="text" maxlength="160" autocomplete="off" placeholder="예: 아침엔 목이 뻣뻣했는데 롤온 뒤 조금 풀렸다">' +
      '<div class="hc-row" style="margin-top:8px"><button type="button" class="hc-btn primary" data-act="care-memo">📝 오늘 한 줄 저장</button></div>' +
      '<details class="hc-fold"><summary>📖 최근 한 줄 (7일)</summary><div id="hcCareHist"></div></details>' +
      '<p class="hc-note">잘했는지 대신 <b>몸이 어땠는지</b>만 — 21일 뒤에 내 몸의 변화가 보여요</p>' +
      '</section>';

    /* ⑥ 시작일 (Day 계산) */
    h += '<details class="hc-fold hc-care-set"><summary>⚙️ 시작일 바꾸기 (Day 계산)</summary>' +
      '<div class="hc-field"><label for="hcCareStart">21일 시작일</label>' +
      '<input class="hc-input" id="hcCareStart" type="date" value="' + esc(st.start) + '"></div>' +
      '<p class="hc-note">시작일만 바뀌어요 — 이미 체크한 날짜의 기록은 지워지지 않아요</p>' +
      '</details>';

    /* ⑦ 안내 */
    h += '<p class="hc-cl2-caution">이 일지는 요가·아로마 1:1 상담에서 받은 롤온·운동·호흡 처방을 매일 체크하도록 옮긴 <b>자기 관리 기록</b>이에요. 몸 상태·복용 중인 것이 있다면 실제 판단은 담당 전문가와 상의하고, 어지럼·두근거림 같은 증상이 이어지면 무리하지 마세요.</p>';

    return h;
  }

  function careHistHTML() {
    /* v139: 시작일·시즌 창과 상관없이 최근 7일(날짜 기준)에 남긴 한 줄 — 시즌1에 남긴 메모도 그대로 보여요 */
    var today = kstToday(), h = '', n = 0;
    for (var k = 0; k < 7 && n < 7; k++) {
      var iso = dayAdd(today, -k), rec = careRec(iso);
      if (!rec.memo) continue;
      n++;
      h += '<div class="hc-care-hrow"><span class="d">' + esc(dayLabel(iso)) + '</span>' +
        '<span class="n">' + careCount(iso) + '/' + CARE_TOTAL + '</span>' +
        '<span class="m">' + esc(rec.memo) + '</span></div>';
    }
    return n ? h : '<p class="hc-note">아직 남긴 한 줄이 없어요 — 오늘부터 한 줄씩 쌓아 보세요</p>';
  }

  /* 🗓 케어 일지 시즌 한 줄 — 시즌2가 메인, 시즌1은 이력으로 보관 */
  function careSeasonLine(win, today) {
    var s1 = careDoneIn(CARE_S1_START);
    if (win.n === 2) {
      if (today > win.end) return '🥗 시즌2 케어 21일 완주 🎉 · 시즌1 기록 ' + s1 + '일 보관 중';
      return '🥗 시즌2 · ' + dayLabel(win.start) + '~' + dayLabel(win.end) + ' · 시즌1 기록 ' + s1 + '일 보관 중';
    }
    if (win.n === 1) return '🥗 시즌1 · ' + dayLabel(win.start) + '~' + dayLabel(win.end) + ' · 시즌2는 ' + dayLabel(CARE_S2_START) + ' 시작';
    return '⚙️ 내가 고른 시작일 · ' + dayLabel(win.start) + '~' + dayLabel(win.end);
  }

  function renderCare() {
    var today = kstToday(), rec = careRec(today), n = careCount(today), no = careDayNo(), win = careWindow();
    var grid = $('hcCareGrid');
    if (grid) grid.innerHTML = careGridHTML();
    renderMeal();
    var day = $('hcCareDay');
    if (day) {
      day.innerHTML = no < 1
        ? '<b>' + esc(dayLabel(win.start)) + '</b> 시작 · D-' + (1 - no)
        : (no > CARE_SPAN ? 'Day <b>' + CARE_SPAN + '</b> / ' + CARE_SPAN + ' · 완주 🎉'
          : 'Day <b>' + no + '</b> / ' + CARE_SPAN);
    }
    careText('hcCareSub', dayLabel(today) + ' · 다 채운 날 ' + careCompleteDays() + '일');
    careText('hcCareSeason', careSeasonLine(win, today));
    var bar = $('hcCareBar');
    if (bar) bar.style.width = Math.round(n / CARE_TOTAL * 100) + '%';
    careText('hcCareCnt', n + '/' + CARE_TOTAL);
    careText('hcCareMsg', careMsg(n, no));
    var a = $('hcCareAroma');
    if (a) a.innerHTML = careGroupHTML(CARE_AROMA, rec);
    var b = $('hcCareBody');
    if (b) b.innerHTML = careGroupHTML(CARE_BODY, rec);
    var r = $('hcCareRoutine');
    if (r) r.innerHTML = careGroupHTML(CARE_ROUTINE, rec);
    careText('hcCareAromaCnt', careGroupCount(CARE_AROMA, rec) + '/' + CARE_AROMA.length);
    careText('hcCareBodyCnt', careGroupCount(CARE_BODY, rec) + '/' + CARE_BODY.length);
    careText('hcCareRoutineCnt', careGroupCount(CARE_ROUTINE, rec) + '/' + CARE_ROUTINE.length);
    var act = (typeof document !== 'undefined' && document.activeElement) || null;
    var mi = $('hcCareMemo');
    if (mi && mi !== act) mi.value = rec.memo || '';
    careText('hcCareMemoAt', rec.memo ? '저장됨 ✓' : '이 폰에 저장');
    var hist = $('hcCareHist');
    if (hist) hist.innerHTML = careHistHTML();
    var st = $('hcCareStart');
    if (st && st !== act) st.value = win.start;
  }

  function careToggle(key, on) {
    var today = kstToday(), rec = careRec(today), c = careStore();
    rec.c[key] = !!on;
    c.days[today] = rec;
    /* 오래된 기록 정리(60일) — 오늘 것은 남긴다 */
    var keys = Object.keys(c.days);
    if (keys.length > 60) {
      keys.sort();
      for (var i = 0; i < keys.length - 60; i++) if (keys[i] !== today) delete c.days[keys[i]];
    }
    cleanSave();
    renderCare();
    if (on && careCount(today) >= CARE_TOTAL) toast('오늘 10개 다 채웠어 🌿 이 정도면 충분해');
  }

  function careMemoSave(silent) {
    var mi = $('hcCareMemo');
    if (!mi) return;
    var today = kstToday(), rec = careRec(today), c = careStore();
    rec.memo = String(mi.value || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    c.days[today] = rec;
    cleanSave();
    careText('hcCareMemoAt', rec.memo ? '저장됨 ✓' : '이 폰에 저장');
    var hist = $('hcCareHist');
    if (hist) hist.innerHTML = careHistHTML();
    if (!silent) toast(rec.memo ? '오늘 몸 감각 한 줄 저장했어 📝' : '한 줄을 비웠어요');
  }

  function careSetStart(v) {
    var val = String(v || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return;
    var c = careStore();
    if (c.start === val && c.startBy === 'user') return;
    c.start = val;
    c.startBy = 'user';
    cleanSave();
    renderCare();
    toast('시작일을 ' + dayLabel(val) + '(으)로 바꿨어 — 체크한 기록은 그대로야');
  }

  /* 🥗 클린 탭 안 두 칸 — ① 케어 일지(매일 쓰는 칸) ② 하루일정표(참고용) */
  function clSub(which) {
    if (which !== 'plan' && which !== 'diary') which = 'diary';
    S.clean.sub = which;
    cleanSave();
    var seg = $('hcClSub');
    if (seg) {
      var bs = seg.querySelectorAll('[data-cl-sub]');
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-cl-sub') === which);
    }
    var d = $('hcClPane-diary'), p = $('hcClPane-plan');
    if (d) d.hidden = (which !== 'diary');
    if (p) p.hidden = (which !== 'plan');
    if (which === 'diary') renderCare();
    else { renderCleanNow(); renderCleanFast(); renderCleanChecks(); }
  }

  /* 🤖 나만의 AI 프롬프트 (v127) — 눌러서 복사해 비서에게 바로 시키는 문장 모음.
     공개 저장소라 이름·학교·주소 같은 개인정보는 넣지 않고 '초1'·'아이'·'비서' 같은 말만 쓴다. */
  var PR_CATS = [
    { k: 'kid', label: '🎒 초1 학습·독서·일기' },
    { k: 'home', label: '🏠 살림·식단·장보기' },
    { k: 'write', label: '📝 글쓰기·기사·콘텐츠' },
    { k: 'money', label: '💰 돈·일정·미루기 방지' }
  ];
  var PR_TAG = { kid: '🎒 초1 학습', home: '🏠 살림·식단', write: '📝 글쓰기', money: '💰 돈·일정' };
  var PROMPTS = [
    /* 🎒 초1 학습·독서·일기 (6) */
    { id: 'k1', cat: 'kid', text: "책 표지 사진을 보낼 테니 줄거리 확인은 빼고, '내가 주인공이라면?' 독후감 질문 3개를 만들어 줘. 초1이 답할 수 있는 쉬운 말로." },
    { id: 'k2', cat: 'kid', text: "오늘 있었던 일을 한 줄로 말할 테니, 초1이 바로 3줄 일기를 쓸 수 있는 시작 문장 5개를 만들어 줘." },
    { id: 'k3', cat: 'kid', text: "초1이 자주 헷갈리는 받아쓰기·맞춤법 단어 15개를 뽑아 주고, 불러주기 순서와 정답표까지 만들어 줘." },
    { id: 'k4', cat: 'kid', text: "집에 있는 재료로 위험하지 않고 20분 안에 끝나는 간단한 과학실험 5가지와, 왜 그런지 1줄 설명을 만들어 줘." },
    { id: 'k5', cat: 'kid', text: "영어 단어장 사진을 보낼 테니, 원어민 발음으로 '단어 → 뜻 → 다시 단어'를 3번씩 들려주는 mp3를 만들어 줘." },
    { id: 'k6', cat: 'kid', text: "아이가 수학 문제를 틀린 사진을 보낼 테니, 틀린 이유 1줄 설명과 같은 유형의 쌍둥이 문제 3개를 만들어 줘." },
    /* 🏠 살림·식단·장보기 (4) */
    { id: 'h1', cat: 'home', text: "냉장고 재료 사진을 보낼 테니, 지금 있는 걸로 20분 안에 뚝딱 만들 수 있는 메뉴 3개를 골라 줘." },
    { id: 'h2', cat: 'home', text: "클린 식단 기준으로 이 식품(링크·성분표)을 먹어도 되는지 바로 판정해 줘. 안 되면 대신 먹을 수 있는 것도 하나 알려 줘." },
    { id: 'h3', cat: 'home', text: "이번 주 외출·행사 일정을 보고, 챙길 준비물과 이동 동선을 미리 정리해 줘." },
    { id: 'h4', cat: 'home', text: "주말에 아이와 갈 만한 근교 나들이 코스 딱 1곳만, 동선과 식사까지 묶어서 추천해 줘." },
    /* 📝 글쓰기·기사·콘텐츠 (4) */
    { id: 'w1', cat: 'write', text: "오늘 브리핑·뉴스 중에서 내 월급·살림·노후에 바로 닿는 핵심만 3줄로 풀어서 써 줘." },
    { id: 'w2', cat: 'write', text: "이 링크(릴스)의 핵심만 뽑아서, 내 여행 노트와 앱에 중복 없이 정리해 줘." },
    { id: 'w3', cat: 'write', text: "내가 쓴 글(초고)을 읽고 어색한 문장을 다듬어 줘. 독자 눈높이에 맞는 제목 3개도 뽑아 줘." },
    { id: 'w4', cat: 'write', text: "이 기사·보도자료를 초1도 알아듣는 3문장으로 바꿔 줘. 어려운 낱말은 쉬운 말로 바꾸고, 마지막에 어른에게 물어볼 질문 1개를 붙여 줘." },
    /* 💰 돈·일정·미루기 방지 (3) */
    { id: 'm1', cat: 'money', text: "보유한 쿠폰·기프티콘 중에 이번 주 안에 꼭 써야 할 것만 짚어 줘." },
    { id: 'm2', cat: 'money', text: "새로 온 메일·공지 중에 내가 직접 확인하거나 답장해야 할 것만 1줄로 추려 줘." },
    { id: 'm3', cat: 'money', text: "방금 찍은 영수증·안내문 사진에서 날짜·금액·해야 할 일만 뽑아서 캘린더에 넣어 줘." }
  ];

  function promptsHTML() {
    return '' +
      '<div class="hc-sec" id="hcHSec-prompts" hidden>' +
      '<section class="hc-card hc-pr-wrap">' +
      '<div class="hc-card-head"><h3>🤖 나만의 AI 프롬프트</h3><span class="hc-tiny" id="hcPrCount"></span></div>' +
      '<p class="hc-pr-lead">카드를 누르면 문장이 통째로 복사돼요. 비서에게 붙여넣고 <b>[사진]</b>·<b>[링크]</b> 자리만 내 것으로 바꿔 보내면 돼요.</p>' +
      '<div class="hc-seg wrap" id="hcPrCats" role="tablist" aria-label="프롬프트 갈래"></div>' +
      '<div class="hc-pr-list" id="hcPrList"></div>' +
      '<p class="hc-note">문장은 내 말투로 살짝 바꿔 보내도 그대로 돼요 · 공개 화면이라 이름·학교·주소 같은 개인정보는 넣지 않았어요</p>' +
      '</section></div>';
  }

  function prFind(id) {
    for (var i = 0; i < PROMPTS.length; i++) if (PROMPTS[i].id === id) return PROMPTS[i];
    return null;
  }
  function prCatOk(k) {
    if (k === 'all') return true;
    for (var i = 0; i < PR_CATS.length; i++) if (PR_CATS[i].k === k) return true;
    return false;
  }
  function prCountOf(k) {
    if (k === 'all') return PROMPTS.length;
    var n = 0;
    for (var i = 0; i < PROMPTS.length; i++) if (PROMPTS[i].cat === k) n++;
    return n;
  }
  function renderPrompts() {
    var cur = prCatOk(S.prCat) ? S.prCat : 'all';
    var cats = $('hcPrCats');
    if (cats) {
      var h = '<button type="button" role="tab" data-act="pr-cat" data-pr-cat="all" class="' + (cur === 'all' ? 'on' : '') + '">전체<span class="n">' + prCountOf('all') + '</span></button>';
      for (var i = 0; i < PR_CATS.length; i++) {
        var c = PR_CATS[i];
        h += '<button type="button" role="tab" data-act="pr-cat" data-pr-cat="' + c.k + '" class="' + (cur === c.k ? 'on' : '') + '">' + c.label + '<span class="n">' + prCountOf(c.k) + '</span></button>';
      }
      cats.innerHTML = h;
    }
    var list = $('hcPrList');
    if (list) {
      var out = '';
      for (var j = 0; j < PROMPTS.length; j++) {
        var p = PROMPTS[j];
        if (cur !== 'all' && p.cat !== cur) continue;
        out += '<button type="button" class="hc-pr-item" data-act="pr-copy" data-pr-id="' + p.id + '">' +
          '<span class="hc-pr-top"><span class="hc-pr-tag c-' + p.cat + '">' + esc(PR_TAG[p.cat] || p.cat) + '</span><span class="hc-pr-cp">📋 복사</span></span>' +
          '<span class="hc-pr-tx">' + esc(p.text) + '</span></button>';
      }
      list.innerHTML = out || '<div class="hc-empty">이 갈래에 맞는 프롬프트가 없어요</div>';
    }
    var cnt = $('hcPrCount');
    if (cnt) cnt.textContent = (cur === 'all' ? '전체 ' : '') + prCountOf(cur) + '개 · 누르면 복사';
  }
  function prCopy(id, btn) {
    var p = prFind(id);
    if (!p) return;
    copyText(p.text).then(function (ok) {
      if (!ok) { toast('복사가 안 됐어요 — 카드 문장을 길게 눌러 복사해 주세요'); return; }
      toast('복사됨! 비서에게 붙여넣고 [사진] 자리만 바꿔 보내');
      if (!btn) return;
      btn.classList.add('copied');
      var cp = btn.querySelector('.hc-pr-cp');
      if (cp) cp.textContent = '✓ 복사됨!';
      clearTimeout(btn._prT);
      btn._prT = setTimeout(function () {
        btn.classList.remove('copied');
        if (cp) cp.textContent = '📋 복사';
      }, 1500);
    });
  }

  /* ------------------------------------------------------------ 뼈대 그리기 */
  /* 상단 서브메뉴는 '버튼'으로만 두고, 고른 메뉴 한 칸만 화면에 남긴다.
     (길게 나열하면 폰에서 스크롤 지옥이 된다 — 초희 요청) */
  function menuBtn(group, key, emoji, label, cls) {
    var on = (group === 'work' ? S.workSec : S.homeSec) === key;
    return '<button type="button" class="' + (on ? 'on ' : '') + (cls || '') + '" data-' + group + '-sec="' + key + '">' +
      '<span class="e">' + emoji + '</span>' + esc(label) + '</button>';
  }


  /* ================================================================
     🌸 봄빛 복직 캘린더 (v133) — 뿌듯핫초 맨 위 카드
     · 1~3월 '복직 리듬' + 📊 국가데이터처 2027 연간 보도계획(1~12월 196건)
     · 공개 화면(GitHub Pages)이라 실명·직장명·연락처는 넣지 않고 일반 표현만 씀
     · 보기/달/고른 날/접기/주요만 상태는 이 폰 localStorage(hotcho_spc_v1)에 기억
     ================================================================ */
/* 2027 국가데이터처 연간 보도계획 — 원자료 mods.go.kr/ansk/file/schedule_year_2027.xlsx */
var MODS_2027 = [["2027-01-04","12:00","2026년 11월 온라인쇼핑동향","서비스업동향과",0],["2027-01-13","08:00","2026년 12월 및 연간 고용동향","고용통계과",1],["2027-01-14","12:00","2025년 공공부문 일자리통계","행정통계과",0],["2027-01-14","12:00","무급 가사노동 계산기 서비스","경제통계기획과/통계서비스기획과",0],["2027-01-20","12:00","통계지리정보서비스(SGIS) '우리동네 아동지도' 서비스","공간정보서비스과",0],["2027-01-21","12:00","MDIS-SDC 통합 포털 서비스 실시","국가데이터기획협력과",0],["2027-01-22","12:00","2026년 4/4분기 가축동향조사 결과","농어업동향과",0],["2027-01-26","12:00","2026년 12월 국내인구이동통계","인구추계팀",0],["2027-01-26","12:00","2026년 국내인구이동통계 결과","인구추계팀",0],["2027-01-27","12:00","2026년 11월 인구동향","인구동향과",0],["2027-01-28","12:00","2026년 농가판매 및 구입가격조사 결과","농어업동향과",0],["2027-01-28","12:00","2026년 양곡소비량조사 결과","농어업동향과",0],["2027-01-28","12:00","통계데이터센터(SDC) AI 데이터 분석 시범 서비스 실시","국가데이터기획협력과",0],["2027-01-29","08:00","2026년 12월 및 연간 산업활동동향","산업동향과/서비스업동향과",1],["2027-02-01","12:00","2026년 12월 및 연간 온라인쇼핑동향","서비스업동향과",0],["2027-02-02","08:00","2027년 1월 소비자물가동향","물가동향과",1],["2027-02-16","12:00","2026년 4/4분기 및 연간 기업특성별 무역통계(잠정) 결과","기업통계팀",0],["2027-02-16","12:00","2027년 전국사업체조사 실시","경제총조사과",0],["2027-02-17","08:00","2027년 1월 고용동향","고용통계과",1],["2027-02-18","12:00","2026년 4/4분기 및 연간 지역경제동향","경제통계기획과",1],["2027-02-23","12:00","2026년 3/4분기(8월기준) 임금근로 일자리동향","행정통계과",0],["2027-02-23","12:00","2026년 하반기 지역별고용조사 시군구 주요고용지표","고용통계과",0],["2027-02-24","12:00","2026년 12월 인구동향","인구동향과",0],["2027-02-24","12:00","2026년 출생·사망통계(잠정)","인구동향과",1],["2027-02-24","12:00","2027년 1월 국내인구이동통계","인구추계팀",0],["2027-02-25","12:00","2025년 임금근로일자리 소득(보수) 결과","행정통계과",0],["2027-02-25","12:00","2026년 4/4분기 가계동향조사 결과 (2026년 연간 지출 포함)","가계수지동향과",1],["2027-02-26","12:00","2026년 경지면적조사 결과","농어업통계과",0],["2027-02-26","12:00","2026년 북한벼재배면적조사 결과","농어업통계과",0],["2027-02-26","12:00","2026년 어업생산동향조사 결과(잠정)","농어업동향과",0],["2027-03-03","08:00","2027년 1월 산업활동동향","산업동향과/서비스업동향과",1],["2027-03-04","12:00","2027년 1월 온라인쇼핑동향","서비스업동향과",0],["2027-03-05","08:00","2027년 2월 소비자물가동향","물가동향과",1],["2027-03-09","12:00","2026년 이민자체류실태및고용조사 체류자격별 외국인의 한국생활","고용통계과",0],["2027-03-11","12:00","2026년 초중고사교육비조사 결과","복지통계과",1],["2027-03-17","08:00","2027년 2월 고용동향","고용통계과",1],["2027-03-18","12:00","2026년 혼인·이혼통계","인구동향과",1],["2027-03-23","12:00","2024년 지역공급사용표 결과","경제통계기획과",0],["2027-03-24","12:00","2027년 1월 인구동향","인구동향과",0],["2027-03-24","12:00","2027년 2월 국내인구이동통계","인구추계팀",0],["2027-03-25","12:00","2025년 일자리행정통계 임금근로자 부채","행정통계과",0],["2027-03-25","12:00","2026년 어류양식동향조사 결과(잠정)","농어업동향과",0],["2027-03-26","12:00","2026년산 논벼(쌀) 생산비조사 결과","농어업동향과",0],["2027-03-30","12:00","2026년 4/4분기 및 2026년 연간 실질 지역내총생산(잠정)","소득통계과",1],["2027-03-31","08:00","2027년 2월 산업활동동향","산업동향과/서비스업동향과",1],["2027-04-01","12:00","2027년 2월 온라인쇼핑동향","서비스업동향과",0],["2027-04-02","08:00","2027년 3월 소비자물가동향","물가동향과",1],["2027-04-07","12:00","2026 한국의 사회지표","사회통계기획과",0],["2027-04-13","12:00","2026년 4/4분기 생활인구 산정 결과","빅데이터통계과",0],["2027-04-14","08:00","2027년 3월 고용동향","고용통계과",1],["2027-04-15","12:00","2025년 기준 장래인구추계를 반영한 내·외국인 인구추계: 2025-2045년","인구추계팀",1],["2027-04-16","12:00","2026년 농림어업조사 결과","농어업통계과",0],["2027-04-22","12:00","2026년 하반기 지역별고용조사 취업자의 산업 및 직업별 특성","고용통계과",0],["2027-04-23","12:00","2027년 1/4분기 가축동향조사 결과","농어업동향과",0],["2027-04-28","12:00","2027년 2월 인구동향","인구동향과",0],["2027-04-28","12:00","2027년 3월 국내인구이동통계","인구추계팀",0],["2027-04-29","12:00","2027년 재배면적조사 결과_마늘, 양파","농어업통계과",0],["2027-04-30","08:00","2027년 3월 산업활동동향","산업동향과/서비스업동향과",1],["2027-05-04","08:00","2027년 4월 소비자물가동향","물가동향과",1],["2027-05-04","12:00","2027년 3월 온라인쇼핑동향","서비스업동향과",0],["2027-05-12","08:00","2027년 4월 고용동향","고용통계과",1],["2027-05-14","12:00","2027년 1분기 기업특성별 무역통계(잠정) 결과","기업통계팀",0],["2027-05-19","12:00","2027년 1/4분기 지역경제동향","경제통계기획과",1],["2027-05-20","12:00","장래인구추계(시도편):2025~2055년","인구추계팀",1],["2027-05-21","12:00","2026년 축산물생산비조사 결과","농어업동향과",0],["2027-05-25","12:00","2026년 4/4분기(11월기준) 임금근로 일자리동향","행정통계과",0],["2027-05-26","12:00","2027년 3월 인구동향","인구동향과",0],["2027-05-26","12:00","2027년 4월 국내인구이동통계","인구추계팀",0],["2027-05-27","12:00","2027년 1/4분기 가계동향조사 결과","가계수지동향과",1],["2027-05-28","12:00","2026년 농가 및 어가경제조사 결과","농어업동향과",0],["2027-05-31","08:00","2027년 4월 산업활동동향","산업동향과/서비스업동향과",1],["2027-06-01","12:00","2027년 4월 온라인쇼핑동향","서비스업동향과",0],["2027-06-02","08:00","2027년 5월 소비자물가동향","물가동향과",1],["2027-06-03","12:00","2025년 일자리이동통계 결과","행정통계과",0],["2027-06-09","08:00","2027년 5월 고용동향","고용통계과",1],["2027-06-21","14:00","제14회 국가데이터처-UNFPA 인구서머세미나 개최","인구총조사과",0],["2027-06-22","12:00","일하는 고령자의 생활과 의식","사회통계기획과",0],["2027-06-23","12:00","2027년 4월 인구동향","인구동향과",0],["2027-06-23","12:00","2027년 5월 국내인구이동통계","인구추계팀",0],["2027-06-24","12:00","2026년 귀농어·귀촌인통계","농어업통계과",0],["2027-06-24","12:00","2026년 하반기 지역별고용조사 맞벌이 가구 및 1인 가구 취업 현황","고용통계과",0],["2027-06-25","12:00","2027년 재배면적조사 결과_맥류, 봄감자, 사과, 배","농어업통계과",0],["2027-06-29","12:00","2025년 기준 경제총조사 결과(확정)","경제총조사과",0],["2027-06-29","12:00","2027년 1/4분기 생활인구 산정 결과","빅데이터통계과",0],["2027-06-29","12:00","2027년 1/4분기 실질 지역내총생산(잠정)","소득통계과",1],["2027-06-30","08:00","2027년 5월 산업활동동향","산업동향과/서비스업동향과",1],["2027-06-30","12:00","생성형 인공지능(AI) 기반 국가통계포털 검색·활용 정식서비스","통계서비스기획과",0],["2027-07-01","12:00","2027년 5월 온라인쇼핑동향","서비스업동향과",0],["2027-07-02","08:00","2027년 6월 소비자물가동향","물가동향과",1],["2027-07-08","12:00","2026년 국제인구이동통계","인구추계팀",0],["2027-07-14","08:00","2027년 6월 고용동향","고용통계과",1],["2027-07-21","12:00","2026년 국민대차대조표 결과(잠정)","소득통계과",1],["2027-07-22","12:00","2027년 5월 경제활동인구조사 청년층 부가조사 결과","고용통계과",0],["2027-07-23","12:00","2027년 2/4분기 가축동향조사 결과","농어업동향과",0],["2027-07-27","12:00","2026년 인구주택총조사(전수) 결과","인구총조사과",1],["2027-07-28","12:00","2027년 5월 인구동향","인구동향과",0],["2027-07-28","12:00","2027년 6월 국내인구이동통계","인구추계팀",0],["2027-07-29","12:00","2027년 보리, 마늘, 양파 생산량조사 결과","농어업통계과",0],["2027-07-29","12:00","중장년층의 생활시간 변화상(가칭, 기획보도)","사회통계기획과",0],["2027-07-30","08:00","2027년 6월 산업활동동향","산업동향과/서비스업동향과",1],["2027-08-02","12:00","2025년 소득이동통계 결과","정책통계연구실",0],["2027-08-02","12:00","2027년 6월 온라인쇼핑동향","서비스업동향과",0],["2027-08-03","08:00","2027년 7월 소비자물가동향","물가동향과",1],["2027-08-04","12:00","2027년 5월 경제활동인구조사 고령층 부가조사 결과","고용통계과",0],["2027-08-11","08:00","2027년 7월 고용동향","고용통계과",1],["2027-08-12","12:00","2027년 2분기 기업특성별 무역통계(잠정) 결과","기업통계팀",0],["2027-08-17","12:00","사회적 현물이전을 반영한 소득통계 작성 결과","복지통계과",0],["2027-08-18","12:00","2027년 2/4분기 지역경제동향","경제통계기획과",1],["2027-08-23","12:00","2027년 1/4분기(2월기준) 임금근로 일자리동향","행정통계과",0],["2027-08-24","12:00","2025년 연금통계 결과","행정통계과",0],["2027-08-25","12:00","2026년 출생통계","인구동향과",1],["2027-08-25","12:00","2027년 6월 인구동향","인구동향과",0],["2027-08-25","12:00","2027년 7월 국내인구이동통계","인구추계팀",0],["2027-08-26","12:00","2026년 건설업조사 결과(잠정) [공사실적 부문]","산업통계과",0],["2027-08-26","12:00","2027년 2/4분기 가계동향조사 결과","가계수지동향과",1],["2027-08-27","12:00","2027년 재배면적조사 결과_벼, 고추","농어업통계과",0],["2027-08-31","08:00","2027년 7월 산업활동동향","산업동향과/서비스업동향과",1],["2027-08-31","12:00","제33회 통계의 날 기념행사 실시","운영지원과",0],["2027-09-01","12:00","2027년 7월 온라인쇼핑동향","서비스업동향과",0],["2027-09-02","08:00","2027년 8월 소비자물가동향","물가동향과",1],["2027-09-08","12:00","2025년 국민이전계정","경제통계기획과",0],["2027-09-08","12:00","2027년 봄감자 생산량조사 결과","농어업통계과",0],["2027-09-09","12:00","장래가구추계: 2025~2055년","인구동향과",1],["2027-09-22","08:00","2027년 8월 고용동향","고용통계과",1],["2027-09-23","12:00","2025년 기준 장래인구추계를 반영한 세계와 한국의 인구현황 및 전망","인구추계팀",1],["2027-09-27","12:00","2026년 전국사업체조사 결과(잠정)","경제총조사과",0],["2027-09-27","12:00","생애단계별 행정통계 기획보도(제목 미정)","행정통계과",0],["2027-09-28","12:00","2026년 사망원인통계","인구동향과",1],["2027-09-28","12:00","2027년 2/4분기 생활인구 산정 결과","빅데이터통계과",0],["2027-09-28","12:00","2027년 2/4분기 실질 지역내총생산(잠정)","소득통계과",1],["2027-09-29","12:00","2027년 7월 인구동향","인구동향과",0],["2027-09-29","12:00","2027년 8월 국내인구이동통계","인구추계팀",0],["2027-09-30","08:00","2027년 8월 산업활동동향","산업동향과/서비스업동향과",1],["2027-10-01","12:00","2027 고령자 통계","사회통계기획과",0],["2027-10-05","08:00","2027년 9월 소비자물가동향","물가동향과",1],["2027-10-05","12:00","2027년 8월 온라인쇼핑동향","서비스업동향과",0],["2027-10-06","12:00","2026년 이주배경인구 통계 결과","인구총조사과",0],["2027-10-08","12:00","2027년 쌀 예상생산량조사 결과","농어업통계과",0],["2027-10-13","08:00","2027년 9월 고용동향","고용통계과",1],["2027-10-15","12:00","2027년 지역별고용조사 실시","고용통계과",0],["2027-10-20","12:00","2027년 8월 경제활동인구조사 근로형태별 부가조사 결과","고용통계과",0],["2027-10-21","12:00","2026년 기업생멸행정통계(잠정) 결과","기업통계팀",0],["2027-10-22","12:00","2027년 3/4분기 가축동향조사 결과","농어업동향과",0],["2027-10-27","12:00","2027년 8월 인구동향","인구동향과",0],["2027-10-27","12:00","2027년 9월 국내인구이동통계","인구추계팀",0],["2027-10-29","08:00","2027년 9월 산업활동동향","산업동향과/서비스업동향과",1],["2027-10-29","12:00","2027년 재배면적조사 결과_가을배추, 가을무","농어업통계과",0],["2027-11-01","12:00","2027년 9월 온라인쇼핑동향","서비스업동향과",0],["2027-11-02","08:00","2027년 10월 소비자물가동향","물가동향과",1],["2027-11-03","12:00","2027년 8월 경제활동인구조사 비경제활동인구 부가조사 결과","고용통계과",0],["2027-11-03","12:00","2027년 8월 경제활동인구조사 비임금근로 부가조사 결과","고용통계과",0],["2027-11-04","12:00","2026년 다문화인구동태 통계","인구동향과",0],["2027-11-09","12:00","2027년 3분기 기업특성별 무역통계(잠정) 결과","기업통계팀",0],["2027-11-10","08:00","2027년 10월 고용동향","고용통계과",1],["2027-11-11","12:00","2027 사회조사 결과","사회통계기획과",0],["2027-11-12","12:00","2027년 쌀 생산량조사 결과","농어업통계과",0],["2027-11-16","12:00","2026년 주택소유통계","행정통계과",0],["2027-11-17","12:00","2027년 3/4분기 지역경제동향","경제통계기획과",1],["2027-11-19","12:00","2027년 고추, 참깨, 고랭지감자 생산량조사 결과","농어업통계과",0],["2027-11-23","12:00","2027년 2/4분기(5월기준) 임금근로 일자리동향","행정통계과",0],["2027-11-24","12:00","2027년 10월 국내인구이동통계","인구추계팀",0],["2027-11-24","12:00","2027년 9월 인구동향","인구동향과",0],["2027-11-24","12:00","27년 2분기 기업생멸행정통계(가칭, 실험적통계)","기업통계팀",0],["2027-11-25","12:00","2027년 3/4분기 가계동향조사 결과","가계수지동향과",1],["2027-11-30","08:00","2027년 10월 산업활동동향","산업동향과/서비스업동향과",1],["2027-12-01","12:00","2027년 10월 온라인쇼핑동향","서비스업동향과",0],["2027-12-02","08:00","2027년 11월 소비자물가동향","물가동향과",1],["2027-12-06","14:00","2027년 적극행정 우수공무원 및 우수부서 포상","혁신행정담당관",0],["2027-12-07","12:00","2026년 생명표","인구동향과",0],["2027-12-08","12:00","2025년 인구동태패널통계 결과","사회통계기획과",0],["2027-12-08","12:00","2027년 가계금융복지조사 결과","복지통계과",1],["2027-12-09","12:00","2026년 운수업조사 결과(잠정) (물류산업통계 포함)","산업통계과",0],["2027-12-09","12:00","2026년 일자리행정통계 결과","행정통계과",0],["2027-12-09","12:00","장래가구추계(시도편): 2025~2055년","인구동향과",1],["2027-12-10","12:00","2026년 신혼부부통계","행정통계과",0],["2027-12-14","12:00","2026년 건설업조사 결과(잠정) [기업실적 부문]","산업통계과",0],["2027-12-14","12:00","2026년 퇴직연금통계 결과","행정통계과",0],["2027-12-14","12:00","2027 통계로 보는 1인가구","사회통계기획과",0],["2027-12-15","08:00","2027년 11월 고용동향","고용통계과",1],["2027-12-15","12:00","2026년 광업제조업조사 결과(잠정)","산업통계과",0],["2027-12-16","12:00","2026년 기준 기업활동조사 결과(잠정)","기업통계팀",0],["2027-12-16","12:00","2026년 서비스업조사 결과(잠정)","산업통계과",0],["2027-12-16","12:00","2026년 육아휴직통계 결과","사회통계기획과",0],["2027-12-20","12:00","2027년 이민자체류실태및고용조사 결과","고용통계과",0],["2027-12-21","12:00","2026년 생애단계별 행정통계 결과","행정통계과",0],["2027-12-22","12:00","2027 북한의 주요통계지표","국제협력담당관",0],["2027-12-22","12:00","2027년 10월 인구동향","인구동향과",0],["2027-12-22","12:00","2027년 11월 국내인구이동통계","인구추계팀",0],["2027-12-23","12:00","2026년 일자리행정통계 개인사업자 부채(잠정)","행정통계과",0],["2027-12-23","12:00","2026년 프랜차이즈(가맹점)통계 결과(잠정)","산업통계과",0],["2027-12-23","12:00","2027년 가을배추·무, 콩, 사과, 배 생산량조사 결과","농어업통계과",0],["2027-12-29","12:00","2026년 지역소득(잠정)","소득통계과",1],["2027-12-29","12:00","2027년 3/4분기 생활인구 산정 결과","빅데이터통계과",0],["2027-12-30","08:00","2027년 11월 산업활동동향","산업동향과/서비스업동향과",1],["2027-12-30","12:00","2027년 3/4분기 실질 지역내총생산(잠정)","소득통계과",1],["2027-12-31","08:00","2027년 12월 및 연간 소비자물가동향","물가동향과",1]];

  var SPC_MODS = MODS_2027.map(function (r) { return { d: r[0], t: r[1], ti: r[2], de: r[3], main: r[4] }; });
  var SPC_BY_DAY = {};
  (function () {
    for (var i = 0; i < SPC_MODS.length; i++) {
      var e = SPC_MODS[i];
      if (!SPC_BY_DAY[e.d]) SPC_BY_DAY[e.d] = [];
      SPC_BY_DAY[e.d].push(e);
    }
  })();
  var SPC_MAIN_N = SPC_MODS.filter(function (e) { return e.main; }).length;

  /* 복직 리듬(2027 1~3월) — 공개용 일반 표현 */
  var SPC_EV = {
    "2027-01-08": { ic: "✈️", ti: "다낭 출발! (저녁 비행기 → 4주 여행 시작)", de: "일 생각은 공항에 두고 가볍게 떠나기. 휴대폰 방해금지 켜 두고 가족이랑 4주 시작!", cl: "big" },
    "2027-01-10": { ic: "🎒", ti: "아이 캠프 시작 (주중 08:30~17:00)", de: "아이가 캠프 간 낮 시간은 온전히 내 자유시간! 마사지·네일·수영 맘껏 즐기기.", cl: "danang" },
    "2027-01-15": { ic: "🧾", ti: "연말정산 간소화 오픈", de: "신경 쓰지 마! 준혁이 간소화 PDF 챙겨서 정리해 둘게.", cl: "danang" },
    "2027-01-19": { ic: "✈️", ti: "함께 간 가족 먼저 귀국", de: "같이 간 가족이 먼저 돌아오는 날. 남은 후반전도 여유롭게!", cl: "danang" },
    "2027-02-06": { ic: "🎉", ti: "아이 캠프 수료 & 마지막 주말", de: "4주 동안 멋지게 해낸 아이도, 잘 챙긴 나도 둘 다 최고!", cl: "danang" },
    "2027-02-08": { ic: "🏠", ti: "가족 귀국 (4주 여행 끝)", de: "이제 한국에서 한 달 넘게 여유! 3월 22일(월) 첫 출근까지 천천히 숨 고르기.", cl: "big" },
    "2027-02-17": { ic: "💖", ti: "4000일 기념일!", de: "저녁 맛있게 먹으면서 기분 좋게 축하하는 날.", cl: "big" },
    "2027-02-22": { ic: "📄", ti: "행정상 복직일 · 연차 19일 소진 시작!", de: "행정상 복직일이지만 실제 출근은 3월 22일(월)! 오늘부터 2/22~26 5일 연차로 시작해, 첫 출근까지 총 19일을 쉬고 남은 1일은 비상용으로 세이브.", cl: "prep" },
    "2027-03-01": { ic: "🇰🇷", ti: "삼일절 휴일 (연차 차감 X)", de: "공휴일이라 연차에서 빠지지 않는 날! 연차 19일 소진 중 반가운 하루 휴식.", cl: "rest" },
    "2027-03-02": { ic: "🎒", ti: "아이 2학년 개학 & 새 학기 적응 챙기기", de: "개학 첫날! 새 학기 준비물 챙기고, 연차 중이라 학교 적응까지 같이 챙기는 날.", cl: "big" },
    "2027-03-15": { ic: "💡", ti: "아이템 제목만 슬쩍 고르기 (후보 3개)", de: "새로 조사할 필요 없이, 준혁이 모아 둔 취재 자산에서 제목만 하루 30분 슬쩍 골라 3개 찜하기!", cl: "prep" },
    "2027-03-19": { ic: "💾", ti: "연차 19일 소진 완료! (남은 1일은 비상용 세이브)", de: "오늘까지 연차 19일 모두 소진! 남은 1일은 3월 말 비상용으로 아껴 두고, 주말 푹 쉬며 첫 출근 준비.", cl: "prep" },
    "2027-03-22": { ic: "🌸", ti: "설레는 첫 출근!", de: "첫 주는 인사·분위기 파악만! 11년차 내공은 이미 충분해. 3/25 임금근로자 부채·3/30 GRDP 발표 참고!", cl: "big" },
    "2027-03-26": { ic: "🌿", ti: "첫 주 완주!", de: "첫 주 무사 통과 기념! 주말엔 아무 생각 없이 푹 쉬기.", cl: "go" }
  };
  var SPC_PH = {
    1: { badge: "🌴 다낭 4주 · 일 생각 ZERO", cheer: "준혁 메모: 1월 한 달은 뉴스 브리핑도 쉬고, 출입처 확인도 내가 조용히 챙길게. 아이와 햇볕만 실컷 쬐고 와!" },
    2: { badge: "☕ 귀국 후 여유 · 연차 19일 소진", cheer: "준혁 메모: 2월 8일 귀국 후 한 달 넘게 여유! 2월 22일 행정상 복직일부터 연차 19일을 차분히 소진하고, 남은 1일은 비상용으로 아껴 둘게. 3월 22일(월) 첫 출근까지 숨 고르기!" },
    3: { badge: "🌸 3월 22일(월) 첫 출근", cheer: "준혁 메모: 3월 중순엔 모아 둔 아이템 제목만 하루 30분 골라 후보 3개 찜하기! 3월 22일(월) 첫 출근 주간은 인사·분위기 파악만 — 분량 말고 쓰고 싶은 이야기 1개부터 천천히. 3/25 임금근로자 부채·3/30 GRDP 발표 참고!" }
  };
  var SPC_SUB = { 1: "다낭 4주 푹 쉬기", 2: "귀국 후 여유·연차", 3: "3/22 첫 출근" };
  var SPC_EM = { 1: "🌴", 2: "☕", 3: "🌸" };

  function spcDateFor(m) {
    if (S.spc.mode === "rhythm") { if (m === 1) return "2027-01-08"; if (m === 2) return "2027-02-08"; return "2027-03-22"; }
    var list = spcMonthList(m);
    return list.length ? list[0].d : "2027-" + pad(m) + "-01";
  }
  function spcSave() {
    save(K.spc, { mode: S.spc.mode, month: S.spc.month, date: S.spc.date, open: S.spc.open, main: S.spc.main, ml: S.spc.ml });
  }
  function spcDayList(iso) {
    var a = SPC_BY_DAY[iso] || [], out = [];
    for (var i = 0; i < a.length; i++) if (!S.spc.main || a[i].main) out.push(a[i]);
    return out;
  }
  function spcMonthList(m) {
    var pre = "2027-" + pad(m) + "-", out = [];
    for (var i = 0; i < SPC_MODS.length; i++) {
      var e = SPC_MODS[i];
      if (e.d.indexOf(pre) !== 0) continue;
      if (S.spc.main && !e.main) continue;
      out.push(e);
    }
    return out;
  }
  function spcIsLeave(iso) {
    return (iso >= "2027-02-22" && iso <= "2027-02-26") ||
      (iso >= "2027-03-02" && iso <= "2027-03-05") ||
      (iso >= "2027-03-08" && iso <= "2027-03-12") ||
      (iso >= "2027-03-15" && iso <= "2027-03-19");
  }
  function spcClassOf(iso) {
    if (SPC_EV[iso]) return SPC_EV[iso].cl;
    if (iso >= "2027-01-08" && iso <= "2027-02-07") return "danang";
    if (iso >= "2027-02-09" && iso <= "2027-02-21") return "rest";
    if (spcIsLeave(iso)) return "prep";
    if (iso >= "2027-03-22" && iso <= "2027-03-26") return "go";
    return "";
  }
  function spcDayInfo(iso) {
    if (SPC_EV[iso]) return SPC_EV[iso];
    if (iso >= "2027-01-08" && iso <= "2027-02-07") return { ti: "다낭 자유 & 충전의 날 🌴", de: "오늘 뭐가 제일 웃겼는지 아이랑 수다만 떨어도 충분한 날이야." };
    if (iso >= "2027-02-09" && iso <= "2027-02-21") return { ti: "귀국 후 숨 고르기 & 설·생활 리듬 회복 ☕", de: "빨래 정리하고, 아이 생활 리듬 맞추고, 설 음식도 챙기며 천천히 회복하는 시간." };
    if (iso >= "2027-02-22" && iso <= "2027-02-28") return { ti: "연차 19일 소진 1주 차 (2/22~26 · 5일) 🍯", de: "행정상 복직일부터 연차 시작! 첫 주는 푹 쉬며 생활 리듬 맞추는 시간." };
    if (iso >= "2027-03-02" && iso <= "2027-03-07") return { ti: "연차 19일 소진 2주 차 · 새 학기 적응 🎒", de: "아이 2학년 개학 주간! 새 학기 리듬을 같이 잡아 주는 시간." };
    if (iso >= "2027-03-08" && iso <= "2027-03-14") return { ti: "연차 19일 소진 3주 차 (3/8~12 · 5일) ☕", de: "모아 둔 아이템 제목만 슬쩍 훑어도 좋고, 나머진 내 시간 즐기기." };
    if (iso >= "2027-03-15" && iso <= "2027-03-21") return { ti: "연차 19일 소진 4주 차 · 아이템 제목만 슬쩍 💡", de: "하루 30분만 모아 둔 아이템 제목을 골라 후보 3개 찜하기! 주말엔 푹 쉬고 첫 출근 준비." };
    if (iso >= "2027-03-22" && iso <= "2027-03-26") return { ti: "첫 출근 적응 주간 🌸", de: "첫 주는 인사·분위기 파악만! 선후배들이랑 커피 한 잔 마시며 출입처 감각 천천히 깨우기." };
    if (iso < "2027-01-08") return { ti: "다낭 출국 준비 주간 🧳", de: "짐 하나씩 챙기면서 설레는 마음 키우는 날." };
    return { ti: "내 속도로 가는 봄날 🌿", de: "시청자와 내 삶 둘 다 지키는 나만의 리듬으로!" };
  }
  function spcRelItems(list) {
    var h = "";
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      h += "<li>" +
        '<span class="ti">' + (e.main ? '<i class="spc-star" title="주요 통계">★</i> ' : "") + esc(e.ti) + "</span>" +
        '<span class="de"><em class="t">' + esc(e.t) + "</em>" + esc(e.de) + "</span></li>";
    }
    return h;
  }
  function spcDetailHTML(isMods) {
    var iso = S.spc.date, pp = iso.split("-"), mm = +pp[1], dd = +pp[2];
    var dw = WEEK_NAME[new Date(+pp[0], mm - 1, dd).getDay()];
    var h = '<div class="spc-detail">';
    if (!isMods) {
      var info = spcDayInfo(iso), on = !!S.spcStamp[iso];
      h += '<div class="spc-dtop"><h4 class="spc-ddate">' + mm + "월 " + dd + "일 (" + dw + ')</h4>' +
        '<button type="button" class="spc-stamp' + (on ? " on" : "") + '" data-spc-stamp="' + iso + '" aria-pressed="' + on + '">' + (on ? "🌷 도장 꾹! 완료" : "🌷 기분 좋음 도장") + "</button></div>" +
        '<p class="spc-dttl">' + esc(info.ti) + "</p>" +
        '<p class="spc-ddesc">' + esc(info.de) + "</p>";
    } else {
      h += '<div class="spc-dtop"><h4 class="spc-ddate">' + mm + "월 " + dd + "일 (" + dw + ')</h4><span class="spc-dcnt">📊 국가데이터처 발표</span></div>';
    }
    var list = spcDayList(iso);
    if (!isMods) {
      if (list.length) h += '<div class="spc-lab">📊 국가데이터처 오늘 발표 ' + list.length + '건</div><ul class="spc-rel">' + spcRelItems(list) + "</ul>";
    } else {
      if (list.length) h += '<ul class="spc-rel">' + spcRelItems(list) + "</ul>";
      else h += '<p class="spc-ddesc">이 날은 발표 일정이 없어요. 날짜를 눌러 다른 날을 봐.</p>';
    }
    return h + "</div>";
  }
  function spcHTML() {
    var st = S.spc, isMods = st.mode === "mods";
    if (st.month < 1) st.month = 1;
    if (st.month > 12) st.month = 12;
    if (!isMods && st.month > 3) st.month = 3;
    var y = 2027, m = st.month;
    var h = '<div class="spc-top">' +
      '<div class="spc-ttl"><span class="e">🌸</span><div><b>봄빛 복직 캘린더</b><small>복직 리듬 1~3월 · 국가데이터처 ' + SPC_MODS.length + '건</small></div></div>' +
      '<button type="button" class="spc-fold" data-spc-act="fold" aria-expanded="' + st.open + '">' + (st.open ? "접기 ▴" : "펼치기 ▾") + "</button></div>";
    if (!st.open) return h;
    h += '<div class="spc-body">';
    h += '<div class="spc-seg" role="tablist" aria-label="캘린더 보기">' +
      '<button type="button" role="tab" data-spc-mode="rhythm" class="' + (!isMods ? "on" : "") + '" aria-selected="' + (!isMods) + '">🌸 복직 리듬 <span class="n">1~3월</span></button>' +
      '<button type="button" role="tab" data-spc-mode="mods" class="' + (isMods ? "on" : "") + '" aria-selected="' + isMods + '">📊 국가데이터처 <span class="n">' + SPC_MODS.length + "</span></button></div>";

    if (!isMods) {
      h += '<div class="spc-phase">';
      for (var p = 1; p <= 3; p++) {
        h += '<button type="button" data-spc-month="' + p + '" class="' + (m === p ? "on" : "") + '"><b>' + SPC_EM[p] + " " + p + "월</b><small>" + SPC_SUB[p] + "</small></button>";
      }
      h += "</div>";
    } else {
      h += '<div class="spc-months" role="group" aria-label="월 선택">';
      for (var mm = 1; mm <= 12; mm++) h += '<button type="button" data-spc-month="' + mm + '" class="' + (m === mm ? "on" : "") + '">' + mm + "월</button>";
      h += "</div>" +
        '<div class="spc-filter">' +
        '<button type="button" data-spc-main="0" class="' + (!st.main ? "on" : "") + '">전체 ' + SPC_MODS.length + "</button>" +
        '<button type="button" data-spc-main="1" class="' + (st.main ? "on" : "") + '">⭐ 주요만 ' + SPC_MAIN_N + "</button></div>";
    }

    var ml = spcMonthList(m), cnt = {};
    for (var c = 0; c < ml.length; c++) cnt[ml[c].d] = (cnt[ml[c].d] || 0) + 1;
    var badge = isMods ? ("📊 " + m + "월 발표 " + ml.length + "건") : SPC_PH[m].badge;
    h += '<div class="spc-calhead">' +
      '<button type="button" class="spc-nav" data-spc-nav="-1" aria-label="이전 달">‹</button>' +
      '<div class="spc-mh"><b>' + y + "년 " + m + "월</b><span>" + esc(badge) + "</span></div>" +
      '<button type="button" class="spc-nav" data-spc-nav="1" aria-label="다음 달">›</button></div>';

    h += '<div class="spc-wk">' + WEEK_NAME.map(function (w) { return "<span>" + w + "</span>"; }).join("") + "</div>";

    var firstDow = new Date(y, m - 1, 1).getDay();
    var lastD = new Date(y, m, 0).getDate();
    h += '<div class="spc-days">';
    for (var b = 0; b < firstDow; b++) h += '<div class="spc-day empty"></div>';
    for (var d = 1; d <= lastD; d++) {
      var iso = y + "-" + pad(m) + "-" + pad(d);
      var dow = (firstDow + d - 1) % 7;
      var cls = "spc-day" + (dow === 0 ? " sun" : dow === 6 ? " sat" : "");
      var ev = SPC_EV[iso], cntD = cnt[iso] || 0;
      if (!isMods) {
        var cc = spcClassOf(iso);
        if (cc) cls += " " + cc;
      } else if (cntD > 0) {
        var dl = spcDayList(iso), anyMain = false;
        for (var k = 0; k < dl.length; k++) if (dl[k].main) { anyMain = true; break; }
        cls += anyMain ? " gold" : " has";
      }
      if (iso === st.date) cls += " sel";
      h += '<button type="button" class="' + cls + '" data-spc-day="' + iso + '" aria-label="' + m + "월 " + d + '일">' +
        '<span class="n">' + d + "</span>" +
        (ev && !isMods ? '<span class="tag">' + ev.ic + "</span>" : "") +
        (!isMods && S.spcStamp[iso] ? '<span class="st">🌷</span>' : "") +
        (cntD > 0 ? '<span class="mc">' + cntD + "</span>" : "") +
        "</button>";
    }
    h += "</div>";

    h += spcDetailHTML(isMods);

    h += '<div class="spc-leg">' + (isMods
      ? '<span><i class="d b"></i>발표일</span><span><i class="d g"></i>★ 주요 통계 있는 날</span>'
      : '<span><i class="d t"></i>다낭 4주</span><span><i class="d p"></i>포인트 날</span><span><i class="d o"></i>연차 19일 소진</span><span><i class="d s"></i>봄 첫 출근</span>') +
      '<span><i class="d bb"></i>국가데이터처 건수</span></div>';

    if (isMods) {
      h += '<button type="button" class="spc-mtoggle" data-spc-act="mlist" aria-expanded="' + st.ml + '">📋 ' + m + "월 일정 " + ml.length + "건 " + (st.ml ? "접기 ▴" : "펼쳐보기 ▾") + "</button>";
      if (st.ml) {
        if (!ml.length) h += '<p class="spc-empty">이 달에는 발표 일정이 없어요.</p>';
        else {
          h += '<ul class="spc-mrows">';
          for (var q = 0; q < ml.length; q++) {
            var ee = ml[q];
            h += '<li><button type="button" class="spc-mrow' + (ee.d === st.date ? " on" : "") + '" data-spc-day="' + ee.d + '">' +
              '<span class="dt">' + esc(dayLabel(ee.d)) + " <em>" + esc(ee.t) + "</em></span>" +
              '<span class="tt">' + (ee.main ? '<i class="spc-star">★</i> ' : "") + esc(ee.ti) + "</span>" +
              '<span class="dd">' + esc(ee.de) + "</span></button></li>";
          }
          h += "</ul>";
        }
      }
    }
    if (!isMods) h += '<div class="spc-cheer">' + esc(SPC_PH[m].cheer) + "</div>";
    h += "</div>";
    return h;
  }
  function spcRender() {
    var el = $("hcSpc");
    if (el) el.innerHTML = spcHTML();
  }
  function spcMonthGo(m) {
    var isMods = S.spc.mode === "mods";
    if (m < 1) m = isMods ? 12 : 3;
    if (m > (isMods ? 12 : 3)) m = 1;
    S.spc.month = m;
    S.spc.date = spcDateFor(m);
    spcSave(); spcRender();
  }
  function spcClick(t) {
    var act = t.getAttribute("data-spc-act");
    if (act === "fold") { S.spc.open = !S.spc.open; spcSave(); spcRender(); return true; }
    if (act === "mlist") { S.spc.ml = !S.spc.ml; spcSave(); spcRender(); return true; }
    var mode = t.getAttribute("data-spc-mode");
    if (mode) {
      S.spc.mode = mode === "mods" ? "mods" : "rhythm";
      if (S.spc.mode === "rhythm" && S.spc.month > 3) S.spc.month = 3;
      S.spc.date = spcDateFor(S.spc.month);
      spcSave(); spcRender(); return true;
    }
    var mon = t.getAttribute("data-spc-month");
    if (mon) { spcMonthGo(+mon); return true; }
    var nav = t.getAttribute("data-spc-nav");
    if (nav) { spcMonthGo(S.spc.month + (+nav)); return true; }
    var day = t.getAttribute("data-spc-day");
    if (day) { S.spc.date = day; spcSave(); spcRender(); return true; }
    var main = t.getAttribute("data-spc-main");
    if (main !== null) { S.spc.main = main === "1"; spcSave(); spcRender(); return true; }
    var stamp = t.getAttribute("data-spc-stamp");
    if (stamp) {
      if (S.spcStamp[stamp]) delete S.spcStamp[stamp]; else S.spcStamp[stamp] = 1;
      save(K.spcStamp, S.spcStamp); spcRender(); return true;
    }
    return false;
  }

  function workHTML() {
    return '' +
      '<div class="hc-head"><div><h2>💼 뿌듯핫초</h2><p class="hc-sub">취재기자 업무 허브 · 일</p></div>' +
      '<button type="button" class="hc-refresh" data-act="refresh">↻ 새로고침</button></div>' +

      /* 🌸 봄빛 복직 캘린더 (v133) — 뿌듯핫초 맨 위 */
      '<section class="hc-sp" id="hcSpc">' + spcHTML() + '</section>' +

      '<nav class="hc-menu work" id="hcWorkMenu" aria-label="뿌듯핫초 메뉴">' +
      menuBtn('work', 'news', '📰', '뉴스 · 언론모니터') +
      menuBtn('work', 'policy', '🏛', '정책 모니터') +
      menuBtn('work', 'cartel', '🕵️', '카르텔워치') +
      menuBtn('work', 'items', '🧩', '아이템 구상') +
      menuBtn('work', 'article', '✍️', '기사작성') +
      menuBtn('work', 'myart', '🎬', '내 기사') +
      '</nav>' +

      /* ---------------- 📰 뉴스 · 언론모니터 (실시간 뉴스 | 일일브리핑 | 누적·추가취재) ---------------- */
      '<div class="hc-sec" id="hcSec-news">' +
      '<div class="hc-seg wrap" id="hcNewsSeg" role="tablist" aria-label="뉴스·언론모니터 하위 메뉴"></div>' +
      '<div id="hcNewsPane-live">' +
      '<section class="hc-card hc-dbrief" id="hcDailyBrief" hidden></section>' +
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📰 실시간 주요뉴스</h3><span class="hc-tiny" id="hcNewsUpd">불러오는 중…</span></div>' +
      '<div class="hc-seg" id="hcNewsTabs"></div>' +
      '<div class="hc-news-list" id="hcNewsList"></div>' +
      '<p class="hc-note">기사 제목을 누르면 원문이 열려요 · 💡를 누르면 아이템 구상에 그대로 담겨요</p>' +
      '</section>' +
      '<section class="hc-card" id="hcLocalPaper">' +
      '<div class="hc-card-head"><h3>🗞 강원일보 · 강원도민일보 지면</h3><span class="hc-tiny" id="hcLpUpd"></span></div>' +
      '<div id="hcLpBody"><div class="hc-empty">지면을 받아 오는 중…</div></div>' +
      '</section></div>' +
      '<div id="hcNewsPane-daily" hidden></div>' +
      '<div id="hcNewsPane-acc" hidden></div>' +
      '</div>' +

      /* ---------------- 🏛 정책 모니터 (전용) ---------------- */
      '<div class="hc-sec" id="hcSec-policy" hidden>' +
      '<div class="hc-seg wrap" id="hcPolTabs"></div>' +
      '<div id="hcPolBody"></div>' +
      '</div>' +

      '<div class="hc-sec" id="hcSec-cartel" hidden>' +
      '<section class="hc-card" id="hcCartelCard"></section></div>' +

      '<div class="hc-sec" id="hcSec-items" hidden>' +
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🧩 아이템 구상</h3><span class="hc-tiny" id="hcItemCnt"></span></div>' +
      '<div class="hc-field"><label>소재(제목)</label><input class="hc-input" id="hcItemTitle" placeholder="예: ○○군, 수의계약 3건으로 쪼개 발주"></div>' +
      '<div class="hc-row" style="margin:0 0 9px">' +
      '<select class="hc-sel" id="hcItemCat" style="flex:1;width:auto">' + CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select>' +
      '<select class="hc-sel" id="hcItemStatus" style="flex:1;width:auto">' + STATUS.map(function (s) { return '<option>' + s.k + '</option>'; }).join('') + '</select>' +
      '</div>' +
      '<div class="hc-field"><label>핵심 팩트</label><textarea class="hc-ta" id="hcItemFacts" rows="2" placeholder="숫자·기관·날짜처럼 확인된 것만"></textarea></div>' +
      '<div class="hc-field"><label>취재처 / 확인할 것</label><input class="hc-input" id="hcItemSrc" placeholder="예: ○○군 계약담당 · 공사내역서 요청"></div>' +
      '<div class="hc-row"><button type="button" class="hc-btn primary" data-act="item-add" id="hcItemAddBtn">＋ 소재 추가</button>' +
      '<button type="button" class="hc-btn ghost" data-act="item-cancel" id="hcItemCancelBtn" hidden>취소</button></div>' +
      '<div id="hcItemList" style="margin-top:12px"></div>' +
      '</section></div>' +

      '<div class="hc-sec" id="hcSec-article" hidden>' +
      '<section class="hc-card" id="hcArticleCard">' +
      '<div class="hc-card-head"><h3>✍️ 기사작성</h3><span class="hc-tiny" id="hcArtLink"></span></div>' +
      '<div class="hc-seg" id="hcArtTabs"></div>' +
      '<div id="hcArtFields"></div>' +
      '<div class="hc-count" id="hcArtCount"></div>' +
      '<div class="hc-row" style="margin-top:10px">' +
      '<button type="button" class="hc-btn primary" data-act="art-copy">📋 전체 복사</button>' +
      '<button type="button" class="hc-btn" data-act="art-save">💾 초안 저장함</button>' +
      '<button type="button" class="hc-btn ghost" data-act="art-clear">비우기</button></div>' +
      '<details class="hc-fold"><summary>💾 저장한 초안 (<span id="hcDraftCnt">0</span>)</summary><div id="hcDraftList"></div></details>' +
      '<p class="hc-note">초안은 이 폰에만 저장돼요 · 리포트는 1분에 ' + READ_CHARS_PER_MIN + '자 기준으로 방송 길이를 계산해요</p>' +
      '</section></div>' +

      /* ---------------- 🎬 내 기사 아카이브 ---------------- */
      '<div class="hc-sec" id="hcSec-myart" hidden>' +
      '<section class="hc-card hc-ma-sum">' +
      '<div class="hc-card-head"><h3>🎬 내 기사 아카이브</h3><span class="hc-tiny" id="hcMaUpd">불러오는 중…</span></div>' +
      '<div id="hcMaKpi"></div>' +
      '<p class="hc-note">노션에 정리해 둔 2014~2026년 보도 목록을 그대로 담았어요. 복직하면 아래 [＋ 새 기사 추가]로 바로 쌓으면 돼요.</p>' +
      '</section>' +

      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🔎 연도 · 분류로 찾기</h3><span class="hc-tiny" id="hcMaCnt"></span></div>' +
      '<div class="hc-ma-chips" id="hcMaYears"></div>' +
      '<div class="hc-ma-chips" id="hcMaCats"></div>' +
      '<input class="hc-input" id="hcMaQ" type="search" placeholder="제목으로 찾기 (예: 교육예산·폐교·산불·의료공백)" autocomplete="off" enterkeyhint="search">' +
      '<div class="hc-ma-list" id="hcMaList"></div>' +
      '<button type="button" class="hc-btn ghost sm" data-ma-more="1" id="hcMaMore" style="width:100%;margin-top:10px" hidden></button>' +
      '<p class="hc-note">제목을 누르면 다시보기가 열려요 · 같은 곳을 두 번 눌러도 안전해요</p>' +
      '</section>' +

      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>＋ 새 기사 추가</h3><span class="hc-tiny">복직 후 계속</span></div>' +
      '<div class="hc-field"><label>방송 날짜</label><input class="hc-input" id="hcMaDate" type="date" value="' + kstToday() + '"></div>' +
      '<div class="hc-field"><label>제목</label><input class="hc-input" id="hcMaTitle" placeholder="예: ○○군 교육예산 30% 삭감…왜?" autocomplete="off"></div>' +
      '<div class="hc-field"><label>분류</label><select class="hc-sel" id="hcMaCat">' + MA_CAT_ORDER.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="hc-field"><label>다시보기 링크 (선택)</label><input class="hc-input" id="hcMaUrl" type="url" placeholder="https://news.kbs.co.kr/..." autocomplete="off" inputmode="url"></div>' +
      '<div class="hc-row"><button type="button" class="hc-btn primary" data-act="ma-add">＋ 내 기사에 담기</button>' +
      '<a class="hc-btn ghost" href="' + NOTION_ARTICLES_URL + '" target="_blank" rel="noopener">노션 목록 열기 ↗</a></div>' +
      '<div id="hcMaMine" style="margin-top:12px"></div>' +
      '<p class="hc-note">여기서 담은 기사는 이 폰에만 먼저 저장되고(⚙️ 백업·기기 옮기기에도 함께 가요), 노션에 한 번에 옮기려면 <b>scripts/sync_my_articles.py</b>를 돌리면 돼요.</p>' +
      '</section></div>';
  }

  function homeHTML() {
    return '' +
      '<div class="hc-head"><div><h2>🏠 행복핫초</h2><p class="hc-sub">우리 집 허브 · 집</p></div>' +
      '<button type="button" class="hc-refresh" data-act="refresh">↻ 새로고침</button></div>' +

      '<nav class="hc-menu home" id="hcHomeMenu" aria-label="행복핫초 메뉴">' +
      /* 🙏 감사일기 — 초희 요청(12/2): 행복핫초 맨 위에 고정 (v62) */
      menuBtn('home', 'gratitude', '🙏', '감사일기', 'pin') +
      menuBtn('home', 'events', '📅', '가족일정') +
      menuBtn('home', 'kids', '🎒', '찬우학업') +
      menuBtn('home', 'money', '💰', '재정') +
      menuBtn('home', 'fridge', '🍳', '냉파') +
      menuBtn('home', 'clean', '🥗', '클린 하루') +
      menuBtn('home', 'prompts', '🤖', 'AI 프롬프트') +
      '<button type="button" class="wide" data-act="sync-jump" aria-label="내 기록 백업 · 기기 옮기기 (전체) — 화면 맨 아래로"><span class="e">⚙️</span>백업/이동 ↓</button>' +
      '</nav>' +

      '<div class="hc-sec" id="hcHSec-events">' +
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📅 가족일정 (앞으로 2주)</h3><span class="hc-tiny" id="hcEvUpd"></span></div>' +
      '<div id="hcEvList"></div>' +
      '<p class="hc-note" id="hcEvNote"></p>' +
      '</section>' +
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📝 빠른 집안 메모</h3><span class="hc-tiny" id="hcMemoCnt"></span></div>' +
      '<div id="hcMemoList"></div>' +
      '<div class="hc-add-row"><input class="hc-input" id="hcMemoInput" placeholder="예: 세탁기 필터 청소">' +
      '<button type="button" class="hc-btn primary" data-act="memo-add">추가</button></div>' +
      '</section></div>' +

      '<div class="hc-sec" id="hcHSec-kids" hidden>' +
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🎒 찬우학업</h3><span class="hc-tiny" id="hcKidsDay"></span></div>' +
      '<a class="hc-open" href="' + STUDY_APP + '" target="_blank" rel="noopener">' +
      '<span class="e">🎒</span><span class="b"><b>찬우친구들 공부방 열기</b><span>오늘 분량 · 읽기 글 · 퀴즈 · 도장판</span></span><span class="go">›</span></a>' +
      '<div id="hcKidsTopics"></div>' +
      '<div style="margin-top:10px" id="hcKidsChecks"></div>' +
      '<p class="hc-note">체크는 오늘 날짜로만 남고, 날이 바뀌면 새로 시작해요</p>' +
      '</section></div>' +

      /* 🍳 냉파 — 미션! 건강 냉파! 앱으로 바로 + 🥗 21일 클린 모드 + 재료로 요리 찾기 (v77) */
      '<div class="hc-sec" id="hcHSec-fridge" hidden>' +
      '<section class="hc-card hc-fr-hero">' +
      '<div class="hc-card-head"><h3>🍳 냉파</h3><span class="hc-tiny">냉장고 정리 앱으로 바로</span></div>' +
      '<a class="hc-fr-open" href="' + FRIDGE_APP + '" target="_blank" rel="noopener">' +
      '<span class="e">🧊</span>' +
      '<span class="b"><b>미션! 건강 냉파!</b><span>재료 · 유통기한 관리 · 메뉴 추천 · 장보기까지 앱에서 한 번에</span></span>' +
      '<span class="go">열기 ↗</span></a>' +
      '<p class="hc-note">누르면 냉파 앱이 새 화면으로 열려요 · 기록은 앱 안에만 저장돼요</p>' +
      '</section>' +

      /* 🥗 21일 클린 모드 — 초희 선택(12/5) */
      '<section class="hc-card hc-cl-card">' +
      '<div class="hc-card-head"><h3>🥗 21일 클린 모드</h3><span class="hc-tiny" id="hcClBadge">레시피 39 · 21일</span></div>' +
      '<button type="button" class="hc-cl-toggle" id="hcClToggle" data-act="fr-clean" aria-pressed="false">' +
      '<span class="sw" aria-hidden="true"></span>' +
      '<span class="tx"><b>클린 모드</b><span>유제품·달걀·밀·설탕·카페인·일반 간장·가지과·갑각류·대두를 쉬어요</span></span>' +
      '</button>' +
      '<p class="hc-cl-state" id="hcClState"></p>' +
      '<div id="hcClRules"></div>' +
      '<p class="hc-cl-alt" id="hcClAlt" hidden></p>' +
      '<p class="hc-note">클린 레시피는 소마토 웰니스 큐레이션 클린 점심 고형식 레시피북 39개를 그대로 옮겼어요. 약·질병 치료 중이면 담당 전문의와 먼저 상의하세요.</p>' +
      '</section>' +

      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🍳 재료로 요리 찾기</h3><span class="hc-tiny" id="hcFrBadge">레시피 1,057</span></div>' +
      '<div class="hc-field"><label>냉장고에 있는 재료</label>' +
      '<input class="hc-input" id="hcFrHeld" placeholder="예: 두부, 양파, 계란, 김치" autocomplete="off" enterkeyhint="done"></div>' +
      '<div class="hc-fr-warn" id="hcFrWarn" hidden></div>' +
      '<div class="hc-fr-chips" id="hcFrChips"></div>' +
      '<div class="hc-field" style="margin-top:12px"><label>먼저 먹어야 할 재료 (선택)</label>' +
      '<input class="hc-input" id="hcFrPrio" placeholder="예: 두부, 시금치" autocomplete="off" enterkeyhint="done"></div>' +
      '<div class="hc-seg" id="hcFrFilters">' +
      '<button type="button" data-act="fr-f" data-fr-f="all" class="on">전체</button>' +
      '<button type="button" data-act="fr-f" data-fr-f="ready">재료 다 있어요</button>' +
      '<button type="button" data-act="fr-f" data-fr-f="quick">15분 이내</button></div>' +
      '<div class="hc-fr-chips" id="hcFrCats" hidden></div>' +
      '<input class="hc-input" id="hcFrQ" type="search" placeholder="요리 이름으로 찾기 (예: 김치찌개)" autocomplete="off">' +
      '<div class="hc-row" id="hcClBadRow" style="margin-top:8px" hidden><button type="button" class="hc-btn ghost sm" data-act="fr-showbad" id="hcClShowBad">⚠️ 클린 아닌 요리도 보기</button></div>' +
      '<p class="hc-fr-count" id="hcFrCount">재료를 적으면 만들 수 있는 요리를 찾아 드려요.</p>' +
      '<div class="hc-fr-list" id="hcFrList"></div>' +
      '<button type="button" class="hc-btn ghost sm" data-act="fr-more" id="hcFrMore" style="width:100%;margin-top:10px" hidden></button>' +
      '<p class="hc-note">AI·인터넷 없이 <b>레시피 1,057개</b>에서 바로 찾아요. 소금·간장·설탕·식용유 같은 기본 양념은 있다고 보고 계산해요. 클린 모드에서는 <b>국간장·올리브유·들기름</b> 등 클린 양념만 있다고 봐요.</p>' +
      '</section>' +
      '<details class="hc-fold">' +
      '<summary>🛒 장보기 · 냉장고 메모 (접힘)</summary>' +
      '<div class="hc-field" style="margin-top:8px"><textarea class="hc-ta" id="hcFridgeMemo" rows="3" placeholder="먼저 먹어야 할 것, 남은 재료…"></textarea></div>' +
      '<div id="hcShopList"></div>' +
      '<div class="hc-add-row"><input class="hc-input" id="hcShopInput" placeholder="예: 두부 1모">' +
      '<button type="button" class="hc-btn primary" data-act="shop-add">추가</button></div>' +
      '<button type="button" class="hc-btn ghost sm" data-act="shop-clear" style="margin-top:8px">산 것 지우기</button>' +
      '</details></div>' +

      /* 🥗 클린 하루일정표 — 초희 요청(12/6): 21일 클린 식단의 하루 리듬·체크·공복 도우미 */
      cleanHTML() +

      /* 🙏 감사일기 — 초희 요청(12/2): 하루 세 줄. 이 폰 저장 + 서버(노션 연동 대기/완료) */
      '<div class="hc-sec" id="hcHSec-gratitude" hidden>' +
      '<section class="hc-card hc-gr-card">' +
      '<div class="hc-card-head"><h3>🙏 오늘의 감사일기</h3><span class="hc-tiny hc-gr-sync off" id="hcGrSync">📱 기기 저장</span></div>' +
      '<div class="hc-gr-hero">' +
      '<div class="hc-gr-today"><b id="hcGrDate"></b><span id="hcGrWeek"></span></div>' +
      '<div class="hc-gr-badges" id="hcGrBadges"></div></div>' +
      '<div class="hc-gr-line"><span class="n">1</span><textarea class="hc-ta hc-gr-ta" id="hcGr1" rows="2" placeholder="오늘 고마웠던 일 — 예: 찬우가 먼저 안아 줬다" autocomplete="off"></textarea></div>' +
      '<div class="hc-gr-line"><span class="n">2</span><textarea class="hc-ta hc-gr-ta" id="hcGr2" rows="2" placeholder="예: 점심에 먹은 따뜻한 국" autocomplete="off"></textarea></div>' +
      '<div class="hc-gr-line"><span class="n">3</span><textarea class="hc-ta hc-gr-ta" id="hcGr3" rows="2" placeholder="예: 창가에 든 오후 햇살 — 1개만 적어도 저장돼요" autocomplete="off"></textarea></div>' +
      '<div class="hc-row" style="margin-top:10px">' +
      '<button type="button" class="hc-btn primary" data-act="gr-save">🙏 오늘 감사 저장</button>' +
      '<button type="button" class="hc-btn ghost" data-act="gr-sync">☁️ 연동 다시 시도</button></div>' +
      '<p class="hc-gr-hint" id="hcGrHint" hidden></p>' +
      '<p class="hc-note">1개만 적어도 저장돼요(3개 권장) · 이 폰에 먼저 저장되고, 서버에 올라가면 밤 11:50 노션 1분 일지가 오늘 감사일기를 함께 적어요</p>' +
      '</section>' +
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📖 최근 감사일기</h3><span class="hc-tiny" id="hcGrCnt"></span></div>' +
      '<div id="hcGrList"></div>' +
      '</section></div>' +

      '<div class="hc-sec" id="hcHSec-money" hidden>' +

      /* 📊 내 가계부 그래프(잠금) — v44 */
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📊 내 가계부 그래프 · 보험 · 주식</h3><span class="hc-tiny" id="hcFinChartMeta">암호화 · 이 폰에서만</span></div>' +
      '<div id="hcFinChartBody"></div>' +
      '</section>' +

      /* 🎫 포인트 · 마일리지 관리판 — v115 (초희 요청 12/16) */
      '<section class="hc-card" id="hcPtCard">' +
      '<div class="hc-card-head"><h3>🎫 포인트 · 마일리지 관리판</h3><span class="hc-tiny" id="hcPtMeta"></span></div>' +
      '<div id="hcPtSummary" class="hc-pt-sum"></div>' +
      '<div id="hcPtCats" class="hc-seg wrap"></div>' +
      '<div class="hc-row" id="hcPtSort" style="margin-bottom:6px"></div>' +
      '<div id="hcPtList"></div>' +
      '<div class="hc-fin-form" id="hcPtForm">' +
      '<div class="hc-field"><label for="hcPtName">프로그램 이름</label>' +
      '<input class="hc-input" id="hcPtName" placeholder="예: 네이버페이 포인트" autocomplete="off"></div>' +
      '<div class="hc-row">' +
      '<div class="hc-field" style="flex:1 1 120px"><label for="hcPtCat">분류</label>' +
      '<select class="hc-sel" id="hcPtCat">' +
      PT_CATS.map(function (c) { return '<option value="' + esc(c) + '"' + (c === PT_DEFAULT_CAT ? ' selected' : '') + '>' + PT_CAT_E[c] + ' ' + esc(c) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="hc-field" style="flex:1 1 100px"><label for="hcPtBal">잔액 (P · 마일)</label>' +
      '<input class="hc-input" id="hcPtBal" type="number" inputmode="decimal" min="0" placeholder="0"></div></div>' +
      '<div class="hc-row">' +
      '<div class="hc-field" style="flex:1 1 100px"><label for="hcPtRate">환산 단가 (원/1P·1마일)</label>' +
      '<input class="hc-input" id="hcPtRate" type="number" inputmode="decimal" min="0" placeholder="1"></div>' +
      '<div class="hc-field" style="flex:1 1 130px"><label for="hcPtExp">소멸일 (없으면 비우기)</label>' +
      '<input class="hc-input" id="hcPtExp" type="date"></div></div>' +
      '<div class="hc-row">' +
      '<button type="button" class="hc-btn primary" data-act="pt-save" id="hcPtSaveBtn">＋ 추가</button>' +
      '<button type="button" class="hc-btn ghost" data-act="pt-cancel" id="hcPtCancelBtn" hidden>취소</button></div>' +
      '</div>' +
      '<p class="hc-note">단가는 항공 마일리지처럼 1P≠1원인 것만 바꿔 주세요(예: 15원/마일) · 소멸일 30일 이내 빨강, 90일 이내 노랑, 여유·소멸 없음 초록 · 이 폰에만 저장돼요</p>' +
      '<div class="hc-row" style="margin-top:8px"><button type="button" class="hc-btn ghost sm" data-act="pt-reseed">🔄 내 최신 기록 다시 불러오기</button></div>' +
      '</section>' +

      /* 📅 월급날 현금흐름 달력 — v115 (초희 요청 12/16) */
      '<section class="hc-card" id="hcCfCard">' +
      '<div class="hc-card-head"><h3>📅 월급날 현금흐름 달력</h3><span class="hc-tiny" id="hcCfMeta"></span></div>' +
      '<div class="hc-cf-nav">' +
      '<button type="button" class="hc-btn sm ghost" data-act="cf-prev">‹ 지난달</button>' +
      '<button type="button" class="hc-cf-month" id="hcCfMonth" data-act="cf-now" title="눌러서 이번 달로"></button>' +
      '<button type="button" class="hc-btn sm ghost" data-act="cf-next">다음달 ›</button></div>' +
      '<div class="hc-fin-budget">' +
      '<label for="hcCfBase">이 달 시작 잔고 (기초 잔액, 원)</label>' +
      '<input class="hc-input" id="hcCfBase" type="number" inputmode="numeric" min="0" placeholder="0"></div>' +
      '<div id="hcCfSummary" class="hc-cf-sum"></div>' +
      '<div id="hcCfCal" class="hc-cf-cal"></div>' +
      '<div class="hc-chart-block"><div class="hc-chart-title">주차별 예상 잔고 <span>막대 길이 = 주말 잔고</span></div>' +
      '<div id="hcCfWeeks"></div><p class="hc-chart-cap" id="hcCfWeekCap"></p><p class="hc-chart-cap" id="hcCfNote"></p></div>' +
      '<div class="hc-fin-form" id="hcCfForm">' +
      '<div class="hc-row">' +
      '<div class="hc-field" style="flex:0 0 68px"><label for="hcCfDay">날짜</label>' +
      '<input class="hc-input" id="hcCfDay" type="number" inputmode="numeric" min="1" max="31" placeholder="25"></div>' +
      '<div class="hc-field" style="flex:1 1 120px"><label for="hcCfName">이름</label>' +
      '<input class="hc-input" id="hcCfName" placeholder="예: 월급 / 카드값" autocomplete="off"></div>' +
      '<div class="hc-field" style="flex:0 0 96px"><label for="hcCfKind">구분</label>' +
      '<select class="hc-sel" id="hcCfKind"><option value="out">❤️ 지출</option><option value="in">💚 수입</option></select></div></div>' +
      '<div class="hc-field"><label for="hcCfAmt">금액 (원)</label>' +
      '<input class="hc-input" id="hcCfAmt" type="number" inputmode="numeric" min="0" placeholder="0"></div>' +
      '<div class="hc-row">' +
      '<button type="button" class="hc-btn primary" data-act="cf-save" id="hcCfSaveBtn">＋ 추가</button>' +
      '<button type="button" class="hc-btn ghost" data-act="cf-cancel" id="hcCfCancelBtn" hidden>취소</button></div></div>' +
      '<div id="hcCfList" style="margin-top:8px"></div>' +
      '<p class="hc-note">수입·고정지출은 매달 같은 날 반복된다고 보고 계산해요 · 달력에 초록(수입)·빨강(지출) 칩으로 표시 · 이 폰에만 저장돼요</p>' +
      '<div class="hc-row" style="margin-top:8px"><button type="button" class="hc-btn ghost sm" data-act="cf-reseed">🔄 내 최신 기록 다시 불러오기</button></div>' +
      '</section>' +

      /* 📊 순자산 계산기 — v115 (초희 요청 12/16) */
      '<section class="hc-card" id="hcNwCard">' +
      '<div class="hc-card-head"><h3>📊 순자산 계산기</h3><span class="hc-tiny" id="hcNwMeta"></span></div>' +
      '<div id="hcNwSummary"></div>' +
      '<div class="hc-chart-block"><div class="hc-chart-title">최근 6개월 순자산 추이 <span>월별 스냅샷 기준</span></div>' +
      '<div id="hcNwGraph"></div></div>' +
      '<div class="hc-chart-block"><div class="hc-chart-title">자산 · 부채 입력 <span>금액을 바꾸면 바로 다시 계산</span></div>' +
      '<div id="hcNwCols" class="hc-nw-cols"></div></div>' +
      '<div class="hc-chart-block">' +
      '<div class="hc-chart-title">월별 스냅샷 <span>이전 달 값도 여기서 고칠 수 있어요</span></div>' +
      '<p class="hc-chart-cap" id="hcNwSnapNote"></p>' +
      '<div class="hc-row" style="margin-bottom:6px">' +
      '<button type="button" class="hc-btn primary" data-act="nw-snap" id="hcNwSnapBtn">💾 이번 달 스냅샷 저장</button></div>' +
      '<div id="hcNwSnaps"></div>' +
      '<div class="hc-add-row" style="margin-top:8px">' +
      '<input class="hc-input" id="hcNwAddMonth" type="month" aria-label="기록할 연월">' +
      '<button type="button" class="hc-btn" data-act="nw-addmonth">＋ 그 달 기록 추가</button></div>' +
      '</div>' +
      '<p class="hc-note">숫자는 이 폰에만 저장되고 ⚙️ 백업/이동에 함께 담겨요 · 공개 화면에는 금액을 담지 않아요</p>' +
      '<div class="hc-row" style="margin-top:8px"><button type="button" class="hc-btn ghost sm" data-act="nw-reseed">🔄 내 최신 기록 다시 불러오기</button></div>' +
      '</section>' +

      /* 📰 매일경제 · 한국경제 신문보기 — v89 */
      '<section class="hc-card hc-paper-card">' +
      '<div class="hc-card-head"><h3>📰 매일경제 · 한국경제 신문보기</h3><span class="hc-tiny" id="hcPaperMeta"></span></div>' +
      '<div id="hcPaperBody"></div>' +
      '</section>' +

      /* ① 노션 가계부 바로가기 */
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>📒 노션 가계부 · 소비 분석</h3><span class="hc-tiny">내 계정 전용</span></div>' +
      '<a class="hc-open" href="' + NOTION_LEDGER_URL + '" target="_blank" rel="noopener">' +
      '<span class="e">📊</span><span class="b"><b>월별 가계부 · 내 돈 흐름 열기</b>' +
      '<span>2025~2026 통합 가계부 · 신한은행 13년 원장 · 맨 위 3줄 요약</span></span><span class="go">↗</span></a>' +
      '<p class="hc-note">노션은 초희가 로그인한 브라우저에서만 열려요 · 앱에는 주소만 있고 잔액·계좌 같은 숫자는 담지 않아요</p>' +
      '</section>' +

      /* ② 이번 달 예산 · 오늘 지출 */
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>💸 이번 달 예산 · 오늘 지출</h3><span class="hc-tiny" id="hcFinMonth"></span></div>' +
      '<div class="hc-fin-budget">' +
      '<label for="hcFinBudgetIn">이번 달 목표 예산 (원)</label>' +
      '<div class="hc-add-row" style="margin-top:0">' +
      '<input class="hc-input" id="hcFinBudgetIn" type="number" inputmode="numeric" placeholder="예: 2000000">' +
      '<button type="button" class="hc-btn primary" data-act="fin-budget">저장</button></div></div>' +
      '<div id="hcFinGauge" style="margin-top:13px"></div>' +
      '<div class="hc-fin-form">' +
      '<input class="hc-input" id="hcFinLabel" placeholder="무엇에 썼어? (예: 점심 김치찌개)" autocomplete="off" enterkeyhint="next">' +
      '<div class="hc-row" style="margin-top:7px">' +
      '<input class="hc-input" id="hcFinAmt" type="number" inputmode="numeric" placeholder="금액(원)" style="flex:1 1 110px;width:auto">' +
      '<select class="hc-sel" id="hcFinCat" style="flex:0 0 auto;width:auto;min-width:92px">' +
      FIN_CATS.map(function (c) { return '<option value="' + c + '">' + FIN_CAT_E[c] + ' ' + c + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="hc-btn primary" data-act="fin-add" style="flex:0 0 auto">＋ 추가</button></div></div>' +
      '<div id="hcFinList" style="margin-top:10px"></div>' +
      '<p class="hc-note">예산·지출은 이 폰에만 저장돼요 · ⚙️ 백업/이동 기록 코드에 함께 담겨요</p>' +
      '</section>' +

      /* ③ 마감일 D-day */
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>⏰ 마감일 챙기기</h3><span class="hc-tiny" id="hcFinDDayCnt"></span></div>' +
      '<div id="hcFinDDayList"></div>' +
      '<div class="hc-add-row" style="margin-top:10px">' +
      '<input class="hc-input" id="hcFinDLabel" placeholder="예: 스타벅스 1+1" autocomplete="off" style="flex:1 1 120px">' +
      '<input class="hc-input" id="hcFinDDate" type="date" style="flex:0 0 auto;width:auto">' +
      '<button type="button" class="hc-btn primary" data-act="fin-dday-add" style="flex:0 0 auto">＋</button></div>' +
      '<p class="hc-note">7일 안에 닥친 마감은 노란 빛으로 떠요 · 지난 것은 3일까지 회색(D+1~D+3)으로 남고 나흘째부터는 자동으로 정리돼요 · 바코드·금액은 넣지 않고 날짜와 이름만 적어 두세요</p>' +
      '</section>' +

      /* ④ 이자 · 대출 · 절세 계산기 */
      '<section class="hc-card">' +
      '<div class="hc-card-head"><h3>🧮 이자 · 대출 · 절세 계산기</h3><span class="hc-tiny">2026 현행 세율</span></div>' +
      '<div class="hc-seg" id="hcFinCalcTabs">' +
      '<button type="button" data-act="fin-calc" data-fin-calc="saving" class="on">예·적금</button>' +
      '<button type="button" data-act="fin-calc" data-fin-calc="loan">대출</button>' +
      '<button type="button" data-act="fin-calc" data-fin-calc="tax">ISA·연금</button></div>' +
      '<div id="hcFinCalcBody"></div>' +
      '<p class="hc-note">숫자만 넣으면 바로 다시 계산해요 · 결과는 어림값이라 실제 상품 약관을 한 번 더 확인하세요</p>' +
      '</section></div>' +

      /* 🤖 나만의 AI 프롬프트 (v127) — 눌러서 복사해 비서에게 바로 시키는 문장 모음 */
      promptsHTML();
  }

  /* ------------------------------------------------------------ 공통 맨 아래 백업 바 */
  /* 초희 요청(11/24): ⚙️ 내 기록 백업 · 기기 옮기기를 🏠행복핫초 메뉴 안에만 두지 않고
     📚똑똑·💼뿌듯·🏠행복 세 모드 어디서든 페이지 맨 아래 같은 자리(한 줄 접힘)에 보이게.
     저장 키(tmq_*·hotcho_*)와 복원 로직은 한 줄도 바꾸지 않고 그릇만 옮겼습니다. */
  function sharedHTML() {
    return '' +
      '<details class="hc-share" id="hcSyncDetails">' +
      '<summary><span class="hc-share-tt">⚙️ 내 기록 백업 · 기기 옮기기 <em>(전체)</em></span>' +
      '<span class="hc-share-sub">폰 ↔ 태블릿</span></summary>' +
      '<div class="hc-share-body">' +
      '<p class="hc-note" id="hcSyncSummary" style="margin:0 2px 10px"></p>' +
      '<div class="hc-row"><button type="button" class="hc-btn primary" data-act="code-copy">📋 기록 코드 복사</button>' +
      '<button type="button" class="hc-btn" data-act="code-open">📥 기록 코드 붙여넣기</button></div>' +
      '<div id="hcSyncBox" hidden style="margin-top:10px">' +
      '<textarea class="hc-ta" id="hcSyncText" rows="4" spellcheck="false" placeholder="폰에서 복사한 기록 코드를 여기에 붙여넣고 [✅ 이 기기에 적용]을 눌러 주세요"></textarea>' +
      '<div class="hc-row" style="margin-top:8px"><button type="button" class="hc-btn primary" data-act="code-apply">✅ 이 기기에 적용</button>' +
      '<button type="button" class="hc-btn ghost" data-act="code-close">닫기</button></div>' +
      '<p class="hc-note" id="hcSyncInfo">폰에서 [📋 기록 코드 복사] → 메모·메일(또는 카톡)로 태블릿에 보내기 → 태블릿에서 위 칸에 붙여넣고 [✅ 이 기기에 적용].<br>코드가 길면 카톡이 중간에 자를 수 있으니 메모·메일이 안전해요.</p>' +
      '</div>' +
      '<div class="hc-row" style="margin-top:10px"><button type="button" class="hc-btn" data-act="export">⬇️ 파일로 내보내기</button>' +
      '<button type="button" class="hc-btn" data-act="import">⬆️ 파일에서 불러오기</button></div>' +
      '<p class="hc-note">BTS 도감·공부방 진도·오답노트·아이템·초안·메모까지 한 번에 옮겨요. 보던 모드·소리 설정은 이 기기 것을 그대로 둡니다.</p>' +
      '</div></details>' +
      '<input type="file" id="hcImportFile" accept="application/json,.json" hidden>';
  }

  /* 백업 바를 펴고(원하면 그 자리로 스크롤) 지금 기록 요약을 새로 채운다 */
  function openSyncPanel(scroll) {
    var d = $('hcSyncDetails');
    if (!d) return;
    d.open = true;
    renderSyncSummary();
    if (scroll) {
      try { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      catch (e) { try { d.scrollIntoView(); } catch (e2) {} }
    }
  }

  /* ------------------------------------------------------------ 새로고침 */
  function refreshData(silent, btn) {
    if (btn) btn.textContent = '↻ 받는 중…';
    return Promise.all([
      fetchJSON('hotcho_news.json').then(function (d) { S.news = d; }, function () { return null; }),
      fetchJSON('hotcho_hub.json').then(function (d) { S.hub = d; }, function () { return null; }),
      fetchJSON('hotcho_family.json').then(function (d) { S.family = d; }, function () { return null; }),
      fetchJSON('hotcho_monitor.json').then(function (d) { S.mon = d; }, function () { return null; }),
      fetchJSON('hotcho_briefings.json').then(function (d) { S.brief = d; }, function () { return null; }),
      fetchJSON('my_articles.json').then(function (d) { S.myart = d; }, function () { return null; }),
      fetchJSON('local_papers.json').then(function (d) { S.lpData = d; }, function () { return null; }),
      fetchJSON('hotcho_ai.json').then(function (d) { S.ai = d; }, function () { return null; })
    ]).then(function () {
        if (btn) btn.textContent = '↻ 새로고침';
      renderNews(); renderMonitor(); renderCartel(); renderEvents(); renderKids(); renderMyArt();
      renderAi();
      if (S.workSec === 'policy') renderPolicy();
      if (!silent) {
        var ok = S.news || S.family;
        toast(ok ? '최신으로 맞췄어요' : '데이터를 못 받았어요 — 잠시 뒤 다시');
      }
    });
  }

  /* ------------------------------------------------------------ 이벤트 */
  function onWorkClick(e) {
    var t = e.target.closest ? e.target.closest('[data-spc-act],[data-spc-mode],[data-spc-month],[data-spc-nav],[data-spc-day],[data-spc-main],[data-spc-stamp],[data-work-sec],[data-news-sub],[data-pol-tab],[data-cal-nav],[data-cal-day],[data-trend],[data-acc-topic],[data-acc-search],[data-brief-add],[data-pol-add],[data-news-tab],[data-add-news],[data-item-write],[data-item-next],[data-item-edit],[data-item-del],[data-art-tab],[data-draft-load],[data-draft-del],[data-mon-tab],[data-mon-add],[data-mon-kw],[data-mon-kwdel],[data-mon-kwadd],[data-mon-only],[data-ma-year],[data-ma-cat],[data-ma-more],[data-ma-del],[data-act]') : null;
    if (!t) return;

    /* --- 🌸 봄빛 복직 캘린더 (v133) --- */
    if (spcClick(t)) return;

    /* --- 메뉴 버튼 전환 --- */
    var wsec = t.getAttribute('data-work-sec');
    if (wsec) { showWorkSec(wsec); return; }

    /* --- 📰 뉴스·언론모니터 하위 탭 --- */
    var nsub = t.getAttribute('data-news-sub');
    if (nsub) { S.newsSub = newsSubKey(nsub); saveUi(); renderNewsBody(); try { window.scrollTo(0, 0); } catch (err) {} return; }

    var polt = t.getAttribute('data-pol-tab');
    if (polt) { S.polTab = polt; saveUi(); renderPolTabs(); renderPolBody(); return; }

    var caln = t.getAttribute('data-cal-nav');
    if (caln) {
      var m = S.calM + (+caln), y = S.calY;
      if (m < 0) { m = 11; y -= 1; }
      if (m > 11) { m = 0; y += 1; }
      S.calM = m; S.calY = y;
      var calEl = $('hcCal');
      if (calEl) calEl.innerHTML = calHTML();
      return;
    }

    var cald = t.getAttribute('data-cal-day');
    if (cald) {
      S.briefDate = cald;
      var sp = cald.split('-');
      S.calY = +sp[0]; S.calM = (+sp[1]) - 1;
      renderDailyParts();
      return;
    }

    var trd = t.getAttribute('data-trend');
    if (trd) { S.trendKind = trd; saveUi(); var trEl = $('hcTrend'); if (trEl) trEl.innerHTML = trendHTML(); return; }

    var acct = t.getAttribute('data-acc-topic');
    if (acct !== null) {
      S.accTopic = acct;
      var box = $('hcNewsPane-acc');
      if (box) {
        box.innerHTML = accHTML();
      }
      return;
    }

    if (t.getAttribute('data-acc-search')) {
      var qi = $('hcAccQ');
      if (qi) S.accQ = qi.value || '';
      var le = $('hcAccList');
      if (le) le.innerHTML = accListHTML();
      return;
    }

    var ba = t.getAttribute('data-brief-add');
    if (ba) { addFromBrief(ba); return; }

    var pa = t.getAttribute('data-pol-add');
    if (pa) { addFromPolicy(pa); return; }

    var monTab = t.getAttribute('data-mon-tab');
    if (monTab) { S.monTab = monTab; saveMon(); renderMonitor(); return; }

    var monAdd = t.getAttribute('data-mon-add');
    if (monAdd != null) { addMonitorItem(+monAdd); return; }

    var monKwDel = t.getAttribute('data-mon-kwdel');
    if (monKwDel) { removeMonitorKeyword(monKwDel); return; }

    var monKw = t.getAttribute('data-mon-kw');
    if (monKw != null) {
      S.monKw = (S.monKw === monKw) ? '' : monKw;
      saveMon(); renderMonitor(); return;
    }

    if (t.getAttribute('data-mon-kwadd')) { addMonitorKeyword(); return; }

    if (t.getAttribute('data-mon-only')) {
      S.monOnly = !S.monOnly;
      if (S.monOnly) S.monKw = '';
      saveMon(); renderMonitor(); return;
    }

    var newsTab = t.getAttribute('data-news-tab');
    if (newsTab) { S.newsTab = newsTab; renderNews(); return; }

    var addNews = t.getAttribute('data-add-news');
    if (addNews != null) { addNewsItem(+addNews); return; }

    var wr = t.getAttribute('data-item-write');
    if (wr) { writeArticleFromItem(wr); return; }

    var nx = t.getAttribute('data-item-next');
    if (nx) {
      for (var i = 0; i < S.items.length; i++) {
        if (S.items[i].id === nx) { S.items[i].status = nextStatus(S.items[i].status); S.items[i].updatedAt = Date.now(); }
      }
      save(K.items, S.items); renderItems(); toast('상태를 바꿨어요');
      return;
    }

    var ed = t.getAttribute('data-item-edit');
    if (ed) {
      for (var j = 0; j < S.items.length; j++) if (S.items[j].id === ed) fillItemForm(S.items[j]);
      return;
    }

    var dl = t.getAttribute('data-item-del');
    if (dl) {
      if (!window.confirm('이 소재를 지울까요?')) return;
      S.items = S.items.filter(function (x) { return x.id !== dl; });
      save(K.items, S.items); renderItems(); toast('지웠어요');
      return;
    }

    var at = t.getAttribute('data-art-tab');
    if (at) { S.artTab = at; renderArticle(); return; }

    /* --- 🎬 내 기사 --- */
    var may = t.getAttribute('data-ma-year');
    if (may) { S.maYear = may; S.maShown = MA_PAGE; renderMyArt(); return; }

    var mac = t.getAttribute('data-ma-cat');
    if (mac) { S.maCat = mac; S.maShown = MA_PAGE; renderMyArt(); return; }

    if (t.getAttribute('data-ma-more')) { S.maShown = (S.maShown || MA_PAGE) + MA_PAGE; renderMyArt(); return; }

    var mad = t.getAttribute('data-ma-del');
    if (mad) {
      if (!window.confirm('이 기사를 내 목록에서 지울까요?\n(내가 추가한 기사만 지워져요)')) return;
      S.myArticles = S.myArticles.filter(function (x) { return x.id !== mad; });
      save(K.myart, S.myArticles); renderMyArt(); toast('지웠어요');
      return;
    }

    var dload = t.getAttribute('data-draft-load');
    if (dload) {
      for (var k = 0; k < S.drafts.length; k++) {
        if (S.drafts[k].id === dload) {
          S.artTab = S.drafts[k].kind;
          S.article[S.artTab] = JSON.parse(JSON.stringify(S.drafts[k].fields || {}));
          save(K.article, S.article);
          S.linkedItem = ''; S.linkedUrl = '';
          renderArticle();
          toast('초안을 불러왔어요');
        }
      }
      return;
    }

    var ddel = t.getAttribute('data-draft-del');
    if (ddel) {
      S.drafts = S.drafts.filter(function (x) { return x.id !== ddel; });
      save(K.drafts, S.drafts); renderDrafts(); toast('초안을 지웠어요');
      return;
    }

    var act = t.getAttribute('data-act');
    if (!act) return;
    if (act === 'refresh') { refreshData(false, t); return; }
    if (act === 'item-add') { submitItem(); return; }
    if (act === 'item-cancel') { fillItemForm(null); return; }
    if (act === 'art-copy') {
      var text = artText();
      if (!text) { toast('먼저 내용을 적어 주세요'); return; }
      copyText(text).then(function (ok) { toast(ok ? '기사 전체를 복사했어요' : '복사가 안 됐어요 — 길게 눌러 복사해 주세요'); });
      return;
    }
    if (act === 'art-save') { saveDraft(); return; }
    if (act === 'ma-add') { addMyArticle(); return; }
    if (act === 'art-clear') {
      if (!window.confirm('지금 쓰고 있는 ' + DRAFT_DEFS[S.artTab].label + ' 내용을 비울까요?')) return;
      S.article[S.artTab] = {}; S.linkedItem = ''; S.linkedUrl = '';
      save(K.article, S.article); renderArticle(); toast('비웠어요');
      return;
    }
  }

  function onWorkInput(e) {
    var t = e.target;
    if (t.id === 'hcMaQ') {
      S.maQ = t.value || '';
      S.maShown = MA_PAGE;
      clearTimeout(onWorkInput._ma);
      onWorkInput._ma = setTimeout(function () { renderMyArt(); }, 160);
      return;
    }
    if (t.id === 'hcAccQ') {
      S.accQ = t.value || '';
      clearTimeout(onWorkInput._q);
      onWorkInput._q = setTimeout(function () {
        var le = $('hcAccList');
        if (le) le.innerHTML = accListHTML();
      }, 220);
      return;
    }
    var artKey = t.getAttribute && t.getAttribute('data-art');
    if (artKey) {
      if (!S.article[S.artTab]) S.article[S.artTab] = {};
      S.article[S.artTab][artKey] = t.value;
      var c = document.querySelector('[data-count="' + artKey + '"]');
      if (c) c.textContent = t.value.length + '자';
      updateArticleCount();
      clearTimeout(onWorkInput._t);
      onWorkInput._t = setTimeout(function () { save(K.article, S.article); }, 400);
    }
  }

  function onHomeClick(e) {
    var hs = e.target.closest ? e.target.closest('[data-home-sec]') : null;
    if (hs) { showHomeSec(hs.getAttribute('data-home-sec')); return; }
    /* 🥗 클린 탭 안 두 칸 — 🌿 케어 일지 / 🥗 하루일정표 */
    var cs = e.target.closest ? e.target.closest('[data-cl-sub]') : null;
    if (cs) { clSub(cs.getAttribute('data-cl-sub')); return; }
    var t = e.target.closest ? e.target.closest('[data-act],[data-memo-del],[data-shop-del],[data-paper-day],[data-paper-memodel],[data-pv-paper]') : null;
    if (t) {
      var act = t.getAttribute('data-act');
      var pday = t.getAttribute('data-paper-day');
      if (pday) { S.paper.day = pday; paperSave(); renderPaper(); return; }
      var pvp = t.getAttribute('data-pv-paper');
      if (pvp) { paperViewOpen(pvp, t.getAttribute('data-pv-page')); return; }
      var pmd = t.getAttribute('data-paper-memodel');
      if (pmd) { paperDelMemo(pmd); return; }
      if (act && act.indexOf('fr-') === 0) { frAct(act, t); return; }
      if (act === 'pr-cat') { S.prCat = t.getAttribute('data-pr-cat') || 'all'; saveUi(); renderPrompts(); return; }
      if (act === 'pr-copy') { prCopy(t.getAttribute('data-pr-id'), t); return; }
      if (act === 'refresh') { refreshData(false, t); return; }
      if (act === 'memo-add') { addMemo(); return; }
      if (act === 'shop-add') { addShop(); return; }
      if (act === 'shop-clear') {
        S.home.fridge.shop = (S.home.fridge.shop || []).filter(function (s) { return !s.done; });
        save(K.home, S.home); renderShop(); toast('산 것은 지웠어요');
        return;
      }
      if (act === 'export') { exportAll(); return; }
      if (act === 'sync-jump') { openSyncPanel(true); return; }
      if (act === 'fin-charts-open') { finChartUnlock(); return; }
      if (act === 'fin-charts-lock') { finChartLock(); return; }
      if (act === 'fin-budget') { finSetBudget(); return; }
      if (act === 'fin-add') { finAddSpend(); return; }
      if (act === 'fin-del') { finDelSpend(t.getAttribute('data-fin-del')); return; }
      if (act === 'fin-dday-add') { finAddDDay(); return; }
      if (act === 'fin-dday-del') { finDelDDay(t.getAttribute('data-fin-dday-del')); return; }
      if (act === 'fin-calc') { S.fin.calc = t.getAttribute('data-fin-calc') || 'saving'; finSave(); finCalc(); return; }
      /* 🎫 포인트·마일리지 관리판 (v115) */
      if (act === 'pt-sort') { S.points.sort = t.getAttribute('data-v') === 'value' ? 'value' : 'expiry'; ptSave(); renderPoints(); return; }
      if (act === 'pt-filter') { S.points.filter = t.getAttribute('data-v') || 'all'; ptSave(); renderPoints(); return; }
      if (act === 'pt-save') { ptSaveItem(); return; }
      if (act === 'pt-cancel') { S.ptEdit = ''; ptFillForm(null); return; }
      if (act === 'pt-edit') {
        var ptid = t.getAttribute('data-id'), ptit = ptFind(ptid);
        if (ptit) {
          S.ptEdit = ptid; ptFillForm(ptit);
          var ptf = $('hcPtForm');
          if (ptf && ptf.scrollIntoView) { try { ptf.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e1) {} }
        }
        return;
      }
      if (act === 'pt-del') { ptDel(t.getAttribute('data-id')); return; }
      if (act === 'pt-reseed') { finReseed('points'); return; }
      /* 📅 월급날 현금흐름 달력 (v115) */
      if (act === 'cf-prev') { S.cashflow.ym = cfShift(cfYM(), -1); cfSave(); renderCashflow(); return; }
      if (act === 'cf-next') { S.cashflow.ym = cfShift(cfYM(), 1); cfSave(); renderCashflow(); return; }
      if (act === 'cf-now') { S.cashflow.ym = finMonthKey(); cfSave(); renderCashflow(); return; }
      if (act === 'cf-save') { cfSaveItem(); return; }
      if (act === 'cf-cancel') { S.cfEdit = ''; cfFillForm(null); return; }
      if (act === 'cf-edit') {
        var cfid = t.getAttribute('data-id'), cfit = cfFind(cfid);
        if (cfit) {
          S.cfEdit = cfid; cfFillForm(cfit);
          var cff = $('hcCfForm');
          if (cff && cff.scrollIntoView) { try { cff.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e2) {} }
        }
        return;
      }
      if (act === 'cf-del') { cfDel(t.getAttribute('data-id')); return; }
      if (act === 'cf-reseed') { finReseed('cashflow'); return; }
      /* 📊 순자산 계산기 (v115) */
      if (act === 'nw-snap') { nwSaveSnap(); return; }
      if (act === 'nw-add') { nwAddItem(t.getAttribute('data-side')); return; }
      if (act === 'nw-del') { nwDelItem(t.getAttribute('data-side'), t.getAttribute('data-id')); return; }
      if (act === 'nw-snap-del') { nwDelSnap(t.getAttribute('data-mk')); return; }
      if (act === 'nw-addmonth') { nwAddMonth(); return; }
      if (act === 'nw-reseed') { finReseed('networth'); return; }
      if (act === 'paper-memo') { paperAddMemo(); return; }
      if (act === 'paper-reload') { S.paperData = null; paperFetch(); return; }
      if (act === 'gr-save') { grSaveToday(); return; }
      if (act === 'cl-fridge') {
        /* 🥗 클린 하루일정표 → 🍳 냉파: 클린 모드가 꺼져 있으면 켜고 넘어간다 */
        if (!FR.clean) { FR.clean = true; rawSet(K.frClean, '1'); FR.cat = ''; FR.shown = FR_PAGE; FR.open = -1; }
        showHomeSec('fridge');
        toast('🥗 클린 모드로 열었어요 — 클린 레시피 39개');
        return;
      }
      if (act === 'cl-fast-clear') { clSaveDinner(''); var di = $('hcClDinner'); if (di) di.value = ''; return; }
      if (act === 'care-memo') { careMemoSave(false); return; }
      if (act === 'meal-swap') { careMealSwap(); return; }
      if (act === 'meal-tom') { careMealNext(); return; }
      if (act === 'gr-sync') {
        SB_READY = true; grPulled = true;
        grBadge(); grFlush(); grPull();
        toast('서버에 다시 연결해 볼게요 ☁️');
        return;
      }
      if (act === 'import') { var f = $('hcImportFile'); if (f) f.click(); return; }
      if (act === 'code-copy') { copySyncCode(); return; }
      if (act === 'code-open') { openSyncBox(''); return; }
      if (act === 'code-apply') { applySyncText(); return; }
      if (act === 'code-close') { var bx = $('hcSyncBox'); if (bx) bx.hidden = true; return; }
      var md = t.getAttribute('data-memo-del');
      if (md) {
        S.home.memos = S.home.memos.filter(function (m) { return m.id !== md; });
        save(K.home, S.home); renderMemos(); return;
      }
      var sd = t.getAttribute('data-shop-del');
      if (sd) {
        S.home.fridge.shop = S.home.fridge.shop.filter(function (s) { return s.id !== sd; });
        save(K.home, S.home); renderShop(); return;
      }
      return;
    }

    var cb = e.target;
    if (cb.getAttribute && cb.getAttribute('data-memo-toggle')) {
      var id = cb.getAttribute('data-memo-toggle');
      for (var i = 0; i < S.home.memos.length; i++) if (S.home.memos[i].id === id) S.home.memos[i].done = cb.checked;
      save(K.home, S.home); renderMemos(); return;
    }
    if (cb.getAttribute && cb.getAttribute('data-shop-toggle')) {
      var sid = cb.getAttribute('data-shop-toggle');
      for (var j = 0; j < S.home.fridge.shop.length; j++) if (S.home.fridge.shop[j].id === sid) S.home.fridge.shop[j].done = cb.checked;
      save(K.home, S.home); renderShop(); return;
    }
    /* 💰 재정 — 마감일 체크 */
    var fd = cb.getAttribute && cb.getAttribute('data-fin-ddone');
    if (fd) { finToggleDDay(fd, cb.checked); return; }
    /* 📰 신문보기 — 읽음 체크 */
    var pk = cb.getAttribute && cb.getAttribute('data-paper-chk');
    if (pk) { paperToggle(pk, cb.checked); return; }
    /* 🥗 클린 하루일정표 — 오늘 체크 */
    var clc = cb.getAttribute && cb.getAttribute('data-cl-check');
    if (clc) { clToggleCheck(clc, cb.checked); return; }
    /* 🌿 21일 케어 일지 — 롤온·몸·루틴 체크 */
    var cc = cb.getAttribute && cb.getAttribute('data-care-chk');
    if (cc) { careToggle(cc, cb.checked); return; }
    /* 🍽️ 오늘의 추천 식단 — 끼니 체크 */
    var mc = cb.getAttribute && cb.getAttribute('data-meal-chk');
    if (mc) { careMealToggle(mc, cb.checked); return; }
    var ck = cb.getAttribute && cb.getAttribute('data-check');
    if (ck) {
      var today = kstToday();
      if (!S.home.checks[today]) S.home.checks[today] = {};
      S.home.checks[today][ck] = cb.checked;
      /* 30일이 지난 체크 기록은 정리 */
      var keys = Object.keys(S.home.checks);
      if (keys.length > 40) {
        keys.sort();
        for (var k = 0; k < keys.length - 40; k++) delete S.home.checks[keys[k]];
      }
      save(K.home, S.home); renderKids();
    }
  }

  /* 세 모드 공통 맨 아래 백업 바(#hcShared) — #hcWork·#hcHome 바깥이라 따로 받습니다 */
  function onSharedClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'export') { exportAll(); return; }
    if (act === 'import') { var f = $('hcImportFile'); if (f) f.click(); return; }
    if (act === 'code-copy') { copySyncCode(); return; }
    if (act === 'code-open') { openSyncBox(''); return; }
    if (act === 'code-apply') { applySyncText(); return; }
    if (act === 'code-close') { var bx = $('hcSyncBox'); if (bx) bx.hidden = true; return; }
  }

  function addMemo() {
    var inp = $('hcMemoInput');
    var text = (inp.value || '').trim();
    if (!text) { inp.focus(); return; }
    S.home.memos.push({ id: uid(), text: text, done: false, ts: Date.now() });
    save(K.home, S.home);
    inp.value = '';
    renderMemos();
  }

  function addShop() {
    var inp = $('hcShopInput');
    var text = (inp.value || '').trim();
    if (!text) { inp.focus(); return; }
    S.home.fridge.shop.push({ id: uid(), text: text, done: false });
    save(K.home, S.home);
    inp.value = '';
    renderShop();
  }

  function onHomeInput(e) {
    var fid = e.target && e.target.id;
    var htg = e.target;

    /* 🎫 포인트·마일리지 — 분류를 바꾸면 단가 칸 안내(placeholder)를 맞춤 */
    if (fid === 'hcPtCat') {
      var prEl = $('hcPtRate');
      if (prEl) prEl.placeholder = String(ptDefRate(htg.value));
      return;
    }

    /* 📅 월급날 현금흐름 — 기초 잔액을 치는 대로 요약·주차 막대·달력만 다시 */
    if (fid === 'hcCfBase') {
      S.cashflow.base = Math.max(0, Math.round(finNum(htg.value)));
      clearTimeout(onHomeInput._cf);
      onHomeInput._cf = setTimeout(cfSave, 400);
      renderCfStats(cfYM()); renderCfCal(cfYM());
      return;
    }

    /* 📊 순자산 — 항목 금액·스냅샷 금액을 치는 대로 합계·그래프만 다시(입력 중 포커스 안 잃게) */
    if (htg && htg.classList && htg.classList.contains('hc-nw-in')) {
      var nws = htg.getAttribute('data-nw-side') === 'd' ? 'debt' : 'asset';
      var nwid = htg.getAttribute('data-nw-id');
      var nwlist = nws === 'debt' ? (S.networth.debts || []) : (S.networth.assets || []);
      for (var nwi = 0; nwi < nwlist.length; nwi++) {
        if (nwlist[nwi].id === nwid) nwlist[nwi].amt = Math.max(0, Math.round(finNum(htg.value)));
      }
      clearTimeout(onHomeInput._nw);
      onHomeInput._nw = setTimeout(nwSave, 400);
      nwStatsLive();
      return;
    }
    if (htg && htg.getAttribute && htg.getAttribute('data-nw-snap')) {
      var smk2 = htg.getAttribute('data-nw-snap');
      var fld = htg.getAttribute('data-nw-field') === 'd' ? 'd' : 'a';
      var snap = S.networth.snaps && S.networth.snaps[smk2];
      if (snap) {
        snap[fld] = Math.max(0, Math.round(finNum(htg.value)));
        snap.n = (+snap.a || 0) - (+snap.d || 0);
        var snet = document.querySelector('[data-nw-snet="' + smk2 + '"]');
        if (snet) snet.textContent = num(snap.n) + '원';
        clearTimeout(onHomeInput._nw);
        onHomeInput._nw = setTimeout(nwSave, 400);
        renderNwSummary();
        var nwg = $('hcNwGraph'); if (nwg) nwg.innerHTML = nwGraphSvg();
      }
      return;
    }

    /* 💰 재정 — 계산기 입력: 숫자만 저장하고 결과만 다시 그린다(입력 중 포커스 안 잃게) */
    if (e.target && e.target.classList && e.target.classList.contains('fin-cin')) {
      if (!S.fin.calcIn) S.fin.calcIn = {};
      S.fin.calcIn[fid] = e.target.value;
      clearTimeout(onHomeInput._fin);
      onHomeInput._fin = setTimeout(finSave, 500);
      var out = $('hcFinCalcOut');
      if (out) out.innerHTML = finCalcOutHTML();
      return;
    }

    if (fid === 'hcFrHeld' || fid === 'hcFrPrio' || fid === 'hcFrQ') {
      var v = e.target.value || '';
      if (fid === 'hcFrHeld') FR.ing = v;
      else if (fid === 'hcFrPrio') FR.prio = v;
      else FR.q = v;
      FR.shown = FR_PAGE; FR.open = -1;
      if (fid !== 'hcFrQ') frSaveIng();      /* 재료는 바로 저장(앱을 닫아도 남게) */
      clearTimeout(onHomeInput._fr);
      onHomeInput._fr = setTimeout(function () {
        frRender();
      }, 180);
      return;
    }
    if (e.target && e.target.id === 'hcFridgeMemo') {
      S.home.fridge.memo = e.target.value;
      clearTimeout(onHomeInput._t);
      onHomeInput._t = setTimeout(function () { save(K.home, S.home); }, 400);
      return;
    }

    /* 🥗 클린 하루일정표 — 저녁 식사 완료 시각 → 다음 날 첫 끼 12시간 계산 */
    if (fid === 'hcClDinner') { clSaveDinner(e.target.value || ''); return; }

    /* 🌿 21일 케어 일지 — 몸 감각 한 줄은 치는 대로 저장(앱을 닫아도 남게) · 시작일 */
    if (fid === 'hcCareMemo') {
      clearTimeout(onHomeInput._care);
      onHomeInput._care = setTimeout(function () { careMemoSave(true); }, 500);
      return;
    }
    if (fid === 'hcCareStart') { careSetStart(e.target.value || ''); return; }

    /* 🙏 감사일기 — 저장 버튼을 누르기 전에 탭을 옮겨도 글이 사라지지 않게 초안을 잡아 둔다 */
    if (fid === 'hcGr1' || fid === 'hcGr2' || fid === 'hcGr3') {
      var gArr = [];
      for (var gi = 1; gi <= 3; gi++) { var gEl = $('hcGr' + gi); gArr.push(gEl ? gEl.value : ''); }
      S.gratitude.draft = { date: kstToday(), items: gArr };
      clearTimeout(onHomeInput._gr);
      onHomeInput._gr = setTimeout(grSave, 400);
    }
  }

  function onKey(e) {
    /* 📄 지면 크게 보기 — Esc 로 닫기 */
    if (e.key === 'Escape' && LV) { lpViewClose(); return; }
    if (e.key === 'Escape' && PV) { paperViewClose(); return; }
    if (e.key !== 'Enter') return;
    var id = e.target.id;
    if (id === 'hcMemoInput') { e.preventDefault(); addMemo(); }
    if (id === 'hcCareMemo') { e.preventDefault(); careMemoSave(false); e.target.blur(); }
    if (id === 'hcFinLabel' || id === 'hcFinAmt') { e.preventDefault(); finAddSpend(); }
    if (id === 'hcFinChartPw') { e.preventDefault(); finChartUnlock(); }
    if (id === 'hcFinBudgetIn') { e.preventDefault(); finSetBudget(); try { e.target.blur(); } catch (err) {} }
    if (id === 'hcFinDLabel') { e.preventDefault(); finAddDDay(); }
    if (id === 'hcNwAddA') { e.preventDefault(); nwAddItem('a'); return; }
    if (id === 'hcNwAddD') { e.preventDefault(); nwAddItem('d'); return; }
    if (id === 'hcShopInput') { e.preventDefault(); addShop(); }
    if (id === 'hcFrHeld' || id === 'hcFrPrio' || id === 'hcFrQ') {
      e.preventDefault();
      clearTimeout(onHomeInput._fr);
      if (id !== 'hcFrQ') frSaveIng();
      frRender();
      try { e.target.blur(); } catch (err) {}
    }
    if (id === 'hcFrAiKeyIn') { e.preventDefault(); frAct('fr-ai-save', e.target); }
    if (id === 'hcItemTitle') { e.preventDefault(); submitItem(); }
    if (id === 'hcAccQ') {
      e.preventDefault();
      S.accQ = e.target.value || '';
      var le = $('hcAccList');
      if (le) le.innerHTML = accListHTML();
    }
    /* 🤖 AI협업 — Ctrl/⌘+Enter 로 바로 보내기 */
    if (id === 'hcAiOrdText' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); aiSaveOrder(); }
    if (id === 'hcAiBossText' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); aiSendBoss(); }
  }

  /* ------------------------------------------------------------ 시작 */
  function boot() {
    var work = $('hcWork');
    var home = $('hcHome');
    if (!work || !home) return;
    work.innerHTML = workHTML();
    home.innerHTML = homeHTML();
    var aiEl = $('hcAi');
    if (aiEl) { aiEl.innerHTML = aiHTML(); aiEl.addEventListener('click', onAiClick); }

    /* ⚙️ 백업 바 — 세 모드 공통, 페이지 맨 아래 한 자리 */
    var shared = $('hcShared');
    if (shared) {
      shared.innerHTML = sharedHTML();
      shared.addEventListener('click', onSharedClick);
      var sdet = $('hcSyncDetails');
      if (sdet) sdet.addEventListener('toggle', function () { if (sdet.open) renderSyncSummary(); });
    }

    var bar = $('hcBar');
    if (bar) {
      bar.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target.closest('[data-hc-mode]') : null;
        if (!t) return;
        setMode(t.getAttribute('data-hc-mode'));
      });
    }
    work.addEventListener('click', onWorkClick);
    work.addEventListener('input', onWorkInput);
    /* 🗞 지역 신문 지면 카드 — 이 카드 안에서만 도는 클릭(신문 탭·날짜·면·다시 받기) */
    var lpSec = $('hcLocalPaper');
    if (lpSec) lpSec.addEventListener('click', onLpClick);
    home.addEventListener('click', onHomeClick);
    home.addEventListener('input', onHomeInput);
    document.addEventListener('keydown', onKey);

    var imp = $('hcImportFile');
    if (imp) imp.addEventListener('change', function () {
      if (imp.files && imp.files[0]) importAll(imp.files[0]);
      imp.value = '';
    });

    frInit();
    frRenderAi();
    fillItemForm(null);
    renderArticle();
    renderDrafts();
    renderItems();
    renderMyArt();
    renderMonitor();
    renderMemos();
    renderShop();
    renderSyncSummary();
    showWorkSec(S.workSec);
    showHomeSec(S.homeSec);

    var mode = 'study';
    try {
      var q = (location.search.match(/[?&]mode=([a-z]+)/) || [])[1];
      mode = q || localStorage.getItem(K.mode) || 'study';
      var hs = (location.hash || '').replace(/^#/, '');
      if (hs === 'ai' || hs.indexOf('ai-') === 0) {
        mode = 'ai';
        var sub = hs.indexOf('ai-') === 0 ? hs.slice(3) : '';
        if (sub === 'talk' || sub === 'plan' || sub === 'board' || sub === 'order') S.aiTab = sub;
      }
    } catch (e) {}
    setMode(mode, false);
    window.addEventListener('hashchange', function () {
      try {
        var hs = (location.hash || '').replace(/^#/, '');
        if (hs === 'ai' || hs.indexOf('ai-') === 0) {
          var sub = hs.indexOf('ai-') === 0 ? hs.slice(3) : '';
          if (sub === 'talk' || sub === 'plan' || sub === 'board' || sub === 'order') S.aiTab = sub;
          setMode('ai');
          renderAi();
        }
      } catch (e) {}
    });

    refreshData(true);
    /* 화면으로 돌아올 때 30분 넘게 지났으면 조용히 새로 받아 둠 */
    var last = Date.now();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      try { var aiNow = $('hcAi'); if (aiNow && !aiNow.hidden) aiPull(); } catch (eAi) {}
      if (Date.now() - last > 30 * 60 * 1000) { last = Date.now(); refreshData(true); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 바깥에서 모드를 바꿀 수 있게 (딥링크·테스트용) */
  window.hotchoSetMode = setMode;
})();
