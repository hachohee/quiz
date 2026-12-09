/* ============================================================================
   똑똑핫초 🧑‍🏫 영어 튜터 — 7개 학습 코너 (v94)
   초희가 보낸 인스타 릴스("학원비 0원, ChatGPT를 원어민 튜터로 바꾸는 명령어 7선")의
   7가지 학습 방식을 똑똑핫초 안에서 '진짜 공부'로 옮긴 화면입니다.

     1) 1:1 전담 튜터      — 기초부터 한 과씩, 확인 문제를 통과해야 다음 과가 열림
     2) 90일 완성 플랜     — 하루 15/30/60분을 고르면 90일치 분량·주차 목표·체크리스트
     3) 실전 회화 파트너   — 초급→고급 대화, 한국식 표현 vs 원어민 표현 교정
     4) 상황별 어휘 확장   — 인사·여행(다낭)·쇼핑·직장·음식·응급·일상 + 복습 퀴즈
     5) 초간단 핵심 문법   — 한국어와 비교해 한 규칙씩 + 연습문제 해설
     6) 원어민 모드        — 문법 용어 없이 스토리·듣기·따라 말하기
     7) 완전 몰입 모드     — 공항·호텔·식당·카페·약국 롤플레이(한국어 힌트 토글)

   · 소리: index.html 본 스크립트의 speak() 를 window.hcSpeakAt 으로 넘겨받아 씁니다.
   · 저장: 이 폰 localStorage 'hotcho_tutor_v1' 하나에 모읍니다(hotcho_ 접두사 → ⚙️ 백업 포함).
   ========================================================================== */
var TD = {};

/* ============================ 1. 1:1 전담 튜터 ============================ */
TD.c1 = [
  {
    id: "l1", level: "기초", title: "첫 만남 — 인사와 자기소개",
    goal: "만나자마자 쓸 수 있는 네 문장으로 시작해요.",
    explain: [
      "영어로 처음 만나면 'I am'으로 시작해요. 이름을 또렷하게 말할 때는 'My name is'가 더 안전해요.",
      "'Nice to meet you'는 처음 만났을 때만, 다시 만났을 때는 'Nice to see you again'이에요."
    ],
    lines: [
      { en: "Hi, I'm Chohee.", ko: "안녕하세요, 저는 초희예요.", tip: "I'm = I am. 이름 앞에 붙이면 자기소개 끝." },
      { en: "My name is Chohee Han.", ko: "제 이름은 한초희입니다.", tip: "격식 있는 자리에서는 My name is." },
      { en: "Nice to meet you.", ko: "만나서 반가워요.", tip: "처음 만날 때만 meet. 헤어질 땐 Nice meeting you." },
      { en: "Nice to see you again.", ko: "다시 만나 반가워요.", tip: "두 번째 만남부터는 see." }
    ],
    words: [
      { en: "meet", ko: "만나다" },
      { en: "again", ko: "다시" },
      { en: "name", ko: "이름" }
    ],
    quiz: [
      { q: "처음 만난 사람에게 가장 자연스러운 인사는?", opts: ["Nice to see you again.", "Nice to meet you.", "See you tomorrow."], a: 1, why: "처음 만남은 meet, 다시 만남은 see예요. 'See you tomorrow'는 헤어질 때 하는 말." },
      { q: "'제 이름은 초희입니다'를 가장 격식 있게 쓴 것은?", opts: ["I'm Chohee.", "My name is Chohee.", "Chohee is me."], a: 1, why: "격식 있는 자리에서는 My name is + 이름. 'Chohee is me'는 한국어 어순을 그대로 옮긴 말이라 어색해요." }
    ]
  },
  {
    id: "l2", level: "기초", title: "be동사 am / is / are — 상태 말하기",
    goal: "한국어 '~이다'와 똑같은 be동사를 손에 익혀요.",
    explain: [
      "나는 am, 너는 are, 그·그녀는 is. 한국어 '~이다'와 자리가 같아요.",
      "부정은 뒤에 not( isn't / aren't ), 질문은 be동사를 문장 앞으로 빼면 돼요."
    ],
    lines: [
      { en: "I am a reporter.", ko: "저는 기자예요.", tip: "I + am" },
      { en: "She is not tired.", ko: "그녀는 피곤하지 않아요.", tip: "is + not = isn't" },
      { en: "Are you ready?", ko: "준비됐어요?", tip: "질문은 be동사를 문장 앞으로." },
      { en: "Yes, I am. / No, I'm not.", ko: "네, 그래요. / 아니요, 안 그래요.", tip: "대답은 주어에 맞춰 am / are / is." }
    ],
    words: [
      { en: "ready", ko: "준비된" },
      { en: "tired", ko: "피곤한" },
      { en: "reporter", ko: "기자" }
    ],
    quiz: [
      { q: "다음 중 맞는 문장은?", opts: ["She are a teacher.", "She is a teacher.", "She am a teacher."], a: 1, why: "she에는 is. 주어가 I면 am, you면 are, he·she·it이면 is예요." },
      { q: "'준비됐어요?'를 영어로 하면?", opts: ["You ready?", "Are you ready?", "Do you ready?"], a: 1, why: "be동사 의문문은 Are you ~? 로 시작. Do는 일반동사와 함께 써요." }
    ]
  },
  {
    id: "l3", level: "기초", title: "일반동사 현재형 — 매일 하는 일",
    goal: "습관과 반복을 말하는 현재형, 3인칭 -s까지.",
    explain: [
      "매일·자주 하는 일은 현재형. I / you / we / they는 동사 그대로, he / she / it은 동사 뒤에 -s를 붙여요.",
      "부정·질문은 do / does를 세워요. does를 쓰면 뒤 동사는 -s를 떼고 원형으로 돌아가요."
    ],
    lines: [
      { en: "I study English every morning.", ko: "저는 매일 아침 영어를 공부해요.", tip: "every morning = 습관" },
      { en: "She works at KBS.", ko: "그녀는 KBS에서 일해요.", tip: "3인칭 단수는 works처럼 -s." },
      { en: "I don't drink coffee at night.", ko: "저는 밤에 커피를 안 마셔요.", tip: "부정은 don't + 동사원형." },
      { en: "Does he live in Chuncheon?", ko: "그는 춘천에 살아요?", tip: "3인칭 질문은 Does + 동사원형(lives 아님)." }
    ],
    words: [
      { en: "every", ko: "매" },
      { en: "work", ko: "일하다" },
      { en: "live", ko: "살다" }
    ],
    quiz: [
      { q: "'그녀는 춘천에 살아요' 바른 문장은?", opts: ["She live in Chuncheon.", "She lives in Chuncheon.", "She is live in Chuncheon."], a: 1, why: "he·she·it 뒤 일반동사에는 -s. 'is live'처럼 be동사와 일반동사를 겹쳐 쓰지 않아요." },
      { q: "'너는 아침 먹어?'를 영어로 하면?", opts: ["Do you eat breakfast?", "Are you eat breakfast?", "You eat breakfast?"], a: 0, why: "일반동사 eat의 의문문은 Do you + 동사원형. be동사 Are는 상태를 물을 때만." }
    ]
  },
  {
    id: "l4", level: "초급", title: "과거형 — 어제 한 일 말하기",
    goal: "규칙 -ed와 자주 쓰는 불규칙 동사를 함께 익혀요.",
    explain: [
      "규칙동사는 -ed(worked, studied), 자주 쓰는 동사는 모양이 바뀌어요(go → went, buy → bought).",
      "과거의 부정·질문은 did. 중요한 건 did 뒤에는 언제나 동사원형이 온다는 점이에요."
    ],
    lines: [
      { en: "I went to the market yesterday.", ko: "어제 시장에 갔어요.", tip: "go → went" },
      { en: "We bought mangoes at the market.", ko: "우리는 시장에서 망고를 샀어요.", tip: "buy → bought" },
      { en: "I didn't sleep well last night.", ko: "어젯밤 잘 못 잤어요.", tip: "didn't + 동사원형 (slept 아님)." },
      { en: "Did you enjoy the trip?", ko: "여행 재밌었어요?", tip: "Did + 주어 + 동사원형?" }
    ],
    words: [
      { en: "yesterday", ko: "어제" },
      { en: "buy", ko: "사다" },
      { en: "enjoy", ko: "즐기다" }
    ],
    quiz: [
      { q: "'어제 갔어요' 바른 문장은?", opts: ["I go yesterday.", "I went yesterday.", "I did went yesterday."], a: 1, why: "yesterday가 있으면 과거형 went. did를 쓰면 뒤에는 원형 go만 와요." },
      { q: "'안 갔어요'를 영어로 하면?", opts: ["I didn't went.", "I didn't go.", "I not went."], a: 1, why: "didn't 뒤에는 반드시 동사원형. 'didn't went'는 과거를 두 번 표시한 셈이에요." }
    ]
  },
  {
    id: "l5", level: "초급", title: "조동사 can / will / should",
    goal: "하고 싶은 말의 '태도'를 얹는 세 조동사.",
    explain: [
      "조동사 뒤에는 언제나 동사원형이 와요. to도, -ing도 붙이지 않아요.",
      "can = 할 수 있다, will = 할 것이다, should = 하는 게 좋다(조언)."
    ],
    lines: [
      { en: "I can swim, but I can't dive.", ko: "수영은 할 수 있는데 다이빙은 못 해요.", tip: "can't = cannot" },
      { en: "I will call you tomorrow.", ko: "내일 전화할게요.", tip: "will + 동사원형" },
      { en: "You should bring your passport.", ko: "여권을 챙기는 게 좋아요.", tip: "should = 조언" },
      { en: "Should I pay now?", ko: "지금 계산할까요?", tip: "Should + 주어 + 동사원형?" }
    ],
    words: [
      { en: "can", ko: "~할 수 있다" },
      { en: "bring", ko: "가져오다" },
      { en: "passport", ko: "여권" }
    ],
    quiz: [
      { q: "바른 문장은?", opts: ["I can to swim.", "I can swim.", "I can swimming."], a: 1, why: "조동사 can 뒤에는 동사원형만. to나 -ing를 붙이지 않아요." },
      { q: "'여권 챙기는 게 좋아요'를 영어로 하면?", opts: ["You should bring your passport.", "You should bringing your passport.", "You will brought your passport."], a: 0, why: "조언은 should + 동사원형. will brought처럼 조동사 뒤에 과거형을 쓰면 틀려요." }
    ]
  },
  {
    id: "l6", level: "초급", title: "장소 전치사 at / in / on — 다낭에서 바로",
    goal: "공항·호텔·해변에서 길을 잃지 않는 세 전치사.",
    explain: [
      "좁은 지점은 at(at the airport), 공간 안은 in(in the room), 표면·거리·요일은 on(on the beach road, on Monday).",
      "한국어로는 다 '~에'라서 헷갈리지만, 영어는 '점·안·표면'으로 갈라요."
    ],
    lines: [
      { en: "I'm at the airport now.", ko: "지금 공항에 있어요.", tip: "지점 = at" },
      { en: "The kids are in the pool.", ko: "아이들은 수영장 안에 있어요.", tip: "공간 안 = in" },
      { en: "We're staying on the beach road.", ko: "해변 도로 쪽에 머물러요.", tip: "거리·표면 = on" },
      { en: "The meeting is on Monday.", ko: "회의는 월요일이에요.", tip: "요일·날짜 = on" }
    ],
    words: [
      { en: "airport", ko: "공항" },
      { en: "pool", ko: "수영장" },
      { en: "road", ko: "도로" }
    ],
    quiz: [
      { q: "'아이들이 수영장 안에 있어요' 바른 문장은?", opts: ["The kids are at the pool.", "The kids are in the pool.", "The kids are on the pool."], a: 1, why: "물속·공간 안은 in. at the pool은 수영장이라는 장소를 하나의 점으로 볼 때 써요." },
      { q: "'회의는 월요일이에요' 바른 문장은?", opts: ["The meeting is at Monday.", "The meeting is on Monday.", "The meeting is in Monday."], a: 1, why: "요일·날짜에는 on. at은 시각(at 3 p.m.), in은 달·연도(in January)에 써요." }
    ]
  }
];

