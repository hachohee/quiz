/* ============================================================================
   🦉 핫초링고 (Hotcho Lingo) — v98 · 다낭·생활영어 퀘스트
   초희 요청(12/10): "듀오링고 감성으로 똑똑핫초에 영어 퀘스트도 넣어 줘."
   · 실제 듀오링고의 이미지·음원·캐릭터·상표는 쓰지 않습니다.
     색과 손맛(초록 입체 버튼·지그재그 길·하트·연속 불꽃)만 오리지널 CSS/이모지로 새로 만들고,
     문제는 전부 다낭 4주 체류·생활영어에 맞춰 직접 씁니다.
   · 화면은 index.html 의 #screen-lingo 안에서만 돕니다. (앱 전체 스크립트와 분리)
   · 저장: localStorage 'hotcho_lingo_v1' → hotcho_ 접두사라 ⚙️ 내 기록 백업·기기 옮기기에 그대로 담깁니다.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.getElementById("lgRoot");
  if (!root) return;
  var section = document.getElementById("screen-lingo") || root;   /* 핵심 표현 시트(#lgSheet)까지 받도록 화면 전체에 붙입니다 */

  var $ = function (id) { return document.getElementById(id); };
  var KEY = "hotcho_lingo_v1";
  var MAX_HEARTS = 5;

  /* ========================================================== 저장 */
  function blanks() {
    return { xp: 0, gems: 20, hearts: MAX_HEARTS, streak: 0, last: "", done: {}, chest: {}, at: "" };
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blanks();
      var d = JSON.parse(raw);
      if (!d || typeof d !== "object") return blanks();
      var s = blanks(), k;
      for (k in s) if (d[k] !== undefined) s[k] = d[k];
      if (typeof s.hearts !== "number") s.hearts = MAX_HEARTS;
      if (!s.done || typeof s.done !== "object") s.done = {};
      if (!s.chest || typeof s.chest !== "object") s.chest = {};
      return s;
    } catch (e) { return blanks(); }
  }
  var S = loadState();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function shuffle(a) {
    var r = a.slice(), i, j, t;
    for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }  function dayStr(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function today() { return dayStr(new Date()); }
  function yesterday() { var d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); }
  function touchStreak() {
    var t = today();
    if (S.last === t) return;
    S.streak = (S.last === yesterday()) ? (Number(S.streak) || 0) + 1 : 1;
    S.last = t;
  }

  /* ========================================================== 소리 */
  var AC = null;
  function ac() {
    if (AC) return AC;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
    } catch (e) { AC = null; }
    return AC;
  }
  function beep(freq, t0, dur, type, vol) {
    var c = ac(); if (!c) return;
    try {
      if (c.state === "suspended" && c.resume) c.resume();
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      o.connect(g); g.connect(c.destination);
      var now = c.currentTime + t0;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.start(now); o.stop(now + dur + 0.03);
    } catch (e) {}
  }
  function sfxOk() { beep(880, 0, 0.09, "sine", 0.06); beep(1174, 0.07, 0.10, "sine", 0.05); beep(1568, 0.15, 0.15, "sine", 0.045); }
  function sfxNo() { beep(233, 0, 0.14, "square", 0.032); beep(175, 0.09, 0.19, "square", 0.028); }
  function sfxWin() {
    [523, 659, 784, 1046].forEach(function (f, i) { beep(f, i * 0.1, 0.16, "triangle", 0.055); });
    beep(1318, 0.44, 0.3, "sine", 0.045);
  }
  function vib(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

  /* ========================================================== 영어 음성 */
  var voice = null, voiceTried = false;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    var vs = [];
    try { vs = window.speechSynthesis.getVoices() || []; } catch (e) { return null; }
    var i, best = null;
    for (i = 0; i < vs.length; i++) {
      if (/^en[-_]US/i.test(vs[i].lang || "")) {
        best = vs[i];
        if (/samantha|zira|aria|jenny|google us english|female/i.test(vs[i].name || "")) break;
      }
    }
    if (!best) for (i = 0; i < vs.length; i++) if (/^en/i.test(vs[i].lang || "")) { best = vs[i]; break; }
    return best;
  }
  function lgSay(text, rate) {
    if (!text) return false;
    try {
      if (!("speechSynthesis" in window)) return false;
      if (!voice && !voiceTried) { voiceTried = true; voice = pickVoice(); }
      var u = new SpeechSynthesisUtterance(String(text));
      if (voice) { try { u.voice = voice; } catch (e) {} }
      u.lang = (voice && voice.lang) || "en-US";
      u.rate = rate || 0.96; u.pitch = 1; u.volume = 1;
      try { window.speechSynthesis.cancel(); } catch (e) {}
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function lgSayKo(text) {
    if (!text) return false;
    try {
      if (!("speechSynthesis" in window)) return false;
      var vs = [], ko = null, i;
      try { vs = window.speechSynthesis.getVoices() || []; } catch (e) { vs = []; }
      for (i = 0; i < vs.length; i++) if (/^ko/i.test(vs[i].lang || "")) { ko = vs[i]; break; }
      var u = new SpeechSynthesisUtterance(String(text));
      if (ko) { try { u.voice = ko; } catch (e) {} }
      u.lang = "ko-KR"; u.rate = 0.98; u.pitch = 1; u.volume = 1;
      try { window.speechSynthesis.cancel(); } catch (e) {}
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.onvoiceschanged = function () { voice = pickVoice(); }; } catch (e) {}
  }

  /* ========================================================== 문제 내용 (전부 직접 씀) */
  var UNITS = [
    {
      id: "u1", emoji: "🌴", name: "다낭 공항 · 입국", sub: "입국심사 · 수하물 · 환전 · 택시",
      c: "#58cc02", sh: "#58a700", tint: "#f2ffe6",
      lessons: [
        {
          n: 1, title: "공항에서 — 서류와 인사",
          qs: [
            { t: "pick", q: "여권", opts: [["🛂", "passport", "여권"], ["🧳", "suitcase", "캐리어"], ["🎫", "ticket", "티켓"], ["💺", "seat", "좌석"]] },
            { t: "build", ko: "여권 여기 있습니다.", en: "Here is my passport.", extra: ["are", "your"] },
            { t: "type", en: "I'm here on vacation.", ko: "휴가차 왔어요." },
            { t: "say", en: "I'm here for a four-week stay.", ko: "4주 동안 지낼 거예요." },
            { t: "pick", q: "입국 심사", opts: [["🛃", "immigration", "입국 심사"], ["🧳", "baggage", "수하물"], ["💱", "exchange", "환전"], ["🚕", "taxi", "택시"]] },
            { t: "build", ko: "가족과 함께 왔어요.", en: "I'm traveling with my family.", extra: ["alone", "to"] }
          ]
        },
        {
          n: 2, title: "수하물 찾기 · 세관",
          qs: [
            { t: "pick", q: "수하물 찾는 곳", opts: [["🧳", "baggage claim", "수하물 찾는 곳"], ["🚻", "restroom", "화장실"], ["☕", "cafe", "카페"], ["🚕", "taxi stand", "택시 승강장"]] },
            { t: "build", ko: "제 가방이 안 나왔어요.", en: "My bag didn't come out.", extra: ["doesn't", "is"] },
            { t: "type", en: "Where can I find my luggage?", ko: "제 짐은 어디서 찾나요?" },
            { t: "say", en: "I think my suitcase is missing.", ko: "제 캐리어가 없어진 것 같아요." },
            { t: "pick", q: "세관", opts: [["🛃", "customs", "세관"], ["🛂", "passport control", "출입국 심사대"], ["🏧", "ATM", "현금 인출기"], ["📶", "Wi-Fi", "와이파이"]] },
            { t: "build", ko: "신고할 게 없어요.", en: "I have nothing to declare.", extra: ["anything", "for"] }
          ]
        },
        {
          n: 3, title: "환전하고 택시 잡기",
          qs: [
            { t: "pick", q: "환전소", opts: [["💱", "currency exchange", "환전소"], ["🏧", "ATM", "현금 인출기"], ["🏦", "bank", "은행"], ["💳", "card", "카드"]] },
            { t: "build", ko: "오늘 환율이 얼마예요?", en: "What's the exchange rate today?", extra: ["tomorrow", "price"] },
            { t: "type", en: "Can I pay by card?", ko: "카드로 계산할 수 있나요?" },
            { t: "say", en: "Where is the taxi stand?", ko: "택시 타는 곳이 어디예요?" },
            { t: "pick", q: "택시 승강장", opts: [["🚕", "taxi stand", "택시 승강장"], ["🚌", "bus stop", "버스 정류장"], ["🚗", "rental car", "렌터카"], ["🛵", "scooter", "스쿠터"]] },
            { t: "build", ko: "공항까지 얼마예요?", en: "How much is it to the airport?", extra: ["from", "time"] }
          ]
        },
        {
          n: 4, title: "실전 — 공항에서 호텔까지",
          qs: [
            { t: "pick", q: "창가 자리", opts: [["🪟", "window seat", "창가 자리"], ["🚶", "aisle seat", "복도 쪽 자리"], ["🛏️", "bed", "침대"], ["🍽️", "meal", "기내식"]] },
            { t: "build", ko: "창가 자리로 주세요.", en: "A window seat, please.", extra: ["the", "give"] },
            { t: "type", en: "The flight was three hours.", ko: "비행시간은 세 시간이었어요." },
            { t: "say", en: "Could you help me with my bag?", ko: "가방 좀 들어 주시겠어요?" },
            { t: "pick", q: "택시", opts: [["🚕", "taxi", "택시"], ["🚌", "airport bus", "공항 버스"], ["🚲", "bike", "자전거"], ["🚂", "train", "기차"]] },
            { t: "build", ko: "호텔로 가 주세요.", en: "Please take me to the hotel.", extra: ["bring", "from"] }
          ]
        }
      ]
    },
    {
      id: "u2", emoji: "🏨", name: "호텔 체크인 · 숙소", sub: "예약 확인 · 방 요청 · 문제 해결",
      c: "#ce82ff", sh: "#a568cc", tint: "#fbf1ff",
      lessons: [
        {
          n: 1, title: "체크인 — 예약 확인",
          qs: [
            { t: "pick", q: "예약", opts: [["📅", "reservation", "예약"], ["🔑", "key", "열쇠"], ["🛎️", "front desk", "프런트"], ["🧾", "receipt", "영수증"]] },
            { t: "build", ko: "하 이름으로 예약했어요.", en: "I have a reservation under Ha.", extra: ["for", "name"] },
            { t: "type", en: "I'd like to check in.", ko: "체크인하고 싶어요." },
            { t: "say", en: "Is breakfast included?", ko: "조식이 포함돼 있나요?" },
            { t: "pick", q: "조식", opts: [["🍳", "breakfast", "조식"], ["🍽️", "dinner", "저녁"], ["🧺", "laundry", "세탁"], ["🏊", "pool", "수영장"]] },
            { t: "build", ko: "체크아웃은 몇 시예요?", en: "What time is checkout?", extra: ["the", "when"] }
          ]
        },
        {
          n: 2, title: "방 시설 · 요청",
          qs: [
            { t: "pick", q: "수건", opts: [["🧺", "towel", "수건"], ["🧼", "soap", "비누"], ["🪥", "toothbrush", "칫솔"], ["🚿", "shower", "샤워기"]] },
            { t: "build", ko: "수건 두 장 더 주시겠어요?", en: "Could I get two more towels?", extra: ["much", "bring"] },
            { t: "type", en: "The air conditioner isn't working.", ko: "에어컨이 작동하지 않아요." },
            { t: "say", en: "Can you send someone to my room?", ko: "제 방으로 사람을 보내 주시겠어요?" },
            { t: "pick", q: "에어컨", opts: [["❄️", "air conditioner", "에어컨"], ["🔌", "outlet", "콘센트"], ["💡", "lamp", "스탠드"], ["🚪", "door", "문"]] },
            { t: "build", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", extra: ["where", "number"] }
          ]
        },
        {
          n: 3, title: "숙소 생활 · 문제 해결",
          qs: [
            { t: "pick", q: "세탁", opts: [["🧺", "laundry", "세탁"], ["🛗", "elevator", "엘리베이터"], ["🅿️", "parking", "주차"], ["🏋️", "gym", "헬스장"]] },
            { t: "build", ko: "방 청소를 부탁드려도 될까요?", en: "Could I have my room cleaned?", extra: ["clean", "when"] },
            { t: "type", en: "There is no hot water.", ko: "온수가 안 나와요." },
            { t: "say", en: "Could I change rooms?", ko: "방을 바꿀 수 있을까요?" },
            { t: "pick", q: "엘리베이터", opts: [["🛗", "elevator", "엘리베이터"], ["🪜", "stairs", "계단"], ["🛎️", "lobby", "로비"], ["🅿️", "parking", "주차장"]] },
            { t: "build", ko: "내일 아침 일곱 시에 깨워 주세요.", en: "Please wake me up at seven tomorrow.", extra: ["sleep", "on"] }
          ]
        },
        {
          n: 4, title: "실전 — 프런트에서 한 번에",
          qs: [
            { t: "pick", q: "레이트 체크아웃", opts: [["🕐", "late checkout", "레이트 체크아웃"], ["🛎️", "front desk", "프런트"], ["🧳", "luggage", "짐"], ["🔑", "key", "열쇠"]] },
            { t: "build", ko: "레이트 체크아웃이 가능할까요?", en: "Is late checkout possible?", extra: ["are", "maybe"] },
            { t: "type", en: "We're staying for four weeks.", ko: "우리는 4주 동안 지내요." },
            { t: "say", en: "Could you call a taxi for me?", ko: "택시를 불러 주시겠어요?" },
            { t: "pick", q: "짐 보관", opts: [["🧳", "luggage storage", "짐 보관"], ["🚪", "exit", "출구"], ["🏊", "pool", "수영장"], ["☕", "lounge", "라운지"]] },
            { t: "build", ko: "짐을 여기 맡길 수 있을까요?", en: "Can I leave my luggage here?", extra: ["take", "there"] }
          ]
        }
      ]
    },
    {
      id: "u3", emoji: "☕", name: "카페 · 식당 · 쇼핑", sub: "주문 · 계산 · 사이즈 · 가격",
      c: "#1cb0f6", sh: "#1899d6", tint: "#eefaff",
      lessons: [
        {
          n: 1, title: "카페에서 주문",
          qs: [
            { t: "pick", q: "아이스 아메리카노", opts: [["🧊", "iced Americano", "아이스 아메리카노"], ["☕", "hot coffee", "따뜻한 커피"], ["🍵", "tea", "차"], ["🧃", "juice", "주스"]] },
            { t: "build", ko: "아이스 아메리카노 라지로 주세요.", en: "A large iced Americano, please.", extra: ["small", "give"] },
            { t: "type", en: "Can I get it to go?", ko: "포장해 주시겠어요?" },
            { t: "say", en: "Could I have less sugar?", ko: "설탕을 조금 줄여 주시겠어요?" },
            { t: "pick", q: "포장", opts: [["🥡", "takeout", "포장"], ["🍽️", "dine in", "매장 식사"], ["🧾", "receipt", "영수증"], ["🪑", "table", "테이블"]] },
            { t: "build", ko: "얼음은 빼 주세요.", en: "No ice, please.", extra: ["more", "the"] }
          ]
        },
        {
          n: 2, title: "식당에서 주문 · 계산",
          qs: [
            { t: "pick", q: "메뉴판", opts: [["📋", "menu", "메뉴판"], ["🧾", "bill", "계산서"], ["🧂", "salt", "소금"], ["🥄", "spoon", "숟가락"]] },
            { t: "build", ko: "이거 뭐예요?", en: "What is this?", extra: ["that", "are"] },
            { t: "type", en: "Could we have the bill, please?", ko: "계산서 주시겠어요?" },
            { t: "say", en: "Is this dish spicy?", ko: "이 음식 매워요?" },
            { t: "pick", q: "계산서", opts: [["🧾", "bill", "계산서"], ["💳", "card", "카드"], ["💵", "cash", "현금"], ["🪙", "coin", "동전"]] },
            { t: "build", ko: "카드로 계산할 수 있나요?", en: "Can I pay by card?", extra: ["with", "do"] }
          ]
        },
        {
          n: 3, title: "쇼핑 — 사이즈 · 가격",
          qs: [
            { t: "pick", q: "사이즈", opts: [["📏", "size", "사이즈"], ["🎨", "color", "색"], ["💰", "price", "가격"], ["🏷️", "tag", "가격표"]] },
            { t: "build", ko: "이거 더 큰 사이즈 있나요?", en: "Do you have this in a bigger size?", extra: ["smaller", "are"] },
            { t: "type", en: "How much is it altogether?", ko: "다 해서 얼마예요?" },
            { t: "say", en: "Can I try this on?", ko: "이거 입어 봐도 될까요?" },
            { t: "pick", q: "현금", opts: [["💵", "cash", "현금"], ["💳", "card", "카드"], ["🎫", "coupon", "쿠폰"], ["🧾", "receipt", "영수증"]] },
            { t: "build", ko: "좀 깎아 주실 수 있나요?", en: "Can you give me a discount?", extra: ["take", "make"] }
          ]
        },
        {
          n: 4, title: "실전 — 시장 · 마트",
          qs: [
            { t: "pick", q: "시장", opts: [["🏪", "market", "시장"], ["🏥", "hospital", "병원"], ["🏫", "school", "학교"], ["🏖️", "beach", "해변"]] },
            { t: "build", ko: "이거 얼마예요?", en: "How much is this?", extra: ["that", "many"] },
            { t: "type", en: "Do you have a smaller size?", ko: "더 작은 사이즈 있나요?" },
            { t: "say", en: "I'll take this one.", ko: "이걸로 할게요." },
            { t: "pick", q: "봉투", opts: [["🛍️", "bag", "봉투"], ["📦", "box", "상자"], ["🧺", "basket", "바구니"], ["🎁", "gift", "선물"]] },
            { t: "build", ko: "봉투 하나 주세요.", en: "A bag, please.", extra: ["two", "give"] }
          ]
        }
      ]
    },
    {
      id: "u4", emoji: "🚕", name: "이동 · 병원 · 긴급", sub: "택시 · 약국 · 도움 요청",
      c: "#ff9600", sh: "#e08600", tint: "#fff6e8",
      lessons: [
        {
          n: 1, title: "택시 · 이동",
          qs: [
            { t: "pick", q: "택시", opts: [["🚕", "taxi", "택시"], ["🚌", "bus", "버스"], ["🚲", "bike", "자전거"], ["🚶", "walk", "걸어서"]] },
            { t: "build", ko: "이 주소로 가 주세요.", en: "Please take me to this address.", extra: ["bring", "from"] },
            { t: "type", en: "How long does it take?", ko: "얼마나 걸려요?" },
            { t: "say", en: "Please stop at the next corner.", ko: "다음 모퉁이에서 세워 주세요." },
            { t: "pick", q: "버스 정류장", opts: [["🚏", "bus stop", "버스 정류장"], ["🚕", "taxi stand", "택시 승강장"], ["🅿️", "parking", "주차장"], ["🚦", "crosswalk", "횡단보도"]] },
            { t: "build", ko: "여기서 걸어서 갈 수 있어요?", en: "Can I walk there from here?", extra: ["drive", "to"] }
          ]
        },
        {
          n: 2, title: "병원 · 약국",
          qs: [
            { t: "pick", q: "처방전", opts: [["📝", "prescription", "처방전"], ["💊", "medicine", "약"], ["🩹", "bandage", "반창고"], ["🌡️", "thermometer", "체온계"]] },
            { t: "build", ko: "어제부터 두통이 있어요.", en: "I've had a headache since yesterday.", extra: ["from", "have"] },
            { t: "type", en: "Do I need a prescription for this?", ko: "이거 처방전이 필요한가요?" },
            { t: "say", en: "Is it okay to take it after meals?", ko: "식사 후에 먹어도 되나요?" },
            { t: "pick", q: "응급실", opts: [["🚑", "emergency room", "응급실"], ["🏥", "clinic", "의원"], ["🧑‍⚕️", "doctor", "의사"], ["💉", "shot", "주사"]] },
            { t: "build", ko: "하루에 몇 번 먹어야 하나요?", en: "How often should I take it?", extra: ["much", "do"] }
          ]
        },
        {
          n: 3, title: "긴급 상황",
          qs: [
            { t: "pick", q: "도와주세요", opts: [["🆘", "help", "도와주세요"], ["🚓", "police", "경찰"], ["🚒", "fire station", "소방서"], ["🚑", "ambulance", "구급차"]] },
            { t: "build", ko: "지갑을 잃어버렸어요.", en: "I lost my wallet.", extra: ["find", "have"] },
            { t: "type", en: "Please call the police.", ko: "경찰을 불러 주세요." },
            { t: "say", en: "I need help right away.", ko: "지금 바로 도움이 필요해요." },
            { t: "pick", q: "분실물 센터", opts: [["🧳", "lost and found", "분실물 센터"], ["🏧", "ATM", "현금 인출기"], ["🚻", "restroom", "화장실"], ["🎫", "ticket", "티켓"]] },
            { t: "build", ko: "영어를 잘 못해요.", en: "I don't speak English well.", extra: ["can", "fast"] }
          ]
        },
        {
          n: 4, title: "실전 — 다낭에서 하루",
          qs: [
            { t: "pick", q: "맑음", opts: [["☀️", "sunny", "맑음"], ["🌧️", "rainy", "비"], ["❄️", "snowy", "눈"], ["🌫️", "foggy", "안개"]] },
            { t: "build", ko: "오늘 너무 더워요.", en: "It's really hot today.", extra: ["cold", "very"] },
            { t: "type", en: "What time does it open?", ko: "몇 시에 문을 열어요?" },
            { t: "say", en: "Could you help me, please?", ko: "좀 도와주실 수 있나요?" },
            { t: "pick", q: "해변", opts: [["🏖️", "beach", "해변"], ["🏔️", "mountain", "산"], ["🏙️", "city", "도시"], ["🌉", "bridge", "다리"]] },
            { t: "build", ko: "사진 좀 찍어 주시겠어요?", en: "Could you take a picture of me?", extra: ["make", "for"] }
          ]
        }
      ]
    }
  ];

  function unitOf(id) { for (var i = 0; i < UNITS.length; i++) if (UNITS[i].id === id) return UNITS[i]; return null; }
  function allLessons() { var n = 0; UNITS.forEach(function (u) { n += u.lessons.length; }); return n; }

  /* ========================================================== 지도 */
  function nodeList(u) {
    var out = [];
    out.push({ k: u.id + "-L1", t: "lesson", li: 0, e: u.emoji });
    out.push({ k: u.id + "-L2", t: "lesson", li: 1, e: u.emoji });
    out.push({ k: u.id + "-C", t: "chest", e: "🎁" });
    out.push({ k: u.id + "-L3", t: "lesson", li: 2, e: u.emoji });
    out.push({ k: u.id + "-L4", t: "lesson", li: 3, e: u.emoji });
    out.push({ k: u.id + "-R", t: "review", e: "🏋️" });
    out.push({ k: u.id + "-T", t: "trophy", e: "🏆" });
    return out;
  }
  function isDone(k) { return !!(S.done && S.done[k]); }
  function unitDoneCount(u) {
    var n = 0;
    u.lessons.forEach(function (l, i) { if (isDone(u.id + "-L" + (i + 1))) n++; });
    return n;
  }
  function currentKey() {
    var i, j, u, n;
    for (i = 0; i < UNITS.length; i++) {
      u = UNITS[i];
      for (j = 0; j < u.lessons.length; j++) if (!isDone(u.id + "-L" + (j + 1))) return u.id + "-L" + (j + 1);
    }
    for (i = 0; i < UNITS.length; i++) if (!isDone(UNITS[i].id + "-R")) return UNITS[i].id + "-R";
    return "";
  }

  var nodePos = {};   /* key → {x,y,w} (유닛 안 좌표) */

  function renderMap() {
    var box = $("lgMap");
    if (!box) return;
    var html = "";
    UNITS.forEach(function (u) {
      var total = u.lessons.length, dn = unitDoneCount(u);
      html +=
        '<section class="lg-unit" style="--tint:' + u.tint + ';--nc:' + u.c + ';--nsh:' + u.sh + '">' +
        '<div class="lg-unit-h"><span class="e">' + u.emoji + '</span>' +
        '<div class="tx"><b>유닛 ' + (UNITS.indexOf(u) + 1) + ' · ' + u.name + '</b>' +
        '<span>' + u.sub + ' · 레슨 ' + dn + '/' + total + '</span></div>' +
        '<button class="lg-notes" type="button" data-lgnotes="' + u.id + '">📓 표현</button></div>' +
        '<div class="lg-unit-map" data-u="' + u.id + '"></div></section>';
    });
    box.innerHTML = html;
    UNITS.forEach(function (u) { paintUnit(u); });
    renderVitals();
  }

  function paintUnit(u) {
    var holder = root.querySelector('.lg-unit-map[data-u="' + u.id + '"]');
    if (!holder) return;
    var w = holder.clientWidth || 300;
    var nodes = nodeList(u);
    var step = 94, pad = 34, H = nodes.length * step + 18;
    var OFF = [0, 1, 0, -1, 0, 1, 0];
    holder.style.height = H + "px";

    var cur = currentKey();
    var pts = [], i, nd, cx, cy, off;

    for (i = 0; i < nodes.length; i++) {
      nd = nodes[i];
      off = OFF[i % OFF.length];
      cx = w / 2 + off * (w * 0.235);
      cy = pad + i * step + 33;
      pts.push([cx, cy]);
    }

    /* 길 — 지나온 구간은 유닛 색, 남은 구간은 회색 점선 */
    var svg = '<svg width="' + w + '" height="' + H + '" aria-hidden="true">';
    for (i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var passed = isDone(nodes[i].k) && (nodes[i + 1].t !== "chest" || S.chest[nodes[i + 1].k]);
      svg += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"' +
        ' stroke="' + (passed ? u.c : "#e0e0e0") + '" stroke-width="9" stroke-linecap="round"' +
        (passed ? "" : ' stroke-dasharray="0.1 17"') + '/>';
    }
    svg += "</svg>";
    holder.innerHTML = svg;

    for (i = 0; i < nodes.length; i++) {
      nd = nodes[i];
      var p = pts[i];
      var size = nd.t === "trophy" ? 56 : 66;
      var left = p[0] - size / 2, top = p[1] - size / 2;
      nodePos[nd.k] = { x: p[0], y: p[1], w: w, u: u.id };

      var cls = "lg-node";
      if (nd.t === "lesson") cls += " lesson";
      if (nd.t === "chest") cls += " chest";
      if (nd.t === "trophy") cls += " trophy";
      if (nd.t === "review") cls += " review";
      if (nd.k === cur) cls += " current";
      if (isDone(nd.k)) cls += " done";
      if (nd.t === "chest" && S.chest[nd.k]) cls += " got";
      if (nd.t === "trophy" && unitDoneCount(u) === u.lessons.length) cls += " on";

      holder.insertAdjacentHTML("beforeend",
        '<button class="' + cls + '" type="button" data-lgnode="' + nd.k + '"' +
        ' style="left:' + left.toFixed(1) + 'px;top:' + top.toFixed(1) + 'px;--nc:' + u.c + ';--nsh:' + u.sh + '"' +
        ' aria-label="' + escAttr(nodeName(u, nd)) + '">' +
        '<span class="em">' + nd.e + '</span>' +
        (isDone(nd.k) ? '<span class="tick">✓</span>' : "") + "</button>");
    }

    /* 현재 칸 위 '시작' 말풍선 */
    if (cur && nodePos[cur] && cur.indexOf(u.id) === 0) {
      var cp = nodePos[cur];
      holder.insertAdjacentHTML("beforeend",
        '<div class="lg-bub" style="left:' + cp.x.toFixed(1) + 'px;top:' + (cp.y - 33 - 28).toFixed(1) + 'px;--nc:' + u.c + '">' +
        (cur.indexOf("-R") > 0 ? "복습" : "시작") + "</div>");
    }
  }

  function nodeName(u, nd) {
    if (nd.t === "lesson") return "레슨 " + (nd.li + 1) + " · " + u.lessons[nd.li].title;
    if (nd.t === "chest") return "보물상자";
    if (nd.t === "review") return "복습";
    return "유닛 " + (UNITS.indexOf(u) + 1) + " 완료";
  }
  function escAttr(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function renderVitals() {
    var f = $("lgFire"), g = $("lgGem"), h = $("lgHearts");
    if (f) {
      f.innerHTML = "🔥 <b>" + (Number(S.streak) || 0) + "</b>";
      f.classList.toggle("off", !S.streak);
    }
    if (g) g.innerHTML = "💎 <b>" + (Number(S.gems) || 0) + "</b>";
    if (h) {
      var n = Math.max(0, Math.min(MAX_HEARTS, Number(S.hearts) || 0)), s = "";
      for (var i = 0; i < MAX_HEARTS; i++) s += (i < n ? "❤️" : "🤍");
      h.textContent = s;
    }
    var xp = $("lgXpChip");
    if (xp) xp.innerHTML = "⭐ XP <b>" + (Number(S.xp) || 0) + "</b>";
    var sc = $("lgStreakChip");
    if (sc) sc.textContent = String(Number(S.streak) || 0);
    var dn = $("lgDoneChip");
    if (dn) {
      var d = 0;
      UNITS.forEach(function (u) { d += unitDoneCount(u); });
      dn.innerHTML = "✅ 레슨 <b>" + d + "/" + allLessons() + "</b>";
    }
    paintHub();
  }

  /* 똑똑핫초 홈·영어 허브 카드에 오늘 상태를 한 줄로 */
  function paintHub() {
    var d = 0;
    UNITS.forEach(function (u) { d += unitDoneCount(u); });
    var a = $("engHomeSub"), b = $("engLingoSub");
    var line = (S.streak ? "🔥 " + S.streak + "일 연속 · " : "") + (S.xp || 0) + " XP · 레슨 " + d + "/" + allLessons();
    if (a) a.textContent = "핫초링고 " + line + " · 토익 · 라디오 · 전화영어";
    if (b) b.textContent = line;
    var c = $("engLingoBadge");
    if (c) c.textContent = S.streak ? "🔥 " + S.streak : "🦉 새 퀘스트";
  }

  /* ========================================================== 팝오버 */
  function closePop() {
    var p = root.querySelector(".lg-pop");
    if (p && p.parentNode) p.parentNode.removeChild(p);
  }
  function openPop(key) {
    closePop();
    var pos = nodePos[key];
    if (!pos) return;
    var u = unitOf(pos.u);
    var nd = null, list = nodeList(u);
    for (var i = 0; i < list.length; i++) if (list[i].k === key) nd = list[i];
    if (!nd) return;
    var holder = root.querySelector('.lg-unit-map[data-u="' + u.id + '"]');
    if (!holder) return;

    var k, title, sub, btn;
    if (nd.t === "lesson") {
      var lsn = u.lessons[nd.li];
      k = "레슨 " + (nd.li + 1) + " / " + u.lessons.length;
      title = lsn.title;
      sub = isDone(key) ? "다시 해도 XP는 그대로예요" : "시작 +10 XP";
      btn = '<button class="lg-btn pop" type="button" data-lgstart="' + key + '">' +
        (isDone(key) ? "다시 하기" : "시작하기") + "</button>";
    } else if (nd.t === "chest") {
      k = "보물상자";
      if (S.chest[key]) { title = "이미 받았어요"; sub = "다음 상자는 다음 유닛에 있어요"; btn = '<button class="lg-btn pop gray" type="button" data-lgclosepop="1">알겠어요</button>'; }
      else { title = "보석 20개"; sub = "열어 볼까요?"; btn = '<button class="lg-btn pop" type="button" data-lgchest="' + key + '">상자 열기</button>'; }
    } else if (nd.t === "review") {
      k = "복습";
      title = u.name + " 복습";
      sub = "복습 +5 XP · 하트 가득 채우기";
      btn = '<button class="lg-btn pop blue" type="button" data-lgstart="' + key + '">복습 시작</button>';
    } else {
      k = "유닛 " + (UNITS.indexOf(u) + 1);
      var dn = unitDoneCount(u);
      title = dn === u.lessons.length ? "유닛 완료! 🎉" : "레슨 " + dn + " / " + u.lessons.length + " 완료";
      sub = dn === u.lessons.length ? "이 유닛 표현은 이제 내 것" : "레슨을 다 끝내면 트로피가 켜져요";
      btn = '<button class="lg-btn pop gray" type="button" data-lgclosepop="1">닫기</button>';
    }

    var left = Math.max(4, Math.min(pos.x - 98, pos.w - 200));
    holder.insertAdjacentHTML("beforeend",
      '<div class="lg-pop" style="left:' + left.toFixed(1) + 'px;top:' + (pos.y + 42).toFixed(1) + 'px">' +
      '<div class="k">' + esc(k) + "</div>" +
      '<div class="t">' + esc(title) + "</div>" +
      '<div class="x">' + esc(sub) + "</div>" + btn + "</div>");
  }

  /* ========================================================== 화면 전환 */
  function showView(name) {
    var views = { map: $("lgMapView"), lesson: $("lgLessonView"), done: $("lgDoneView"), out: $("lgOutView") };
    for (var k in views) if (views[k]) views[k].classList.toggle("on", k === name);
    var t1 = $("lgTopMap"), t2 = $("lgTopLesson");
    if (t1) t1.style.display = (name === "map") ? "" : "none";
    if (t2) t2.style.display = (name === "lesson") ? "" : "none";
    if (name !== "lesson") hideFb();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  /* ========================================================== 레슨 */
  var L = null;

  function reviewQuestions(u) {
    var pool = [];
    u.lessons.forEach(function (l) { l.qs.forEach(function (q) { pool.push(q); }); });
    var pickQ = [];
    /* 유형이 골고루 섞이게: 그림 → 조립 → 듣기 → 말하기 순으로 하나씩 뽑고 남은 걸로 채움 */
    var byType = { pick: [], build: [], type: [], say: [] };
    pool.forEach(function (q) { if (byType[q.t]) byType[q.t].push(q); });
    ["pick", "build", "type", "say"].forEach(function (t) {
      var arr = shuffle(byType[t].slice());
      if (arr.length) pickQ.push(arr[0]);
    });
    var rest = shuffle(pool.slice());
    for (var i = 0; i < rest.length && pickQ.length < 6; i++) if (pickQ.indexOf(rest[i]) < 0) pickQ.push(rest[i]);
    return pickQ.slice(0, 6);
  }

  function startLesson(key) {
    var p = key.split("-"), u = unitOf(p[0]);
    if (!u) return;
    if (Number(S.hearts) <= 0) { showOut(u); return; }
    var isRev = p[1] === "R";
    var li = 0;
    if (!isRev) li = parseInt(String(p[1]).replace("L", ""), 10) - 1;
    if (!isRev && (!u.lessons[li])) return;

    L = {
      u: u, key: key, kind: isRev ? "review" : "lesson", li: li,
      title: isRev ? (u.name + " 복습") : u.lessons[li].title,
      qs: isRev ? reviewQuestions(u) : u.lessons[li].qs.slice(),
      i: 0, right: 0, wrong: 0, pass: 0, run: 0, bestRun: 0,
      start: Date.now(), answered: false, sel: -1, tiles: [], placed: [], heard: "", recog: null, doneSpeech: false
    };
    showView("lesson");
    renderQ();
  }

  function qTotal() { return L ? L.qs.length : 1; }

  function updateTop() {
    var bar = $("lgTrackIn"), hb = $("lgHeartsL");
    if (bar) {
      var pct = Math.round((L.i / qTotal()) * 100);
      bar.style.width = Math.max(4, pct) + "%";
      bar.classList.toggle("streak", L.run >= 3);
    }
    if (hb) hb.innerHTML = "❤️ <span class='n'>" + Math.max(0, Number(S.hearts) || 0) + "</span>";
    var tag = $("lgStreakTag");
    if (tag) {
      if (L.run >= 3) { tag.style.display = ""; tag.textContent = "🔥 " + L.run + "번 연속 정답!"; }
      else tag.style.display = "none";
    }
  }

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/[^a-z0-9' ]+/g, " ")
      .replace(/'/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function tokens(s) {
    return String(s || "").replace(/[.!?]+$/g, "").trim().split(/\s+/).filter(function (w) { return w; })
      .map(function (w) { return w.replace(/^[,.;:]+|[,.;:]+$/g, ""); });
  }
  var STOP = ["a", "an", "the", "to", "of", "in", "on", "at", "is", "am", "are", "it", "for", "and", "do", "does", "this", "that"];
  function contentWords(s) {
    return norm(s).split(" ").filter(function (w) { return w && w.length > 1 && STOP.indexOf(w) < 0; });
  }
  function sayScore(target, said) {
    var a = contentWords(target), b = contentWords(said);
    if (!a.length) return 0;
    var hit = 0;
    a.forEach(function (w) { if (b.indexOf(w) >= 0) hit++; });
    return hit / a.length;
  }

  function renderQ() {
    if (!L) return;
    var q = L.qs[L.i];
    L.answered = false; L.sel = -1; L.heard = ""; L.doneSpeech = false;
    if (L.recog) { try { L.recog.abort(); } catch (e) {} L.recog = null; }

    var h = '<div class="lg-q">';
    var dock = "";

    if (q.t === "pick") {
      h += '<p class="lg-kicker">이건 영어로 뭐예요?</p>' +
        '<h2 class="lg-title">' + esc(q.q) + '</h2>' +
        '<p class="lg-sub">그림을 누르면 발음이 나와요</p><div class="lg-pick">';
      var opts = shuffle(q.opts.map(function (o, i) { return { o: o, i: i }; }));
      opts.forEach(function (x, idx) {
        h += '<button class="lg-pic" type="button" data-lgopt="' + idx + '" data-w="' + escAttr(x.o[1]) + '">' +
          '<span class="e">' + x.o[0] + '</span><span class="w">' + esc(x.o[1]) + "</span></button>";
      });
      h += "</div>";
      L._pick = opts;
      dock = '<button class="lg-btn" type="button" data-lgcheck="1" disabled>확인</button>';
    } else if (q.t === "build") {
      h += '<p class="lg-kicker">영어로 옮겨 보세요</p>' +
        '<div class="lg-bubble"><span class="av">🦉</span><span class="tb">' +
        '<span class="en">' + esc(q.ko) + '</span><span class="ko">이 문장을 영어로 만들어 보세요</span></span>' +
        '<button class="lg-spk" type="button" data-lgko="' + escAttr(q.ko) + '" aria-label="한국어로 듣기">🔊</button></div>' +
        '<div class="lg-slot" id="lgSlot"><span class="hint">단어를 눌러 문장을 만들어 보세요</span></div>' +
        '<div class="lg-pool" id="lgPool"></div>';
      buildTiles(q);
      dock = '<button class="lg-btn" type="button" data-lgcheck="1" disabled>확인</button>';
    } else if (q.t === "type") {
      h += '<p class="lg-kicker">듣고 그대로 써 보세요</p>' +
        '<h2 class="lg-title">들은 문장을 영어로 적어요</h2>' +
        '<div class="lg-listen">' +
        '<button class="lg-spk big" type="button" data-lgsay="' + escAttr(q.en) + '" aria-label="다시 듣기">🔊</button>' +
        '<button class="lg-spk turtle" type="button" data-lgsay="' + escAttr(q.en) + '" data-rate="0.68" aria-label="천천히 듣기">🐢</button>' +
        '<span class="lg-sub" style="margin:0">보통 속도 · 천천히</span></div>' +
        '<input class="lg-input" id="lgInput" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="영어로 적어 보세요">';
      dock = '<button class="lg-btn" type="button" data-lgcheck="1" disabled>확인</button>';
    } else {
      h += '<p class="lg-kicker">소리 내어 말해 보세요</p>' +
        '<h2 class="lg-title">' + esc(q.ko) + '</h2>' +
        '<div class="lg-saybox">' +
        '<button class="lg-mic" type="button" data-lgmic="1" aria-label="말하기 시작">🎤</button>' +
        '<div class="st" id="lgSaySt">마이크를 누르고 영어로 말해 보세요</div>' +
        '<div class="heard" id="lgHeard"></div></div>';
      dock = '<button class="lg-btn" type="button" data-lgcheck="1" disabled>확인</button>' +
        '<button class="lg-mini" type="button" data-lgpass="1">지금은 말할 수 없어요 (그냥 넘어가기)</button>';
    }

    h += "</div>";
    $("lgQBody").innerHTML = h + '<div class="lg-dock" id="lgDock">' + dock + "</div>";
    updateTop();

    if (q.t === "build") paintTiles();
    if (q.t === "type") {
      var inp = $("lgInput");
      if (inp) {
        inp.addEventListener("input", function () {
          var b = root.querySelector('[data-lgcheck]');
          if (b) b.disabled = !inp.value.trim();
        });
        inp.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter") { ev.preventDefault(); if (inp.value.trim()) check(); }
        });
        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 260);
      }
      setTimeout(function () { lgSay(q.en, 0.95); }, 320);
    }
    if (q.t === "say") {
      var st = $("lgSaySt");
      if (!speechRec) {
        if (st) st.textContent = "이 브라우저에서는 말하기 인식이 안 돼요 — 아래로 넘어가도 돼요";
        var mic = root.querySelector('.lg-mic');
        if (mic) { mic.style.opacity = ".45"; }
      }
    }
  }

  /* ---- 단어 조각 */
  function buildTiles(q) {
    var base = tokens(q.en);
    var all = base.concat((q.extra || []).map(function (w) { return w; }));
    L._base = base;
    L.tiles = shuffle(all.map(function (w, i) { return { id: "t" + i + "_" + w, w: w }; }));
    L.placed = [];
  }
  function paintTiles() {
    var slot = $("lgSlot"), pool = $("lgPool");
    if (!slot || !pool) return;
    if (!L.placed.length) slot.innerHTML = '<span class="hint">단어를 눌러 문장을 만들어 보세요</span>';
    else {
      slot.innerHTML = "";
      L.placed.forEach(function (id) {
        var t = tileOf(id);
        if (!t) return;
        slot.insertAdjacentHTML("beforeend", '<button class="lg-tile in" type="button" data-lgout="' + escAttr(id) + '">' + esc(t.w) + "</button>");
      });
    }
    pool.innerHTML = "";
    L.tiles.forEach(function (t) {
      var used = L.placed.indexOf(t.id) >= 0;
      pool.insertAdjacentHTML("beforeend",
        '<button class="lg-tile' + (used ? " ghost" : "") + '" type="button" data-lgtile="' + escAttr(t.id) + '">' + esc(t.w) + "</button>");
    });
    var b = root.querySelector('[data-lgcheck]');
    if (b) b.disabled = !L.placed.length;
  }
  function tileOf(id) { for (var i = 0; i < L.tiles.length; i++) if (L.tiles[i].id === id) return L.tiles[i]; return null; }

  /* ---- 피드백 */
  function hideFb() { var f = $("lgFb"); if (f) { f.style.display = "none"; f.innerHTML = ""; } }
  function showFb(ok, head, detail, btn) {
    var f = $("lgFb");
    if (!f) return;
    f.className = "lg-fb" + (ok ? "" : " no");
    f.style.display = "";
    f.innerHTML = '<div class="lg-fb-in"><div class="tx"><div class="h">' + esc(head) + "</div>" +
      (detail ? '<div class="d">' + detail + "</div>" : "") + "</div>" +
      '<button class="go" type="button" data-lgnext="1">' + esc(btn || "계속") + "</button></div>";
  }

  function correctText(q) {
    if (q.t === "pick") {
      var win = null;
      /* 정답 선택지: ko 가 문제와 같은 것 */
      q.opts.forEach(function (o) { if (o[2] === q.q) win = o; });
      if (!win) q.opts.forEach(function (o) { win = o; });
      return win ? win[1] : "";
    }
    return q.en;
  }

  function check() {
    if (!L || L.answered) return;
    var q = L.qs[L.i];
    var ok = false, detail = "";

    if (q.t === "pick") {
      if (L.sel < 0) return;
      var chosen = L._pick[L.sel].o;
      ok = (chosen[2] === q.q);
      if (!ok) detail = "정답은 <b>" + esc(correctText(q)) + "</b>";
    } else if (q.t === "build") {
      if (!L.placed.length) return;
      var made = L.placed.map(function (id) { var t = tileOf(id); return t ? t.w : ""; }).join(" ");
      ok = norm(made) === norm(L._base.join(" "));
      if (!ok) detail = "정답은 <b>" + esc(q.en) + "</b>";
    } else if (q.t === "type") {
      var inp = $("lgInput");
      var val = inp ? inp.value : "";
      if (!val.trim()) return;
      ok = norm(val) === norm(q.en);
      if (!ok) detail = "정답은 <b>" + esc(q.en) + "</b>";
      if (inp) inp.disabled = true;
    } else {
      /* 말하기 */
      var sc = L.heard ? sayScore(q.en, L.heard) : 0;
      ok = sc >= 0.5;
      if (!ok) detail = "정답은 <b>" + esc(q.en) + "</b>";
    }

    L.answered = true;
    var buttons = root.querySelectorAll('[data-lgcheck],[data-lgout],[data-lgtile],[data-lgopt],[data-lgpass]');
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute("disabled", "disabled");
    if (q.t === "pick") {
      var pics = root.querySelectorAll(".lg-pic");
      for (var p = 0; p < pics.length; p++) {
        pics[p].classList.remove("on");
        if (p === L.sel) pics[p].classList.add(ok ? "ok" : "no");
      }
    }

    if (ok) {
      L.right++; L.run++; if (L.run > L.bestRun) L.bestRun = L.run;
      sfxOk(); vib(14);
      showFb(true, "참 잘했어요!", "", "계속");
      if (q.t === "pick" || q.t === "build") lgSay(q.t === "pick" ? correctText(q) : q.en, 0.95);
      setTimeout(function () { if (L && L.answered) next(); }, 1150);
    } else {
      L.wrong++; L.run = 0;
      S.hearts = Math.max(0, (Number(S.hearts) || 0) - 1);
      save();
      sfxNo(); vib([12, 40, 12]);
      updateTop();
      showFb(false, "조금 달라요", detail + (S.hearts <= 0 ? "<br>하트를 다 썼어요" : ""), "계속");
    }
  }

  function next() {
    if (!L) return;
    hideFb();
    L.i++;
    if (S.hearts <= 0) { showOut(L.u); return; }
    if (L.i >= L.qs.length) { finish(); return; }
    renderQ();
  }

  /* ---- 말하기 */
  var speechRec = (function () {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    return R ? new R() : null;   /* 생성만 해 두고 start/stop 으로 씁니다 */
  })();

  function startMic() {
    var st = $("lgSaySt"), mic = root.querySelector(".lg-mic");
    if (!speechRec) {
      if (st) st.textContent = "이 브라우저에서는 말하기 인식이 안 돼요 — 아래로 넘어가도 돼요";
      return;
    }
    if (L.recog) { try { L.recog.stop(); } catch (e) {} return; }
    try {
      speechRec.lang = "en-US";
      speechRec.interimResults = true;
      speechRec.maxAlternatives = 1;
      speechRec.continuous = false;
    } catch (e) {}

    speechRec.onresult = function (ev) {
      var txt = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript + " ";
      L.heard = txt.trim();
      var hd = $("lgHeard");
      if (hd) hd.textContent = "“" + L.heard + "”";
      if (ev.results[ev.results.length - 1].isFinal) {
        var b = root.querySelector('[data-lgcheck]');
        if (b) b.disabled = !L.heard;
        finishMic();
        if (L.heard && sayScore(L.qs[L.i].en, L.heard) >= 0.5) check();
      }
    };
    speechRec.onerror = function (ev) {
      finishMic();
      if (st) st.textContent = (ev && ev.error === "not-allowed") ? "마이크 권한이 막혀 있어요 — 아래로 넘어가도 돼요" : "잘 안 들렸어요. 한 번 더 말해 볼까요?";
      var b = root.querySelector('[data-lgcheck]');
      if (b) b.disabled = !L.heard;
    };
    speechRec.onend = function () { finishMic(); };
    try {
      speechRec.start();
      L.recog = speechRec;
      if (mic) mic.classList.add("rec");
      if (st) st.textContent = "듣고 있어요… 영어로 말해 보세요";
    } catch (e) {
      if (st) st.textContent = "마이크를 켤 수 없어요 — 아래로 넘어가도 돼요";
    }
  }
  function finishMic() {
    var mic = root.querySelector(".lg-mic");
    if (mic) mic.classList.remove("rec");
    if (L) L.recog = null;
    var st = $("lgSaySt");
    if (st && L && L.heard) st.textContent = "들었어요! 확인을 눌러 볼까요?";
  }

  /* ---- 끝 */
  function finish() {
    var secs = Math.max(1, Math.round((Date.now() - L.start) / 1000));
    var total = L.qs.length;
    var acc = Math.round((L.right / total) * 100);
    var xp = L.kind === "review" ? 5 : 10;

    S.xp = (Number(S.xp) || 0) + xp;
    if (L.kind === "review") S.hearts = MAX_HEARTS;
    touchStreak();
    var prev = S.done[L.key] || {};
    S.done[L.key] = { n: (prev.n || 0) + 1, acc: Math.max(prev.acc || 0, acc), at: today() };
    save();

    var d = $("lgDoneView");
    var fire = S.streak > 1 ? "🔥" : "⭐";
    var head = L.kind === "review" ? "복습 완료!" : "레슨 완료!";
    var sub = S.streak > 1
      ? "<b>" + S.streak + "일 연속</b> 학습 중이에요. 이 흐름 그대로 가요!"
      : "오늘부터 불꽃이 켜졌어요. 내일 또 하면 이어져요.";
    if (L.kind === "review") sub = "하트를 가득 채웠어요. 이어서 레슨에 도전!";

    d.innerHTML =
      '<div class="lg-flame">' + fire + "</div>" +
      "<h2>" + esc(head) + "</h2><p>" + sub + "</p>" +
      '<div class="lg-cards">' +
      '<div class="lg-cd xp"><div class="k">XP</div><div class="v" id="lgCdXp">0</div></div>' +
      '<div class="lg-cd acc"><div class="k">정확도</div><div class="v" id="lgCdAcc">0%</div></div>' +
      '<div class="lg-cd tm"><div class="k">시간</div><div class="v" id="lgCdTm">0초</div></div>' +
      "</div>" +
      '<div class="lg-dock"><button class="lg-btn" type="button" data-lgmap="1">경로로 돌아가기</button></div>' +
      '<p class="lg-sub" style="margin-top:10px">틀린 문제는 다음 복습 칸(🏋️)에서 다시 만나요</p>';

    showView("done");
    sfxWin(); vib([18, 60, 18, 60, 26]);
    countUp($("lgCdXp"), xp, "+", "");
    countUp($("lgCdAcc"), acc, "", "%");
    countUp($("lgCdTm"), secs, "", "초");
    renderVitals();
    L = null;
  }

  function countUp(el, to, pre, post) {
    if (!el) return;
    var t0 = Date.now(), dur = 700;
    function step() {
      var k = Math.min(1, (Date.now() - t0) / dur);
      var v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      el.textContent = (pre || "") + v + (post || "");
      if (k < 1) setTimeout(step, 40);
    }
    step();
  }

  function showOut(u) {
    var d = $("lgOutView");
    d.innerHTML = '<div class="e">💔</div><h2>하트를 다 썼어요</h2>' +
      "<p>복습으로 한 바퀴 돌면 하트가 다시 5개로 채워져요.<br>틀린 표현을 한 번 더 보면 기억에 오래 남아요.</p>" +
      '<div class="lg-dock"><button class="lg-btn blue" type="button" data-lgrefill="' + u.id + '">🏋️ 복습하고 하트 채우기 (+5 XP)</button></div>' +
      '<div class="lg-dock"><button class="lg-btn gray" type="button" data-lgmap="1">오늘은 그만두기</button></div>';
    showView("out");
    L = null;
    renderVitals();
  }

  function backToMap() {
    L = null;
    hideFb();
    renderMap();
    showView("map");
  }

  /* ========================================================== 핵심 표현 노트 */
  function openNotes(uid) {
    var u = unitOf(uid);
    if (!u) return;
    var rows = "";
    u.lessons.forEach(function (l) {
      rows += '<div class="lg-sub" style="margin:10px 0 2px;font-weight:900;color:#8f8f8f">레슨 ' + l.n + " · " + esc(l.title) + "</div>";
      l.qs.forEach(function (q) {
        if (q.t === "pick") {
          q.opts.forEach(function (o) {
            if (o[2] !== q.q) return;
            rows += '<div class="lg-ex"><div class="tx"><span class="en">' + esc(o[0]) + " " + esc(o[1]) + "</span>" +
              '<span class="ko">' + esc(o[2]) + "</span></div>" +
              '<button class="lg-spk" type="button" data-lgsay="' + escAttr(o[1]) + '" aria-label="발음">🔊</button></div>';
          });
        } else {
          rows += '<div class="lg-ex"><div class="tx"><span class="en">' + esc(q.en) + "</span>" +
            '<span class="ko">' + esc(q.ko) + "</span></div>" +
            '<button class="lg-spk" type="button" data-lgsay="' + escAttr(q.en) + '" aria-label="발음">🔊</button></div>';
        }
      });
    });
    var sheet = $("lgSheet");
    sheet.innerHTML = '<div class="in"><div class="lg-sheet-h">' +
      '<b>' + u.emoji + " " + esc(u.name) + " · 핵심 표현</b>" +
      '<button class="lg-x" type="button" data-lgsheetclose="1" aria-label="닫기">✕</button></div>' +
      '<p class="lg-sub" style="margin:0 0 4px">🔊 를 누르면 발음이 나와요 · 통화 전에 한 번 훑어보면 좋아요</p>' +
      rows + '<button class="lg-btn close" type="button" data-lgsheetclose="1">닫기</button></div>';
    sheet.hidden = false;
  }
  function closeNotes() { var s = $("lgSheet"); if (s) { s.hidden = true; s.innerHTML = ""; } }

  /* ========================================================== 클릭 */
  var LG_ATTRS = ["data-lgnode", "data-lgopt", "data-lgtile", "data-lgout", "data-lgcheck", "data-lgnext",
    "data-lgstart", "data-lgchest", "data-lgclosepop", "data-lg", "data-lgnotes", "data-lgsay",
    "data-lgmic", "data-lgpass", "data-lgmap", "data-lgrefill", "data-lgsheetclose", "data-lgclose", "data-lgko"];

  section.addEventListener("click", function (ev) {
    var t = ev.target, hit = null, guard = 0;
    while (t && t !== section && guard++ < 16) {
      if (t.getAttribute) {
        for (var a = 0; a < LG_ATTRS.length; a++) {
          if (t.getAttribute(LG_ATTRS[a]) !== null) { hit = t; break; }
        }
        if (hit) break;
      }
      t = t.parentNode;
    }
    if (!hit) return;
    t = hit;

    /* 지도 */
    if (t.hasAttribute("data-lgnode")) { openPop(t.getAttribute("data-lgnode")); return; }
    if (t.hasAttribute("data-lgclosepop")) { closePop(); return; }
    if (t.hasAttribute("data-lgstart")) { var k = t.getAttribute("data-lgstart"); closePop(); startLesson(k); return; }
    if (t.hasAttribute("data-lgchest")) {
      var ck = t.getAttribute("data-lgchest");
      if (!S.chest[ck]) { S.chest[ck] = 1; S.gems = (Number(S.gems) || 0) + 20; save(); sfxWin(); vib(20); }
      closePop(); renderMap(); return;
    }
    if (t.hasAttribute("data-lgnotes")) { openNotes(t.getAttribute("data-lgnotes")); return; }
    if (t.hasAttribute("data-lgsheetclose")) { closeNotes(); return; }
    if (t.hasAttribute("data-lgmap")) { closeNotes(); backToMap(); return; }
    if (t.hasAttribute("data-lgrefill")) { var uid = t.getAttribute("data-lgrefill"); showView("map"); S.hearts = MAX_HEARTS; save(); startLesson(uid + "-R"); return; }
    if (t.hasAttribute("data-lg") && t.getAttribute("data-lg") === "close") {
      if (L) { if (!window.confirm("레슨을 그만둘까요? 지금까지 푼 문제는 저장되지 않아요.")) return; L = null; hideFb(); }
      closeNotes();
      if (window.HCShowEnglish) window.HCShowEnglish(); else backToMap();
      return;
    }

    /* 문제 */
    if (t.hasAttribute("data-lgopt")) {
      if (!L || L.answered) return;
      var ix = parseInt(t.getAttribute("data-lgopt"), 10);
      L.sel = ix;
      var pics = root.querySelectorAll(".lg-pic");
      for (var p = 0; p < pics.length; p++) pics[p].classList.toggle("on", p === ix);
      lgSay(t.getAttribute("data-w"), 0.95);
      var b1 = root.querySelector('[data-lgcheck]'); if (b1) b1.disabled = false;
      return;
    }
    if (t.hasAttribute("data-lgtile")) {
      if (!L || L.answered) return;
      var id = t.getAttribute("data-lgtile");
      if (L.placed.indexOf(id) < 0) L.placed.push(id);
      paintTiles(); return;
    }
    if (t.hasAttribute("data-lgout")) {
      if (!L || L.answered) return;
      var oid = t.getAttribute("data-lgout");
      var at = L.placed.indexOf(oid);
      if (at >= 0) L.placed.splice(at, 1);
      paintTiles(); return;
    }
    if (t.hasAttribute("data-lgsay")) {
      var txt = t.getAttribute("data-lgsay"), rate = parseFloat(t.getAttribute("data-rate")) || 0.95;
      if (!lgSay(txt, rate)) { var st = $("lgSaySt"); if (st) st.textContent = "이 기기에서는 영어 음성이 안 나와요"; }
      return;
    }
    if (t.hasAttribute("data-lgko")) { lgSayKo(t.getAttribute("data-lgko")); return; }
    if (t.hasAttribute("data-lgmic")) { startMic(); return; }
    if (t.hasAttribute("data-lgpass")) {
      if (!L || L.answered) return;
      L.answered = true; L.pass++;
      showFb(true, "괜찮아요", "다음에 통화에서 이 문장을 그대로 써 봐요", "계속");
      setTimeout(function () { if (L && L.answered) next(); }, 900);
      return;
    }
    if (t.hasAttribute("data-lgcheck")) { check(); return; }
    if (t.hasAttribute("data-lgnext")) {
      if (!L) { hideFb(); return; }
      next(); return;
    }
  });

  /* 팝오버 바깥을 누르면 닫기 */
  document.addEventListener("click", function (ev) {
    if (!root.contains(ev.target)) return;
    var p = root.querySelector(".lg-pop");
    if (!p) return;
    if (p.contains(ev.target)) return;
    if (ev.target.closest && ev.target.closest("[data-lgnode]")) return;
    closePop();
  }, true);

  /* ========================================================== 공개 API */
  window.LingoEnter = function () {
    closeNotes(); closePop();
    if (L) { L = null; }
    hideFb();
    renderMap();
    showView("map");
  };
  window.LingoSummary = function () {
    var d = 0;
    UNITS.forEach(function (u) { d += unitDoneCount(u); });
    return { xp: S.xp, gems: S.gems, hearts: S.hearts, streak: S.streak, done: d, total: allLessons() };
  };
  window.LingoRefresh = paintHub;

  /* 점검용 — 주소에 ?lgdebug=1 이 있을 때만 열립니다(평소 화면에는 없음) */
  if (/[?&]lgdebug=1/.test(location.search)) {
    window.__lgSet = function (o) {
      if (!o || typeof o !== "object") return;
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k) && k in S) S[k] = o[k];
      save(); renderVitals();
    };
    window.__lg = function () {
      if (!L) return { t: null, answer: "", i: 0, right: 0, wrong: 0, hearts: S.hearts, done: Object.keys(S.done || {}).length };
      var q = L.qs[L.i];
      return { t: q ? q.t : null, answer: q ? correctText(q) : "", i: L.i, right: L.right, wrong: L.wrong, hearts: S.hearts, done: Object.keys(S.done || {}).length };
    };
  }

  /* 첫 그림 (화면이 열리기 전에 미리 그려 둡니다) */
  try { renderMap(); showView("map"); } catch (e) {}
})();
