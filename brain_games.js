/* ============================================================
   🧠 똑똑핫초 · 두뇌 트레이닝 (v119) — brain_games.js
   초희 요청: "뇌 활성화 게임을 해야하나" → "똑똑핫초에 넣어놔봐"

   미니게임 4종 (모바일 터치 최적화 · 바닐라 JS/CSS · 외부 라이브러리 없음)
     ① 🎨 스트룹 컬러 함정 (전두엽 집중력)  — 30초 타임어택, 글자 뜻 말고 '글자 색깔' 누르기
     ② 🔢 3초 빠른 암산 (순발력)           — 45초 타임어택, 두 자리 덧셈·뺄셈·곱셈 4지선다 (점점 어려워짐)
     ③ ✨ 반짝 순서 기억 (작업기억)         — 3×3 → 4×4 격자, 반짝인 순서를 그대로 따라 누르기
     ④ 🧩 미니 스도쿠 (논리)               — 4×4 쉬움 / 6×6 도전, 매번 새 퍼즐 · 힌트 · 초기화 · 오답 체크

   기록: localStorage 'hotcho_brain_v1'
     - 게임별 최고 기록 · 오늘 플레이 횟수 · 오늘의 두뇌 활성도(깬 게임 수 × 25%) · 연속 일수 · 최근 7일
     - hotcho_ 접두사라 ⚙️ 내 기록 백업 · 기기 옮기기에 자동으로 담깁니다.
   화면: index.html 의 #screen-brain (껍데기) 안 #brainRoot 를 이 파일이 그립니다.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'hotcho_brain_v1';
  var GAMES = [
    { id: 'stroop', em: '🎨', name: '스트룹',   full: '스트룹 컬러 함정', sub: '전두엽 집중력' },
    { id: 'math',   em: '🔢', name: '암산',     full: '3초 빠른 암산',   sub: '순발력' },
    { id: 'seq',    em: '✨', name: '순서기억', full: '반짝 순서 기억',   sub: '작업기억' },
    { id: 'sudoku', em: '🧩', name: '스도쿠',   full: '미니 스도쿠',     sub: '논리' }
  ];
  var GAME_IDS = ['stroop', 'math', 'seq', 'sudoku'];

  /* ------------------------------------------------ 유틸 */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ':' + pad2(sec % 60);
  }
  /* KST 기준 날짜 키 (폰 시간대와 상관없이 초희 기준 하루) */
  function dayKey(offsetDays) {
    var d = new Date(Date.now() + 9 * 3600 * 1000 + (offsetDays || 0) * 86400000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }
  function dowOfKey(k) {
    var p = String(k).split('-');
    return new Date(Date.UTC(+p[0], (+p[1]) - 1, +p[2])).getUTCDay();
  }

  /* ------------------------------------------------ 기록 (localStorage) */
  function defState() {
    return {
      v: 1,
      best: { stroop: 0, math: 0, seq: 0, sudoku4: 0, sudoku6: 0 },
      extra: { stroopCombo: 0, mathCombo: 0, sudokuTime4: 0, sudokuTime6: 0 },
      today: dayKey(0),
      todayPlays: { stroop: 0, math: 0, seq: 0, sudoku: 0 },
      days: {},
      streak: 0,
      bestStreak: 0,
      sudokuN: 4
    };
  }
  function normalize(raw) {
    var d = defState(), k;
    if (!raw || typeof raw !== 'object') return d;
    if (raw.best && typeof raw.best === 'object') {
      for (k in d.best) if (Object.prototype.hasOwnProperty.call(d.best, k) && typeof raw.best[k] === 'number' && isFinite(raw.best[k])) d.best[k] = raw.best[k];
    }
    if (raw.extra && typeof raw.extra === 'object') {
      for (k in d.extra) if (Object.prototype.hasOwnProperty.call(d.extra, k) && typeof raw.extra[k] === 'number' && isFinite(raw.extra[k])) d.extra[k] = raw.extra[k];
    }
    if (raw.today === d.today && raw.todayPlays && typeof raw.todayPlays === 'object') {
      for (k in d.todayPlays) if (Object.prototype.hasOwnProperty.call(d.todayPlays, k) && typeof raw.todayPlays[k] === 'number') d.todayPlays[k] = raw.todayPlays[k];
    }
    if (raw.days && typeof raw.days === 'object') {
      for (k in raw.days) if (Object.prototype.hasOwnProperty.call(raw.days, k) && raw.days[k] && typeof raw.days[k] === 'object') d.days[k] = raw.days[k];
    }
    if (typeof raw.streak === 'number' && isFinite(raw.streak)) d.streak = raw.streak;
    if (typeof raw.bestStreak === 'number' && isFinite(raw.bestStreak)) d.bestStreak = raw.bestStreak;
    if (raw.sudokuN === 6) d.sudokuN = 6;
    return d;
  }
  var S = (function () {
    try { return normalize(JSON.parse(localStorage.getItem(KEY) || 'null')); }
    catch (e) { return defState(); }
  })();
  function saveState() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function syncToday() {
    var tk = dayKey(0);
    if (S.today !== tk) {
      S.today = tk;
      S.todayPlays = { stroop: 0, math: 0, seq: 0, sudoku: 0 };
      saveState();
    }
  }
  function pruneDays() {
    var keys = [], k, i;
    for (k in S.days) if (Object.prototype.hasOwnProperty.call(S.days, k)) keys.push(k);
    if (keys.length <= 80) return;
    keys.sort();
    for (i = 0; i < keys.length - 80; i++) delete S.days[keys[i]];
  }
  function liveStreak() {
    var tk = dayKey(0), yk = dayKey(-1);
    var hasToday = S.days[tk] && Object.keys(S.days[tk]).length;
    var hasY = S.days[yk] && Object.keys(S.days[yk]).length;
    if (hasToday || hasY) return S.streak || 0;
    return 0;
  }
  function todayActive() {
    syncToday();
    var n = 0;
    for (var i = 0; i < GAME_IDS.length; i++) if ((S.todayPlays[GAME_IDS[i]] || 0) > 0) n++;
    return n;
  }
  function recordPlay(id) {
    var tk = dayKey(0), yk = dayKey(-1);
    if (S.today !== tk) {
      S.today = tk;
      S.todayPlays = { stroop: 0, math: 0, seq: 0, sudoku: 0 };
    }
    S.todayPlays[id] = (S.todayPlays[id] || 0) + 1;
    if (!S.days[tk] || !Object.keys(S.days[tk]).length) {
      var hasY = S.days[yk] && Object.keys(S.days[yk]).length;
      S.streak = hasY ? ((S.streak || 0) + 1) : 1;
      if (!S.days[tk]) S.days[tk] = {};
      if (S.streak > S.bestStreak) S.bestStreak = S.streak;
    }
    S.days[tk][id] = 1;
    pruneDays();
    saveState();
  }

  /* ------------------------------------------------ 타이머 관리 */
  var timeouts = [], intervals = [];
  function later(fn, ms) {
    var id = setTimeout(function () { removeFrom(timeouts, id); fn(); }, ms);
    timeouts.push(id);
    return id;
  }
  function every(fn, ms) {
    var id = setInterval(fn, ms);
    intervals.push(id);
    return id;
  }
  function removeFrom(arr, id) {
    var i = arr.indexOf(id);
    if (i >= 0) arr.splice(i, 1);
  }
  function clearTimers() {
    var i;
    for (i = 0; i < timeouts.length; i++) clearTimeout(timeouts[i]);
    for (i = 0; i < intervals.length; i++) clearInterval(intervals[i]);
    timeouts = []; intervals = [];
  }

  /* ------------------------------------------------ 화면 상태 */
  var activeTab = 'stroop';
  var stroop = null, math = null, seq = null, sudoku = null;

  function stopAllGames() {
    clearTimers();
    stroop = null; math = null; seq = null;
    if (sudoku) { sudPause(); sudoku.tid = 0; }
  }

  /* ------------------------------------------------ 활성도 · 입구 카드 */
  function refreshEntry() {
    var sub = document.getElementById('brainEntrySub');
    var badge = document.getElementById('brainEntryBadge');
    if (!sub) return;
    var n = todayActive(), streak = liveStreak();
    if (n > 0) {
      sub.textContent = '오늘의 두뇌 활성도 ' + (n * 25) + '% · ' + n + '/4 게임 깸 · 🔥 연속 ' + streak + '일';
    } else {
      sub.textContent = '스트룹 컬러 함정 · 3초 암산 · 반짝 순서 기억 · 미니 스도쿠 — 하루 3분';
    }
    if (badge) badge.textContent = (n > 0 ? '🧠 ' + (n * 25) + '%' : '🧠 4종');
  }

  function heroHTML() {
    var n = todayActive(), pct = n * 25;
    var line;
    if (n === 0) line = '아직 오늘 뇌는 잠자는 중 😴 — 게임 하나로 깨워 볼까요?';
    else if (n === 1) line = '🌱 시동 걸림 — 뇌가 눈을 떴어요!';
    else if (n === 2) line = '⚡ 반쯤 깸 — 머리가 슬슬 돌아가요';
    else if (n === 3) line = '🔥 거의 풀가동 — 오늘 뇌 컨디션 좋아요';
    else line = '👑 뇌 풀가동! 4종 모두 플레이 — 오늘은 다 했어요';
    var streak = liveStreak();
    var g = '';
    for (var i = 0; i < GAME_IDS.length; i++) g += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    var DOW = ['일', '월', '화', '수', '목', '금', '토'];
    var week = '';
    for (var d = 6; d >= 0; d--) {
      var k = dayKey(-d);
      var c = (S.days[k] && Object.keys(S.days[k]).length) || 0;
      week += '<div class="br-wd l' + Math.min(4, c) + (d === 0 ? ' today' : '') + '">' +
        '<span>' + (d === 0 ? '오늘' : DOW[dowOfKey(k)]) + '</span><b>' + (c ? c : '·') + '</b></div>';
    }
    return '<div class="br-hero">' +
      '<div class="br-hero-top">' +
        '<span class="br-hero-badge">오늘의 두뇌 활성도 ' + pct + '%</span>' +
        '<span class="br-streak">🔥 연속 <b>' + streak + '</b>일' + (S.bestStreak > streak ? ' · 최고 ' + S.bestStreak + '일' : '') + '</span>' +
      '</div>' +
      '<div class="br-gauge" aria-hidden="true">' + g + '</div>' +
      '<div class="br-hero-main"><b>' + n + ' / 4</b> 게임 깸 — ' + line + '</div>' +
      '<p class="br-hero-note">게임을 하나 시작할 때마다 오늘의 활성도가 25%씩 차요. 최근 7일의 숫자는 그날 깬 게임 수예요.</p>' +
      '<div class="br-week" aria-label="최근 7일 두뇌 활동">' + week + '</div>' +
      '</div>';
  }

  function refreshHero() {
    var el = document.getElementById('brHero');
    if (el) el.innerHTML = heroHTML();
    refreshEntry();
  }

  function tabsHTML() {
    var h = '';
    for (var i = 0; i < GAMES.length; i++) {
      var g = GAMES[i];
      h += '<button type="button" role="tab" aria-selected="' + (activeTab === g.id ? 'true' : 'false') + '" data-br-tab="' + g.id + '" class="' + (activeTab === g.id ? 'on' : '') + '">' +
        '<span class="e">' + g.em + '</span>' + g.name + '</button>';
    }
    return h;
  }
  function refreshTabs() {
    var el = document.getElementById('brTabs');
    if (el) el.innerHTML = tabsHTML();
  }

  /* ------------------------------------------------ 열기 · 탭 전환 */
  function openBrain() {
    stopAllGames();
    if (typeof window.HCOpenBrain === 'function') window.HCOpenBrain();
    renderAll();
    if (activeTab === 'sudoku' && sudoku && !sudoku.done) { sudResume(); sudStartTick(); }
  }
  function renderAll() {
    var root = document.getElementById('brainRoot');
    if (!root) return;
    root.innerHTML = '<div id="brHero"></div>' +
      '<div class="br-tabs" id="brTabs" role="tablist" aria-label="두뇌 게임 고르기"></div>' +
      '<div id="brBody"></div>' +
      '<p class="foot">게임 기록은 이 폰에만 저장돼요 (⚙️ 내 기록 백업 · 기기 옮기기에 함께 담겨요)<br><span class="app-ver" id="brainVer"></span></p>';
    refreshHero();
    refreshTabs();
    renderBody();
    var v = document.getElementById('brainVer');
    var av = document.getElementById('appVer');
    if (v) v.textContent = (av && av.textContent) ? av.textContent : (window.APP_VER || '');
  }
  function openTab(id) {
    if (GAME_IDS.indexOf(id) < 0) id = 'stroop';
    stopAllGames();
    activeTab = id;
    refreshTabs();
    renderBody();
    if (activeTab === 'sudoku' && sudoku && !sudoku.done) { sudResume(); sudStartTick(); }
  }
  function renderBody() {
    var el = document.getElementById('brBody');
    if (!el) return;
    if (activeTab === 'stroop') el.innerHTML = stroop ? stroopPlayHTML() : stroopReadyHTML();
    else if (activeTab === 'math') el.innerHTML = math ? mathPlayHTML() : mathReadyHTML();
    else if (activeTab === 'seq') el.innerHTML = seq ? seqRoundHTML() : seqReadyHTML();
    else if (activeTab === 'sudoku') {
      if (sudoku) renderSudoku();
      else newSudoku(S.sudokuN || 4);
    }
  }

  /* ============================================================
     ① 🎨 스트룹 컬러 함정 — 30초 타임어택
     ============================================================ */
  var COLORS = [
    { id: 'red',    name: '빨강', hex: '#ef4444' },
    { id: 'blue',   name: '파랑', hex: '#3b82f6' },
    { id: 'green',  name: '초록', hex: '#22c55e' },
    { id: 'yellow', name: '노랑', hex: '#facc15' }
  ];
  var STROOP_DUR = 30000;

  function stroopReadyHTML() {
    return '<div class="br-card">' +
      '<div class="br-card-h"><b>🎨 스트룹 컬러 함정</b><span>전두엽 집중력</span></div>' +
      '<p class="br-desc"><b>"빨강"</b>이라는 글자가 <b>파란색</b>으로 적혀 있어요. 글자 뜻에 속지 말고 <b>글자의 색깔</b>을 누르세요! 30초 타임어택 · 연속으로 맞히면 콤보 🔥</p>' +
      '<div class="br-best"><span>🏆 최고 <b>' + (S.best.stroop || 0) + '개</b></span>' +
      '<span>🔥 최고 콤보 <b>' + (S.extra.stroopCombo || 0) + '</b></span>' +
      '<span>🗓 오늘 <b>' + (S.todayPlays.stroop || 0) + '판</b></span></div>' +
      '<button class="br-start" type="button" data-br-act="stroop-start">30초 시작 ▶</button>' +
      '</div>';
  }
  function stroopPlayHTML() {
    return '<div class="br-card">' +
      '<div class="br-hud">' +
        '<div>⏱ 남은 시간<b id="brTime">30.0</b></div>' +
        '<div>✅ 맞힌 개수<b id="brScore">' + stroop.score + '</b></div>' +
        '<div>🔥 콤보<b id="brCombo">' + stroop.combo + '</b></div>' +
      '</div>' +
      '<div class="br-tbar"><i id="brStroopBar" style="width:100%"></i></div>' +
      '<div class="br-stroop-word" id="brStroopWord">—</div>' +
      '<p class="br-stroop-hint">글자 뜻 말고 <b>글자의 색깔</b>을 누르세요!</p>' +
      '<div class="br-colors">' +
      COLORS.map(function (c) {
        return '<button type="button" class="br-color c-' + c.id + '" data-br-act="stroop-ans" data-color="' + c.id + '">' + c.name + '</button>';
      }).join('') +
      '</div></div>';
  }
  function stroopTick(left) {
    var t = document.getElementById('brTime');
    if (t) t.textContent = (Math.max(0, left) / 1000).toFixed(1);
    var b = document.getElementById('brStroopBar');
    if (b) b.style.width = (Math.max(0, left) / STROOP_DUR * 100) + '%';
  }
  function startStroop() {
    stopAllGames();
    recordPlay('stroop');
    stroop = { score: 0, wrong: 0, combo: 0, maxCombo: 0, cur: null, left: STROOP_DUR, dur: STROOP_DUR, endAt: 0, tid: 0, paused: false, started: Date.now() };
    var body = document.getElementById('brBody');
    if (body) body.innerHTML = stroopPlayHTML();
    stroopTick(STROOP_DUR);
    nextStroop();
    stroop.endAt = Date.now() + STROOP_DUR;
    stroop.tid = every(function () {
      if (!stroop || stroop.paused) return;
      var left = Math.max(0, stroop.endAt - Date.now());
      stroop.left = left;
      stroopTick(left);
      if (left <= 0) {
        clearInterval(stroop.tid);
        stroop.tid = 0;
        endStroop();
      }
    }, 100);
    refreshHero();
  }
  function nextStroop() {
    if (!stroop) return;
    var wi = rnd(COLORS.length), ci = wi, guard = 0;
    if (Math.random() < 0.72) {
      do { ci = rnd(COLORS.length); } while (ci === wi && guard++ < 30);
    }
    stroop.cur = { word: COLORS[wi], ink: COLORS[ci] };
    var el = document.getElementById('brStroopWord');
    if (el) { el.textContent = COLORS[wi].name; el.style.color = COLORS[ci].hex; }
  }
  function answerStroop(cid) {
    if (!stroop || stroop.paused || !stroop.cur) return;
    var ok = cid === stroop.cur.ink.id;
    if (ok) {
      stroop.score++;
      stroop.combo++;
      if (stroop.combo > stroop.maxCombo) stroop.maxCombo = stroop.combo;
      vibrate(8);
    } else {
      stroop.wrong++;
      stroop.combo = 0;
      vibrate(25);
    }
    var sc = document.getElementById('brScore'); if (sc) sc.textContent = stroop.score;
    var cb = document.getElementById('brCombo'); if (cb) cb.textContent = stroop.combo;
    var w = document.getElementById('brStroopWord');
    if (w) {
      w.classList.remove('br-pop', 'br-shake');
      void w.offsetWidth;
      w.classList.add(ok ? 'br-pop' : 'br-shake');
    }
    nextStroop();
  }
  function endStroop() {
    if (!stroop) return;
    var g = stroop;
    stroop = null;
    clearTimers();
    var newBest = g.score > (S.best.stroop || 0);
    if (newBest) S.best.stroop = g.score;
    if (g.maxCombo > (S.extra.stroopCombo || 0)) S.extra.stroopCombo = g.maxCombo;
    saveState();
    var total = g.score + g.wrong;
    var acc = total ? Math.round(g.score / total * 100) : 0;
    var body = document.getElementById('brBody');
    if (body) body.innerHTML =
      '<div class="br-card br-result">' +
        '<div class="br-res-emoji">⏱</div>' +
        '<div class="br-res-h">30초 끝!</div>' +
        '<div class="br-res-score"><b>' + g.score + '</b>개 맞힘</div>' +
        (newBest && g.score > 0
          ? '<div class="br-res-badge">🎉 신기록! 최고 기록을 넘었어요</div>'
          : '<div class="br-res-badge dim">🏆 최고 기록 ' + (S.best.stroop || 0) + '개</div>') +
        '<div class="br-stats">' +
          '<div><span>정확도</span><b>' + acc + '%</b></div>' +
          '<div><span>최고 콤보</span><b>' + g.maxCombo + '</b></div>' +
          '<div><span>틀린 개수</span><b>' + g.wrong + '</b></div>' +
        '</div>' +
        '<button class="br-start" type="button" data-br-act="stroop-start">다시 도전 ▶</button>' +
        '<button class="br-ghost" type="button" data-br-act="tab" data-tab="math">다음 게임: 🔢 3초 빠른 암산 →</button>' +
      '</div>';
    refreshHero();
  }

  /* ============================================================
     ② 🔢 3초 빠른 암산 — 45초 타임어택 · 4지선다 · 점진 상승
     ============================================================ */
  var MATH_DUR = 45000;

  function mathReadyHTML() {
    return '<div class="br-card">' +
      '<div class="br-card-h"><b>🔢 3초 빠른 암산</b><span>순발력</span></div>' +
      '<p class="br-desc">두 자리 덧셈·뺄셈·곱셈 4지선다. 45초 동안 최대한 많이! 맞히면 맞힐수록 <b>점점 어려워져요</b>.</p>' +
      '<div class="br-best"><span>🏆 최고 <b>' + (S.best.math || 0) + '문제</b></span>' +
      '<span>🔥 최고 콤보 <b>' + (S.extra.mathCombo || 0) + '</b></span>' +
      '<span>🗓 오늘 <b>' + (S.todayPlays.math || 0) + '판</b></span></div>' +
      '<button class="br-start" type="button" data-br-act="math-start">45초 시작 ▶</button>' +
      '</div>';
  }
  function mathPlayHTML() {
    return '<div class="br-card">' +
      '<div class="br-hud">' +
        '<div>⏱ 남은 시간<b id="brTime">45.0</b></div>' +
        '<div>✅ 맞힌 문제<b id="brScore">' + math.score + '</b></div>' +
        '<div>🔥 콤보<b id="brCombo">' + math.combo + '</b></div>' +
      '</div>' +
      '<div class="br-tbar"><i id="brMathBar" style="width:100%"></i></div>' +
      '<div class="br-math-q" id="brMathQ">—</div>' +
      '<div class="br-choices" id="brChoices"></div>' +
      '</div>';
  }
  function mathTick(left) {
    var t = document.getElementById('brTime');
    if (t) t.textContent = (Math.max(0, left) / 1000).toFixed(1);
    var b = document.getElementById('brMathBar');
    if (b) b.style.width = (Math.max(0, left) / MATH_DUR * 100) + '%';
  }
  function genMath(seen) {
    var lvl = Math.min(5, 1 + Math.floor(seen / 4));
    var a, b, op, ans, t;
    var r = Math.random();
    if (lvl === 1) {
      a = 11 + rnd(80); b = 2 + rnd(8);
      if (r < 0.55) { op = '+'; ans = a + b; }
      else { if (b > a % 10) a += b - (a % 10) + 10; op = '-'; ans = a - b; }
    } else if (lvl === 2) {
      a = 15 + rnd(70); b = 11 + rnd(70);
      if (r < 0.5) { op = '+'; ans = a + b; }
      else { if (b > a) { t = a; a = b; b = t; } op = '-'; ans = a - b; }
    } else if (lvl === 3) {
      if (r < 0.5) { a = 12 + rnd(60); b = 2 + rnd(7); op = '×'; ans = a * b; }
      else { a = 150 + rnd(600); b = 11 + rnd(80); op = '-'; ans = a - b; }
    } else if (lvl === 4) {
      if (r < 0.55) { a = 22 + rnd(60); b = 3 + rnd(6); op = '×'; ans = a * b; }
      else { a = 200 + rnd(400); b = 11 + rnd(80); op = '+'; ans = a + b; }
    } else {
      if (r < 0.4) { a = 28 + rnd(60); b = 3 + rnd(6); op = '×'; ans = a * b; }
      else if (r < 0.7) { a = 260 + rnd(600); b = 120 + rnd(180); op = '-'; ans = a - b; }
      else { a = (2 + rnd(8)) * 10 + rnd(5); b = 3 + rnd(6); op = '×'; ans = a * b; }
    }
    var set = {}, choices = [ans];
    set[ans] = 1;
    var deltas = [1, -1, 2, -2, 10, -10, 3, -3, 20, -20, 9, -9];
    var guard = 0;
    while (choices.length < 4 && guard++ < 120) {
      var d;
      if (op === '×' && Math.random() < 0.5) d = (Math.random() < 0.5 ? 1 : -1) * b * (1 + rnd(2));
      else d = deltas[rnd(deltas.length)];
      var c = ans + d;
      if (c <= 0 || set[c]) continue;
      set[c] = 1; choices.push(c);
    }
    guard = 0;
    while (choices.length < 4 && guard++ < 60) {
      var c2 = ans + 30 + rnd(40);
      if (!set[c2]) { set[c2] = 1; choices.push(c2); }
    }
    shuffle(choices);
    return { q: a + ' ' + op + ' ' + b + ' = ?', ans: ans, choices: choices, lvl: lvl };
  }
  function startMath() {
    stopAllGames();
    recordPlay('math');
    math = { score: 0, wrong: 0, combo: 0, maxCombo: 0, q: null, locked: false, left: MATH_DUR, dur: MATH_DUR, endAt: 0, tid: 0, paused: false, started: Date.now() };
    var body = document.getElementById('brBody');
    if (body) body.innerHTML = mathPlayHTML();
    nextMath();
    mathTick(MATH_DUR);
    math.endAt = Date.now() + MATH_DUR;
    math.tid = every(function () {
      if (!math || math.paused) return;
      var left = Math.max(0, math.endAt - Date.now());
      math.left = left;
      mathTick(left);
      if (left <= 0) {
        clearInterval(math.tid);
        math.tid = 0;
        endMath();
      }
    }, 100);
    refreshHero();
  }
  function nextMath() {
    if (!math) return;
    math.q = genMath(math.score + math.wrong);
    math.locked = false;
    var q = document.getElementById('brMathQ');
    if (q) q.textContent = math.q.q;
    var box = document.getElementById('brChoices');
    if (box) {
      var h = '';
      for (var i = 0; i < math.q.choices.length; i++) {
        h += '<button type="button" class="br-choice" data-br-act="math-ans" data-idx="' + i + '">' + math.q.choices[i] + '</button>';
      }
      box.innerHTML = h;
    }
  }
  function answerMath(i) {
    if (!math || math.locked || !math.q) return;
    var val = math.q.choices[i];
    if (val == null) return;
    math.locked = true;
    var btns = document.querySelectorAll('#brChoices .br-choice');
    var ok = val === math.q.ans;
    if (ok) {
      math.score++;
      math.combo++;
      if (math.combo > math.maxCombo) math.maxCombo = math.combo;
      if (btns[i]) btns[i].classList.add('ok');
      vibrate(8);
    } else {
      math.wrong++;
      math.combo = 0;
      if (btns[i]) btns[i].classList.add('no');
      for (var k = 0; k < math.q.choices.length; k++) {
        if (math.q.choices[k] === math.q.ans && btns[k]) btns[k].classList.add('ok');
      }
      vibrate(25);
    }
    var sc = document.getElementById('brScore'); if (sc) sc.textContent = math.score;
    var cb = document.getElementById('brCombo'); if (cb) cb.textContent = math.combo;
    later(function () { if (math) nextMath(); }, ok ? 140 : 720);
  }
  function endMath() {
    if (!math) return;
    var g = math;
    math = null;
    clearTimers();
    var newBest = g.score > (S.best.math || 0);
    if (newBest) S.best.math = g.score;
    if (g.maxCombo > (S.extra.mathCombo || 0)) S.extra.mathCombo = g.maxCombo;
    saveState();
    var total = g.score + g.wrong;
    var acc = total ? Math.round(g.score / total * 100) : 0;
    var body = document.getElementById('brBody');
    if (body) body.innerHTML =
      '<div class="br-card br-result">' +
        '<div class="br-res-emoji">🔢</div>' +
        '<div class="br-res-h">45초 끝!</div>' +
        '<div class="br-res-score"><b>' + g.score + '</b>문제 맞힘</div>' +
        (newBest && g.score > 0
          ? '<div class="br-res-badge">🎉 신기록! 최고 기록을 넘었어요</div>'
          : '<div class="br-res-badge dim">🏆 최고 기록 ' + (S.best.math || 0) + '문제</div>') +
        '<div class="br-stats">' +
          '<div><span>정확도</span><b>' + acc + '%</b></div>' +
          '<div><span>최고 콤보</span><b>' + g.maxCombo + '</b></div>' +
          '<div><span>틀린 문제</span><b>' + g.wrong + '</b></div>' +
        '</div>' +
        '<button class="br-start" type="button" data-br-act="math-start">다시 도전 ▶</button>' +
        '<button class="br-ghost" type="button" data-br-act="tab" data-tab="seq">다음 게임: ✨ 반짝 순서 기억 →</button>' +
      '</div>';
    refreshHero();
  }

  /* ============================================================
     ③ ✨ 반짝 순서 기억 — 3×3 → 4×4 라운드제
     ============================================================ */
  function seqPlan(level) {
    if (level <= 3) return { grid: 3, len: level + 2 };   /* 3×3: 3 · 4 · 5개 */
    return { grid: 4, len: Math.min(12, level + 1) };     /* 4×4: 5 · 6 · 7개 … */
  }
  function seqReadyHTML() {
    return '<div class="br-card">' +
      '<div class="br-card-h"><b>✨ 반짝 순서 기억</b><span>작업기억</span></div>' +
      '<p class="br-desc">타일이 <b>반짝이는 순서</b>를 잘 보고, 그대로 따라 누르세요. 3×3에서 시작해 라운드가 올라가면 4×4로 넓어지고 순서도 길어져요. 한 번 틀리면 끝!</p>' +
      '<div class="br-best"><span>🏆 최고 <b>' + (S.best.seq || 0) + '라운드</b></span>' +
      '<span>🗓 오늘 <b>' + (S.todayPlays.seq || 0) + '판</b></span></div>' +
      '<button class="br-start" type="button" data-br-act="seq-start">1라운드 시작 ▶</button>' +
      '</div>';
  }
  function seqRoundHTML() {
    var p = seq.plan;
    var cells = '';
    for (var i = 0; i < p.grid * p.grid; i++) {
      cells += '<button type="button" class="br-tile" data-br-act="seq-tile" data-idx="' + i + '" aria-label="타일 ' + (i + 1) + '"></button>';
    }
    var status = seq.phase === 'show'
      ? '👀 <b>반짝이는 순서</b>를 잘 보세요…'
      : (seq.phase === 'input'
        ? '👆 <b>순서대로</b> 누르세요 <span id="brSeqCnt">' + seq.input.length + '/' + seq.seq.length + '</span>'
        : '✅ <b>좋아요!</b> 다음 라운드 준비 중…');
    return '<div class="br-card">' +
      '<div class="br-hud">' +
        '<div>라운드<b id="brSeqLevel">' + seq.level + '</b></div>' +
        '<div>기억할 개수<b id="brSeqLen">' + p.len + '</b></div>' +
        '<div>🏆 최고<b>' + (S.best.seq || 0) + 'R</b></div>' +
      '</div>' +
      '<div class="br-seq-status" id="brSeqStatus">' + status + '</div>' +
      '<div class="br-seq-grid g' + p.grid + (seq.phase === 'show' ? ' br-lock' : '') + '" id="brSeqGrid">' + cells + '</div>' +
      '</div>';
  }
  function startSeq() {
    stopAllGames();
    recordPlay('seq');
    seq = { level: 1, cleared: 0, newBest: false, phase: 'show', seq: [], input: [], plan: seqPlan(1) };
    runSeqRound();
    refreshHero();
  }
  function runSeqRound() {
    if (!seq) return;
    var p = seqPlan(seq.level);
    seq.plan = p; seq.seq = []; seq.input = []; seq.phase = 'show';
    var total = p.grid * p.grid, last = -1;
    for (var i = 0; i < p.len; i++) {
      var v, guard = 0;
      do { v = rnd(total); } while (v === last && guard++ < 12);
      seq.seq.push(v);
      last = v;
    }
    var body = document.getElementById('brBody');
    if (body) body.innerHTML = seqRoundHTML();
    var idx = 0;
    later(function step() {
      if (!seq) return;
      if (idx >= seq.seq.length) {
        seq.phase = 'input';
        var g = document.getElementById('brSeqGrid');
        if (g) g.classList.remove('br-lock');
        var st = document.getElementById('brSeqStatus');
        if (st) st.innerHTML = '👆 <b>순서대로</b> 누르세요 <span id="brSeqCnt">0/' + seq.seq.length + '</span>';
        return;
      }
      var cell = seq.seq[idx++];
      var el = document.querySelector('#brSeqGrid [data-idx="' + cell + '"]');
      if (el) {
        el.classList.add('br-lit');
        later(function () { if (el) el.classList.remove('br-lit'); }, 370);
      }
      later(step, 600);
    }, 480);
  }
  function seqTap(idx) {
    if (!seq || seq.phase !== 'input') return;
    var want = seq.seq[seq.input.length];
    var el = document.querySelector('#brSeqGrid [data-idx="' + idx + '"]');
    if (idx === want) {
      seq.input.push(idx);
      if (el) {
        el.classList.add('br-hit');
        later(function () { if (el) el.classList.remove('br-hit'); }, 220);
      }
      vibrate(8);
      var cnt = document.getElementById('brSeqCnt');
      if (cnt) cnt.textContent = seq.input.length + '/' + seq.seq.length;
      if (seq.input.length === seq.seq.length) {
        seq.phase = 'wait';
        seq.cleared = seq.level;
        if (seq.level > (S.best.seq || 0)) { S.best.seq = seq.level; seq.newBest = true; }
        saveState();
        var g = document.getElementById('brSeqGrid');
        if (g) g.classList.add('br-lock');
        var st = document.getElementById('brSeqStatus');
        if (st) st.innerHTML = '✅ <b>좋아요!</b> ' + seq.level + '라운드 성공 — 다음은 더 길어요';
        refreshHero();
        later(function () { if (!seq) return; seq.level++; runSeqRound(); }, 780);
      }
    } else {
      seq.phase = 'over';
      var g2 = document.getElementById('brSeqGrid');
      if (g2) g2.classList.add('br-lock');
      var correctEl = document.querySelector('#brSeqGrid [data-idx="' + want + '"]');
      if (correctEl) correctEl.classList.add('br-want');
      if (el) el.classList.add('br-bad');
      vibrate([25, 40, 25]);
      later(seqOver, 800);
    }
  }
  function seqOver() {
    if (!seq) return;
    var g = seq;
    seq = null;
    clearTimers();
    var cleared = g.cleared || 0;
    var body = document.getElementById('brBody');
    if (body) body.innerHTML =
      '<div class="br-card br-result">' +
        '<div class="br-res-emoji">✨</div>' +
        '<div class="br-res-h">' + (cleared >= 4 ? '작업기억이 쏙쏙이에요!' : (cleared > 0 ? '아깝다! 거의 다 왔어요' : '첫 술에 배부를 순 없죠!')) + '</div>' +
        '<div class="br-res-score"><b>' + cleared + '</b>라운드까지 성공</div>' +
        (g.newBest && cleared > 0
          ? '<div class="br-res-badge">🎉 신기록! 최고 기록을 넘었어요</div>'
          : '<div class="br-res-badge dim">🏆 최고 기록 ' + (S.best.seq || 0) + '라운드</div>') +
        '<div class="br-stats">' +
          '<div><span>성공 라운드</span><b>' + cleared + '</b></div>' +
          '<div><span>도전한 라운드</span><b>' + g.level + '</b></div>' +
          '<div><span>최고 기록</span><b>' + (S.best.seq || 0) + 'R</b></div>' +
        '</div>' +
        '<button class="br-start" type="button" data-br-act="seq-start">다시 도전 ▶</button>' +
        '<button class="br-ghost" type="button" data-br-act="tab" data-tab="sudoku">다음 게임: 🧩 미니 스도쿠 →</button>' +
      '</div>';
    refreshHero();
  }

  /* ============================================================
     ④ 🧩 미니 스도쿠 — 4×4 쉬움 / 6×6 도전
     매번 새 퍼즐(유일해 보장) · 힌트 · 초기화 · 오답 체크
     ============================================================ */
  function sudokuSpec(n) {
    return n === 6 ? { n: 6, boxR: 2, boxC: 3, clues: 16 } : { n: 4, boxR: 2, boxC: 2, clues: 6 };
  }
  /* 격자 하나 만들기 — 박스 규칙을 지키는 기본 패턴에 숫자·행·열을 무작위로 섞음 */
  function sudokuFull(n, boxR, boxC) {
    var bands = n / boxR, stacks = n / boxC;
    var grid = [], r, c, i;
    for (r = 0; r < n; r++) {
      for (c = 0; c < n; c++) {
        grid[r * n + c] = (boxC * (r % boxR) + Math.floor(r / boxR) + c) % n + 1;
      }
    }
    var perm = [];
    for (i = 1; i <= n; i++) perm.push(i);
    shuffle(perm);
    for (i = 0; i < grid.length; i++) grid[i] = perm[grid[i] - 1];
    var bandOrder = [], rows = [];
    for (i = 0; i < bands; i++) bandOrder.push(i);
    shuffle(bandOrder);
    for (var bi = 0; bi < bandOrder.length; bi++) {
      var inBand = [];
      for (var k = 0; k < boxR; k++) inBand.push(bandOrder[bi] * boxR + k);
      shuffle(inBand);
      rows = rows.concat(inBand);
    }
    var stackOrder = [], cols = [];
    for (i = 0; i < stacks; i++) stackOrder.push(i);
    shuffle(stackOrder);
    for (var si = 0; si < stackOrder.length; si++) {
      var inStack = [];
      for (var k2 = 0; k2 < boxC; k2++) inStack.push(stackOrder[si] * boxC + k2);
      shuffle(inStack);
      cols = cols.concat(inStack);
    }
    var out = [];
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) out[r * n + c] = grid[rows[r] * n + cols[c]];
    return out;
  }
  /* 칸에 쓸 수 없는 숫자 모으기 (행·열·박스) */
  function sudokuUsed(g, n, boxR, boxC, idx) {
    var r = Math.floor(idx / n), c = idx % n, used = {}, i, j;
    for (i = 0; i < n; i++) { used[g[r * n + i]] = 1; used[g[i * n + c]] = 1; }
    var br = Math.floor(r / boxR) * boxR, bc = Math.floor(c / boxC) * boxC;
    for (i = 0; i < boxR; i++) for (j = 0; j < boxC; j++) used[g[(br + i) * n + bc + j]] = 1;
    return used;
  }
  /* 해의 개수 세기 (limit 까지만 — 유일해 검사용, MRV 백트래킹) */
  function sudokuCount(grid, n, boxR, boxC, limit) {
    var g = grid.slice(), count = 0;
    function rec() {
      if (count >= limit) return;
      var idx = -1, best = null, bestLen = 99, i;
      for (i = 0; i < n * n; i++) {
        if (g[i]) continue;
        var used = sudokuUsed(g, n, boxR, boxC, i), opts = [], v;
        for (v = 1; v <= n; v++) if (!used[v]) opts.push(v);
        if (!opts.length) return;
        if (opts.length < bestLen) { bestLen = opts.length; idx = i; best = opts; if (bestLen === 1) break; }
      }
      if (idx < 0) { count++; return; }
      for (var k = 0; k < best.length; k++) {
        g[idx] = best[k];
        rec();
        g[idx] = 0;
        if (count >= limit) return;
      }
    }
    rec();
    return count;
  }
  function makeSudoku(spec) {
    var n = spec.n, boxR = spec.boxR, boxC = spec.boxC;
    var sol = sudokuFull(n, boxR, boxC);
    var puz = sol.slice();
    var order = [], i;
    for (i = 0; i < n * n; i++) order.push(i);
    shuffle(order);
    var clues = n * n;
    for (i = 0; i < order.length && clues > spec.clues; i++) {
      var idx = order[i], keep = puz[idx];
      if (!keep) continue;
      puz[idx] = 0;
      if (sudokuCount(puz, n, boxR, boxC, 2) !== 1) puz[idx] = keep;
      else clues--;
    }
    return { puzzle: puz, solution: sol, clues: clues };
  }

  function sudElapsedMs() {
    if (!sudoku) return 0;
    return sudoku.accum + (sudoku.runSince ? (Date.now() - sudoku.runSince) : 0);
  }
  function sudPause() {
    if (sudoku && sudoku.runSince) { sudoku.accum += Date.now() - sudoku.runSince; sudoku.runSince = 0; }
  }
  function sudResume() {
    if (sudoku && !sudoku.done && !sudoku.runSince) sudoku.runSince = Date.now();
  }
  function sudTick() {
    var el = document.getElementById('brSudTime');
    if (el && sudoku) el.textContent = fmtTime(sudElapsedMs() / 1000);
  }
  function sudStartTick() {
    if (sudoku && !sudoku.tid) sudoku.tid = every(sudTick, 500);
  }
  function newSudoku(n) {
    if (n !== 6) n = 4;
    stopAllGames();
    var spec = sudokuSpec(n);
    var made = makeSudoku(spec);
    sudoku = {
      n: n, boxR: spec.boxR, boxC: spec.boxC,
      solution: made.solution, puzzle: made.puzzle, board: made.puzzle.slice(),
      given: [], hintCells: {}, sel: -1, hints: 0, checks: 0, wrong: [],
      accum: 0, runSince: Date.now(), tid: 0, done: false, msg: '',
      score: 0, sec: 0, newBest: false, newTime: false
    };
    for (var i = 0; i < made.puzzle.length; i++) sudoku.given.push(!!made.puzzle[i]);
    S.sudokuN = n;
    recordPlay('sudoku');
    renderSudoku();
    sudStartTick();
    refreshHero();
  }
  function renderSudoku() {
    var body = document.getElementById('brBody');
    if (!body || !sudoku) return;
    if (sudoku.done) { body.innerHTML = sudokuResultHTML(); return; }
    var s = sudoku, n = s.n, i;
    var cells = '';
    for (i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n, v = s.board[i];
      var cls = 'br-scell';
      if (s.given[i]) cls += ' given';
      if (i === s.sel) cls += ' sel';
      if (s.wrong.indexOf(i) >= 0) cls += ' wrong';
      if (s.hintCells[i]) cls += ' hint';
      if (s.sel >= 0 && s.board[s.sel] && s.board[s.sel] === v && !s.given[i] && i !== s.sel) cls += ' same';
      var boxIdx = Math.floor(r / s.boxR) * (n / s.boxC) + Math.floor(c / s.boxC);
      if (boxIdx % 2 === 1) cls += ' b1';
      if ((c + 1) % s.boxC === 0 && c < n - 1) cls += ' er';
      if ((r + 1) % s.boxR === 0 && r < n - 1) cls += ' eb';
      cells += '<button type="button" class="' + cls + '" data-br-act="sud-cell" data-idx="' + i + '">' + (v ? v : '') + '</button>';
    }
    var pad = '';
    for (i = 1; i <= n; i++) pad += '<button type="button" data-br-act="sud-num" data-num="' + i + '">' + i + '</button>';
    var bestKey = 'sudoku' + n;
    body.innerHTML =
      '<div class="br-card">' +
        '<div class="br-seg" role="tablist" aria-label="스도쿠 크기">' +
          '<button type="button" data-br-act="sud-new" data-n="4" class="' + (n === 4 ? 'on' : '') + '">4×4 쉬움</button>' +
          '<button type="button" data-br-act="sud-new" data-n="6" class="' + (n === 6 ? 'on' : '') + '">6×6 도전</button>' +
        '</div>' +
        '<div class="br-hud">' +
          '<div>⏱ 시간<b id="brSudTime">' + fmtTime(sudElapsedMs() / 1000) + '</b></div>' +
          '<div>💡 힌트<b id="brSudHints">' + s.hints + '</b></div>' +
          '<div>🏆 최고<b>' + (S.best[bestKey] || 0) + '점</b></div>' +
        '</div>' +
        '<div class="br-sud-grid n' + n + '" id="brSudGrid">' + cells + '</div>' +
        '<div class="br-sud-msg' + (/틀린 칸/.test(s.msg || '') ? ' warn' : '') + '" id="brSudMsg">' + (s.msg || '빈칸을 누르고 숫자를 넣어 보세요') + '</div>' +
        '<div class="br-numpad n' + n + '">' + pad + '</div>' +
        '<div class="br-sud-tools">' +
          '<button type="button" data-br-act="sud-erase">⌫ 지우기</button>' +
          '<button type="button" data-br-act="sud-hint">💡 힌트</button>' +
          '<button type="button" data-br-act="sud-check">✅ 오답 체크</button>' +
          '<button type="button" data-br-act="sud-reset">↺ 초기화</button>' +
        '</div>' +
        '<p class="br-sud-foot">힌트는 1칸을 채워 주고 점수가 깎여요 · 오답 체크는 틀린 칸만 빨갛게 표시해요 · 숫자는 자유롭게 고칠 수 있어요</p>' +
      '</div>';
  }
  function sudokuResultHTML() {
    var s = sudoku, n = s.n;
    return '<div class="br-card br-result">' +
      '<div class="br-res-emoji">🧩</div>' +
      '<div class="br-res-h">' + n + '×' + n + ' 스도쿠 완성!</div>' +
      '<div class="br-res-score"><b>' + (s.score || 0) + '</b>점</div>' +
      (s.newBest
        ? '<div class="br-res-badge">🎉 신기록! 최고 점수를 넘었어요</div>'
        : '<div class="br-res-badge dim">🏆 최고 기록 ' + (S.best['sudoku' + n] || 0) + '점</div>') +
      '<div class="br-stats">' +
        '<div><span>걸린 시간</span><b>' + fmtTime(s.sec || 0) + '</b></div>' +
        '<div><span>힌트</span><b>' + s.hints + '</b></div>' +
        '<div><span>오답 체크</span><b>' + s.checks + '</b></div>' +
      '</div>' +
      (s.newTime ? '<p class="br-hero-note" style="margin:-8px 0 10px">⏱ ' + n + '×' + n + ' 최단 기록 ' + fmtTime(s.sec || 0) + '!</p>' : '') +
      '<button class="br-start" type="button" data-br-act="sud-new" data-n="' + n + '">새 퍼즐 ▶</button>' +
      '<button class="br-ghost" type="button" data-br-act="tab" data-tab="stroop">처음 게임으로: 🎨 스트룹 컬러 함정 →</button>' +
      '</div>';
  }
  function sudNextEmpty(from) {
    var total = sudoku.n * sudoku.n, start = Math.max(0, from) % total;
    for (var k = 0; k < total; k++) {
      var j = (start + k) % total;
      if (!sudoku.given[j] && !sudoku.board[j]) return j;
    }
    return -1;
  }
  function sudCell(idx) {
    if (!sudoku || sudoku.done) return;
    if (sudoku.given[idx]) { sudoku.msg = '이 칸은 문제로 주어진 숫자예요'; renderSudoku(); return; }
    sudoku.sel = idx;
    sudoku.wrong = [];
    sudoku.msg = '';
    renderSudoku();
  }
  function sudNum(v) {
    if (!sudoku || sudoku.done) return;
    if (sudoku.sel < 0) { sudoku.msg = '빈칸을 먼저 눌러 주세요'; renderSudoku(); return; }
    sudoku.board[sudoku.sel] = v;
    delete sudoku.hintCells[sudoku.sel];
    sudoku.wrong = [];
    sudoku.msg = '';
    sudoku.sel = sudNextEmpty(sudoku.sel + 1);
    renderSudoku();
    checkSudokuDone();
  }
  function sudErase() {
    if (!sudoku || sudoku.done) return;
    if (sudoku.sel < 0 || sudoku.given[sudoku.sel]) { sudoku.msg = '지울 빈칸을 먼저 눌러 주세요'; renderSudoku(); return; }
    sudoku.board[sudoku.sel] = 0;
    delete sudoku.hintCells[sudoku.sel];
    sudoku.wrong = [];
    sudoku.msg = '';
    renderSudoku();
  }
  function sudHint() {
    if (!sudoku || sudoku.done) return;
    var idx = sudoku.sel;
    if (idx < 0 || sudoku.board[idx] === sudoku.solution[idx]) {
      idx = -1;
      var total = sudoku.n * sudoku.n, start = (sudoku.sel >= 0 ? sudoku.sel : 0) % total;
      for (var k = 0; k < total; k++) {
        var j = (start + k) % total;
        if (!sudoku.given[j] && sudoku.board[j] !== sudoku.solution[j]) { idx = j; break; }
      }
    }
    if (idx < 0) return;
    sudoku.board[idx] = sudoku.solution[idx];
    sudoku.hintCells[idx] = 1;
    sudoku.hints++;
    sudoku.wrong = [];
    sudoku.msg = '💡 힌트로 ' + (Math.floor(idx / sudoku.n) + 1) + '행 ' + (idx % sudoku.n + 1) + '열을 채웠어요';
    sudoku.sel = sudNextEmpty(idx + 1);
    renderSudoku();
    checkSudokuDone();
  }
  function sudCheck() {
    if (!sudoku || sudoku.done) return;
    sudoku.checks++;
    var w = [];
    for (var i = 0; i < sudoku.board.length; i++) {
      var v = sudoku.board[i];
      if (v && v !== sudoku.solution[i]) w.push(i);
    }
    sudoku.wrong = w;
    sudoku.msg = w.length ? ('❗ 틀린 칸 ' + w.length + '개 — 빨간 칸을 고쳐 보세요') : '지금까지 쓴 숫자는 모두 맞아요! 👏';
    renderSudoku();
  }
  function sudReset() {
    if (!sudoku || sudoku.done) return;
    sudoku.board = sudoku.puzzle.slice();
    sudoku.hintCells = {};
    sudoku.wrong = [];
    sudoku.sel = -1;
    sudoku.msg = '처음 상태로 되돌렸어요 (시간은 계속 가요 · 힌트·오답 체크 횟수는 그대로)';
    renderSudoku();
  }
  function checkSudokuDone() {
    if (!sudoku) return;
    for (var i = 0; i < sudoku.board.length; i++) if (sudoku.board[i] !== sudoku.solution[i]) return;
    sudoku.done = true;
    if (sudoku.tid) { clearInterval(sudoku.tid); sudoku.tid = 0; }
    sudPause();
    var sec = Math.max(1, Math.round(sudoku.accum / 1000));
    var n = sudoku.n;
    var base = n === 6 ? 2000 : 800;
    var per = n === 6 ? 3 : 4;
    var hintPen = n === 6 ? 150 : 80;
    var checkPen = n === 6 ? 25 : 15;
    var score = Math.max(50, Math.round(base - sec * per - sudoku.hints * hintPen - sudoku.checks * checkPen));
    var bk = 'sudoku' + n, tk = 'sudokuTime' + n;
    sudoku.score = score;
    sudoku.sec = sec;
    sudoku.newBest = score > (S.best[bk] || 0);
    if (sudoku.newBest) S.best[bk] = score;
    sudoku.newTime = !S.extra[tk] || sec < S.extra[tk];
    if (sudoku.newTime) S.extra[tk] = sec;
    saveState();
    renderSudoku();
    refreshHero();
  }

  /* ------------------------------------------------ 클릭 처리 */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    while (t && t !== document && !(t.getAttribute && (t.getAttribute('data-br-act') || t.getAttribute('data-br-tab')))) {
      t = t.parentNode;
    }
    if (!t || t === document) return;
    var tab = t.getAttribute('data-br-tab');
    if (tab) { openTab(tab); return; }
    var act = t.getAttribute('data-br-act');
    if (!act) return;
    if (act === 'stroop-start') { startStroop(); return; }
    if (act === 'stroop-ans') { answerStroop(t.getAttribute('data-color')); return; }
    if (act === 'math-start') { startMath(); return; }
    if (act === 'math-ans') { answerMath(parseInt(t.getAttribute('data-idx'), 10)); return; }
    if (act === 'seq-start') { startSeq(); return; }
    if (act === 'seq-tile') { seqTap(parseInt(t.getAttribute('data-idx'), 10)); return; }
    if (act === 'sud-new') { newSudoku(parseInt(t.getAttribute('data-n'), 10)); return; }
    if (act === 'sud-cell') { sudCell(parseInt(t.getAttribute('data-idx'), 10)); return; }
    if (act === 'sud-num') { sudNum(parseInt(t.getAttribute('data-num'), 10)); return; }
    if (act === 'sud-erase') { sudErase(); return; }
    if (act === 'sud-hint') { sudHint(); return; }
    if (act === 'sud-check') { sudCheck(); return; }
    if (act === 'sud-reset') { sudReset(); return; }
    if (act === 'tab') { openTab(t.getAttribute('data-tab')); return; }
  });

  /* 탭이 뒤로 가면 타임어택 시계를 잠시 멈춤 (돌아오면 이어서) */
  document.addEventListener('visibilitychange', function () {
    var gs = [stroop, math];
    for (var i = 0; i < gs.length; i++) {
      var g = gs[i];
      if (!g || !g.tid) continue;
      if (document.visibilityState === 'hidden') {
        if (!g.paused) { g.left = Math.max(0, g.endAt - Date.now()); g.paused = true; }
      } else if (g.paused) {
        g.endAt = Date.now() + g.left;
        g.paused = false;
      }
    }
  });

  /* ------------------------------------------------ 시작 */
  function init() {
    var btn = document.getElementById('btnBrain');
    if (btn) btn.addEventListener('click', openBrain);
    var back = document.querySelector('#screen-brain .back');
    if (back) back.addEventListener('click', function () { stopAllGames(); });
    var bar = document.getElementById('hcBar');
    if (bar) bar.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== bar && !(t.getAttribute && t.getAttribute('data-hc-mode'))) t = t.parentNode;
      if (t && t !== bar) stopAllGames();
    });
    refreshEntry();
    syncToday();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