/* ============================ 2. 90일 완성 학습 플랜 ============================ */
TD.c2 = {
  minutes: [15, 30, 60],
  alloc: {
    15: [["어휘", 5], ["문법", 4], ["듣기", 3], ["복습", 3]],
    30: [["어휘", 7], ["문법", 6], ["듣기", 5], ["회화", 6], ["읽기", 3], ["복습", 3]],
    60: [["어휘", 10], ["문법", 10], ["발음", 6], ["듣기", 10], ["회화", 12], ["읽기", 6], ["쓰기", 3], ["복습", 3]]
  },
  weeks: [
    { t: "기초 다지기", g: "인사·자기소개·be동사로 내 이야기 3문장 하기", ph: [
      { en: "I am a mother of one.", ko: "저는 아이 하나를 키우는 엄마예요." },
      { en: "I used to work as a reporter.", ko: "저는 기자로 일했어요." },
      { en: "I'm taking a break from work now.", ko: "지금은 일을 쉬고 있어요." } ] },
    { t: "현재형 습관", g: "매일 하는 일을 5문장으로 말하기", ph: [
      { en: "I study English every morning.", ko: "매일 아침 영어를 공부해요." },
      { en: "I pick up my son at three.", ko: "세 시에 아들을 데리러 가요." },
      { en: "I don't drink coffee after lunch.", ko: "점심 뒤엔 커피를 안 마셔요." } ] },
    { t: "과거 이야기", g: "지난 주말에 한 일을 4문장으로 말하기", ph: [
      { en: "We went to the market last Sunday.", ko: "지난 일요일 시장에 갔어요." },
      { en: "I bought some fruit for my son.", ko: "아들 줄 과일을 샀어요." },
      { en: "It was crowded but fun.", ko: "사람이 많았지만 재밌었어요." } ] },
    { t: "듣기 귀 열기", g: "짧은 뉴스 한 문장을 듣고 그대로 따라 말하기", ph: [
      { en: "The city will open a new library.", ko: "시가 새 도서관을 열 거예요." },
      { en: "Prices rose again this month.", ko: "이번 달 물가가 또 올랐어요." },
      { en: "The weather will be cold tomorrow.", ko: "내일 날씨가 추울 거예요." } ] },
    { t: "여행 영어 — 다낭", g: "공항·호텔·식당에서 필요한 10문장", ph: [
      { en: "Where is the gate for Danang?", ko: "다낭 가는 탑승구가 어디예요?" },
      { en: "I have a reservation under Han.", ko: "한 이름으로 예약했어요." },
      { en: "Could we have the bill, please?", ko: "계산서 주시겠어요?" } ] },
    { t: "전화·예약", g: "숫자·시간을 듣고 예약을 잡는 표현", ph: [
      { en: "I'd like to book a table for four.", ko: "네 명 자리를 예약하고 싶어요." },
      { en: "What time do you open?", ko: "몇 시에 문을 여세요?" },
      { en: "Could you say that again, please?", ko: "다시 한 번 말씀해 주시겠어요?" } ] },
    { t: "중간 점검", g: "1분 자기소개를 막힘 없이 말하기", ph: [
      { en: "Let me introduce myself briefly.", ko: "간단히 제 소개를 할게요." },
      { en: "I'm interested in local news.", ko: "저는 지역 뉴스에 관심이 있어요." },
      { en: "I hope to go back to work next year.", ko: "내년에 복직하고 싶어요." } ] },
    { t: "의견 말하기", g: "because로 이유를 붙여 내 생각 말하기", ph: [
      { en: "I think it's a good idea.", ko: "좋은 생각인 것 같아요." },
      { en: "I'm not sure about that.", ko: "그건 잘 모르겠어요." },
      { en: "I'd like to try it myself.", ko: "제가 직접 해 보고 싶어요." } ] },
    { t: "뉴스 읽기", g: "헤드라인 한 줄을 듣고 요약하기", ph: [
      { en: "The government announced a new plan.", ko: "정부가 새 계획을 발표했어요." },
      { en: "Local schools will start later.", ko: "지역 학교가 늦게 시작할 거예요." },
      { en: "The budget passed the council.", ko: "예산안이 의회를 통과했어요." } ] },
    { t: "회의·직장", g: "요청하고 정중하게 거절하기", ph: [
      { en: "Could you send me the file by Friday?", ko: "금요일까지 파일을 보내 주시겠어요?" },
      { en: "I'm afraid I can't make it.", ko: "안타깝지만 참석이 어려워요." },
      { en: "Let me follow up on that.", ko: "그 건은 제가 다시 챙길게요." } ] },
    { t: "감정·관계", g: "공감·사과·칭찬을 영어로", ph: [
      { en: "I'm so sorry to hear that.", ko: "그 소식 정말 안타까워요." },
      { en: "That sounds great!", ko: "정말 좋네요!" },
      { en: "Thank you for understanding.", ko: "이해해 주셔서 감사해요." } ] },
    { t: "시험 감각", g: "토익 Part 5 유형 1문제를 30초에 풀기", ph: [
      { en: "All employees must wear a badge.", ko: "모든 직원은 사원증을 착용해야 해요." },
      { en: "The report was sent by email.", ko: "보고서는 이메일로 보내졌어요." },
      { en: "Sales increased sharply last quarter.", ko: "지난 분기 매출이 급증했어요." } ] },
    { t: "마무리 3분 스피치", g: "90일 배운 표현으로 3분 스피치 하기", ph: [
      { en: "Looking back, I've learned a lot.", ko: "돌아보면 많이 배웠어요." },
      { en: "My next goal is a short trip in English.", ko: "다음 목표는 영어로 짧은 여행이에요." },
      { en: "I'll keep going one step at a time.", ko: "한 걸음씩 계속해 볼게요." } ] }
  ]
};

/* ============================ 3. 실전 회화 파트너 ============================ */
TD.c3 = {
  levels: [
    { id: "beg", name: "초급", note: "짧고 또렷하게 — 카페·호텔 기본" },
    { id: "mid", name: "중급", note: "한 문장 더 붙여 말하기 — 요청·조율" },
    { id: "adv", name: "고급", note: "" }
  ],
  scenes: [
    {
      id: "cafe", level: "beg", title: "카페에서 주문하기", where: "☕ 카페",
      turns: [
        {
          who: "Barista", role: "female", en: "Hi! What can I get for you?", ko: "안녕하세요! 뭘 드릴까요?",
          opts: [
            { en: "I want one Americano.", ok: 1, why: "뜻은 통하지만 'I want'는 조금 무뚝뚝해요. 주문할 때는 'I'll have ~'가 가장 자연스러워요." },
            { en: "I'll have an iced Americano, please.", ok: 2, why: "정답! 'I'll have ~, please'가 카페 주문의 기본형이에요." },
            { en: "Give me Americano.", ok: 0, why: "명령처럼 들려요. please를 붙여도 'Give me'는 무례하게 들릴 수 있어요." }
          ]
        },
        {
          who: "Barista", role: "female", en: "Sure. For here or to go?", ko: "네. 드시고 가세요, 포장이세요?",
          opts: [
            { en: "For here, please.", ok: 2, why: "정답! 매장에서 먹으면 For here, 포장이면 To go, please." },
            { en: "I eat here.", ok: 0, why: "한국어 '여기서 먹어요'를 그대로 옮긴 말이에요. 카페에서는 For here를 써요." },
            { en: "Here go.", ok: 0, why: "뜻이 전달되지 않아요. For here, please." }
          ]
        },
        {
          who: "Barista", role: "female", en: "Would you like anything else?", ko: "더 필요하신 건 없으세요?",
          opts: [
            { en: "No, that's all, thanks.", ok: 2, why: "정답! '그게 다예요'는 That's all." },
            { en: "No more.", ok: 1, why: "알아듣긴 하지만 살짝 퉁명스러워요. No, that's all, thanks." },
            { en: "Nothing.", ok: 1, why: "한 단어로만 답하면 무뚝뚝해요. No, thank you.가 부드러워요." }
          ]
        },
        {
          who: "Barista", role: "female", en: "That'll be five dollars. How would you like to pay?", ko: "5달러입니다. 어떻게 결제하시겠어요?",
          opts: [
            { en: "Card, please.", ok: 2, why: "정답! 짧고 자연스러워요." },
            { en: "I will pay card.", ok: 0, why: "전치사가 빠졌어요. pay by card 또는 Card, please." },
            { en: "Pay money.", ok: 0, why: "현금인지 카드인지가 전달되지 않아요. Cash, please. / Card, please." }
          ]
        }
      ]
    },
    {
      id: "hotel", level: "mid", title: "호텔 체크인 & 요청", where: "🏨 호텔",
      turns: [
        {
          who: "Front desk", role: "male", en: "Good evening. Checking in?", ko: "안녕하세요. 체크인하시나요?",
          opts: [
            { en: "Yes, a reservation under the name Han.", ok: 2, why: "정답! 'under the name ~'이 예약자 이름을 밝히는 자연스러운 표현이에요." },
            { en: "Yes, I have reservation Han.", ok: 1, why: "알아듣긴 해요. a reservation under the name Han이 정확해요." },
            { en: "Yes, check in me.", ok: 0, why: "check in은 '체크인하다'라는 동사예요. me를 목적어로 붙이지 않아요." }
          ]
        },
        {
          who: "Front desk", role: "male", en: "May I see your passport, please?", ko: "여권을 보여 주시겠어요?",
          opts: [
            { en: "Here you are.", ok: 2, why: "정답! 물건을 건넬 때 쓰는 기본 표현이에요." },
            { en: "Yes, I give you.", ok: 0, why: "한국어 어순 그대로예요. 건네면서 Here you are.라고 해요." },
            { en: "It is me.", ok: 0, why: "여권을 달라는 말에 '그건 나예요'라고 답하면 대화가 끊겨요." }
          ]
        },
        {
          who: "Front desk", role: "male", en: "Your room is on the eighth floor. Anything else?", ko: "객실은 8층입니다. 더 필요한 건 없으세요?",
          opts: [
            { en: "Could I get a late checkout tomorrow?", ok: 2, why: "정답! 정중한 요청은 Could I get ~? 로 시작해요." },
            { en: "I want late checkout.", ok: 1, why: "통하지만 조금 직설적이에요. Could I get a late checkout?이 부드러워요." },
            { en: "Tomorrow check out late please you.", ok: 0, why: "어순이 무너져 알아듣기 어려워요. Could I check out late tomorrow?" }
          ]
        },
        {
          who: "Front desk", role: "male", en: "Certainly, until 2 p.m. Is that okay?", ko: "물론입니다. 오후 2시까지인데 괜찮으세요?",
          opts: [
            { en: "That works, thank you.", ok: 2, why: "정답! '그걸로 괜찮아요'는 That works." },
            { en: "Yes, it is okay okay.", ok: 1, why: "okay를 두 번 쓰면 어색해요. That works, thank you.가 자연스러워요." },
            { en: "Good. Bye.", ok: 0, why: "감사 인사가 빠졌어요. Thank you, see you tomorrow." }
          ]
        }
      ]
    },
    {
      id: "work", level: "adv", title: "동료와 일정 조율하기", where: "💼 직장",
      turns: [
        {
          who: "Colleague", role: "male", en: "Do you think we can push the meeting to Thursday?", ko: "회의를 목요일로 미룰 수 있을까요?",
          opts: [
            { en: "Thursday works for me. What time were you thinking?", ok: 2, why: "정답! 가능하다고 답한 뒤 시간을 되묻는 게 자연스러운 흐름이에요." },
            { en: "Yes, push it.", ok: 1, why: "너무 딱 잘라 말했어요. Thursday works for me.로 받아 주세요." },
            { en: "I don't think so maybe.", ok: 0, why: "부정과 추측이 섞여 뜻이 흐려져요. I'm not sure yet.처럼 하나만 써요." }
          ]
        },
        {
          who: "Colleague", role: "male", en: "How about 3 p.m.? I have a call until 2:30.", ko: "오후 3시 어때요? 2시 30분까지 통화가 있어서요.",
          opts: [
            { en: "3 p.m. is fine. I'll send an updated invite.", ok: 2, why: "정답! 시간을 확정하고 다음 행동까지 말하는 게 실무 영어의 정석이에요." },
            { en: "Okay, 3. You send invite.", ok: 1, why: "알아듣지만 명령처럼 들려요. I'll send an updated invite.가 좋아요." },
            { en: "3 is okay but I am busy maybe.", ok: 0, why: "확정도 거절도 아니어서 상대가 다시 물어야 해요." }
          ]
        },
        {
          who: "Colleague", role: "male", en: "Great. Could you also loop in the design team?", ko: "좋아요. 디자인 팀도 끼워 줄 수 있어요?",
          opts: [
            { en: "Sure, I'll add them to the invite.", ok: 2, why: "정답! loop in = 대화·회의에 끼워 넣다. add them to the invite로 받으면 정확해요." },
            { en: "Yes, I loop them.", ok: 0, why: "loop in은 구동사예요. I'll loop them in. 또는 I'll add them." },
            { en: "I will tell design team about it maybe.", ok: 1, why: "전달은 되지만 '끼워 달라'는 요청에는 못 미쳐요." }
          ]
        },
        {
          who: "Colleague", role: "male", en: "Perfect. Thanks for being flexible.", ko: "완벽해요. 유연하게 맞춰 줘서 고마워요.",
          opts: [
            { en: "No problem. See you Thursday.", ok: 2, why: "정답! 짧고 자연스러운 마무리예요." },
            { en: "Yes, I am flexible.", ok: 1, why: "칭찬을 그대로 받아 말하면 어색해요. No problem이 자연스러워요." },
            { en: "Okay, bye bye.", ok: 1, why: "가까운 사이면 괜찮지만 업무에서는 See you Thursday.가 좋아요." }
          ]
        }
      ]
    }
  ]
};
/* ============================ 4. 상황별 어휘력 확장 ============================ */
TD.c4 = [
  {
    id: "greet", name: "인사", emoji: "👋", note: "만나고 헤어질 때",
    items: [
      { en: "How's it going?", ko: "어떻게 지내?", tip: "'How are you?'보다 편한 사이에서 자주 써요. 대답은 Good, you?", ex: "Hey, how's it going?", exKo: "어, 어떻게 지내?" },
      { en: "Good morning.", ko: "좋은 아침입니다.", tip: "아침 인사. 오후에는 Good afternoon, 저녁에는 Good evening.", ex: "Good morning, everyone.", exKo: "좋은 아침입니다, 여러분." },
      { en: "Nice to meet you.", ko: "만나서 반가워요.", tip: "처음 만날 때만. 두 번째부터는 Nice to see you again.", ex: "I'm Chohee. Nice to meet you.", exKo: "저는 초희예요. 만나서 반가워요." },
      { en: "Long time no see.", ko: "오랜만이에요.", tip: "한국어 '오랜만'과 자리가 똑같아요.", ex: "Long time no see! How have you been?", exKo: "오랜만이에요! 어떻게 지냈어요?" },
      { en: "Take care.", ko: "잘 지내요.", tip: "헤어질 때 쓰는 인사. 다음에 또 보자는 뜻이 담겨 있어요.", ex: "See you next week. Take care!", exKo: "다음 주에 봐요. 잘 지내요!" },
      { en: "Have a good one.", ko: "좋은 하루 보내요.", tip: "가게에서 계산하고 나올 때도 자주 들어요.", ex: "Thanks. Have a good one!", exKo: "고마워요. 좋은 하루 보내세요!" }
    ]
  },
  {
    id: "travel", name: "여행·다낭", emoji: "🌴", note: "공항·호텔·해변",
    items: [
      { en: "Where is the gate for Danang?", ko: "다낭 가는 탑승구가 어디예요?", tip: "공항에서 길을 물을 때는 Where is ~?로 시작해요.", ex: "Excuse me, where is the gate for Danang?", exKo: "실례합니다, 다낭 가는 탑승구가 어디예요?" },
      { en: "I have a reservation under Han.", ko: "한 이름으로 예약했어요.", tip: "under + 예약자 이름 = '~ 이름으로'. 호텔에서 첫 문장.", ex: "Hello, I have a reservation under Han.", exKo: "안녕하세요, 한 이름으로 예약했어요." },
      { en: "Could I get an extra towel?", ko: "수건 한 장 더 주시겠어요?", tip: "정중한 요청은 Could I get ~? extra = 여분의.", ex: "Could I get an extra towel for the kids?", exKo: "아이들 쓸 수건 한 장 더 주시겠어요?" },
      { en: "How much is this?", ko: "이거 얼마예요?", tip: "시장에서 손가락으로 가리키며 이 한마디면 됩니다.", ex: "How much is this mango?", exKo: "이 망고 얼마예요?" },
      { en: "Could you take a picture of us?", ko: "저희 사진 좀 찍어 주시겠어요?", tip: "찍어 달라고 부탁할 때는 take a picture of ~.", ex: "Excuse me, could you take a picture of us?", exKo: "실례합니다, 저희 사진 좀 찍어 주시겠어요?" },
      { en: "Is it okay to swim here?", ko: "여기서 수영해도 돼요?", tip: "Is it okay to + 동사원형 = ~해도 되나요?", ex: "Is it okay to swim here with kids?", exKo: "아이들과 여기서 수영해도 돼요?" }
    ]
  },
  {
    id: "shop", name: "쇼핑", emoji: "🛍️", note: "옷·가게에서",
    items: [
      { en: "I'm just looking, thanks.", ko: "그냥 구경하는 거예요.", tip: "점원이 다가올 때 이 한마디면 편하게 볼 수 있어요.", ex: "I'm just looking, thanks.", exKo: "그냥 구경하는 거예요, 괜찮아요." },
      { en: "Do you have this in a smaller size?", ko: "이거 더 작은 사이즈 있어요?", tip: "in a smaller size / in a larger size.", ex: "Do you have this in a smaller size?", exKo: "이거 더 작은 사이즈 있어요?" },
      { en: "Can I try it on?", ko: "입어 봐도 돼요?", tip: "옷은 try on, 신발은 try on that works too.", ex: "Can I try it on? Where's the fitting room?", exKo: "입어 봐도 돼요? 탈의실이 어디예요?" },
      { en: "How much is it in total?", ko: "다 해서 얼마예요?", tip: "in total = 모두 합쳐서.", ex: "How much is it in total?", exKo: "다 해서 얼마예요?" },
      { en: "Can I pay by card?", ko: "카드로 계산할 수 있어요?", tip: "결제 수단 앞에는 by. by card / in cash.", ex: "Can I pay by card?", exKo: "카드로 계산할 수 있어요?" },
      { en: "I'd like a refund.", ko: "환불하고 싶어요.", tip: "I'd like = I would like. refund = 환불.", ex: "I'd like a refund. Here's the receipt.", exKo: "환불하고 싶어요. 영수증 여기 있어요." }
    ]
  },
  {
    id: "work", name: "직장", emoji: "💼", note: "회의·이메일",
    items: [
      { en: "Could you send me the file by Friday?", ko: "금요일까지 파일을 보내 주시겠어요?", tip: "기한은 by + 요일(~까지). until은 '계속 ~까지'예요.", ex: "Could you send me the file by Friday?", exKo: "금요일까지 파일을 보내 주시겠어요?" },
      { en: "I'm in charge of that project.", ko: "그 프로젝트는 제가 맡고 있어요.", tip: "in charge of = ~을 담당하는.", ex: "I'm in charge of the budget review.", exKo: "예산 검토는 제가 맡고 있어요." },
      { en: "Let's schedule a meeting.", ko: "회의를 잡죠.", tip: "회의를 '잡다'는 schedule / set up.", ex: "Let's schedule a meeting next week.", exKo: "다음 주에 회의를 잡죠." },
      { en: "Please cc me on the email.", ko: "메일에 저도 참조해 주세요.", tip: "cc = 참조. 발음은 '씨씨'.", ex: "Please cc me on the email to the team.", exKo: "팀에 보내는 메일에 저도 참조해 주세요." },
      { en: "I'll follow up on it.", ko: "그건 제가 다시 챙길게요.", tip: "follow up = 뒤이어 확인하다.", ex: "I'll follow up on it tomorrow.", exKo: "그건 내일 제가 다시 챙길게요." },
      { en: "I'm working from home today.", ko: "오늘은 재택근무예요.", tip: "재택근무는 work from home, 줄여서 WFH.", ex: "I'm working from home today, so call me.", exKo: "오늘 재택이라 전화해도 돼요." }
    ]
  },
  {
    id: "food", name: "음식", emoji: "🍜", note: "식당·주문",
    items: [
      { en: "I'm allergic to peanuts.", ko: "저는 땅콩 알레르기가 있어요.", tip: "allergic to + 음식. 주문 전에 꼭 말해 두세요.", ex: "I'm allergic to peanuts. Does this have any?", exKo: "저는 땅콩 알레르기가 있어요. 이거에 땅콩 들어가나요?" },
      { en: "Could we have the bill, please?", ko: "계산서 주시겠어요?", tip: "미국은 check, 영국은 bill도 많이 써요.", ex: "Could we have the bill, please?", exKo: "계산서 주시겠어요?" },
      { en: "No ice, please.", ko: "얼음은 빼 주세요.", tip: "베트남·동남아에서 특히 자주 쓰는 말.", ex: "Two waters, no ice, please.", exKo: "물 두 개, 얼음 빼고 주세요." },
      { en: "Could you make it less spicy?", ko: "덜 맵게 해 주시겠어요?", tip: "less spicy = 덜 매운. very spicy면 아주 매워요.", ex: "Could you make it less spicy for the kids?", exKo: "아이들 먹을 거라 덜 맵게 해 주시겠어요?" },
      { en: "I'll have the same.", ko: "저도 같은 걸로 할게요.", tip: "같은 메뉴를 시킬 때 the same.", ex: "I'll have the same, please.", exKo: "저도 같은 걸로 주세요." },
      { en: "For here, please.", ko: "여기서 먹을게요.", tip: "포장은 To go, please.", ex: "For here, please.", exKo: "여기서 먹을게요." }
    ]
  },
  {
    id: "urgent", name: "응급", emoji: "🚑", note: "아플 때·급할 때",
    items: [
      { en: "I need help.", ko: "도와주세요.", tip: "가장 짧고 확실한 구조 요청.", ex: "Excuse me, I need help.", exKo: "실례합니다, 도와주세요." },
      { en: "Please call an ambulance.", ko: "구급차를 불러 주세요.", tip: "ambulance 발음은 '앰뷸런스'.", ex: "Please call an ambulance right now.", exKo: "지금 바로 구급차를 불러 주세요." },
      { en: "I feel dizzy.", ko: "어지러워요.", tip: "dizzy = 어지러운. I feel + 증상.", ex: "I feel dizzy and I can't stand.", exKo: "어지럽고 서 있을 수가 없어요." },
      { en: "Where is the nearest pharmacy?", ko: "가장 가까운 약국이 어디예요?", tip: "nearest = 가장 가까운.", ex: "Where is the nearest pharmacy?", exKo: "가장 가까운 약국이 어디예요?" },
      { en: "I have a fever and a sore throat.", ko: "열이 나고 목이 아파요.", tip: "증상은 I have a ~. fever(열) / sore throat(인후통).", ex: "I have a fever and a sore throat since yesterday.", exKo: "어제부터 열이 나고 목이 아파요." },
      { en: "It hurts here.", ko: "여기가 아파요.", tip: "hurt = 아프다. 가리키면서 It hurts here.", ex: "It hurts here when I swallow.", exKo: "침을 삼키면 여기가 아파요." }
    ]
  },
  {
    id: "daily", name: "일상", emoji: "🏠", note: "친구·가족과",
    items: [
      { en: "I'm running late.", ko: "조금 늦어요.", tip: "run late = 예정보다 늦어지다.", ex: "Sorry, I'm running late by ten minutes.", exKo: "미안, 10분쯤 늦어." },
      { en: "I'm on my way.", ko: "지금 가는 중이에요.", tip: "전화로 가장 많이 쓰는 한마디.", ex: "I'm on my way. See you in ten.", exKo: "지금 가는 중이야. 10분 뒤에 봐." },
      { en: "Let's grab a coffee.", ko: "커피 한잔하자.", tip: "grab = 잽싸게 챙기다. 가볍게 제안할 때.", ex: "Let's grab a coffee after this.", exKo: "이거 끝나고 커피 한잔하자." },
      { en: "Sounds good to me.", ko: "좋아요.", tip: "상대 제안에 찬성하는 자연스러운 표현.", ex: "Sounds good to me. What time?", exKo: "좋아요. 몇 시에 할까요?" },
      { en: "Can you pick up the kids?", ko: "아이들 데리러 갈 수 있어?", tip: "pick up = 데리러 가다. 택시를 부를 때도 pick up.", ex: "Can you pick up the kids today?", exKo: "오늘 아이들 데리러 갈 수 있어?" },
      { en: "I'll text you later.", ko: "이따 문자할게.", tip: "text = 문자하다. 동사로도 써요.", ex: "I'll text you later tonight.", exKo: "오늘 밤에 문자할게." }
    ]
  }
];

/* ============================ 5. 초간단 핵심 문법 ============================ */
TD.c5 = [
  {
    id: "g1", title: "be동사 vs 일반동사 — 한 문장에 둘은 안 돼요",
    ko: "한국어는 '나는 학생이에요'와 '나는 공부해요'가 둘 다 '~이다 / ~한다'로 끝나지만, 영어는 상태(be)와 행동(일반동사)을 갈라 놓아요.",
    rule: "상태·신분 = am/is/are · 행동 = study / work / eat (be동사를 같이 쓰지 않음)",
    wrong: "I am study English.", right: "I study English.",
    why: "am과 study가 한 문장에 있으면 동사가 두 개예요. 상태면 I am a student, 행동이면 I study.",
    lines: [
      { en: "I am a student.", ko: "저는 학생이에요.", tip: "상태 = be동사" },
      { en: "I study English.", ko: "저는 영어를 공부해요.", tip: "행동 = 일반동사" },
      { en: "She is busy, so she doesn't cook today.", ko: "그녀는 바빠서 오늘은 요리를 안 해요.", tip: "두 문장을 so로 이으면 자연스러워요." }
    ],
    quiz: [
      { q: "바른 문장은?", opts: ["I am work at KBS.", "I work at KBS.", "I am work KBS."], a: 1, why: "work는 행동이라 be동사 없이 I work. 'I am work'는 동사가 겹친 문장이에요." },
      { q: "'그녀는 피곤해요' 바른 문장은?", opts: ["She tired.", "She is tired.", "She does tired."], a: 1, why: "형용사(tired) 앞에는 be동사 is. does는 일반동사를 도울 때만." },
      { q: "'나는 기자예요' 바른 문장은?", opts: ["I am a reporter.", "I do a reporter.", "I reporter."], a: 0, why: "신분을 말할 때는 I am a + 직업. 관사 a도 함께." }
    ]
  },
  {
    id: "g2", title: "3인칭 -s — he·she·it에만 붙어요",
    ko: "한국어 동사는 주어가 누구든 모양이 그대로예요. 영어는 he·she·it일 때만 동사 뒤에 -s를 붙여요.",
    rule: "대부분 +s(works) · s/x/ch/sh/o로 끝나면 +es(goes, watches) · 자음+y는 y→ies(study→studies)",
    wrong: "She go to school.", right: "She goes to school.",
    why: "she는 3인칭 단수라 go → goes. 질문·부정에서는 does가 -s를 대신 가져가요.",
    lines: [
      { en: "He watches news every night.", ko: "그는 매일 밤 뉴스를 봐요.", tip: "watch → watches" },
      { en: "She studies English with me.", ko: "그녀는 나와 영어를 공부해요.", tip: "study → studies" },
      { en: "Does she go to school by bus?", ko: "그녀는 버스로 학교에 가요?", tip: "does가 -s를 가져가서 go는 원형." }
    ],
    quiz: [
      { q: "바른 문장은?", opts: ["He go to work at eight.", "He goes to work at eight.", "He gos to work at eight."], a: 1, why: "go는 o로 끝나서 -es. goes." },
      { q: "'그녀는 영어를 공부해요' 바른 문장은?", opts: ["She study English.", "She studies English.", "She studyies English."], a: 1, why: "자음+y는 y를 i로 바꾸고 -es. study → studies." },
      { q: "질문 '그는 커피 마셔?' 바른 문장은?", opts: ["Does he drinks coffee?", "Does he drink coffee?", "Do he drink coffee?"], a: 1, why: "does가 이미 3인칭 표시를 했으니 뒤 동사는 원형 drink." }
    ]
  },
  {
    id: "g3", title: "과거 vs 현재완료 — 갔어요 / 가 본 적 있어요",
    ko: "한국어는 둘 다 '갔어요'로 들리지만, 영어는 끝난 일(과거)과 지금까지 이어지는 경험(현재완료)을 갈라 말해요.",
    rule: "과거 = did / went (언제인지 분명) · 현재완료 = have + p.p. (경험·계속·완료, when을 말하지 않음)",
    wrong: "I have went to Danang last year.", right: "I went to Danang last year.",
    why: "last year처럼 끝난 시점을 말하면 과거형. have been to는 '가 본 적 있다'는 경험이에요.",
    lines: [
      { en: "I went to Danang last year.", ko: "작년에 다낭에 갔어요.", tip: "last year = 끝난 시점 → 과거" },
      { en: "I have been to Danang three times.", ko: "다낭에 세 번 가 봤어요.", tip: "경험 → have been to" },
      { en: "I have lived in Chuncheon for ten years.", ko: "춘천에 10년째 살고 있어요.", tip: "지금까지 이어짐 → have + p.p." }
    ],
    quiz: [
      { q: "바른 문장은?", opts: ["I have seen him yesterday.", "I saw him yesterday.", "I have saw him yesterday."], a: 1, why: "yesterday가 있으면 과거형 saw. 현재완료에는 끝난 시점을 붙이지 않아요." },
      { q: "'다낭에 가 본 적 있어요' 바른 문장은?", opts: ["I have gone to Danang.", "I have been to Danang.", "I went to Danang ever."], a: 1, why: "'가 본 적 있다'는 have been to. have gone은 '가 버려서 지금 없음'이에요." },
      { q: "'10년째 살고 있어요' 바른 문장은?", opts: ["I live in Chuncheon for ten years.", "I have lived in Chuncheon for ten years.", "I lived in Chuncheon for ten years now."], a: 1, why: "for ten years가 지금까지 이어지면 현재완료 have lived." }
    ]
  },
  {
    id: "g4", title: "관사 a / an / the — 한국어에 없는 '하나'와 '그'" ,
    ko: "한국어에는 관사가 없어서 가장 많이 빠뜨리는 부분이에요. 처음 말하는 하나면 a/an, 이미 아는 그것이면 the.",
    rule: "처음 나오는 셀 수 있는 단수명사 = a/an · 앞에서 이미 말했거나 정해진 것 = the · 복수·셀 수 없는 말 일반 = 관사 없음",
    wrong: "I bought book at market.", right: "I bought a book at the market.",
    why: "처음 말하는 책 하나는 a book, 우리가 아는 그 시장은 the market.",
    lines: [
      { en: "I need an umbrella.", ko: "우산이 하나 필요해요.", tip: "모음 소리 앞에는 an." },
      { en: "The umbrella is in the car.", ko: "그 우산은 차 안에 있어요.", tip: "이미 말한 우산 → the" },
      { en: "I like apples.", ko: "저는 사과를 좋아해요.", tip: "일반적인 복수는 관사 없이." }
    ],
    quiz: [
      { q: "바른 문장은?", opts: ["I ate apple.", "I ate an apple.", "I ate the apple a."], a: 1, why: "처음 말하는 사과 하나 = an apple. apple은 모음 소리로 시작해 an." },
      { q: "바른 문장은?", opts: ["Please close door.", "Please close a door.", "Please close the door."], a: 1, why: "둘 다 아는 그 문이면 the door. 이 상황에서는 the가 자연스러워요." },
      { q: "'나는 기자예요' 바른 문장은?", opts: ["I am reporter.", "I am a reporter.", "I am the reporter."], a: 1, why: "직업을 말할 때는 a + 직업. the reporter는 '그 기자'로 특정될 때." }
    ]
  },
  {
    id: "g5", title: "시간 전치사 in / on / at — 점·날·울타리",
    ko: "한국어는 모두 '~에'지만 영어는 크기로 갈라요. at은 시각(점), on은 요일·날짜(하루), in은 달·연도·계절(울타리).",
    rule: "at 3 p.m. · on Monday / on January 5th · in January / in 2027 / in the morning",
    wrong: "I will go in Monday.", right: "I will go on Monday.",
    why: "요일은 하루라는 판 위에 있으니 on. in은 달·연도처럼 더 넓은 울타리.",
    lines: [
      { en: "The flight leaves at 9 a.m.", ko: "비행기는 오전 9시에 출발해요.", tip: "시각 = at" },
      { en: "We arrive on January 5th.", ko: "1월 5일에 도착해요.", tip: "날짜 = on" },
      { en: "It's hot in January in Danang.", ko: "다낭은 1월이 더워요.", tip: "달 = in" }
    ],
    quiz: [
      { q: "바른 문장은?", opts: ["The meeting is in Monday.", "The meeting is on Monday.", "The meeting is at Monday."], a: 1, why: "요일에는 on." },
      { q: "바른 문장은?", opts: ["I wake up at 7 a.m.", "I wake up on 7 a.m.", "I wake up in 7 a.m."], a: 0, why: "시각은 at." },
      { q: "바른 문장은?", opts: ["We met on January.", "We met in January.", "We met at January."], a: 1, why: "달·연도는 in." }
    ]
  },
  {
    id: "g6", title: "비교급·최상급 — 더 / 가장",
    ko: "한국어 '더 ~해요, 가장 ~해요'는 영어에서 -er / the -est 또는 more / the most로 만들어요.",
    rule: "짧은 말 = -er / the -est (cheaper, the cheapest) · 긴 말 = more / the most (more expensive) · 불규칙 = good-better-best",
    wrong: "This is more cheap than that.", right: "This is cheaper than that.",
    why: "cheap은 한 음절이라 -er. more는 expensive처럼 긴 말에 붙여요.",
    lines: [
      { en: "This hotel is cheaper than that one.", ko: "이 호텔이 저기보다 싸요.", tip: "비교 = -er than" },
      { en: "This is the best pho in town.", ko: "여기가 동네에서 제일 맛있는 쌀국수예요.", tip: "good → better → best" },
      { en: "Danang is more relaxed than Seoul.", ko: "다낭이 서울보다 여유로워요.", tip: "긴 형용사 = more + 형용사" }
    ],
    quiz: [
      { q: "바른 문장은?", opts: ["This bag is more cheap.", "This bag is cheaper.", "This bag is cheapest than that."], a: 1, why: "짧은 형용사 cheap은 cheaper. 비교 상대가 있으면 than을 붙여요." },
      { q: "'가장 좋은' 바른 말은?", opts: ["goodest", "the best", "more good"], a: 1, why: "good은 불규칙: good - better - best." },
      { q: "바른 문장은?", opts: ["It is more expensive than I thought.", "It is expensiver than I thought.", "It is most expensive than I thought."], a: 0, why: "expensive처럼 긴 형용사는 more + 형용사." }
    ]
  }
];
/* ============================ 6. 원어민 모드 (모국어 습득 방식) ============================ */
TD.c6 = [
  {
    id: "s1", title: "The Lost Passport", ko: "잃어버린 여권", emoji: "🛂", level: "아주 쉬움",
    lines: [
      { en: "At the airport, Mina opened her bag and froze.", ko: "공항에서 미나는 가방을 열고 굳어 버렸다." },
      { en: "Her passport was not there.", ko: "여권이 거기 없었다." },
      { en: "She took a deep breath and walked to the information desk.", ko: "그녀는 깊게 숨을 쉬고 안내 데스크로 걸어갔다." },
      { en: "\"I think I left my passport on the bus,\" she said.", ko: "\"버스에 여권을 두고 내린 것 같아요\"라고 그녀가 말했다." },
      { en: "The staff called the bus company, and thirty minutes later, the passport was back in her hand.", ko: "직원이 버스 회사에 전화했고, 30분 뒤 여권은 그녀 손에 돌아왔다." }
    ],
    chunks: [
      { en: "take a deep breath", ko: "깊게 숨을 쉬다" },
      { en: "leave my passport on the bus", ko: "버스에 여권을 두고 내리다" },
      { en: "back in her hand", ko: "그녀 손에 돌아와" }
    ],
    quiz: [
      { q: "미나가 굳어 버린 이유는?", opts: ["여권이 없어서", "비행기가 취소돼서", "가방이 찢어져서"], a: 0, why: "Her passport was not there — 여권이 없어서였어요." },
      { q: "여권을 찾은 방법은?", opts: ["직원이 버스 회사에 전화해서", "경찰서에 신고해서", "집에서 다시 가져와서"], a: 0, why: "The staff called the bus company — 직원이 버스 회사에 전화했어요." }
    ]
  },
  {
    id: "s2", title: "Mango Money", ko: "망고와 동전", emoji: "🥭", level: "쉬움",
    lines: [
      { en: "At the market in Danang, a woman pointed at a pile of mangoes.", ko: "다낭 시장에서 한 여성이 망고 더미를 가리켰다." },
      { en: "\"How much is this?\" she asked.", ko: "\"이거 얼마예요?\" 그녀가 물었다." },
      { en: "The seller held up three fingers and smiled.", ko: "상인은 손가락 세 개를 세우고 웃었다." },
      { en: "She paid with a small bill and got some coins back.", ko: "그녀는 작은 지폐로 내고 동전을 조금 거슬러 받았다." },
      { en: "The mangoes were sweet, and the market felt friendly.", ko: "망고는 달았고, 시장은 정겨웠다." }
    ],
    chunks: [
      { en: "point at", ko: "~을 가리키다" },
      { en: "hold up", ko: "들어 보이다" },
      { en: "get some coins back", ko: "동전을 거슬러 받다" }
    ],
    quiz: [
      { q: "상인은 가격을 어떻게 알려 줬나?", opts: ["손가락으로 숫자를 보여서", "종이에 써서", "계산기로 두드려서"], a: 0, why: "The seller held up three fingers — 손가락 세 개를 들어 보였어요." },
      { q: "여성은 어떻게 계산했나?", opts: ["지폐로 내고 동전을 받았다", "카드로 냈다", "외상으로 샀다"], a: 0, why: "paid with a small bill and got some coins back." }
    ]
  },
  {
    id: "s3", title: "Rain at the Pool", ko: "수영장에 내린 비", emoji: "🌧️", level: "쉬움",
    lines: [
      { en: "It started to rain just as the kids jumped into the pool.", ko: "아이들이 수영장에 뛰어들자마자 비가 내리기 시작했다." },
      { en: "Everyone ran under the roof, laughing.", ko: "모두 웃으면서 지붕 아래로 뛰어갔다." },
      { en: "\"Wait ten minutes,\" said the hotel staff.", ko: "\"10분만 기다려 보세요\"라고 호텔 직원이 말했다." },
      { en: "The rain stopped, and the water looked even clearer.", ko: "비가 그쳤고 물은 더 맑아 보였다." },
      { en: "The kids went back in, and the afternoon felt like a gift.", ko: "아이들은 다시 들어갔고, 오후는 선물 같았다." }
    ],
    chunks: [
      { en: "just as", ko: "~하자마자" },
      { en: "under the roof", ko: "지붕 아래" },
      { en: "even clearer", ko: "더욱 맑은" }
    ],
    quiz: [
      { q: "비가 오자 사람들은?", opts: ["지붕 아래로 뛰어갔다", "방으로 돌아갔다", "우산을 사러 갔다"], a: 0, why: "Everyone ran under the roof, laughing." },
      { q: "비가 그친 뒤 물은?", opts: ["더 맑아 보였다", "따뜻해졌다", "얕아졌다"], a: 0, why: "the water looked even clearer — 더 맑아 보였어요." }
    ]
  },
  {
    id: "s4", title: "The Kind Taxi Driver", ko: "친절한 택시 기사", emoji: "🚕", level: "보통",
    lines: [
      { en: "The taxi driver asked, \"Where are you going?\"", ko: "택시 기사가 \"어디 가세요?\"라고 물었다." },
      { en: "\"My Khe Beach, please,\" she said, showing him the map.", ko: "\"미케 해변으로 가 주세요\"라고 그녀는 지도를 보이며 말했다." },
      { en: "He nodded and asked, \"First time in Danang?\"", ko: "그는 고개를 끄덕이고 \"다낭은 처음이에요?\"라고 물었다." },
      { en: "\"Yes. Could you recommend a good seafood place?\" she asked.", ko: "\"네. 맛있는 해산물 집 좀 추천해 주시겠어요?\" 그녀가 물었다." },
      { en: "He smiled and wrote a name on a small piece of paper.", ko: "그는 웃으며 작은 종이에 이름을 적어 주었다." }
    ],
    chunks: [
      { en: "show him the map", ko: "그에게 지도를 보여 주다" },
      { en: "recommend", ko: "추천하다" },
      { en: "a piece of paper", ko: "종이 한 장" }
    ],
    quiz: [
      { q: "그녀가 기사에게 부탁한 것은?", opts: ["해산물 맛집 추천", "택시비 할인", "호텔 예약"], a: 0, why: "Could you recommend a good seafood place?" },
      { q: "기사는 어떻게 답했나?", opts: ["종이에 이름을 적어 줬다", "모른다고 했다", "직접 데려다줬다"], a: 0, why: "wrote a name on a small piece of paper." }
    ]
  }
];

/* ============================ 7. 완전 몰입 모드 — 롤플레이 ============================ */
TD.c7 = [
  {
    id: "air", emoji: "✈️", title: "다낭 공항 입국심사", where: "입국심사대",
    steps: [
      { who: "Officer", role: "male", en: "What's the purpose of your visit?", ko: "방문 목적이 무엇인가요?", hint: "관광이라고 말하고 체류 기간까지 붙여 보세요.",
        opts: [
          { en: "Tourism. We're staying for four weeks.", ok: 2, why: "정답! 목적 + 기간을 함께 말하면 심사가 빨라져요." },
          { en: "I travel.", ok: 1, why: "알아듣긴 해요. Tourism. 또는 On vacation.이 또렷해요." },
          { en: "Just beach.", ok: 0, why: "단어만으로는 전달이 약해요. Tourism, please." }
        ] },
      { who: "Officer", role: "male", en: "How long will you be staying?", ko: "얼마나 머무르시나요?", hint: "4주, 1월 28일까지라고 말해 보세요.",
        opts: [
          { en: "Four weeks, until January 28th.", ok: 2, why: "정답! 기간 + 날짜까지 붙이면 완벽해요." },
          { en: "Four weeks.", ok: 1, why: "정확해요. 날짜까지 붙이면 더 좋아요." },
          { en: "Long time.", ok: 0, why: "얼마인지 알 수 없어요. Four weeks라고 숫자로." }
        ] },
      { who: "Officer", role: "male", en: "Where will you be staying?", ko: "어디에 머무르시나요?", hint: "호텔 이름이나 동네를 말해 보세요.",
        opts: [
          { en: "At a hotel near My Khe Beach.", ok: 2, why: "정답! 장소 + 위치까지 말하면 좋아요." },
          { en: "Hotel.", ok: 1, why: "너무 짧아요. At a hotel near the beach.처럼." },
          { en: "Somewhere nice.", ok: 0, why: "주소를 묻는 질문이라 답이 안 돼요." }
        ] },
      { who: "Officer", role: "male", en: "Do you have a return ticket?", ko: "돌아오는 항공권이 있나요?", hint: "있다고 말하고 바로 보여 주세요.",
        opts: [
          { en: "Yes, here it is.", ok: 2, why: "정답! 있다고 말하며 건네는 한마디." },
          { en: "Yes, I have.", ok: 1, why: "살짝 어색해요. Yes, I do. 또는 Here it is." },
          { en: "Maybe later.", ok: 0, why: "왕복권이 없다고 들릴 수 있어요." }
        ] }
    ]
  },
  {
    id: "hotel", emoji: "🏨", title: "호텔 체크인", where: "프런트",
    steps: [
      { who: "Front desk", role: "male", en: "Do you have a reservation?", ko: "예약하셨나요?", hint: "예약자 이름을 under the name으로 붙여 보세요.",
        opts: [
          { en: "Yes, under the name Han.", ok: 2, why: "정답! 예약 이름은 under the name ~." },
          { en: "Yes, reservation.", ok: 1, why: "통하지만 이름을 말해야 찾을 수 있어요." },
          { en: "Yes, my name Han reservation.", ok: 0, why: "어순이 무너져요. under the name Han." }
        ] },
      { who: "Front desk", role: "male", en: "How many nights?", ko: "며칠 묵으시나요?", hint: "4박, 28일에 체크아웃이라고 말해 보세요.",
        opts: [
          { en: "Four nights, checking out on the 28th.", ok: 2, why: "정답! 숙박일 + 체크아웃 날짜." },
          { en: "Four nights.", ok: 1, why: "정확해요. 체크아웃 날짜까지 붙이면 더 좋아요." },
          { en: "Four days nights.", ok: 0, why: "days와 nights를 겹쳤어요. Four nights." }
        ] },
      { who: "Front desk", role: "male", en: "Could I see your passport?", ko: "여권을 보여 주시겠어요?", hint: "건네면서 Here you are.",
        opts: [
          { en: "Here you are.", ok: 2, why: "정답! 물건을 건넬 때 쓰는 기본 표현." },
          { en: "Yes, take it.", ok: 1, why: "명령처럼 들려요. Here you are.가 부드러워요." },
          { en: "I have passport.", ok: 0, why: "있다는 말만 하고 건네지 않았어요." }
        ] },
      { who: "Front desk", role: "male", en: "Would you like a room with a sea view?", ko: "바다가 보이는 방으로 드릴까요?", hint: "좋다고 정중히 받아 보세요.",
        opts: [
          { en: "That would be great, thank you.", ok: 2, why: "정답! 정중하게 받는 표현." },
          { en: "Yes, sea view.", ok: 1, why: "통해요. That would be great.가 자연스러워요." },
          { en: "Whatever.", ok: 0, why: "무관심하게 들려요." }
        ] }
    ]
  },
  {
    id: "rest", emoji: "🍽️", title: "식당에서 주문", where: "레스토랑",
    steps: [
      { who: "Server", role: "female", en: "Are you ready to order?", ko: "주문하시겠어요?", hint: "메뉴 두 개를 we'll have로 주문해 보세요.",
        opts: [
          { en: "Yes, we'll have two seafood noodles, please.", ok: 2, why: "정답! 주문은 We'll have ~, please." },
          { en: "Yes, two noodle.", ok: 1, why: "통해요. two seafood noodles처럼 모양을 맞춰요." },
          { en: "Order now.", ok: 0, why: "무엇을 주문하는지 말해야 해요." }
        ] },
      { who: "Server", role: "female", en: "Anything to drink?", ko: "음료는요?", hint: "물 두 병을 부탁해 보세요.",
        opts: [
          { en: "Two bottles of water, please.", ok: 2, why: "정답! bottles of water." },
          { en: "Water two.", ok: 1, why: "알아듣긴 해요. Two bottles of water." },
          { en: "No drink no.", ok: 0, why: "부정을 두 번 썼어요. No drinks, thank you." }
        ] },
      { who: "Server", role: "female", en: "This one is quite spicy. Is that okay?", ko: "이건 꽤 매운데 괜찮으세요?", hint: "덜 맵게 해 달라고 부탁해 보세요.",
        opts: [
          { en: "Could we have it mild, please?", ok: 2, why: "정답! mild = 덜 매운." },
          { en: "Yes, spicy okay.", ok: 1, why: "괜찮다고만 했어요. 덜 맵게 원하면 mild." },
          { en: "I don't like.", ok: 0, why: "무엇을 싫어하는지 빠졌어요. Could we have it mild?" }
        ] },
      { who: "Server", role: "female", en: "How was everything?", ko: "음식은 어떠셨어요?", hint: "맛있었다고 말해 보세요.",
        opts: [
          { en: "It was delicious, thank you.", ok: 2, why: "정답! delicious = 아주 맛있는." },
          { en: "Good.", ok: 1, why: "괜찮지만 한마디 더 붙이면 좋아요." },
          { en: "Nothing.", ok: 0, why: "질문과 맞지 않아요." }
        ] }
    ]
  },
  {
    id: "cafe", emoji: "☕", title: "카페에서 주문", where: "카페",
    steps: [
      { who: "Barista", role: "female", en: "Would you like that hot or iced?", ko: "따뜻하게, 아이스로 드릴까요?", hint: "아이스로 달라고 해 보세요.",
        opts: [
          { en: "Iced, please.", ok: 2, why: "정답! 짧고 자연스러워요." },
          { en: "Cold one.", ok: 1, why: "통하지만 iced가 정확해요." },
          { en: "Yes.", ok: 0, why: "hot인지 iced인지 고르지 않았어요." }
        ] },
      { who: "Barista", role: "female", en: "What size would you like?", ko: "사이즈는 어떻게 해 드릴까요?", hint: "큰 걸로 달라고 해 보세요.",
        opts: [
          { en: "A large one, please.", ok: 2, why: "정답! a large one." },
          { en: "Large.", ok: 1, why: "통해요. A large one, please.가 부드러워요." },
          { en: "Size.", ok: 0, why: "어떤 사이즈인지 말해야 해요." }
        ] },
      { who: "Barista", role: "female", en: "For here or to go?", ko: "드시고 가세요, 포장이세요?", hint: "포장이라고 말해 보세요.",
        opts: [
          { en: "To go, please.", ok: 2, why: "정답! 포장은 To go." },
          { en: "Take out.", ok: 1, why: "미국에서도 통해요. 매장은 For here." },
          { en: "Outside.", ok: 0, why: "야외에서 먹는다는 뜻으로 들려요." }
        ] },
      { who: "Barista", role: "female", en: "Can I get your name?", ko: "성함을 알려 주시겠어요?", hint: "이름을 It's로 시작해 말해 보세요.",
        opts: [
          { en: "It's Chohee.", ok: 2, why: "정답! 이름을 부를 때 쓰는 자연스러운 형태." },
          { en: "My name Chohee.", ok: 1, why: "구어에서 통하지만 My name is가 정확해요." },
          { en: "Name?", ok: 0, why: "되묻는 말로 들려요." }
        ] }
    ]
  },
  {
    id: "pharm", emoji: "💊", title: "약국·병원", where: "약국",
    steps: [
      { who: "Pharmacist", role: "male", en: "What seems to be the problem?", ko: "어디가 불편하세요?", hint: "목이 아프고 열이 난다고 말해 보세요.",
        opts: [
          { en: "I have a sore throat and a fever.", ok: 2, why: "정답! 증상은 I have a ~." },
          { en: "I am sick.", ok: 1, why: "어디가 아픈지 말해야 약을 골라 줘요." },
          { en: "Body bad.", ok: 0, why: "전달되지 않아요. I have a fever." }
        ] },
      { who: "Pharmacist", role: "male", en: "How long have you had it?", ko: "언제부터 그러셨어요?", hint: "어제부터라고 말해 보세요.",
        opts: [
          { en: "Since yesterday.", ok: 2, why: "정답! since + 시점." },
          { en: "Yesterday.", ok: 1, why: "통해요. Since yesterday.가 자연스러워요." },
          { en: "Long time ago.", ok: 0, why: "오래됐다는 뜻이 돼요." }
        ] },
      { who: "Pharmacist", role: "male", en: "Are you allergic to anything?", ko: "알레르기가 있으신가요?", hint: "없다고 분명히 말해 보세요.",
        opts: [
          { en: "No, nothing.", ok: 2, why: "정답! 없다고 분명하게." },
          { en: "No allergy.", ok: 1, why: "통해요. No, nothing.이 자연스러워요." },
          { en: "I don't know allergy.", ok: 0, why: "어순이 무너져요. I don't have any allergies." }
        ] },
      { who: "Pharmacist", role: "male", en: "Take this twice a day after meals.", ko: "하루 두 번, 식후에 드세요.", hint: "다시 되짚어 확인해 보세요.",
        opts: [
          { en: "Twice a day after meals. Thank you.", ok: 2, why: "정답! 약 설명은 반드시 되짚어 확인하세요." },
          { en: "Okay.", ok: 1, why: "괜찮지만 되짚으면 실수를 막을 수 있어요." },
          { en: "What?", ok: 0, why: "못 들었으면 Could you say that again?" }
        ] }
    ]
  }
];

/* ============================ 화면 그리기 · 진행 저장 ============================ */
(function(){
  "use strict";

  var KEY = "hotcho_tutor_v1";
  var CORNERS = [
    { id: "c1", e: "1️⃣", l: "1:1 튜터" },
    { id: "c2", e: "📅", l: "90일 플랜" },
    { id: "c3", e: "🗣️", l: "회화" },
    { id: "c4", e: "🧺", l: "상황 어휘" },
    { id: "c5", e: "⚡", l: "문법" },
    { id: "c6", e: "📖", l: "원어민" },
    { id: "c7", e: "🌏", l: "완전 몰입" }
  ];

  /* ---------- 작은 도구 ---------- */
  function el(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function p2(n){ return (n * 1 < 10 ? "0" : "") + n; }
  function kstDate(){
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date()); } catch(e){}
    var d = new Date(); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
  }
  function daysBetween(a, b){
    var A = a.split("-"), B = b.split("-");
    var t1 = Date.UTC(+A[0], +A[1] - 1, +A[2]), t2 = Date.UTC(+B[0], +B[1] - 1, +B[2]);
    return Math.round((t2 - t1) / 86400000);
  }
  function toast(msg){ if (typeof window.hcToast === "function") window.hcToast(msg); }
  function say(text, role, rate){
    if (!text) return;
    if (typeof window.hcSpeakAt === "function") { window.hcSpeakAt(text, role || "female", rate || 1); return; }
    if (typeof window.hcSpeak === "function") { window.hcSpeak(text, role || "female"); return; }
    toast("이 기기에서는 소리가 나오지 않아요 — 소리 설정을 확인해 주세요");
  }

  /* ---------- 저장 ---------- */
  function load(){
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch(e){}
    if (!s || typeof s !== "object") s = {};
    function obj(k, def){ if (!s[k] || typeof s[k] !== "object") s[k] = def; return s[k]; }
    if (["c1","c2","c3","c4","c5","c6","c7"].indexOf(s.corner) < 0) s.corner = "c1";
    var c1 = obj("c1", {}); if (typeof c1.open !== "string") c1.open = ""; if (!c1.done || typeof c1.done !== "object") c1.done = {};
    var c2 = obj("c2", {}); if ([15,30,60].indexOf(c2.min) < 0) c2.min = 30; if (typeof c2.start !== "string") c2.start = "";
    if (typeof c2.sel !== "number") c2.sel = 0; if (!c2.days || typeof c2.days !== "object") c2.days = {};
    var c3 = obj("c3", {}); if (["beg","mid","adv"].indexOf(c3.lvl) < 0) c3.lvl = "beg";
    if (typeof c3.open !== "string") c3.open = ""; if (!c3.best || typeof c3.best !== "object") c3.best = {};
    var c4 = obj("c4", {}); if (typeof c4.sit !== "string") c4.sit = "greet"; if (!c4.best || typeof c4.best !== "object") c4.best = {};
    var c5 = obj("c5", {}); if (typeof c5.open !== "string") c5.open = ""; if (!c5.score || typeof c5.score !== "object") c5.score = {};
    var c6 = obj("c6", {}); if (typeof c6.open !== "string") c6.open = ""; if (!c6.done || typeof c6.done !== "object") c6.done = {}; c6.hideko = !!c6.hideko;
    var c7 = obj("c7", {}); if (typeof c7.open !== "string") c7.open = ""; if (!c7.best || typeof c7.best !== "object") c7.best = {};
    return s;
  }
  var ST = load();
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch(e){} }

  /* 화면 안에서만 쓰는 임시 상태(문제 풀이 중) */
  var TMP = { c1:{ans:{}}, c2:{wk:-1}, c3:{}, c4:{ans:{}}, c5:{ans:{}}, c6:{ans:{}}, c7:{} };

  /* ---------- 공통 조각 ---------- */
  function bar(done, total){
    var p = total ? Math.round(done / total * 100) : 0;
    return '<div class="tu-bar"><i style="width:' + p + '%"></i></div><div class="tu-pct">' + done + " / " + total + "</div>";
  }
  function lineHTML(l){
    return '<div class="tu-say"><div class="tx"><span class="en">' + esc(l.en) + "</span>"
      + (l.ko ? '<span class="ko">' + esc(l.ko) + "</span>" : "")
      + (l.tip ? '<span class="tip">💡 ' + esc(l.tip) + "</span>" : "")
      + '</div><button class="tu-spk" type="button" data-tts="' + esc(l.en) + '" data-role="' + (l.role || "female") + '" aria-label="발음 듣기">🔊</button></div>';
  }
  function quizHTML(qs, ans, act){
    var h = "";
    for (var qi = 0; qi < qs.length; qi++) {
      var q = qs[qi], a = ans[qi];
      h += '<p class="tu-q">' + (qi + 1) + ". " + esc(q.q) + "</p>";
      for (var oi = 0; oi < q.opts.length; oi++) {
        var cls = "tu-opt";
        if (a !== undefined) {
          if (oi === q.a) cls += " ok"; else if (oi === a) cls += " no"; else cls += " dim";
        }
        h += '<button class="' + cls + '" type="button" data-a="' + act + '" data-v="' + qi + ":" + oi + '"'
          + (a !== undefined ? " disabled" : "") + ">" + esc(q.opts[oi]) + "</button>";
      }
      if (a !== undefined) {
        var ok = (a === q.a);
        h += '<div class="tu-fb ' + (ok ? "good" : "bad") + '">' + (ok ? "✅ " : "❌ ") + esc(q.why) + "</div>";
      }
    }
    return h;
  }
  function allRight(qs, ans){
    for (var i = 0; i < qs.length; i++) if (ans[i] !== qs[i].a) return false;
    return true;
  }
  function answeredAll(qs, ans){
    for (var i = 0; i < qs.length; i++) if (ans[i] === undefined) return false;
    return true;
  }
  function pick(obj, id){ for (var i = 0; i < obj.length; i++) if (obj[i].id === id) return obj[i]; return null; }
  function indexOf(obj, id){ for (var i = 0; i < obj.length; i++) if (obj[i].id === id) return i; return -1; }

  /* ============================ 꼬리표(7코너) ============================ */
  function stripHTML(){
    var h = "";
    for (var i = 0; i < CORNERS.length; i++) {
      var c = CORNERS[i];
      h += '<button type="button" data-a="corner" data-v="' + c.id + '" class="' + (ST.corner === c.id ? "on" : "") + '">'
        + '<span class="e">' + c.e + '</span><span class="l">' + c.l + "</span>"
        + cornerMark(c.id) + "</button>";
    }
    return h;
  }
  function cornerMark(id){
    if (id === "c1") { var n = 0; for (var k = 0; k < TD.c1.length; k++) if (ST.c1.done[TD.c1[k].id]) n++; return n ? "<b>" + n + "/" + TD.c1.length + "</b>" : ""; }
    if (id === "c2") return ST.c2.days && Object.keys(ST.c2.days).length ? "<b>" + Math.max(1, Math.min(90, daysBetween(ST.c2.start || kstDate(), kstDate()) + 1)) + "일</b>" : "";
    if (id === "c3") { var m = 0; for (var s in ST.c3.best) if (ST.c3.best[s]) m++; return m ? "<b>" + m + "/3</b>" : ""; }
    if (id === "c4") { var q = 0; for (var t in ST.c4.best) q++; return q ? "<b>" + q + "/7</b>" : ""; }
    if (id === "c5") { var r = 0; for (var u in ST.c5.score) if (ST.c5.score[u] >= 3) r++; return r ? "<b>" + r + "/" + TD.c5.length + "</b>" : ""; }
    if (id === "c6") { var v = 0; for (var w in ST.c6.done) v++; return v ? "<b>" + v + "/" + TD.c6.length + "</b>" : ""; }
    if (id === "c7") { var x = 0; for (var y in ST.c7.best) x++; return x ? "<b>" + x + "/5</b>" : ""; }
    return "";
  }

  /* ============================ 1. 1:1 전담 튜터 ============================ */
  function vC1(){
    if (ST.c1.open && indexOf(TD.c1, ST.c1.open) < 0) ST.c1.open = "";
    return ST.c1.open ? vC1Lesson() : vC1List();
  }
  function vC1List(){
    var n = 0, i;
    for (i = 0; i < TD.c1.length; i++) if (ST.c1.done[TD.c1[i].id]) n++;
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>🧑‍🏫 1:1 전담 튜터</b>'
      + '<span>기초부터 한 과씩 — 확인 문제를 맞히면 다음 과가 열려요</span></div></div>'
      + bar(n, TD.c1.length)
      + '<p class="tu-mini">쉬운 설명 → 실생활 예문 → 발음 듣기 → 확인 문제 순서로 한 과가 끝나요. 6과를 끝까지 밟으면 기초 문장이 손에 붙어요.</p></div>';
    h += '<div class="tu-list">';
    for (i = 0; i < TD.c1.length; i++) {
      var L = TD.c1[i];
      var unlocked = (i === 0) || !!ST.c1.done[TD.c1[i - 1].id];
      var cls = ST.c1.done[L.id] ? " done" : (unlocked ? "" : " lock");
      h += '<' + (unlocked ? "button type=\"button\" data-a=\"c1open\" data-v=\"" + L.id + "\"" : "div") + ' class="tu-item' + cls + '">'
        + '<span class="e">' + (ST.c1.done[L.id] ? "✅" : (unlocked ? "📘" : "🔒")) + "</span>"
        + '<span class="tx"><b>' + esc(L.title) + "</b><span>" + esc(L.level) + " · " + esc(L.goal) + "</span></span>"
        + "</" + (unlocked ? "button" : "div") + ">";
    }
    return h + "</div>";
  }
  function vC1Lesson(){
    var i = indexOf(TD.c1, ST.c1.open), L = TD.c1[i];
    var h = '<div style="margin-bottom:10px"><button class="tu-btn ghost mini" type="button" data-a="c1list">← 1:1 튜터 목록</button></div>';
    h += '<div class="tu-card"><div class="tu-h"><span class="n">' + (i + 1) + '</span><div class="tt"><b>' + esc(L.title) + "</b><span>" + esc(L.level) + " · " + esc(L.goal) + "</span></div></div>";
    for (var e = 0; e < L.explain.length; e++) h += '<p class="tu-mini" style="font-size:11.5px;color:#ded5ff;margin:0 0 6px">' + esc(L.explain[e]) + "</p>";
    h += '<div style="height:4px"></div>';
    for (var l = 0; l < L.lines.length; l++) h += lineHTML(L.lines[l]);
    h += '<div class="tu-chips" style="margin-top:2px"><span class="lab">오늘의 단어</span>';
    for (var w = 0; w < L.words.length; w++) h += '<span class="tu-chip">' + esc(L.words[w].en) + " · " + esc(L.words[w].ko) + "</span>";
    h += "</div>";
    h += '<p class="tu-q" style="margin-top:6px">✍️ 확인 문제</p>';
    var ans = TMP.c1.ans;
    h += quizHTML(L.quiz, ans, "c1a");
    if (answeredAll(L.quiz, ans)) {
      if (allRight(L.quiz, ans)) {
        ST.c1.done[L.id] = 1; save();
        h += '<div class="tu-fb good">🎉 통과! ' + (i + 1 < TD.c1.length ? "다음 과가 열렸어요." : "6과를 모두 끝냈어요. 이제 90일 플랜으로 넘어가도 좋아요.") + "</div>";
        h += '<div class="tu-row">' + (i + 1 < TD.c1.length ? '<button class="tu-btn" type="button" data-a="c1next">다음 과 배우기 →</button>' : '<button class="tu-btn" type="button" data-a="c1list">목록으로</button>') + "</div>";
      } else {
        h += '<div class="tu-fb bad">틀린 문제가 있어요. 해설을 읽고 한 번 더 풀어 봐요.</div>';
        h += '<div class="tu-row"><button class="tu-btn ghost" type="button" data-a="c1again">다시 풀기</button></div>';
      }
    }
    return h + "</div>";
  }

  /* ============================ 2. 90일 완성 학습 플랜 ============================ */
  function c2Day(){
    if (!ST.c2.start) { ST.c2.start = kstDate(); save(); }
    var d = daysBetween(ST.c2.start, kstDate()) + 1;
    return Math.max(1, Math.min(90, d));
  }
  function c2Tasks(day){
    var wk = Math.min(12, Math.floor((day - 1) / 7));
    var W = TD.c2.weeks[wk];
    var alloc = TD.c2.alloc[ST.c2.min] || TD.c2.alloc[30];
    var lvl = wk < 4 ? "기초" : (wk < 8 ? "초급" : "중급");
    var out = [];
    for (var i = 0; i < alloc.length; i++) {
      var s = alloc[i][0], m = alloc[i][1], t = "";
      if (s === "어휘") t = "단어 " + (m * 2) + "개 — 도파민 단어 덱에서 외우고 3초 암기 썰로 말하기";
      else if (s === "문법") t = "3초 문법 " + (m >= 8 ? 3 : 2) + "문제 — 틀린 건 오답 노트에 남기기";
      else if (s === "발음") t = "오늘 문장을 0.8배속으로 듣고 따라 말하기 3번";
      else if (s === "듣기") t = "라디오 CNN·BBC 1회에서 3문장 받아 적기";
      else if (s === "회화") t = "영어 튜터 › 실전 회화 1장면 (" + lvl + ")";
      else if (s === "읽기") t = "라디오 대본 1문단 해석 + 모르는 단어 3개 표시";
      else if (s === "쓰기") t = "오늘 문장으로 영작 3줄 (주어 + 동사 하나씩)";
      else t = "오답 복습 5문제 + 어제 문장 1개 말하기";
      out.push({ s: s, m: m, t: t });
    }
    return { week: wk, W: W, tasks: out };
  }
  function c2Checked(day){ return ST.c2.days[String(day)] || {}; }
  function c2DoneCount(day){ var o = c2Checked(day), n = 0; for (var k in o) if (o[k]) n++; return n; }
  function vC2(){
    var today = c2Day();
    var sel = ST.c2.sel && ST.c2.sel >= 1 && ST.c2.sel <= 90 ? ST.c2.sel : today;
    var D = c2Tasks(sel);
    var chk = c2Checked(sel);
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>📅 90일 완성 학습 플랜</b><span>하루 시간을 고르면 오늘 분량이 바로 나와요</span></div></div>';
    h += '<div class="tu-chips"><span class="lab">하루</span>';
    for (var m = 0; m < TD.c2.minutes.length; m++) {
      var v = TD.c2.minutes[m];
      h += '<button class="tu-chip' + (ST.c2.min === v ? " on" : "") + '" type="button" data-a="c2min" data-v="' + v + '">' + v + "분</button>";
    }
    h += "</div>";
    h += '<p class="tu-mini" style="margin:0 0 8px">어휘 · 문법 · 발음 · 듣기 · 회화 · 읽기 · 쓰기 · 복습을 그날 시간에 맞춰 나누고, 주차마다 목표와 측정 방법을 정해 둘러요.</p>';
    var totalDone = 0;
    for (var d = 1; d <= 90; d++) { var tk = c2Tasks(d).tasks.length; if (c2DoneCount(d) >= tk) totalDone++; }
    h += bar(totalDone, 90) + "</div>";

    h += '<div class="tu-card"><div class="tu-h"><span class="n">' + sel + '</span><div class="tt"><b>' + (sel === today ? "오늘의 분량" : sel + "일차 분량") + '</b>'
      + "<span>" + esc(D.W.t) + " · " + ST.c2.min + "분 · " + c2DoneCount(sel) + "/" + D.tasks.length + " 했어요</span></div></div>";

    h += '<div class="tu-say"><div class="tx"><span class="en">' + esc(D.W.ph[(sel - 1) % 3].en) + '</span><span class="ko">' + esc(D.W.ph[(sel - 1) % 3].ko) + "</span></div>"
      + '<button class="tu-spk" type="button" data-tts="' + esc(D.W.ph[(sel - 1) % 3].en) + '" aria-label="발음 듣기">🔊</button></div>';

    h += '<div style="margin-top:6px">';
    for (var i = 0; i < D.tasks.length; i++) {
      var on = !!chk[String(i)];
      h += '<button class="tu-task' + (on ? " done" : "") + '" type="button" data-a="c2chk" data-v="' + sel + ":" + i + '" style="width:100%;background:none;border:0;text-align:left;font-family:inherit;cursor:pointer">'
        + '<span style="flex:0 0 18px">' + (on ? "☑️" : "☐") + "</span>"
        + '<span><em>' + esc(D.tasks[i].s) + " " + D.tasks[i].m + "분</em> · " + esc(D.tasks[i].t) + "</span></button>";
    }
    h += "</div>";
    if (sel !== today) h += '<div class="tu-row" style="margin-top:8px"><button class="tu-btn ghost mini" type="button" data-a="c2today">오늘로 돌아가기</button></div>';
    h += "</div>";

    h += '<div class="tu-card flat"><div class="tu-h"><div class="tt"><b>🗓 90일 격자</b><span>날짜를 누르면 그날 분량을 볼 수 있어요</span></div></div><div class="tu-days">';
    for (var g = 1; g <= 90; g++) {
      var nt = c2Tasks(g).tasks.length, full = c2DoneCount(g) >= nt;
      var cls = g === sel ? " cur" : (full ? " done" : "");
      h += '<button class="tu-day' + cls + '" type="button" data-a="c2day" data-v="' + g + '" aria-label="' + g + '일차">' + g + "</button>";
    }
    h += '</div><p class="tu-mini">하루라도 빠지면 그날 분량만 비워 두면 돼요. 줄무늬 없이 이어 가는 게 목표예요.</p></div>';

    h += '<div class="tu-card flat"><div class="tu-h"><div class="tt"><b>🏆 주차별 목표</b><span>13주 — 지금은 ' + (D.week + 1) + '주차예요</span></div></div>';
    for (var wk = 0; wk < TD.c2.weeks.length; wk++) {
      var Wk = TD.c2.weeks[wk];
      var now = (wk === D.week);
      h += '<div class="tu-week"><b style="' + (now ? "color:#fde68a" : "") + '">' + (wk + 1) + '주 · ' + esc(Wk.t) + (now ? " ← 지금" : "") + "</b>"
        + '<span class="g">' + esc(Wk.g) + "</span>";
      if (now) {
        for (var ph = 0; ph < Wk.ph.length; ph++) h += lineHTML({ en: Wk.ph[ph].en, ko: Wk.ph[ph].ko });
        h += '<p class="tu-mini" style="margin:2px 0 0">측정: 이번 주 문장 3개를 안 보고 말하기 · 7일 중 5일 체크면 목표 달성</p>';
      }
      h += "</div>";
    }
    return h + "</div>";
  }

  /* ============================ 3. 실전 회화 파트너 ============================ */
  function vC3(){
    return ST.c3.open ? vC3Scene() : vC3List();
  }
  function vC3List(){
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>🗣️ 실전 회화 파트너</b><span>한국식 표현과 원어민 표현을 나란히 보고 골라요</span></div></div>';
    h += '<div class="tu-lvl">';
    for (var i = 0; i < TD.c3.levels.length; i++) {
      var L = TD.c3.levels[i];
      h += '<button type="button" data-a="c3lvl" data-v="' + L.id + '" class="' + (ST.c3.lvl === L.id ? "on" : "") + '">' + esc(L.name) + "</button>";
    }
    h += "</div>";
    var lv = pick(TD.c3.levels, ST.c3.lvl);
    h += '<p class="tu-mini" style="margin:0 0 9px">' + esc(lv.note) + "</p><div class=\"tu-list\">";
    var n = 0;
    for (var s = 0; s < TD.c3.scenes.length; s++) {
      var sc = TD.c3.scenes[s];
      if (sc.level !== ST.c3.lvl) continue;
      n++;
      var best = ST.c3.best[sc.id];
      h += '<button class="tu-item' + (best ? " done" : "") + '" type="button" data-a="c3open" data-v="' + sc.id + '">'
        + '<span class="e">' + sc.where + '</span><span class="tx"><b>' + esc(sc.title) + "</b><span>" + sc.turns.length + "턴 · 최고 " + (best || 0) + "/" + (sc.turns.length * 2) + "</span></span><span class=\"st\">›</span></button>";
    }
    if (!n) h += '<p class="tu-mini">이 단계는 준비 중이에요.</p>';
    return h + "</div></div>";
  }
  function vC3Scene(){
    var sc = pick(TD.c3.scenes, ST.c3.open);
    if (!sc) { ST.c3.open = ""; return vC3List(); }
    var t = TMP.c3;
    if (t.id !== sc.id) { TMP.c3 = t = { id: sc.id, i: 0, picked: -1, score: 0 }; }
    var h = '<div style="margin-bottom:10px"><button class="tu-btn ghost mini" type="button" data-a="c3list">← 회화 목록</button></div>';
    h += '<div class="tu-card"><div class="tu-h"> <div class="tt"><b>' + sc.where + " " + esc(sc.title) + "</b><span>" + (t.i + 1) + "/" + sc.turns.length + "턴 · 지금 " + t.score + "점</span></div></div>";
    var turn = sc.turns[t.i];
    h += '<div class="tu-say"><div class="tx"><span class="en">' + esc(turn.who) + ": " + esc(turn.en) + '</span><span class="ko">' + esc(turn.ko) + "</span></div>"
      + '<button class="tu-spk" type="button" data-tts="' + esc(turn.en) + '" data-role="' + (turn.role || "female") + '" aria-label="발음 듣기">🔊</button></div>';
    h += '<p class="tu-mini" style="margin:2px 0 8px">뭐라고 답할까요?</p>';
    for (var o = 0; o < turn.opts.length; o++) {
      var op = turn.opts[o];
      var cls = "tu-opt";
      if (t.picked >= 0) {
        if (op.ok === 2) cls += " ok"; else if (o === t.picked) cls += " no"; else cls += " dim";
      }
      h += '<button class="' + cls + '" type="button" data-a="c3pick" data-v="' + o + '"' + (t.picked >= 0 ? " disabled" : "") + ">"
        + esc(op.en) + "</button>";
    }
    if (t.picked >= 0) {
      var chosen = turn.opts[t.picked];
      var best = "";
      for (var b = 0; b < turn.opts.length; b++) if (turn.opts[b].ok === 2) best = turn.opts[b];
      var fb = chosen.ok === 2 ? "good" : (chosen.ok === 1 ? "soft" : "bad");
      h += '<div class="tu-fb ' + fb + '">' + (chosen.ok === 2 ? "✅ " : (chosen.ok === 1 ? "🟡 " : "❌ ")) + esc(chosen.why);
      if (chosen.ok !== 2 && best) h += '<br>원어민 표현: <b>' + esc(best.en) + "</b>";
      h += "</div>";
      h += '<div class="tu-row">';
      h += (t.i + 1 < sc.turns.length)
        ? '<button class="tu-btn" type="button" data-a="c3next">대화 이어가기 →</button>'
        : '<button class="tu-btn gold" type="button" data-a="c3end">결과 보기</button>';
      if (chosen.ok !== 2 && best) h += '<button class="tu-btn ghost mini" type="button" data-tts="' + esc(best.en) + '" data-role="' + (turn.role || "female") + '">🔊 원어민 표현 듣기</button>';
      h += "</div>";
    }
    return h + "</div>";
  }
  function vC3End(){
    var sc = pick(TD.c3.scenes, ST.c3.open);
    var t = TMP.c3, max = sc.turns.length * 2;
    var prev = ST.c3.best[sc.id] || 0;
    if (t.score > prev) { ST.c3.best[sc.id] = t.score; save(); }
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>' + sc.where + " " + esc(sc.title) + " — 끝!" + "</b><span>" + sc.turns.length + "턴을 끝까지 이어 갔어요</span></div></div>";
    h += '<div class="tu-score"><span class="n">' + t.score + "</span><span class=\"d\">/ " + max + "점<br>최고 기록 " + Math.max(prev, t.score) + "점</span></div>";
    h += '<div class="tu-fb ' + (t.score >= max - 1 ? "good" : "soft") + '">' + (t.score >= max - 1 ? "거의 원어민 표현이에요. 이 장면은 이제 편하게 말할 수 있겠어요." : "틀린 곳의 원어민 표현을 소리 내어 두 번 따라 해 보면 다음엔 바로 나와요.") + "</div>";
    h += '<div class="tu-row"><button class="tu-btn" type="button" data-a="c3again">한 번 더</button><button class="tu-btn ghost" type="button" data-a="c3list">목록으로</button></div></div>';
    return h;
  }
  /* ============================ 4. 상황별 어휘력 확장 ============================ */
  function vC4(){
    var sit = pick(TD.c4, ST.c4.sit) || TD.c4[0];
    var t = TMP.c4;
    if (t.id !== sit.id) { TMP.c4 = t = { id: sit.id, ans: {} }; }
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>🧺 상황별 어휘력 확장</b><span>7가지 상황 — 외우고 바로 복습 퀴즈로 확인해요</span></div></div>';
    h += '<div class="tu-chips">';
    for (var i = 0; i < TD.c4.length; i++) {
      var s = TD.c4[i];
      var best = ST.c4.best[s.id];
      h += '<button class="tu-chip' + (sit.id === s.id ? " on" : "") + '" type="button" data-a="c4sit" data-v="' + s.id + '">'
        + s.emoji + " " + esc(s.name) + (best ? " ✓" : "") + "</button>";
    }
    h += "</div>";
    h += '<p class="tu-mini" style="margin:0 0 6px">' + sit.emoji + " " + esc(sit.name) + " — " + esc(sit.note) + (ST.c4.best[sit.id] ? " · 지난 최고 " + ST.c4.best[sit.id] + "/4" : "") + "</p></div>";

    h += '<div class="tu-card">';
    for (var k = 0; k < sit.items.length; k++) {
      var it = sit.items[k];
      h += '<div class="tu-say"><div class="tx"><span class="en">' + esc(it.en) + '</span><span class="ko">' + esc(it.ko) + '</span>'
        + '<span class="tip">💡 ' + esc(it.tip) + '</span>'
        + '<span class="ko" style="color:#c9f9ff;margin-top:3px">예) ' + esc(it.ex) + " — " + esc(it.exKo) + "</span></div>"
        + '<button class="tu-spk" type="button" data-tts="' + esc(it.en) + '" aria-label="발음 듣기">🔊</button></div>';
    }
    h += "</div>";

    var qs = c4Quiz(sit);
    h += '<div class="tu-card flat"><div class="tu-h"><div class="tt"><b>📝 복습 퀴즈</b><span>' + esc(sit.name) + " 4문제 — 다 풀면 점수가 저장돼요</span></div></div>";
    h += quizHTML(qs, t.ans, "c4a");
    if (answeredAll(qs, t.ans)) {
      var right = 0;
      for (var q = 0; q < qs.length; q++) if (t.ans[q] === qs[q].a) right++;
      if (!(ST.c4.best[sit.id] >= right)) { ST.c4.best[sit.id] = right; save(); }
      h += '<div class="tu-fb ' + (right === qs.length ? "good" : "soft") + '">' + right + " / " + qs.length + " — "
        + (right === qs.length ? "완벽해요! 이 상황은 이제 자신 있게 말할 수 있어요." : "틀린 표현을 소리 내어 한 번 더 들어 보면 금방 붙어요.") + "</div>";
      h += '<div class="tu-row"><button class="tu-btn ghost mini" type="button" data-a="c4again">다시 풀기</button></div>';
    }
    return h + "</div>";
  }
  function c4Quiz(sit){
    var it = sit.items, qs = [];
    for (var k = 0; k < 3; k++) {
      var a = it[k], d1 = it[(k + 1) % it.length], d2 = it[(k + 2) % it.length];
      var pos = k % 3, pool = [d1.en, d2.en], arr = [];
      for (var p = 0; p < 3; p++) arr.push(p === pos ? a.en : pool.pop());
      qs.push({ q: "‘" + a.ko + "’를 영어로?", opts: arr, a: pos, why: a.en + " — " + a.ko + ". " + a.tip });
    }
    var r = it[3], rp = 1, pool2 = [it[0].ko, it[1].ko], arr2 = [];
    for (var p2 = 0; p2 < 3; p2++) arr2.push(p2 === rp ? r.ko : pool2.pop());
    qs.push({ q: "‘" + r.en + "’의 뜻은?", opts: arr2, a: rp, why: r.en + " = " + r.ko + ". " + r.tip });
    return qs;
  }

  /* ============================ 5. 초간단 핵심 문법 ============================ */
  function vC5(){
    var g = pick(TD.c5, ST.c5.open);
    if (ST.c5.open && !g) { ST.c5.open = ""; }
    return g ? vC5Rule(g) : vC5List();
  }
  function vC5List(){
    var n = 0, i;
    for (i = 0; i < TD.c5.length; i++) if ((ST.c5.score[TD.c5[i].id] || 0) >= TD.c5[i].quiz.length) n++;
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>⚡ 초간단 핵심 문법</b><span>한국어와 비교해 한 번에 한 규칙씩 — 연습문제 해설까지</span></div></div>'
      + bar(n, TD.c5.length) + '<p class="tu-mini">한국어에 없는 개념(관사, 현재완료)부터 자주 틀리는 것(3인칭 -s, 전치사)까지 6규칙. 3문제를 다 맞히면 그 규칙 완료.</p></div>';
    h += '<div class="tu-list">';
    for (i = 0; i < TD.c5.length; i++) {
      var G = TD.c5[i], sc = ST.c5.score[G.id] || 0, ok = sc >= G.quiz.length;
      h += '<button class="tu-item' + (ok ? " done" : "") + '" type="button" data-a="c5open" data-v="' + G.id + '">'
        + '<span class="e">' + (ok ? "✅" : "⚡") + '</span><span class="tx"><b>' + esc(G.title) + "</b><span>" + G.quiz.length + "문제 · 지난 점수 " + sc + "/" + G.quiz.length + "</span></span><span class=\"st\">›</span></button>";
    }
    return h + "</div>";
  }
  function vC5Rule(G){
    var h = '<div style="margin-bottom:10px"><button class="tu-btn ghost mini" type="button" data-a="c5list">← 문법 목록</button></div>';
    h += '<div class="tu-card"><div class="tu-h"><div class="tt"><b>' + esc(G.title) + "</b><span>한국어와 비교해서 한 번만 읽어 봐요</span></div></div>";
    h += '<p class="tu-mini" style="font-size:11.5px;color:#ded5ff;margin:0 0 8px">' + esc(G.ko) + "</p>";
    h += '<div class="tu-fb soft"><b>규칙</b><br>' + esc(G.rule) + "</div>";
    h += '<div class="tu-fb bad" style="margin-bottom:6px">❌ ' + esc(G.wrong) + "</div>";
    h += '<div class="tu-fb good">✅ ' + esc(G.right) + "<br><b>왜?</b> " + esc(G.why) + "</div>";
    for (var l = 0; l < G.lines.length; l++) h += lineHTML(G.lines[l]);
    h += "</div>";

    h += '<div class="tu-card flat"><div class="tu-h"><div class="tt"><b>✍️ 연습문제</b><span>3문제 — 틀리면 왜 틀렸는지 바로 나와요</span></div></div>';
    var ans = TMP.c5.ans;
    h += quizHTML(G.quiz, ans, "c5a");
    if (answeredAll(G.quiz, ans)) {
      var right = 0;
      for (var q = 0; q < G.quiz.length; q++) if (ans[q] === G.quiz[q].a) right++;
      if (!(ST.c5.score[G.id] >= right)) { ST.c5.score[G.id] = right; save(); }
      h += '<div class="tu-fb ' + (right === G.quiz.length ? "good" : "soft") + '">' + right + " / " + G.quiz.length + " — "
        + (right === G.quiz.length ? "규칙 완료! 오늘 문장 하나를 이 규칙으로 직접 만들어 보세요." : "틀린 문제의 해설을 다시 읽고 한 번 더 풀어 봐요.") + "</div>";
      h += '<div class="tu-row"><button class="tu-btn ghost mini" type="button" data-a="c5again">다시 풀기</button></div>';
    }
    return h + "</div>";
  }

  /* ============================ 6. 원어민 모드 ============================ */
  function vC6(){
    var s = pick(TD.c6, ST.c6.open);
    if (ST.c6.open && !s) { ST.c6.open = ""; }
    return s ? vC6Story(s) : vC6List();
  }
  function vC6List(){
    var n = 0, i;
    for (i = 0; i < TD.c6.length; i++) if (ST.c6.done[TD.c6[i].id]) n++;
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>📖 원어민 모드</b><span>문법 용어 없이 — 이야기 듣고, 따라 말하고, 뜻만 확인해요</span></div></div>'
      + bar(n, TD.c6.length) + '<p class="tu-mini">아이가 말을 배우듯 짧은 이야기를 통째로 듣고 따라 말해요. 모르는 단어는 문장 안에서 익히면 돼요.</p></div>';
    h += '<div class="tu-list">';
    for (i = 0; i < TD.c6.length; i++) {
      var S = TD.c6[i], ok = !!ST.c6.done[S.id];
      h += '<button class="tu-item' + (ok ? " done" : "") + '" type="button" data-a="c6open" data-v="' + S.id + '">'
        + '<span class="e">' + S.emoji + '</span><span class="tx"><b>' + esc(S.title) + " · " + esc(S.ko) + "</b><span>" + esc(S.level) + " · " + S.lines.length + "문장</span></span><span class=\"st\">" + (ok ? "✅" : "›") + "</span></button>";
    }
    return h + "</div>";
  }
  function vC6Story(S){
    var t = TMP.c6;
    if (t.id !== S.id) { TMP.c6 = t = { id: S.id, ans: {} }; }
    var h = '<div style="margin-bottom:10px"><button class="tu-btn ghost mini" type="button" data-a="c6list">← 이야기 목록</button></div>';
    h += '<div class="tu-card"><div class="tu-h"><div class="tt"><b>' + S.emoji + " " + esc(S.title) + "</b><span>" + esc(S.ko) + " · " + esc(S.level) + "</span></div></div>";
    h += '<div class="tu-row" style="margin-bottom:9px"><button class="tu-btn" type="button" data-a="c6all">🔊 처음부터 끝까지 듣기</button>'
      + '<button class="tu-btn ghost mini" type="button" data-a="c6ko">' + (ST.c6.hideko ? "해석 보기" : "해석 가리기") + "</button></div>";
    h += '<div class="tu-story' + (ST.c6.hideko ? " hideko" : "") + '">';
    for (var i = 0; i < S.lines.length; i++) h += '<p>' + esc(S.lines[i].en) + '<span class="ko">' + esc(S.lines[i].ko) + "</span></p>";
    h += "</div>";
    h += '<div class="tu-chips" style="margin:2px 0 2px"><span class="lab">덩어리로 익히기</span>';
    for (var c = 0; c < S.chunks.length; c++) h += '<button class="tu-chip" type="button" data-tts="' + esc(S.chunks[c].en) + '">' + esc(S.chunks[c].en) + " · " + esc(S.chunks[c].ko) + "</button>";
    h += "</div>";
    h += '<p class="tu-mini">한 문장씩 소리 내어 따라 말해 보세요. 두 번 들으면 입에 붙어요.</p>';
    for (var l = 0; l < S.lines.length; l++) h += lineHTML({ en: S.lines[l].en, tip: "" });
    h += "</div>";

    h += '<div class="tu-card flat"><div class="tu-h"><div class="tt"><b>🙂 이해했는지 확인</b><span>한국어로 물어요 — 영어로 답을 고르면 돼요</span></div></div>';
    h += quizHTML(S.quiz, t.ans, "c6a");
    if (answeredAll(S.quiz, t.ans)) {
      if (allRight(S.quiz, t.ans)) {
        ST.c6.done[S.id] = 1; save();
        h += '<div class="tu-fb good">🎉 다 맞혔어요. 이 이야기를 직접 한 번 읽어 보면 더 좋아요.</div>';
        var nx = indexOf(TD.c6, S.id) + 1;
        h += '<div class="tu-row">' + (nx < TD.c6.length ? '<button class="tu-btn" type="button" data-a="c6next" data-v="' + TD.c6[nx].id + '">다음 이야기 →</button>' : '<button class="tu-btn" type="button" data-a="c6list">목록으로</button>') + "</div>";
      } else {
        h += '<div class="tu-fb bad">하나 틀렸어요. 해설을 보고 다시 들어 보면 들려요.</div>';
        h += '<div class="tu-row"><button class="tu-btn ghost" type="button" data-a="c6again">다시 풀기</button></div>';
      }
    }
    return h + "</div>";
  }

  /* ============================ 7. 완전 몰입 모드 ============================ */
  function vC7(){
    var sc = pick(TD.c7, ST.c7.open);
    if (ST.c7.open && !sc) { ST.c7.open = ""; }
    return sc ? vC7Scene(sc) : vC7List();
  }
  function vC7List(){
    var n = 0, i;
    for (i = 0; i < TD.c7.length; i++) if (ST.c7.best[TD.c7[i].id]) n++;
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>🌏 완전 몰입 모드</b><span>해외에 나간 느낌으로 — 영어로 묻고, 영어로 답해요</span></div></div>'
      + bar(n, TD.c7.length) + '<p class="tu-mini">상대방이 영어로 말을 걸면 영어 선택지 중에 골라 답해요. 막히면 한국어 힌트를 열면 돼요. 실제 동선 그대로라 다낭에서 바로 써먹을 수 있어요.</p></div>';
    h += '<div class="tu-list">';
    for (i = 0; i < TD.c7.length; i++) {
      var S = TD.c7[i], best = ST.c7.best[S.id] || 0;
      h += '<button class="tu-item' + (best ? " done" : "") + '" type="button" data-a="c7open" data-v="' + S.id + '">'
        + '<span class="e">' + S.emoji + '</span><span class="tx"><b>' + esc(S.title) + "</b><span>" + esc(S.where) + " · " + S.steps.length + "단계 · 최고 " + best + "/" + (S.steps.length * 2) + "</span></span><span class=\"st\">›</span></button>";
    }
    return h + "</div>";
  }
  function vC7Scene(S){
    var t = TMP.c7;
    if (t.id !== S.id) { TMP.c7 = t = { id: S.id, i: 0, picked: -1, score: 0, hint: false }; }
    var h = '<div style="margin-bottom:10px"><button class="tu-btn ghost mini" type="button" data-a="c7list">← 몰입 시나리오 목록</button></div>';
    h += '<div class="tu-card"><div class="tu-h"><div class="tt"><b>' + S.emoji + " " + esc(S.title) + "</b><span>" + esc(S.where) + " · " + (t.i + 1) + "/" + S.steps.length + "단계 · 지금 " + t.score + "점</span></div></div>";
    var st = S.steps[t.i];
    h += '<div class="tu-say"><div class="tx"><span class="en">' + esc(st.who) + ": " + esc(st.en) + '</span><span class="ko">' + esc(st.ko) + "</span></div>"
      + '<button class="tu-spk" type="button" data-tts="' + esc(st.en) + '" data-role="' + (st.role || "male") + '" aria-label="발음 듣기">🔊</button></div>';
    h += '<div class="tu-row" style="margin-bottom:8px"><button class="tu-btn ghost mini" type="button" data-a="c7hint">' + (t.hint ? "힌트 닫기" : "🇰🇷 한국어 힌트") + "</button></div>";
    if (t.hint) h += '<div class="tu-fb soft">' + esc(st.hint) + "</div>";
    for (var o = 0; o < st.opts.length; o++) {
      var op = st.opts[o], cls = "tu-opt";
      if (t.picked >= 0) {
        if (op.ok === 2) cls += " ok"; else if (o === t.picked) cls += " no"; else cls += " dim";
      }
      h += '<button class="' + cls + '" type="button" data-a="c7pick" data-v="' + o + '"' + (t.picked >= 0 ? " disabled" : "") + ">" + esc(op.en) + "</button>";
    }
    if (t.picked >= 0) {
      var ch = st.opts[t.picked];
      var fbc = ch.ok === 2 ? "good" : (ch.ok === 1 ? "soft" : "bad");
      var bestOp = null;
      for (var b = 0; b < st.opts.length; b++) if (st.opts[b].ok === 2) bestOp = st.opts[b];
      h += '<div class="tu-fb ' + fbc + '">' + (ch.ok === 2 ? "✅ " : (ch.ok === 1 ? "🟡 " : "❌ ")) + esc(ch.why);
      if (ch.ok !== 2 && bestOp) h += '<br>이렇게: <b>' + esc(bestOp.en) + "</b>";
      h += "</div>";
      h += '<div class="tu-row">';
      h += (t.i + 1 < S.steps.length)
        ? '<button class="tu-btn" type="button" data-a="c7next">다음 장면 →</button>'
        : '<button class="tu-btn gold" type="button" data-a="c7end">여행 마무리</button>';
      h += "</div>";
    }
    return h + "</div>";
  }
  function vC7End(S){
    var t = TMP.c7, max = S.steps.length * 2;
    var prev = ST.c7.best[S.id] || 0;
    if (t.score > prev) { ST.c7.best[S.id] = t.score; save(); }
    var h = '<div class="tu-card"><div class="tu-h"><div class="tt"><b>' + S.emoji + " " + esc(S.title) + " — 끝!" + "</b><span>" + S.steps.length + "단계를 영어로 끝까지 갔어요</span></div></div>";
    h += '<div class="tu-score"><span class="n">' + t.score + "</span><span class=\"d\">/ " + max + "점<br>최고 기록 " + Math.max(prev, t.score) + "점</span></div>";
    h += '<div class="tu-fb ' + (t.score >= max - 1 ? "good" : "soft") + '">' + (t.score >= max - 1 ? "완벽해요. 이 상황은 다낭에서 바로 통할 수 있어요." : "틀린 장면의 표현을 소리 내어 두 번 따라 해 보세요. 그게 제일 빨라요.") + "</div>";
    h += '<div class="tu-row"><button class="tu-btn" type="button" data-a="c7again">한 번 더</button><button class="tu-btn ghost" type="button" data-a="c7list">목록으로</button></div></div>';
    return h;
  }

  /* ============================ 화면 조립 ============================ */
  function bodyHTML(){
    switch (ST.corner) {
      case "c1": return vC1();
      case "c2": return vC2();
      case "c3": return TMP.c3 && TMP.c3.end ? vC3End() : vC3();
      case "c4": return vC4();
      case "c5": return vC5();
      case "c6": return vC6();
      case "c7": return TMP.c7 && TMP.c7.end ? vC7End(pick(TD.c7, ST.c7.open)) : vC7();
    }
    return vC1();
  }
  function paint(keepScroll){
    var y = 0;
    try { y = window.scrollY || window.pageYOffset || 0; } catch(e){}
    var strip = el("tuStrip");
    if (strip) strip.innerHTML = stripHTML();
    var host = el("tutorBody");
    if (host) host.innerHTML = bodyHTML();
    if (keepScroll) { try { window.scrollTo(0, y); } catch(e){} }
  }
  function openTutor(){
    paint(false);
    if (typeof window.hcShow === "function") window.hcShow("tutor");
    else {
      var scr = document.querySelectorAll(".screen");
      for (var i = 0; i < scr.length; i++) {
        if (scr[i].id === "screen-tutor") scr[i].classList.add("on"); else scr[i].classList.remove("on");
      }
    }
    try { window.scrollTo(0, 0); } catch(e){}
  }

  /* ============================ 클릭 처리 ============================ */
  function handle(act, v){
    var p, parts, q, o;
    switch (act) {
      case "corner":
        if (["c1","c2","c3","c4","c5","c6","c7"].indexOf(v) < 0) return;
        ST.corner = v;
        /* 꼬리표를 누를 때는 그 코너의 첫 화면(목록)부터 — 열어 둔 레슨은 닫는다 */
        ST.c1.open = ""; ST.c3.open = ""; ST.c5.open = ""; ST.c6.open = ""; ST.c7.open = "";
        TMP.c1 = { ans: {} }; TMP.c3 = {}; TMP.c5 = { ans: {} }; TMP.c6 = { ans: {} }; TMP.c7 = {};
        save(); paint(false); try { window.scrollTo(0, 0); } catch(e){}
        return;
      /* 1:1 */
      case "c1open": ST.c1.open = v; TMP.c1 = { ans: {} }; save(); paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      case "c1list": ST.c1.open = ""; TMP.c1 = { ans: {} }; save(); paint(false); return;
      case "c1a":
        parts = v.split(":"); q = +parts[0]; o = +parts[1];
        if (TMP.c1.ans[q] !== undefined) return;
        TMP.c1.ans[q] = o; paint(true); return;
      case "c1again": TMP.c1 = { ans: {} }; paint(true); return;
      case "c1next":
        p = indexOf(TD.c1, ST.c1.open);
        ST.c1.open = p + 1 < TD.c1.length ? TD.c1[p + 1].id : "";
        TMP.c1 = { ans: {} }; save(); paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      /* 90일 */
      case "c2min": ST.c2.min = +v; save(); paint(true); return;
      case "c2day": ST.c2.sel = +v; save(); paint(true); return;
      case "c2today": ST.c2.sel = 0; save(); paint(true); return;
      case "c2chk":
        parts = v.split(":");
        var day = parts[0], idx = parts[1];
        var rec = ST.c2.days[day] || (ST.c2.days[day] = {});
        if (rec[idx]) delete rec[idx]; else rec[idx] = 1;
        save(); paint(true); return;
      /* 회화 */
      case "c3lvl": ST.c3.lvl = v; ST.c3.open = ""; save(); paint(true); return;
      case "c3open": ST.c3.open = v; TMP.c3 = {}; save(); paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      case "c3list": ST.c3.open = ""; TMP.c3 = {}; save(); paint(false); return;
      case "c3pick":
        if (!TMP.c3 || TMP.c3.picked >= 0 || !TMP.c3.id) return;
        var scene = pick(TD.c3.scenes, TMP.c3.id);
        var turn = scene.turns[TMP.c3.i];
        TMP.c3.picked = +v; TMP.c3.score += (turn.opts[+v].ok || 0); paint(true); return;
      case "c3next":
        TMP.c3.i++; TMP.c3.picked = -1;
        try { window.scrollTo(0, 0); } catch(e){}
        paint(false); return;
      case "c3end": TMP.c3.end = true; paint(false); return;
      case "c3again": TMP.c3 = {}; paint(false); return;
      /* 어휘 */
      case "c4sit": ST.c4.sit = v; TMP.c4 = {}; save(); paint(true); return;
      case "c4a":
        parts = v.split(":"); q = +parts[0]; o = +parts[1];
        if (TMP.c4.ans[q] !== undefined) return;
        TMP.c4.ans[q] = o; paint(true); return;
      case "c4again": TMP.c4.ans = {}; paint(true); return;
      /* 문법 */
      case "c5open": ST.c5.open = v; TMP.c5 = { ans: {} }; save(); paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      case "c5list": ST.c5.open = ""; TMP.c5 = { ans: {} }; save(); paint(false); return;
      case "c5a":
        parts = v.split(":"); q = +parts[0]; o = +parts[1];
        if (TMP.c5.ans[q] !== undefined) return;
        TMP.c5.ans[q] = o; paint(true); return;
      case "c5again": TMP.c5.ans = {}; paint(true); return;
      /* 원어민 */
      case "c6open": ST.c6.open = v; TMP.c6 = {}; save(); paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      case "c6list": ST.c6.open = ""; TMP.c6 = {}; save(); paint(false); return;
      case "c6ko": ST.c6.hideko = !ST.c6.hideko; save(); paint(true); return;
      case "c6a":
        parts = v.split(":"); q = +parts[0]; o = +parts[1];
        if (TMP.c6.ans[q] !== undefined) return;
        TMP.c6.ans[q] = o; paint(true); return;
      case "c6again": TMP.c6.ans = {}; paint(true); return;
      case "c6next": ST.c6.open = v; TMP.c6 = {}; save(); paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      case "c6all": playStory(v); return;
      /* 몰입 */
      case "c7open": ST.c7.open = v; TMP.c7 = {}; save(); paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      case "c7list": ST.c7.open = ""; TMP.c7 = {}; save(); paint(false); return;
      case "c7pick":
        if (!TMP.c7 || TMP.c7.picked >= 0) return;
        var sc7 = pick(TD.c7, TMP.c7.id);
        var st7 = sc7.steps[TMP.c7.i];
        TMP.c7.picked = +v; TMP.c7.score += (st7.opts[+v].ok || 0); paint(true); return;
      case "c7hint": TMP.c7.hint = !TMP.c7.hint; paint(true); return;
      case "c7next": TMP.c7.i++; TMP.c7.picked = -1; TMP.c7.hint = false; paint(false); try { window.scrollTo(0,0); } catch(e){} return;
      case "c7end": TMP.c7.end = true; paint(false); return;
      case "c7again": TMP.c7 = {}; paint(false); return;
    }
  }

  /* 이야기 통째 듣기 — 문장 길이만큼 쉬었다가 다음 문장 */
  var storyTimer = null;
  function playStory(id){
    var S = pick(TD.c6, id || ST.c6.open);
    if (!S) return;
    if (storyTimer) { clearTimeout(storyTimer); storyTimer = null; }
    var i = 0;
    (function next(){
      if (i >= S.lines.length) { toast("끝까지 들었어요 — 한 문장씩 따라 말해 보세요"); return; }
      var txt = S.lines[i].en;
      say(txt, "female", 0.95);
      i++;
      storyTimer = setTimeout(next, Math.max(2200, Math.min(9000, txt.length * 85)));
    })();
  }

  document.addEventListener("click", function(ev){
    var t = ev.target;
    if (!t || !t.closest) return;
    var spk = t.closest("[data-tts]");
    if (spk) { say(spk.getAttribute("data-tts"), spk.getAttribute("data-role") || "female", 1); return; }
    if (t.closest("[data-tutor]")) { openTutor(); return; }
    var a = t.closest("[data-a]");
    if (!a) return;
    handle(a.getAttribute("data-a"), a.getAttribute("data-v") || "");
  });

  /* 시작 — 영어 튜터 화면이 있으면 그릴 준비를 해 둔다 */
  window.HCTutor = { open: openTutor, paint: paint };
  if (el("tutorBody")) paint(false);
})();
