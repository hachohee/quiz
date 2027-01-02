/* 똑똑핫초 — 네트워크 우선 서비스 워커 (오프라인일 때만 캐시 사용)
   v20: 영어 3채널(CNN·BBC News·6 Minute) 대본 타임스탬프를 지금 내려오는 음원 기준으로
        다시 정합(기본 0초 오프셋에서 초·중·후반 모두 0.5초 안쪽).
   v19: 대본 시트에 싱크 조절 바(-10/-1/0/+1/+10초) 추가.
   v21: 라디오 대본 각 문장 아래에 핵심 단어·숙어·표현 칩 + '💡 표현' 보기/숨기기 토글.
   v22: CNN(DAI) 음원의 '광고 길이 차이' 자동 보정 — 폰이 받은 오디오 길이와 대본 기준
        길이(audioDur)의 차이를 대본에 기록된 광고 지점(adBreaks)에 얹어 자막 시각을 맞춤.
   v18: index.html·라디오 JSON 은 HTTP 캐시(GitHub Pages 10분)까지 건너뛰고
        항상 새 파일을 받아 옵니다. 고친 코드가 폰에 바로 내려오게.
   v23: Day 12(2026-11-23) 토익 단어 7개·3초 문법 2문제·상식 '그린워싱' 반영.
   v24: 🎬 방송 4사 다큐 다시보기(KBS·MBC·SBS·EBS) 화면 추가 — 공식 유튜브 채널·영상 22편.
   v25: 시사·보도 / 교양·다큐 두 갈래 + 방송사 필터 + 최신순 · docs_episodes.json(RSS 매일 갱신) 읽기.
   v26: KBS 시사기획 창 복구 — [사사건건] 데일리 클립에 밀려 사라지던 회차를 공식 '[시사기획 창] 풀영상'
        재생목록에서 받고, KBS 시사 채널에선 [사사건건]을 빼고(9층 시사국·더 보다만), 다큐멘터리 3일을 따로 세움.
   v27: 💼뿌듯핫초(일) · 🏠행복핫초(집) · 📚똑똑핫초(공부) 3모드 통합 — 상단 전환 바 + hotcho_modes.js/.css
        + hotcho_news.json(세계·전국·강원 헤드라인) · hotcho_hub.json(카르텔워치) · hotcho_family.json(가족일정·찬우학업).
        기존 똑똑핫초 화면·퀴즈·공부방·라디오·localStorage 키는 그대로.
   v28: 앱 이름 '핫초하트' · v29: '핫초홧팅'.
   v30: 🔓 BTS 도감 '멤버 모두 열기' 버튼(잠긴 멤버만 열고 기존 기록은 보존).
        ⚙️ 내 기록 백업을 '기기 옮기기'로 확장 — tmq_*·hotcho_* 전체를 기록 코드(복사/붙여넣기)나
        JSON 한 파일로 폰↔태블릿에 그대로 옮김.
   v31: 📡 뿌듯핫초 '언론·정책 모니터' — 정책브리핑·국가데이터처·입법예고·춘천시 보도자료·강원/전국 언론을
        한 목록으로(hotcho_monitor.json, 하루 몇 번 자동 갱신). 갈래 탭 + 관심 키워드 필터 + 아이템으로 담기.
   v32: 메뉴를 전부 버튼(탭 전환)으로 — 💼 실시간 뉴스·언론·정책 모니터·카르텔워치·아이템 구상·기사작성,
        🏠 가족일정·찬우학업·냉파·백업/이동에서 고른 한 칸만 보임. 🛰 옥토 구조 이식:
        언론 모니터(일일브리핑 = 날짜별 달력·문단 요약·기타 출처·보도 흐름 막대 / 뉴스데이터 누적·추가취재 제안)
        + 정책 모니터(오늘의 변화·정책브리핑·국회·국가데이터처·정책 히스토리·실시간 소식) — hotcho_briefings.json.
   v79: 클린 모드 카드 배지 정리 — 레시피북 39개는 🥗 클린, 일반 레시피 중 클린 규칙을 통과한 것은
        ✓ 규칙 통과, 걸리는 것만 ⚠️ 클린 제외. 백미·흰쌀·쌀밥을 제외 곡물 규칙에 넣고,
        '밥'은 '성분표 확인(현미·기장밥으로)' 안내로만 알림.
   v78: 🐛 냉파 탭에 들어올 때 frEnter() 가 빠져 클린 카드·재료 찾기 목록이 비어 보이던 것을 고침
        (v77 첫 배포분은 마크업만 있고 렌더 호출이 없었음 — 캐시 이름을 v78로 올려 폰이 새 파일을 받게 함).
   v77: 🥗 행복핫초 → 냉파 탭에 '21일 클린 모드'(소마토 웰니스 큐레이션) — 유제품·달걀·글루텐·설탕·
        카페인·일반 간장(국간장만 허용)·가지과·갑각류·대두·가공육을 제외 재료로 두고, 재료·레시피에
        경고 배지를 붙임. 클린 점심 고형식 레시피 39개를 recipes.json에 clean=1 태그로 넣어
        클린 모드에서만 골라 주고(클린 아닌 요리도 보기 선택), 카테고리 10갈래·대체 재료 안내 포함.
   v33: 🍳 행복핫초 → 냉파 탭에 1,018개 레시피 매칭 내장(recipes.json + fridge_engine.js, AI·키 없이 동작)
        + 🤖 Gemini AI 추천(선택, 무료 키는 hotcho_gemini_key_v1) · 재료는 hotcho_fridge_ing_v1에 자동 저장.
   v34: 📌 뿌듯핫초 → 실시간 뉴스 맨 위에 '오늘의 뉴스 브리핑' 카드 — 그날 하루 맥락 3~4줄 +
        취재기자·시민 시선의 '생각해 볼 문제' 1~2개(hotcho_news.json daily_brief). 없으면 조용히 숨김.
   v35: 🎬 뿌듯핫초 → '내 기사' 탭 — 2014~2026년 KBS 보도 목록 474편(my_articles.json)을
        연도·분류 칩 + 제목 검색 + 다시보기 링크로. 복직 뒤 앱에서 바로 새 기사를 쌓으면
        hotcho_my_articles_v1(백업·기기 이동 포함)에 저장됨.
   v36: 💰 행복핫초 → '재정' 탭 — 📒 노션 가계부 바로가기 · 💸 이번 달 예산/오늘 지출(게이지·삭제) ·
        ⏰ 마감일 D-day(체크·추가·삭제) · 🧮 예·적금/대출/ISA·연금 계산기.
        예산·지출·마감일은 hotcho_finance_v1(이 폰에만, 기기 옮기기 코드 포함) · 잔액·계좌/카드번호·
        기프티콘 바코드는 공개 저장소라 코드에도 데이터에도 넣지 않음.
        (hotcho_modes.js·css 는 index.html 에서 ?v=40 로 부름 — 버전을 올릴 때 APP_VER·CACHE·?v= 를 함께 올린다)
   v37: 💼 뿌듯핫초 메뉴 정리 — '🛰 언론·정책 모니터'를 풀어
        📰 '뉴스 · 언론모니터'(하위 3탭: 실시간 뉴스 | 일일브리핑 | 누적·추가취재, 📌 오늘의 뉴스 브리핑은 맨 위 그대로)
        + 🏛 '정책 모니터'(누르면 바로 정책 카드: 전체·오늘의 변화·정책브리핑·국회·국가데이터처·정책 히스토리·실시간 소식)로 나눔.
        카르텔워치·아이템 구상·기사작성·내 기사, 🏠행복핫초·📚똑똑핫초 기능·데이터·localStorage 키는 그대로.
        + [추가 취재 방향] 칸이 똑똑핫초 목록 카드용 .rep(display:flex) 스타일을 물려받아 제목이 좁은 칸에
          갇히던 것을 rep-b 로 고침(v38).
   v39: 🏛 정책 모니터에 '🏔 춘천·강원' 걸러 보기 탭 추가 — 정책을 낸 기관(org)이 춘천/강원인 카드만
        (전국 정책을 강원 신문이 받아쓴 기사까지 섞이지 않게 기관 기준, v40).
   v41: ⚙️ '내 기록 백업 · 기기 옮기기(전체)'를 🏠행복핫초 안이 아니라 📚똑똑·💼뿌듯·🏠행복
        세 모드 모두의 페이지 맨 아래 한 줄(접힘) 바(#hcShared)로 — 어느 모드에 있든 같은 자리에.
        저장 키(tmq_*·hotcho_*)·기록 코드·JSON 백업/복원 로직은 그대로. 🏠 메누의 '⚙️ 백업/이동 ↓'은
        그 바를 펴고 그 자리로 스크롤. (index.html ?v=41 · APP_VER v41)
   v42: 📅 똑똑핫초 본문 상단(히어로 바로 아래)에 '주간 공부 스케줄' 카드 — 2026-11-25(수) 시작 기준
        월~일 7일을 이번 주부터 보여 주고, 날짜를 누르면 공부 완료 체크(다시 누르면 해제).
        월·목 역사 / 화·금 경제 / 수·토 시사·영어 / 일 재테크·복습 + 매일 🎧 토익 10분,
        이번 주 N/M일·진행 바·접기 펼치기·지난 주/다음 주 이동.
        저장은 hotcho_study_schedule_v1(날짜별) — hotcho_ 접두사라 기기 옮기기 코드에 자동 포함.
        (index.html ?v=42 · APP_VER v42 · hotcho_modes.js·css?v=42)
   v43: 📅 주간 스케줄의 '1강' 자리에 2개월 공부방 실제 강의 이름 — 시작일(11/25 수)부터 그 트랙의
        몇 번째 회차인지 세어 1~12강을 돌리고 12강 넘으면 '2회독 1강'. 강의 이름은 공부방 목록이 만든
        ROOM 인덱스에서 그대로 가져옴(공부방을 고치면 스케줄도 같이 바뀜), 실제 영상 제목은 그 아래 한 줄.
        체크 저장 키(hotcho_study_schedule_v1)·접기 펼치기·주 이동은 v42 그대로.
        (index.html ?v=43 · APP_VER v43 · hotcho_modes.js·css?v=43)
   v44: 📊 💰 재정 탭 맨 위 '내 가계부 그래프' 잠금 카드 — 비밀번호를 넣으면 그 자리에서
        월별 수입 vs 순수지출 막대 + 11월 지출 비중 원그래프(SVG)를 그린다.
        숫자는 finance_charts.enc.json 에 PBKDF2-SHA256(60만 회)+AES-GCM-256 으로만 있고,
        복호화는 이 폰의 WebCrypto 안에서만(서버 전송 0). 비밀번호는 코드에 없다.
        '이 폰에 기억하기'를 켜면 비밀번호가 아니라 복호화된 숫자만 hotcho_fin_charts_v1 에 남고,
        🔒 잠그기를 누르면 그 숫자도 지운다.
        (index.html ?v=45 · APP_VER v45 · hotcho_modes.js·css?v=45 — v45 는 막대 값 라벨 외곽선만)
   v46: 📺 2개월 공부방 84강 전부를 '유튜브 검색'에서 '실제 영상 직링크'(watch?v=)로 교체 — 누르면 그 강의
        영상이 바로 열립니다. 강의마다 영상 ID(vid)를 넣고, 추천 채널(ch)도 실제 영상 채널로 맞춤.
        영상 확인이 안 된 강의만 예전처럼 제목 검색 링크로 남김(2026-11-25 기준 84강 전부 확인 완료).
        (index.html ?v=46 · APP_VER v46 · hotcho_modes.js·css?v=46)
   v47: 🔄 공부방 84강을 '최근 6개월(2026-05-25~11-25) 업로드' 영상으로 전면 최신화 —
        재테크·최신트렌드·시사상식·기초경제 48강 + 토익 12강 = 60강 전부를 2026년 6~11월 영상으로 교체
        (실제 업로드 날짜를 영상 페이지에서 확인). 세계사 12강은 2026 EBS 수능 개념 류성완 강의,
        한국사는 2021년 영상 1건만 2027 수능개념으로 교체. 과목별 커리큘럼·설명 문구도 2026 하반기 기준으로 정비.
        (index.html ?v=47 · APP_VER v47 · hotcho_modes.js·css?v=47)
   v48: 📜 공부방 한국사 12강 → 최태성 [2027별수능통강] 9강(2026-02-13 업로드, 2027 수능개념)으로 재편 —
        1 선사~고대 / 2 고려 / 3 조선 / 4 개항기1 / 5 개항기2 / 6 일제강점기1 / 7 일제강점기2 / 8 현대1 / 9 현대2.
        기존 36문제를 주제에 맞는 강으로 다시 매핑하고 비어 있던 근현대 강에 10문제를 보강(한국사 46문제),
        1개월차 1~5강 · 2개월차 6~9강, 한국사 강 번호 참조(SENSE_YT·강의 퀴즈·주간 스케줄)를 1~9강에 맞춤.
        → 공부방 84강 → 81강.
        (index.html ?v=48 · APP_VER v48 · hotcho_modes.js·css?v=48)
   v49: 🐛 강의 퀴즈에서 크리티컬(3연속 정답)로 하트가 2개씩 차면, 문제를 다 풀기 전에 BTS가 포획돼
        '완료'로 기록되지 않던 문제 수정 — 강의 퀴즈는 이제 정답 1개당 하트 1개(문제 수 = 하트 수).
        한국사 1강 12문제·3강 9문제처럼 긴 강의 퀴즈도 끝까지 풀립니다.
        (index.html ?v=49 · APP_VER v49 · hotcho_modes.js·css?v=49)
   v50: 📚 Day 14(2026-11-25) 토익 단어 7개·3초 문법 1문제·상식 '피그말리온 효과' 반영
        (+ Day 13(11/24) 미반영분 단어 8개·상식 '아킬레스건' 함께 채움).
        (index.html ?v=50 · APP_VER v50 · hotcho_modes.js·css?v=50)
   v51: 📚 Day 15(2026-11-26) 토익 단어 8개(contribute·objective·adequate·recruit·clarify·
        consistent·precisely·authority)·3초 문법 2문제·상식 '도덕적 해이(Moral Hazard)' 반영.
        (index.html ?v=51 · APP_VER v51 · hotcho_modes.js·css?v=51)
   v52: 📚 Day 16(2026-11-27) 토익 단어 8개(accompany·accumulate·acquire·anticipate·competitive·
        comprehensive·eventually·incentive)·3초 문법 2문제·상식 '파레토 법칙(80:20)' 반영.
        (index.html ?v=52 · APP_VER v52 · hotcho_modes.js·css?v=52)
   v53: 📚 Day 17(2026-11-28) 토익 단어 8개(analyze·assess·demonstrate·enhance·indicate·extensive·
        considerable·dramatically)·3초 문법 2문제·상식 '확증편향(Confirmation Bias)' 반영.
        (index.html ?v=53 · APP_VER v53 · hotcho_modes.js·css?v=53)
   v54: 📚 Day 18(2026-11-29) 토익 단어 8개(accomplish·comply·confidential·coordinate·crucial·
        merchandise·allocate·gradually)·3초 문법 2문제·상식 '죄수의 딜레마(Prisoner's Dilemma)' 반영.
        (index.html ?v=54 · APP_VER v54 · hotcho_modes.js·css?v=54)
   v55: 📚 Day 19(2026-11-30) 토익 단어 8개(inquire·assemble·establish·excessive·promptly·
        transaction·warranty·relocate)·3초 문법 2문제·상식 '앵커링 효과(Anchoring Effect)' 반영 ·
        A to Z 13묶음 '🛎️ 고객·거래' 추가.
        (index.html ?v=55 · APP_VER v55 · hotcho_modes.js·css?v=55)
   v56: 📒 도파민 단어 맨 위에 '✨ 오늘의 단어' 카드 — WORDS에서 가장 큰 day(최신 회차)를 자동으로 잡아
        '오늘의 단어 (Day N)' + 발송일·단어 수로 보여 주고, 📖 훑어보기/💜 잡으러 가기가 그 회차만 봄.
        Day 10~19 카드 부제에 'Day 10'…'Day 19' 표기, 하단 안내는 'Day 1~N 전체 어휘'로 자동 계산.
        (index.html ?v=56 · APP_VER v56 · hotcho_modes.js·css?v=56)
   v57: 🚀 12/1 '새 출발' — Day 20(2026-12-01) 토익 단어 **15개**(adjust·assume·appoint·retain·proceed·
        agenda·allowance·appliance·shipment·accessible·ambiguous·durable·vacant·approximately·occasionally)·
        Part 5 1문제(must + 동사원형)·상식 '넛지(Nudge)' 반영. '오늘의 단어' 카드가 `12/1 새 출발 · 15개`로 보이고,
        💜 잡으러 가기는 오늘 15개에 **틀린 이력 단어 3~5개를 중간중간 섞어** 한 라운드(15~20문제)로 냅니다.
        단어별 틀린 횟수는 `tmq_miss_v1` 에 따로 쌓아 정답을 맞혀도 이력이 남습니다.
        (index.html ?v=57 · APP_VER v57 · hotcho_modes.js·css?v=57)
   v58: 🔥 12/1 2차 추가 세트 — Day 21 토익 단어 **15개**(adhere·boost·commute·compile·retrieve·
        merger·voucher·subsidiary·amenity·portable·moderate·abundant·ongoing·nevertheless·merely)·
        Part 5 1문제(the + [ ] + 전치사 = 명사, merger)·상식 '제로섬 게임(Zero-sum game)' 반영.
        '오늘의 단어 (Day 21)' 카드가 `12/1 추가 세트 · 15개`로 보이고, 같은 날 두 회차(Day 20·21)는
        날짜가 겹치도록 보정(EXTRA 표) — Day 1=11/12 계산으로 생기는 하루 밀림을 막습니다.
        (index.html ?v=58 · APP_VER v58 · hotcho_modes.js·css?v=58)
   v59: 🎙 영어 듣기 '남자 목소리' 수리 — Android Google TTS 음성 이름(en-us-x-tpd-local·iom·iol·
        en-gb-x-rjs·gbd = 남성, sfg·tpf·iog·fis = 여성)까지 알아보고 name뿐 아니라 voiceURI 로도
        성별을 판별합니다(이전엔 남성 정규식이 Android 음성을 못 잡아 기본 여성 음성으로 떨어졌음).
        - onvoiceschanged 에서 VOICES 를 실제로 갱신, 첫 터치 뒤 늦게 오는 음성 목록도 0.3·1.2초에 재수집.
        - Part 3 대화 Man/M 은 남자, Woman/W 는 여자로 확실히 구분(pitch: 전용 남성 음성 0.85 ·
          다른 음성 폴백 0.68 · 여성 음성뿐이면 0.62, 여자는 1.18).
        - 남성 전용 음성이 없으면 여성과 '다른' 영어 음성을 골라 음색도 갈라 둠.
        - Part 1 상황 묘사는 남자 내레이터, Part 2 질문-응답·Part 4 안내 방송은 남/여 교대로.
        - u.voice 지정을 거부하는 엔진에서도 피치만으로 읽게 applyVoice() 로 감쌈(한 줄 실패해도 다음 줄은 재생).
        - 🎙 남/녀 버튼 — 같은 문장을 Man(낮게)·Woman(높게) 나란히 들려줘 이 기기 목소리를 바로 확인.
        (index.html ?v=59 · APP_VER v59 · hotcho_modes.js·css?v=59)
   v60: 🎙 LC 실제 남녀 원어민 MP3 — 안드로이드 Web Speech 가 모든 음성을 한 여성 목소리로만
        내던 문제를 근본 해결. edge_tts 로 미리 만든 audio/lc/*.mp3 (남 en-US-GuyNeural ·
        여 en-US-JennyNeural, 91개 2.0MB)를 new Audio() 로 재생.
        - Part 3 대화는 대사별 MP3 를 onended + 250ms 간격으로 이어 재생, 다시 듣기·다음 문제·
          화면 이동·앱 전환 시 stopLcAudio() 로 즉시 멈춤.
        - 속도 버튼(0.85/1/1.15x)은 audio.playbackRate 로 적용, 🎙 남/녀 버튼은
          test_male.mp3 → test_female.mp3 를 순서대로.
        - MP3 가 없거나 네트워크가 막힌 경우에만 speechSynthesis 로 폴백.
        - 파일 이름은 문장 해시({m|f}_{djb2}.mp3) — 문제 순서가 바뀌어도 같은 파일.
          다시 만들려면 python3 scripts/gen_lc_audio.py (--force 전부 재생성).
        (index.html ?v=60 · APP_VER v60 · hotcho_modes.js·css?v=60)
   v61: 🙏 감사일기 — 🏠 행복핫초 메뉴에 '감사일기' 추가. 하루 세 줄을 적고 [오늘 감사 저장].
        - 이 폰(localStorage hotcho_gratitude_v1)에 먼저 100% 저장하고, Supabase
          hotcho_gratitude(entry_date·items·updated_at)에 upsert. 서버·인터넷이 없어도 저장은 그대로.
        - 상단 배지: ☁️ 노션 연동 완료 / ☁️ 노션 연동 대기 / 📱 기기 저장.
        - 밤 11:50 노션 1분 일지가 scripts/fetch_gratitude.py 로 오늘 감사일기를 함께 적음.
        - supabase_gratitude.sql 한 번 실행하면 서버 연동 시작.
        (index.html ?v=61 · APP_VER v61 · hotcho_modes.js·css?v=61)
   v62: 🙏 감사일기 맨 위 고정 — 초희 요청(12/2): 🏠 행복핫초 메뉴에서 🙏 감사일기를
        가족일정·찬우학업·재정·냉파 2x2 그리드 위 전체 폭 배너로 올림(누르면 바로 감사일기).
        - 기능·Supabase(hotcho_gratitude)·localStorage(hotcho_gratitude_v1)는 v61 그대로.
        (index.html ?v=62 · APP_VER v62 · hotcho_modes.js·css?v=62)
   v63: 📺 2개월 공부방 시사상식 3강 교체 — 한국어 자막도 없는 UN Climate Change 스페인어
        영상(COP31: ¿Qué está en juego...?) 대신 YTN 한국어 보도(2026.11.28)로. 공부방 81강
        전수 점검에서 해외·외국어 채널은 이 1건뿐이었고 나머지는 그대로.
        (index.html ?v=63 · APP_VER v63 · hotcho_modes.js·css?v=63)
   v64: 🎙 BTS 잡기 — 7인 목소리 탑재. 정답이면 그 멤버의 응원 한 마디, 오답이면 격려 한 마디,
        하트를 다 채워 포획하면 포획 인사. 도감에서 잡은 멤버 사진을 누르면 목소리로 인사.
        - audio/bts/{id}_{cheer1|cheer2|oops|catch}.mp3 28개(544KB) — 앱이 직접 받아 재생.
          ⚠️ 실제 방송 육성을 뜯은 파일이 아니라 멤버별로 음색·높낮이·속도를 달리한 합성 음성.
          같은 이름으로 진짜 클립을 넣으면 그 파일을 그대로 재생(코드 수정 필요 없음).
        - 파일을 못 받으면(오프라인·미배포) 기기 한국어 음성으로 같은 대사를 높낮이만 바꿔 읽음.
        - 🔊 소리 토글 그대로 연동(끄면 멤버 목소리·효과음 모두 멈춤), 배틀 화면 오른쪽 위에 작은 🔊 토글 추가
          (홈·배틀 두 버튼이 같은 tmq_sound_v1 값을 씀), 배틀 시작 때 4마디 미리 받기.
        (index.html ?v=64 · APP_VER v64 · hotcho_modes.js·css?v=64)
   v65: 🎙 BTS 잡기 28개 클립을 **실제 멤버 육성**으로 교체 — 합성 TTS 폐기.
        - 포획 인사 7개는 2021-05-21 'Butter' 기자간담회 자기소개(「안녕하세요, 방탄소년단 ○○입니다」),
          응원·격려 21개는 VLIVE 생방송에서 멤버 단독 육성 구간을 0.7~3.9초로 잘라 썼음.
        - 볼륨은 loudnorm -16 LUFS로 통일, 조용한 구간이 살아 있는(음악·잡음 없는) 구간만 골랐음.
        - 클립별 출처 영상·시각은 audio/bts/manifest.json에 기록.
        - 정답 때 화면 대사와 재생 클립이 어긋나지 않게 인덱스를 한 번만 뽑아 같이 씀.
        (index.html ?v=65 · APP_VER v65 · hotcho_modes.js·css?v=65)
   v66: 🎙 v65 '다 딴 목소리' 지적 → **기자간담회·단체 영상 전부 제거, 100% 단독 VLIVE/단독 방송만** 사용.
        - 25개 클립을 멤버 단독 생방송에서 새로 뽑음(26~28개 중 진의 응원·오답 3개는 v65 그대로 유지).
          · RM 2019.12.14 'It's been forever' · 진 2019.05.12 '진~!' · 슈가 2022.03.01 · 제이홉 2019.09.27 'j-hope! 2'
          · 지민 2019.08.12 'Smiling' · 뷔 2020.12.30 'V DAY' · 정국 2019.04.14 '감사합니다앙!'
        - 클립마다 그 시점 비디오 프레임을 뽑아 **멤버 혼자 나와 말하는 장면**인지 눈으로 확인함.
        - 실사용 음원은 720p(64kbps AAC) 구간에서 잘라 loudnorm -16 LUFS · 44.1kHz 모노 128kbps.
        - 폰이 v64 AI 음성·v65 옛 클립을 캐시에서 재생하지 않도록 mp3 주소에 ?v=66 추가.
        (index.html ?v=66 · APP_VER v66 · hotcho_modes.js·css?v=66)
   v67: 🎙 v66 실제 육성 중 **상황에 안 맞는 문장 11자리**를 덜어 냄 (“딸기 케이크입니다”·“어제 너무 재밌었어요”·
        “하루 만에 잃어버려서”·“그래서 큰일이에요”·“다시 왔네요”·“너무 감사합니다” 등).
        - 살린 육성 17자리: RM 응원 2·인사 / 진 응원 2·오답·인사 / 슈가 응원 2·오답·인사 /
          제이홉 오답 / 지민 인사 / 뷔 인사 / 정국 응원 1·오답·인사.
        - 나머지 11자리(rm_oops · jhope catch/cheer1/cheer2 · jimin cheer1/cheer2/oops ·
          v cheer1/cheer2/oops · jungkook_cheer2)는 **아무 소리도 내지 않는 무음**. 억지 효과음도 넣지 않음.
          화면 말풍선에는 그 멤버에 어울리는 응원·오답 문구(“정답! 최고야 💜”·“조금만 더 힘내자!”)만 뜸.
        - 무음 자리는 mp3를 미리 받지 않게 preload 에서 제외. 도감에서 무음 멤버를 누르면
          목소리 대신 그 멤버의 인사 문구를 토스트로 보여 줌.
        (index.html ?v=67 · APP_VER v67 · hotcho_modes.js·css?v=67)
   v68: 🎙 v67 무음 11자리 폐기 — **있는 육성으로 전 슬롯 돌려막기** (초희 님 “효과음 말고 있는 소리로 돌려막자”).
        - 같은 날 초희 님이 7명 모음 mp3를 직접 들어 보고 최종 판정: **본인 육성 22개 유지 + 6자리만 돌려막기**.
          · 유지: 진·슈가·제이홉·정국 4개 전부, RM 응원 2·인사, 지민 인사·오답, 뷔 인사, 정국 4개
          · 대체: rm_oops · jimin_cheer1·jimin_cheer2 · v_cheer1·v_cheer2 · v_oops
        - 대체 자리는 합격한 멤버들의 실제 육성 풀에서 무작위 — cheer 풀 10개, oops 풀 4개.
        - 화자가 바뀌는 자리는 화면 말풍선을 **실제 재생되는 멤버 이름·대사**로 표시(예: 「슈가: 파이팅 하세요!」).
        - 모든 28자리에서 소리가 남. BTS_MUTE·무음 분기 삭제. mp3 주소 ?v=68 로 갱신(예전 캐시 차단).
        (index.html ?v=68 · APP_VER v68 · hotcho_modes.js·css?v=68)
   v69: 🎙 v68에서 돌려막던 **6자리를 각 멤버 본인 단독 육성으로 새로 뽑아 28/28 본인 목소리**로 복원.
        · rm_oops 「아, 이거 어떡해요」 — 2019.12.14 VLIVE RM 'It's been forever' 단독
        · jimin_cheer1 「와! 말도 안 돼!」 — 2023.03.28 JIMIN WEVERSE LIVE 단독
        · jimin_cheer2 「축하해!」 — 2019.08.12 VLIVE JIMIN 'Smiling' 단독
        · v_cheer1 「좋다 좋다 좋다」 / v_cheer2 「아 좋네」 — 2022.07.09 [BTS VLOG] V DRIVE VLOG 단독
        · v_oops 「더 잘할게요」 — 2020.12.30 VLIVE TAEHYUNG 'V DAY' 단독
        - 돌려막기 풀(BTS_CHEER_POOL·BTS_OOPS_POOL) 삭제, 슬롯마다 본인 클립 하나씩.
        - 클립마다 추출 시점 프레임을 열어 멤버 혼자 말하는 장면인지 확인, 잘라낸 mp3를 다시 받아써서 대사 일치 확인.
        - mp3 주소 ?v=69 로 갱신(예전 캐시 차단).
        (index.html ?v=69 · APP_VER v69 · hotcho_modes.js·css?v=69)
   v70: 🎙 진 포획 인사 교체 — jin_catch 「방탄소년단 진입니다!」 → 「아미야 오빠가 간다아~」.
        · 초희 님이 보내 준 영상(진 단독) 5.65~8.42초 구간을 잘라 2.75초 클립으로 교체
        · two-pass loudnorm -16 LUFS · 44.1kHz 모노 128kbps · 잘라낸 mp3 재인식으로 대사 확인
        - 나머지 27자리는 v69 그대로. mp3 주소 ?v=70 으로 갱신(예전 캐시 차단).
        (index.html ?v=70 · APP_VER v70 · hotcho_modes.js·css?v=70)
   v71: 📚 Day 23 (2026-12-03 목) 새 단어 15개 + Part 5 2문제 + 상식 '승자의 저주' 반영.
        · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=71 · APP_VER v71 · hotcho_modes.js·css?v=71)
   v72: 🔧 🏛 정책 모니터 「🏔 춘천·강원」 필터 버그 수정.
        · 기존엔 기관명(org)에 '춘천·강원'이 든 카드만 남겨, 기관이 중앙부처·국회인 12/2·12/3 강원 카드가 통째로 빠짐
        · 기관명·제목·원문 사실(summary)에 강원 18개 시·군까지 검사하도록 확대(춘천·강원·원주·강릉·속초·동해·태백·삼척·홍천·횡성·영월·평창·정선·철원·화천·양구·인제·고성·양양)
        · analysis·reporting 은 '강원 연결 아이디어'라 거의 모든 카드에 지명이 나와(90건 중 87건) 판정에서 제외
        (index.html ?v=72 · APP_VER v72 · hotcho_modes.js·css?v=72)
   v73: 🛡️ 전체 점검 — 데이터 중복 정리 + 화면 다듬기(2026-12-04).
        · 일일브리핑에 이틀 연속 다시 실리던 같은 기사 카드 16건 정리(뒤 날짜 카드 삭제, 앞 카드 유지)
          예: 지방소멸대응기금 7,500억·지방교육재정교부금·춘천시 보도자료 5건·국가데이터처 3건
        · 모두의카드 카드의 원문 주소를 실제 기사(11/27 정책브리핑)로 바로잡음
        · 🔁 누적·추가취재 목록을 40건까지만 그리게 함(폰에서 436건 한 번에 그리던 부담 제거)
        · 📊 실력 리포트 조언의 '3개만 다시 잡으면'을 실제 오답 수로 표시
        · scripts/daily_health_check.py 추가 — 매일 아침 데이터·코드·자산·버전을 자동 점검
        (index.html ?v=73 · APP_VER v73 · hotcho_modes.js·css?v=73)
   v74: 📚 Day 24 (2026-12-04) 새 단어 15개 + 상식 '풍선효과' + 📡 18:00 언론·정책 모니터 갱신.
        · (이때 APP_VER·css 만 v74 로 올라가고 sw.js CACHE·js ?v 가 v73 에 남아 있던 것을 v75 에서 함께 맞춤)
   v75: 🛡️ 매일 점검(2026-12-05) — 중복 카드 3건 정리 + 캐시 버전 동기화.
        · 일일브리핑 12/05 카드에 다시 실린 같은 기사 3건 삭제(앞 날짜 카드 유지)
          예: 미래대응기금 시행령 입법예고(12/03 유지) · 강원 국비 11조(12/04 유지) · 가계금융복지조사(12/04 유지)
        · sw.js CACHE · index.html APP_VER · hotcho_modes.js·css?v= 를 모두 v75 로 맞춤
        (index.html ?v=75 · APP_VER v75 · hotcho_modes.js·css?v=75)
   v76: 📚 Day 25 (2026-12-05 트) 새 단어 15개 + Part 5 2문제 + 상식 '코브라 효과' 반영.
        · rectify stipulate commence attain devise / liaison remuneration proficiency disposal settlement / intact imminent impartial / solely consequently
        · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=79 · APP_VER v79 · hotcho_modes.js·css?v=79)
   v77~v79: 🥗 행복핫초 냉파 21일 클린 모드 · 클린 카드 배지 구분 · 캐시 버전 동기화.
   v80: 📚 Day 26 (2026-12-06 일) 새 단어 15개 + Part 5 2문제 + 상식 '밴드왜건 효과' 반영.
        · facilitate prioritize incorporate oversee uphold / compliance consultant outcome oversight threshold / genuine robust sustainable / reportedly ultimately
        · STAGE_DEFS.words 에 {n:20, Day 26} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=80 · APP_VER v80 · hotcho_modes.js·css?v=80)
   v81: 🥗 행복핫초 「클린 하루일정표」 탭 추가 (2026-12-06).
        · 하루 리듬(기상 공복 → 아침 액상 → 낮 수분 → 점심 고형식 → 식후 산책·요가 → 저녁 액상) 타임테이블
        · 점심 접시 구성(채소 ½·단백질 ¼·통곡물 ¼ + 착한 오일) + 🍳 냉파 탭(클린 모드) 바로가기 버튼
        · 12시간 공복 도우미 — 저녁 완료 시각을 넣으면 다음 날 첫 끼 가능 시각 계산(이 폰 저장)
        · 06장 데일리 체크리스트 6가지(날짜별 저장) · 3단계 로드맵 · 허용/제외 식품·안심 양념 상자 요약
        (index.html ?v=81 · APP_VER v81 · hotcho_modes.js·css?v=81)
   v82: 📚 Day 27 (2026-12-07 월) 새 단어 15개 + Part 5 2문제 + 상식 '네트워크 효과' 반영.
        · abide offset reinforce consult deteriorate / initiative reputation retention workload counterpart / tangible subsequent mutual / readily notably
        · STAGE_DEFS.words 에 {n:21, Day 27} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=82 · APP_VER v82 · hotcho_modes.js·css?v=82)
   v83: 🌿 행복핫초 「🥗 클린 하루」 안에 '21일 소마토·아로마 케어 일지' 추가 (2026-12-07).
        · 클린 탭을 두 칸으로 — 🌿 케어 일지(매일 쓰는 칸) / 🥗 하루일정표(참고용, v81 그대로)
        · 21칸 도장판(7칸 × 3주 — 🌿 다 채운 날 / 일부 / 오늘 / 남은 날) + Day 1~21 · 오늘 10개 진행 막대
        · 아로마 롤온 3회(아침 귀 뒤·목 뒤 / 낮 손목·명치 / 밤 발바닥·복부) — 편백·네롤리·베티버 5% 블렌딩
        · 몸·호흡 4가지(브릿지·고양이-소 척추 롤링·기립성 저혈압 예방·4초/6초 호흡) + 하루 루틴 3가지
        · 오늘의 몸 감각 한 줄 메모 + 최근 7일 · 시작일 바꾸기 (모두 이 폰 hotcho_clean_v1 · 백업에 포함)
        (index.html ?v=83 · APP_VER v83 · hotcho_modes.js·css?v=83)
   v84: 🍽️ 행복핫초 「🥗 클린 하루」 맨 위에 '오늘의 추천 식단'(아침·점심·저녁) 추가 (2026-12-07).
        · 시작일 기본값을 '처음 연 날' → 2026-12-10(목) 준비기 1일차로, 시작 전엔 '12/10(목) 시작 · D-3' 안내
        · 12/7~9 워밍업(고형식 3끼) → 12/10~12 준비기 3일 → 12/13~1/2 클렌즈 21일(아침·저녁 액상,
          점심 고형식 21접시 순환) → 1/3~1/7 재도입(하루 한 가지 테스트)까지 날짜별 메뉴
        · 12/15만 점심 액상 · 저녁 고형식(약속)으로 순서 바꿔 안내
        · 끼니별 체크(날짜별 저장) · 🔄 다른 메뉴 · 내일 식단 미리보기 (모두 hotcho_clean_v1 · 백업 포함)
        (index.html ?v=84 · APP_VER v84 · hotcho_modes.js·css?v=84)
   v85: 📚 Day 28 (2026-12-08 화) 새 단어 15개 + Part 5 1문제 + 상식 '깨진 유리창 이론' 반영.
        · alleviate fluctuate deprive exempt deploy / morale alliance controversy recession credentials / vulnerable preliminary transparent / increasingly respectively
        · 화요일은 가볍게 Part 5 1문제(plans to + deploy) · STAGE_DEFS.words 에 {n:22, Day 28} 카드 추가
        · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=85 · APP_VER v85 · hotcho_modes.js·css?v=85)
   v86: 📚 Day 29 (2026-12-09 수) 새 단어 15개 + Part 5 2문제 + 상식 '파킨슨 법칙' 반영.
        · diversify restore convert replenish outsource / premise portfolio venture bulletin deposit / versatile diligent rigorous / shortly primarily
        · STAGE_DEFS.words 에 {n:23, Day 29} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=86 · APP_VER v86 · hotcho_modes.js·css?v=86)
   v87: 🥗 12/10(목) 점심 쿠우쿠우 예외로 클린 일정 조정 (2026-12-09 결정).
        · 12/10(목) = '쿠우쿠우 예외 · 워밍업 마무리' — 아침(현미밥·구운 김·시금치 나물)·저녁(고구마·
          야채 스틱·후무스)은 클린식, 점심만 자유식(구운 생선·샐러드·과일 위주) · 이 날은 다른 메뉴 없음
        · 준비기를 12/11(금)~12(토) 2일로 — 12/11 연어 구이 아보카도 덮밥, 12/12 닭가슴살 알배추 쌈 샐러드
        · 클렌즈 21일(12/13~1/2) · 재도입(1/3~1/7)은 그대로
        · 케어 일지 기본 시작일 12/10 → 12/11(준비기 1일차), 12/10으로 박힌 기본값은 12/11로 한 번만 옮김
        (index.html ?v=87 · APP_VER v87 · hotcho_modes.js·css?v=87)
   v88: 🛡️ 💰 재정 → 📊 내 가계부 그래프 카드에 '③ 내 보험 8건' 추가 (2026-12-09 확정).
        · 보험 8건 월 795,223원 요약(종신 2건 477,075 = 60% · 보장성 5건 218,148 · 연금저축 1건 100,000)
        · 8건 목록(구분·월 보험료·유지/2033 인출 배지) + 종신 2건 비교 카드
          — ABL 변액종신(월 134,675 · 환급률 79.52%) = 완납 후 계속 유지
          — DB 백년친구(월 342,400 · 환급률 41.47%) = 2030-08 완납 → 3년 거치 → 2033-08 전액 해지·현금화
        · 금액은 새 코드가 아니라 finance_charts.enc.json 암호문 안(payload.ins)에만 있음 — 같은 4자리로 열림
        · 예전에 저장된 그래프 숫자(localStorage, v1)는 보험 항목이 없어 자동으로 버리고 다시 풀게 함
        (index.html ?v=88 · APP_VER v88 · hotcho_modes.js·css?v=88)
   v133: 🌸 뿌듯핫초 맨 위에 '봄빛 복직 캘린더' 카드 (초희 요청 12/28 "그 봄빛 복직 캘린더를 뿌듯핫초 상단에 넣어줘. 그 안에 국가데이터처 일정도 넣자").
        · 밝은 봄 파스텔 종이 달력 — 접기/펼치기(기본 펼침) · 보기 전환 [🌸 복직 리듬 1~3월 | 📊 국가데이터처 1~12월]
        · 복직 리듬: 2027 1~3월 월 버튼·달력·날짜 클릭 상세·🌷 기분 좋음 도장(localStorage)·준혁 메모
        · 📊 국가데이터처 2027년 연간 보도계획 196건(원자료 mods.go.kr/ansk/file/schedule_year_2027.xlsx, 1~12월 월 이동·월 버튼·⭐ 주요만 필터)
          날짜 칸에 발표 건수 배지, 날짜 클릭 시 그날 발표 목록(시간·보도자료명·담당과), '이 달 일정 펼쳐보기' 목록
          복직 리듬 달력에도 그날 국가데이터처 발표를 함께 표시
        · 공개 화면(GitHub Pages)이라 실명·직장명은 빼고 '아이 캠프'·'가족 귀국'·'첫 출근'·'4000일 기념일' 같은 일반 표현만 사용
        · 상태 저장 hotcho_spc_v1 · 도장 hotcho_spc_stamp_v1 (이 폰, 백업·기기 옮기기에 포함)
        (index.html ?v=133 · APP_VER v133 · hotcho_modes.js·css?v=133)
   v134: 🌸 봄빛 복직 캘린더 확정 일정 반영 (초희 12/28 "3월 22일 월 출근할래").
        · 2/8 귀국 → 2/9~21 숨 고르기·설·생활 리듬 회복(2/17 4000일 유지)
        · 2/22 행정상 복직일 · 연차 19일 소진 시작(2/22~26 5일 + 3/2~5 4일 + 3/8~12 5일 + 3/15~19 5일, 남은 1일은 3월 말 비상용)
        · 3/1 삼일절 휴일(연차 차감 X) · 3/2 아이 2학년 개학 & 새 학기 적응(공개 화면은 '아이' 표기)
        · 3/15 아이템 제목만 슬쩍 고르기(후보 3개) · 3/19 연차 19일 소진 완료
        · 3/22(월) 설레는 첫 출근 · 3/22~26 첫 출근 적응 주간(3/25 임금근로자 부채·3/30 GRDP 참고)
        (index.html ?v=134 · APP_VER v134 · hotcho_modes.js·css?v=134)
   v135: 🏠 행복핫초 가족일정 최신 캘린더 동기화(12/29 03:11) + 💰 마감일 기본 목록 정리.
        · 오늘의 주제 Day 39 · 12/28 루브르 보강은 1/6 16:20 으로 옮겨진 것 반영, 12/30 일기 마감·에리카셰이 레벨테스트,
          1/6 루브르 보강, 1/8 다낭 출국, 1/10~2/6 다낭 에이원캠프(종일)·1/11~1/12 캠프 수업 신규 반영.
        · 12/26 엘베 상자 수거(D+3)·12/28 남편휴가(D+1)는 회색 유지 · 12/30 치과(민감)는 공개 JSON 에서 제외(숨김 1건).
        · 💰 마감일 기본 목록에서 12/24 이마트 상품권이 D+5가 되어 뺐다 — 남은 기본 마감일 7건 그대로.
        (index.html ?v=135 · APP_VER v135 · hotcho_modes.js·css?v=135)
   v136: 🏠 행복핫초 가족일정 최신 캘린더 동기화(12/30 03:11).
        · 오늘의 주제 Day 40 · 12/29 형사과장님 새해 인사(D+1 회색) 반영,
          1/6 맘스북 무료출판 쿠폰 사용 체크(10:00)·1/8 공항버스(춘천→인천공항T1 12:50) 신규 반영.
        · 12/26 엘베 상자 수거(D+4) 자동 삭제 · 1/11~1/12 에이원캠프 수업(캘린더 중복 정리분) 반영해 뺐다.
          민감 일정 1건은 공개 JSON 에서 제외(숨김 1건). 마감일 기본 목록은 변동 없음.
        (index.html ?v=136 · APP_VER v136 · hotcho_modes.js·css?v=136)
   v137: 🏠 행복핫초 가족일정 최신 캘린더 동기화(1/1 03:08).
        · 오늘의 주제 Day 42(처용과 역신 · 이육사 · 투자는 왜 필요할까 · Step 31).
        · 12/28 남편휴가(D+4) 자동 삭제 · 12/29~12/30 일정은 회색(D+1~D+3) 유지.
        · 민감 일정 5건은 공개 JSON 에서 제외(숨김 5건). 마감일 기본 목록은 변동 없음.
        (index.html ?v=137 · APP_VER v137 · hotcho_modes.js·css?v=137)
   v138: 🏠 행복핫초 가족일정 최신 캘린더 동기화(1/2 03:11).
        · 오늘의 주제 Day 43(경문왕과 당나귀 귀 · 김필순과 북제 진료소 · 생선 눈알과 눈싸움 · Step 31).
        · 12/29 박재삼 형사과장님 새해 인사(D+4) 자동 삭제 · 12/30~1/1 일정은 회색(D+1~D+3) 유지.
        · 민감 일정 5건은 공개 JSON 에서 제외(숨김 5건). 마감일 기본 목록은 변동 없음.
        (index.html ?v=138 · APP_VER v138 · hotcho_modes.js·css?v=138)
   v139: 🥗 행복핫초 클린 식단 시즌2 일정 반영 (2027-01-02 밤 초희 확정 — 2/17 4000일·2/21 생일 지나고 시작).
        · 시즌2: 장보기·준비일 2/20(토) → 클렌즈 21일 2/22(월)~3/14(일) → 재도입 4일 3/15(월)~3/18(목) 완주.
        · 🗓 '클린 시즌 일정' 카드 신설(클린 탭 하루일정표 맨 위) + 히어로·케어 일지에 지금 시즌 줄.
        · 오늘의 추천 식단: 1/8~2/19 '시즌2 준비 전' → 2/20 준비일 → 2/22~3/14 클렌즈 1~21일차 → 3/15~3/18 재도입 1~4일차 → 3/19~ '시즌2 마침'.
        · 케어 일지 21일 창: 1/7까지 시즌1(12/12~) → 1/8부터 시즌2(2/22~3/14)로 자동. 시즌1 체크·메모 기록은 그대로 보관.
        · 시즌1(12/14~1/3 클렌즈 · 1/4~1/7 재도입)은 이력으로 표시 — 기록·날짜 로직 변동 없음.
        (index.html ?v=139 · APP_VER v139 · hotcho_modes.js·css?v=139)
   v132: 🤖 AI협업 탭을 발주 중심으로 개편 (초희 요청 12/28 "발주넣을걸 중심으로 토글로, 삭제도 가능하게").
        · 기본 화면 = 위에 새 발주·한마디 작성 칸, 아래에 내가 넣은 발주/한마디 건별 아코디언 토글 카드
          (상태 배지 대기/진행중/완료 · 1~2줄 요약 · 시각 · N명 답변 · 🗑 삭제 버튼)
        · 가장 최근의 진행 중(또는 최신) 발주 1건만 기본 펼침, 나머지는 접힘 — 연 토글은 5초 폴링 뒤에도 유지
        · 토글 안에는 그 발주에 딸린 AI 4인방(Dots·Claude·Muse·비서 준혁) 답변 말풍선
        · 발주에 묶이지 않는 시스템 안내·초기 고정 토론 대화록(hotcho_ai.json)은 맨 아래 '초기/기타 기록' 토글 1개로
        · 삭제는 확인(confirm) 뒤 Supabase ai_collab_events 에서 해당 발주·한마디와 답변 행을 실제 DELETE(anon 권한 확인함)
        · 📋 기획안 · ✅ 이행 보드 서브뷰는 그대로
        (index.html ?v=132 · APP_VER v132 · hotcho_modes.js·css?v=132)
   v129: 🎟️ 💰 마감일 기본 목록에 컴포즈커피 스탬프 쿠폰 1,800원 2장(① 2027-01-05 · ② 2027-01-20 만료) 추가.
        · 이미 켜 둔 폰에도 composeCouponSeeded 플래그로 한 번만 자동 추가(같은 날짜·이름의 마감일이 이미 있으면 건너뜀).
          만료일이 지난 쿠폰은 넣지 않음.
        · 쿠폰번호·바코드는 넣지 않음(날짜와 이름만).
        (index.html ?v=129 · APP_VER v129 · hotcho_modes.js·css?v=129)
   v128: 🎟️ 💰 마감일 D-day 에서 CU 5천원 할인권(2026-12-30 만료 · 롯데카드 6,000원 이상 결제)을 사용 완료로 정리.
        · 초희가 12/27 사용 완료 → 기본 목록(FIN_SEED_DDAY)에서 빼고, v123 의 자동 추가 블록(cu1230Seeded)도 없앰.
          새로 여는 폰에는 다시 들어가지 않음.
        · 이미 켜 둔 폰: 남아 있는 그 항목을 cu1230Done 플래그로 한 번만 '완료'(done)로 표시 —
          '이번 주 N건' 알림과 D-day 배지에서 빠지고 목록 맨 끝에 '완료'로만 남음(이미 체크·삭제한 항목은 그대로).
        · 날짜(2026-12-30)와 'CU 5천원 할인권' 이름이 둘 다 맞는 항목만 처리 · 바코드·쿠폰번호는 넣지 않음.
        (index.html ?v=128 · APP_VER v128 · hotcho_modes.js·css?v=128)
   v127: 🤖 🏠 행복핫초에 '🤖 나만의 AI 프롬프트' 코너 추가 — 눌러서 복사해 비서에게 바로 시키는 문장 17개.
        · 메뉴 맨 끝 '🤖 AI 프롬프트' 버튼 → 카드 누르면 클립보드에 통째로 복사 + '복사됨!' 토스트/카드 표시.
        · 갈래 필터 4종: 🎒 초1 학습·독서·일기(6) · 🏠 살림·식단·장보기(4) · 📝 글쓰기·기사·콘텐츠(4) · 💰 돈·일정·미루기 방지(3) · 고른 갈래는 이 폰(hotcho_ui_v1)에 기억.
        · 공개 저장소라 이름·학교·주소 같은 개인정보 없이 '초1'·'아이'·'비서' 같은 일반 표현만 사용. 새 저장 키·외부 요청 없음.
        (index.html ?v=127 · APP_VER v127 · hotcho_modes.js·css?v=127)
   v126: 📚 💰 마감일 기본 목록에 맘스북 무료출판 쿠폰 4장 추가(각 4.5만원 상당 · ① 2027-02-05 연장함 · ② 2027-04-15 · ③ 2027-07-25 · ④ 2027-11-18 만료).
        · 이미 켜 둔 폰에도 mamsbookSeeded 플래그로 한 번만 자동 추가(같은 날짜 마감일이 이미 있으면 건너뜀).
          만료일이 지난 쿠폰은 넣지 않음.
        · 쿠폰번호·코드는 넣지 않음(날짜와 이름만).
        (index.html ?v=126 · APP_VER v126 · hotcho_modes.js·css?v=126)
   v125: 🎟️ 💰 마감일 기본 목록에 신세계상품권 5천원(2027-02-25 만료 · 청정하남 독자퀴즈 · 신세계백화점/이마트 상품권 교환 KIOSK) 추가.
        · 이미 켜 둔 폰에도 ssg0225Seeded 플래그로 한 번만 자동 추가(2027-02-25 같은 날짜 마감일이 이미 있으면 건너뜀).
          2027-02-26이 지난 뒤 처음 열면 만료된 쿠폰이라 넣지 않음.
        · 쿠폰번호·바코드는 넣지 않음(날짜와 이름만).
        (index.html ?v=125 · APP_VER v125 · hotcho_modes.js·css?v=125)
   v124: 🏠 행복핫초 가족일정 최신 캘린더 동기화(12/27 03:04) — 12/23 일정 3건은 D+4가 되어 자동 제외
        (12/24 뚜레한우·12/26 엘베 상자 수거는 D+1~D+3 회색 유지), 오늘의 주제 Day 37.
        · 💰 마감일 기본 목록 변화 없음(12/24 이마트 상품권 D+3 유지 · 12/30 CU 5천원 할인권 D-3).
        (index.html ?v=124 · APP_VER v124 · hotcho_modes.js·css?v=124)
   v123: 🎫 💰 마감일 기본 목록에 CU 5천원 할인권(2026-12-30 만료 · 롯데카드 6,000원 이상 결제) 추가.
        · 이미 켜 둔 폰에도 cu1230Seeded 플래그로 한 번만 자동 추가(12/30 같은 날짜 마감일이 이미 있으면 건너뜀).
          12/31이 지난 뒤 처음 열면 만료된 쿠폰이라 넣지 않음.
        · 바코드 번호는 넣지 않음(날짜와 이름만).
        (index.html ?v=123 · APP_VER v123 · hotcho_modes.js·css?v=123)
   v122: 🏠 행복핫초 가족일정 최신 캘린더 동기화(12/24 03:05) — 12/24 18:00 🥩 뚜레한우 저녁 반영,
        1/4 14:00 🏫 찬우 담임 상담 반영, 12/20은 D+4가 되어 자동 제외(12/21~23 회색 유지).
        · 💰 마감일 기본 목록에서 12/20 네이버페이 고객확인(KYC) 제외(D+4), 12/24 이마트 상품권 유지.
        (index.html ?v=122 · APP_VER v122 · hotcho_modes.js·css?v=122)
   v121: 📚 Day 38 (2026-12-18 금) 새 단어 15개 + Part 5 2문제 + 상식 '스태그플레이션' + 트렌드 영어 'Let's play it by ear.' 반영.
        · comprise accrue deter resemble perceive / inflation criterion outlook acquisition payroll / favorable affordable accountable / widely relatively
        · STAGE_DEFS.words 에 {n:32, Day 38} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=121 · APP_VER v121 · hotcho_modes.js·css?v=121)
   v120: 📚 Day 37 (2026-12-17 목) 새 단어 15개 + Part 5 2문제 + 상식 '회전문 인사' + 트렌드 영어 'I'm here for it.' 반영.
        · hinder revamp forfeit convene reiterate / disparity verdict outlay consortium adherence / prevalent compliant prudent / virtually allegedly
        · STAGE_DEFS.words 에 {n:31, Day 37} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=120 · APP_VER v120 · hotcho_modes.js·css?v=120)
   v119: 🧠 똑똑핫초 '두뇌 트레이닝' 탭 추가 (초희 요청: "뇌 활성화 게임을 해야하나" → "똑똑핫초에 넣어놔봐").
        · 홈의 '🧠 두뇌 트레이닝 — 뇌 깨우는 미니게임 4종' 카드(#btnBrain) → #screen-brain (brain_games.js·css 새 파일)
        · ① 스트룹 컬러 함정(전두엽) 30초 · ② 3초 빠른 암산(순발력) 45초 4지선다 점진 상승
          · ③ 반짝 순서 기억(작업기억) 3×3→4×4 라운드 · ④ 미니 스도쿠(논리) 4×4/6×6 매번 새 퍼즐 · 힌트·초기화·오답 체크
        · 기록은 localStorage hotcho_brain_v1 — 게임별 최고 기록·오늘 플레이 횟수·오늘의 두뇌 활성도(깬 게임 수 × 25%)
          · 연속 일수·최근 7일 (백업·기기 옮기기 자동 포함)
        · sw.js SHELL 에 brain_games.js·css 추가 (index.html ?v=119 · APP_VER v119 · hotcho_modes.js·css?v=119)
   v118: 🏠 2026-12-17 새벽 3시 가족 일정(hotcho_family.json) 동기화.
        · 12/17(목) 14:00~14:30 🤖 엑스로보 3·4단계 구매 (안재철 선생님) 추가
        · 12/18(금) 17:30~18:30 ✂️ 아이·엄마 머리 커트 (510헤어) 추가
        · 12/19(토) 19:00~21:00 🎂 친정엄마 생신 저녁식사 (화돈가든) 추가
        · 범위 12/17~12/31 · 찬우 공부방 Day 27(일제강점기 무단통치·정약용과 실학·반려동물 펫티켓·Step 26 겨울 눈놀이)
        · 12/14 남편휴가가 D+3 회색으로 남고, D+4가 되는 12/18 새벽에 자동 정리됩니다 · 마감일 기본 목록은 그대로(12/20 KYC · 12/24 이마트 상품권)
        (index.html ?v=118 · APP_VER v118 · hotcho_modes.js·css?v=118)
   v117: 📚 Day 36 (2026-12-16 수) 새 단어 15개 + Part 5 2문제 + 상식 '오컴의 면도날' + 💬 요즘 트렌드 영어 1문장 신설.
        · impose withdraw strive tackle utilize / concession obstacle rebate endorsement turnout /
          coherent resilient prone / presumably likewise
        · Part 5 2문제(to + withdraw · more + coherent) · STAGE_DEFS.words {n:30, Day 36} 카드 추가
        · SENSE 항목에 trend 필드(That tracks.) — 상식 카드·퀴즈 해설에 '💬 요즘 트렌드 영어 1문장' 박스
        · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=117 · APP_VER v117 · hotcho_modes.js·css?v=117)
   v116: 🔐 재정 3종 도구에 실제 기록 연결 — finance_charts.enc.json(payload v4)에
        fin_points · fin_cashflow · fin_networth 를 더해 같은 4자리로 잠금 해제 때 자동으로 채운다.
        · 🎫 포인트·마일리지(12/12 점검 기준 — 간편결제 4종 잔액 + 12/24 만료 기프티콘 1건 빨강,
          대한항공·호텔·하나머니·마이신한포인트는 0원/미확인 메모)
        · 📅 현금흐름 달력(신한 원장 기초 잔액 · 주담대 23일 · 보험 8건을 20·21·25일 묶음으로 ·
          월급 자리 0원 '복직 예정' · 카드값 0원 자리) — 수입 0, 고정지출 합계·잔고 최저점 표시
        · 📊 순자산 계산기(확인된 자산 − 주담대 = 순자산) + 7~12월 6개월 스냅샷
          (신한 통장 실제 월말 잔액 기준 어림 · 스냅샷 안내 문구 표시)
        · 잠금 해제 시: 아직 기본 틀(금액 0)이고 시드 전일 때만 자동으로 채움 — 직접 고친 숫자는 덮지 않음
        · 각 카드에 「🔄 내 최신 기록 다시 불러오기」 버튼(잠금 해제 상태에서만 · 확인 후 덮어씀)
        · 금액은 여전히 암호문 안에만 — 공개 JS·JSON에 평문 0건 · 옛 저장분(v1~v3)은 자동 폐기 후 다시 풀게 함
        (index.html ?v=116 · APP_VER v116 · hotcho_modes.js·css?v=116)
   v115: 💰 행복핫초 → 재정 탭에 재정 3종 도구 추가 (초희 요청 12/16).
        · 🎫 포인트 · 마일리지 관리판 — 항공 마일리지·호텔 포인트·카드 포인트·간편결제 포인트
          총 가치(원)·프로그램 수·곧 소멸 개수(90일) 요약 + 항목별 잔액·원화 환산 가치·소멸일
          색 배지(임박 ≤30일 빨강 / 3달 내 노랑 / 여유·없음 초록) + 추가·수정·삭제·정렬·분류 필터
        · 📅 월급날 현금흐름 달력 — 달력에 수입(초록)·고정지출(빨강) 칩, 요약 4칸(수입·지출·남는 돈·
          잔고 최저점), 기초 잔액 입력, 주차별(1~5주차) 예상 잔고 막대 + 빠듯한 주 경고,
          월 이동·항목 추가·수정·삭제
        · 📊 순자산 계산기 — 자산 칸/부채 칸 입력 → 큰 순자산 숫자 + 지난달 대비 변화(▲▼ 금액·%)
          + 최근 6개월 추이 SVG 선 그래프 + 이번 달 스냅샷 저장 + 이전 달 기록 편집·추가
        · 모두 localStorage(hotcho_points_v1 · hotcho_cashflow_v1 · hotcho_networth_v1)에만 저장
          — 기본 틀은 항목 이름만, 금액·잔액은 모두 0 (실제 금액은 코드에 없음) · 백업·기기 옮기기 포함
        (index.html ?v=115 · APP_VER v115 · hotcho_modes.js·css?v=115)
   v114: 🏠 2026-12-16 새벽 3시 가족 일정(hotcho_family.json) 동기화.
        · 12/30(수) 08:00 🗓 아이일기 마감 추가 · 범위 12/16~12/30 · 찬우 공부방 Day 26(고종과 대한제국·광주 학생 항일 운동·독감과 예방 주사·Step 1 인사와 기분)
        · 지난 1~3일 일정 유지 규칙을 갱신 스크립트에도 넣음 — 12/14 남편휴가가 D+2 회색으로 남고, 취소·삭제된 일정은 바로 빠짐
        · 마감일 기본 목록에서 12/12 컴포즈 1+1 종료(D+4) 정리 — 남은 기본 마감일은 12/20 네이버페이 KYC · 12/24 이마트 상품권
        (index.html ?v=114 · APP_VER v114 · hotcho_modes.js·css?v=114)
   v113: 📚 Day 35 (2026-12-15 화) 새 단어 15개 + Part 5 1문제(화요일 가볍게) + 상식 '구축효과' 반영.
        · speculate supplement deplete prevail gauge / discretion turmoil nuance repercussion plateau /
          cumbersome volatile inherent / arguably predominantly
        · Part 5 는 화요일이라 1문제(will + gauge) · STAGE_DEFS.words 에 {n:29, Day 35} 카드 추가
        · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=113 · APP_VER v113 · hotcho_modes.js·css?v=113)
   v112: 🏠 2026-12-15 새벽 3시(크레딧 소진으로 08:46 대체 실행) 가족 일정(hotcho_family.json) 동기화.
        · 12/21(월) 15:00~15:30 ⚖️ 경매 매각결정기일 · 2026타경69 (춘천지법 2계 · 경매법정 102호) 추가
        · 12/28(월) 08:00~09:00 남편휴가 복원 — 12/14 06:11 자동 갱신이 창 밖으로 밀어냈던 건
        · 범위 12/15~12/29 · 찬우 공부방 Day 25(흥선대원군과 개혁·삼국유사를 쓴 일연·신용창조와 물가·Step 24 산책과 공원)
        · 마감일 정리 규칙대로 12/12 컴포즈 1+1 종료는 D+3로 회색 유지(내일 D+4에 자동 정리), 삭제 없음
        · 신문 지면(economy_papers.json 12/15 06:18 갱신분) 최신 확인 — 변경 없음
        (index.html ?v=112 · APP_VER v112 · hotcho_modes.js·css?v=112)
   v111: 📚 Day 34 (2026-12-14 월) 새 단어 15개 + Part 5 2문제 + 상식 '래칫 효과' 반영.
        · bolster relinquish solicit retract contemplate / loophole caveat precedent backlash magnitude /
          adamant plausible stagnant / explicitly thereby
        · STAGE_DEFS.words 에 {n:28, Day 34} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=111 · APP_VER v111 · hotcho_modes.js·css?v=111)
   v109: 📚 Day 33 (2026-12-13 일) 새 단어 15개 + Part 5 2문제 + 상식 '피터의 원리' 반영.
        · undermine supersede ascertain jeopardize encompass / rationale covenant quorum momentum ordinance /
          arduous detrimental indispensable / invariably marginally
        · STAGE_DEFS.words 에 {n:27, Day 33} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=109 · APP_VER v109 · hotcho_modes.js·css?v=109)
   v108: 💎 공부방 재테크 3강 ISA 교체 — 12/2 국회 통과 확정안 반영 (초희 요청 12/13).
        · 영상: 2024년 개편안 옛 강의(U3bT7QL58c4) → 김짠부 「“역대급 ISA라고?” …새로운 슈퍼 ISA의 모든 것」(PPfnJBFqJEA)
        · 3강 주제: 'ISA 2027: 생산적금융 ISA 신설 — 이자·배당 전액 비과세'
        · 핵심 개념·빠른 공식: 기존 ISA(연 2,000만·총 1억·비과세 200만/서민 400만·미납입 한도 이월)은 그대로 두고,
          2027.1.1 생산적금융 ISA 신설(국내주식·국내주식형펀드 등 국내자산만, 이자·배당 전액 비과세(금융소득종합과세 대상자 제외), 연 2,000만·총 2억, 3년 의무)을 덧붙임
        · 4단계 경제 퀴즈에 '생산적금융 ISA' 1문항 추가 + 오답 설명에서 3강으로 바로 연결
        (index.html ?v=108 · APP_VER v108 · hotcho_modes.js·css?v=108)
   v110: 🏠 2026-12-14 새벽 3시 가족 일정(hotcho_family.json) 동기화 — 12/23 🎂 친정엄마 생신(하루 종일),
        12/28 남편휴가 08:00~09:00 추가 · 범위 12/14~12/28 · 찬우 공부방 Day 24(헌종과 철종·주시경과 한글·동지와 팥죽·Step 5 음식과 맛).
        일요일 휴간이라 신문 지면(economy_papers.json)은 그대로 두고 06:00 지면 갱신에 맡김.
        (index.html ?v=110 · APP_VER v110 · hotcho_modes.js·css?v=110)
   v107: 🏠 2026-12-13 새벽 3시 가족 일정(hotcho_family.json) 동기화 — 12/15 조리원 동기 모임 19:00~21:00 반영,
        범위 12/13~12/27 · 찬우 공부방 Day 23. 일요일 휴간이라 신문 지면(economy_papers.json)은 그대로.
        (index.html ?v=107 · APP_VER v107 · hotcho_modes.js·css?v=107)
   v106: 📚 Day 32 (2026-12-12 토) 새 단어 15개 + Part 5 2문제 + 상식 '다모클레스의 검' 반영.
        · administer constitute eliminate formulate undergo / deficiency enrollment scrutiny shortfall transition /
          applicable cautious proficient / initially simultaneously
        · STAGE_DEFS.words 에 {n:26, Day 32} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=106 · APP_VER v106 · hotcho_modes.js·css?v=106)
   v105: 🥗 클린 식단 12/12 확정 일정 반영 — 준비기 2일 12/12(토)~13(일) · 클렌즈 21일 12/14(월)~1/3(일) ·
        재도입기 4일 1/4(월)~7(목) · 1/8(금) 다낭 출국
        · 🍽️ 오늘의 추천 식단: 12/12 결혼식 뷔페(점심만 자리 식사・클린 픽), 12/13 준비기 2일차
        · 재도입은 달걀 1/4 → 유제품 1/5 → 귀리 1/6 → 카페인 1/7 4일(출국 전 마무리)
        · 🌿 케어 일지 기본 시작일 12/11 → 12/12(준비기 1일차), 예전 기본값은 12/12로 한 번만 옮김
        · 🗺 로드맵 2 · 21 · 4 = 총 27일
        (index.html ?v=105 · APP_VER v105 · hotcho_modes.js·css?v=105)
   v104: 🏠 2026-12-12 새벽 3시 가족 일정(hotcho_family.json)·찬우 공부방 Day 22 동기화 (v104)
   v103: 📚 Day 31 (2026-12-11 금) 새 단어 15개 + Part 5 2문제 + 상식 '기저효과' 반영.
        · ensure extend adopt integrate pursue / coverage negotiation tendency certification perspective /
          satisfactory prominent optional / jointly steadily
        · STAGE_DEFS.words 에 {n:25, Day 31} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=103 · APP_VER v103 · hotcho_modes.js·css?v=103)
   v102: 📚 Day 30 (2026-12-10 목) 새 단어 15개 + Part 5 2문제 + 상식 '공유지의 비극' 반영.
        · procure entail render deem outweigh / proxy attrition downturn royalty trademark / concise legitimate invaluable / exclusively inadvertently
        · STAGE_DEFS.words 에 {n:24, Day 30} 카드 추가 · BTS 육성·mp3 는 v70 그대로(오디오 변경 없음)
        (index.html ?v=102 · APP_VER v102 · hotcho_modes.js·css?v=102)
   v101: 💰 재정 카드 제목을 '📊 내 가계부 그래프 · 보험 · 주식'으로 (④ 주식 블록이 늘어서).
        (index.html ?v=101 · APP_VER v101 · hotcho_modes.js·css?v=101)
   v100: 📈 💰 재정 → 📊 내 가계부 그래프에 '④ 내 주식 · 삼성전자' 추가 (2026-12-10 확정).
        · 삼성전자 3주 중 1주만 익절 → **2주 홀딩**. 2026-12-10 1주 매도(순손익은 수수료·세금 반영) · 매도 순액은 예수금으로
        · 실현손익 누적은 4전 4승(2026-06-12·09-23·11-10 한진칼·12-10)
        · 금액(평단·매도단가·순손익·누적)은 코드·주석이 아니라 암호문 payload.inv 안에만 있음
        · 금액은 새 코드가 아니라 finance_charts.enc.json 암호문 안(payload.inv)에만 있음 — 같은 4자리로 열림
        · 옛 저장분(v1·v2)은 주식 칸이 없어 자동으로 버리고 다시 풀게 함(CHART_PAYLOAD_V=3)
        (index.html ?v=100 · APP_VER v100 · hotcho_modes.js·css?v=100)
   v99: v98 배포본 다듬기 — 핫초링고 시작 안 한 칸 테두리 · 레슨 '확인' 단추 아래 고정 ·
        말풍선 가운데 정렬 · 히어로 연속 학습 숫자. (같은 주소 재배포 캐시를 피해 버전을 올림)
   v98: 🇬🇧 똑똑핫초 '영어' 통합 허브 + 🦉 핫초링고(다낭·생활영어 퀘스트) (초희 요청 12/10).
        · 홈에 흩어져 있던 영어(토익 4코너·영어 라디오·전화영어)를 `🇬🇧 영어 한 칸에 모아` 카드 하나로,
          그 안에 핫초링고까지 4코너를 모음. 홈에는 한국사·세계사·상식만 남김.
        · 🦉 핫초링고(lingo.js · lingo.css): 유닛 4개(공항·호텔·카페/쇼핑·이동/병원) × 레슨 4 + 복습·보물상자·트로피
          · 지그재그 레슨 길 · 하트 5개 · 연속 학습 불꽃 · XP/보석 · 레슨당 6문제(그림 고르기·단어 조각·듣고 쓰기·말하기)
          · 진도는 localStorage hotcho_lingo_v1 (내 기록 백업·기기 옮기기에 자동 포함)
        · 듀오링고의 이미지·음원·캐릭터·상표는 쓰지 않음 — 색·손맛만 오리지널 CSS/이모지로 새로 제작
        (index.html ?v=99 · APP_VER v99 · hotcho_modes.js·css?v=99 · lingo.js·css?v=99)
   v97: 📞 똑똑핫초 '행복이랑 전화영어' — 영어 튜터(7코너) 자리를 대신함 (초희 요청 12/10).
        · 통화 전 5분 워밍업: 주제 칩 5갈래(다낭 공항·호텔 / 오늘 하루 수다 / 병원·약국 / 카페·쇼핑 / 취재·인터뷰)
          → 주제마다 핵심 문장 3~4개(영·한) + 🔊 발음 듣기
        · `📞 행복에게 바로 전화 걸기`(pickle://call) · 안내 문구 · 📓 오답노트(노션) 카드
        · 🧑‍🏫 영어 튜터 화면·tutor.js·진도 저장(hotcho_tutor_v1)은 완전히 제거 (기록은 백업에 남아 있음)
        · 🗞 강원도민일보 바로가기를 위고뷰 직링크 → 지면보기 안내 페이지(kado.net/com/com-27.html)로
          (위고뷰 직링크는 'provider는 필수 파라미터입니다' 오류)
        (index.html ?v=97 · APP_VER v97 · hotcho_modes.js·css?v=97)
   v96: 🗞 뿌듯핫초 → 📰 뉴스·언론모니터 '실시간 뉴스' 바로 뒤에 '강원일보 · 강원도민일보 지면' 카드 (초희 요청 12/10).
        · 강원일보 — 최근 발행 2일치 전 지면(1면~끝면)을 3칸 썸네일로 펼치고, 누르면 화면 가득 지면 뷰어
          (－/＋ 확대 · 톡 치면 200% · ‹ › 앞뒤 면 이동 · 가볍게/원본 화질 전환 · 그 면 원본 PDF 열기)
        · 면별 PDF 바로 열기 목록(24면) · 썸네일만 papers_kw/날짜/ 에 300px WebP 로 저장(큰 지면·PDF 는 신문사 CDN 주소)
        · 강원도민일보 — 위고뷰가 카카오 로그인을 요구해 자동 수집 불가 → 오늘·어제 지면 바로가기 버튼으로
        · scripts/update_local_papers.py (새 파일 · 아침 갱신은 📰 매경·한경 신문 지면 액션에 함께) · sw.js: local_papers.json·/papers_kw/ 처리
        · 🧑‍🏫 영어 튜터 — 성씨 예문 Han → Ha (제 이름은 하초희입니다 / 하 이름으로 예약했어요)
        (index.html ?v=96 · APP_VER v96 · hotcho_modes.js·css?v=96 · tutor.js?v=96)
   v95: 🧑‍🏫 영어 튜터 다듬기 — 코너 꼬리표를 누르면 그 코너 목록부터 열림 · 꼬리표 폭 · 부제·안내 문구 · 90일 분량 표기(어휘 7분 · 단어 14개)
        (index.html ?v=95 · APP_VER v95 · hotcho_modes.js·css?v=95 · tutor.js?v=95)
   v94: 🧑‍🏫 똑똑핫초 → '영어 튜터 — 원어민처럼 배우는 7개 코너' (초희 요청 12/10, 인스타 릴스 7선을 진짜 학습으로)
        · 1:1 전담 튜터 — 기초 6과 단계 레슨(설명·예문·발음 듣기·확인 문제 → 통과해야 다음 과 해금)
        · 90일 완성 플랜 — 하루 15/30/60분 선택 → 90일 분량·13주 목표·오늘 체크리스트·진행률 저장
        · 실전 회화 파트너 — 초급/중급/고급 3장면, 한국식 표현 vs 원어민 표현 교정 + 원어민 표현 듣기
        · 상황별 어휘력 확장 — 인사·여행(다낭)·쇼핑·직장·음식·응급·일상 7상황 × 6표현 + 예문·암기 팁 + 복습 퀴즈
        · 초간단 핵심 문법 — 6규칙(be동사·3인칭 -s·과거/현재완료·관사·전치사·비교급) + 연습문제 해설
        · 원어민 모드 — 스토리 4편 통째 듣기·문장별 듣기·해석 토글·이해 확인
        · 완전 몰입 모드 — 공항·호텔·식당·카페·약국 롤플레이(한국어 힌트 토글·점수)
        · 진도는 이 폰(hotcho_tutor_v1)에만 · ⚙️ 백업에 포함 · tutor.js 새 파일
        (index.html ?v=94 · APP_VER v94 · hotcho_modes.js·css?v=94 · tutor.js?v=94)
   v93: 📰 신문보기 — 매경 1·2면·한경 A1·A2면 **지면 이미지**를 카드에서 바로 보기(초희 요청 12/10).
        · 카드에 1면·2면 썸네일 두 칸 → 누르면 화면 가득 지면 뷰어(－/＋ 확대·톡 치면 200%·1면↔2면 이동·원본 화질 링크)
        · 지면 이미지는 1000px WebP 로 papers/날짜/ 에 저장(매경 1150원본·한경 2300원본을 줄임) · 3일 밖 폴더는 스크립트가 삭제
        · sw.js: /papers/ 는 캐시 먼저(같은 지면을 두 번 받지 않음)
        · scripts/update_economy_papers.py 지면 이미지 수집(--no-imgs·--refresh-imgs) · daily_health_check.py 이미지·썸네일 검사
        (index.html ?v=93 · APP_VER v93 · hotcho_modes.js·css?v=93)
   v92: 마감일을 지난 날짜로 담을 때 안내 문구 D-0 → D+n 로 바로잡음.
        (index.html ?v=92 · APP_VER v92 · hotcho_modes.js·css?v=92)
   v91: 한경 홈페이지가 Cloudflare 로 막힌 날 — 실시간 헤드라인을 구글뉴스 RSS(site:hankyung.com)로 대신 채움
        (헤더에 '구글뉴스 경유' 표시).
        (index.html ?v=91 · APP_VER v91 · hotcho_modes.js·css?v=91)
   v90: v89 다듬기 — 신문보기 메모 저장 뒤 입력창 비우기, 한경 실시간 헤드라인을 못 받은 날
        '한국경제 · 지금은 못 받았어' 안내 한 줄 추가.
        (index.html ?v=90 · APP_VER v90 · hotcho_modes.js·css?v=90)
   v89: 📰 💰 재정 → '매일경제 · 한국경제 신문보기' (초희 요청 12/9).
        · 최근 3일 지면 — 매경 1·2면 · 한경 A1·A2면 제목·부제·원문 링크 (economy_papers.json)
        · 기사마다 읽음 체크(날짜별 3/14 진행률) · 날짜별 한 줄 메모 — 이 폰 저장(hotcho_paper_v1)
        · 실시간 경제 헤드라인(매경·한경 RSS) + 각 사 지면·섹션 직진 링크
        · scripts/update_economy_papers.py 가 매일 아침 최근 3일치를 갱신
        · ⏰ 마감일 챙기기: 1~3일 지난 것은 회색 D+1~D+3, 나흘째(diff ≤ -4)부터는
          화면에서 숨기고 localStorage ddays 에서도 자동 삭제(기본 마감일 11월 말 항목 제거)
        · 📅 가족일정도 같은 규칙(지난 1~3일 회색, 나흘째부터 숨김)
        · hotcho_family.json 최신 캘린더 반영 (🧹 집 청소 12/10 → 12/11 금 09:00~12:00)
        (index.html ?v=89 · APP_VER v89 · hotcho_modes.js·css?v=89)
 */
const CACHE = 'toeic-bts-v139';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './members/rm.jpg',
  './members/jin.jpg',
  './members/suga.jpg',
  './members/jhope.jpg',
  './members/jimin.jpg',
  './members/v.jpg',
  './members/jungkook.jpg',
  './hotcho_modes.css',
  './hotcho_modes.js',
  './lingo.css',
  './lingo.js',
  './brain_games.css',
  './brain_games.js',
  './my_articles.json',
  './fridge_engine.js',
  './recipes.json',
  './hotcho_ai.json'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 항상 새 파일을 받고(브라우저 HTTP 캐시도 무시), 성공한 것만 캐시에 남김 */
function fresh(req) {
  try {
    return fetch(req, { cache: 'no-store' });
  } catch (e) {
    return fetch(req);
  }
}

function networkFirst(req, fallbackJson) {
  return fresh(req)
    .then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() =>
      caches.match(req).then((hit) => {
        if (hit) return hit;
        if (fallbackJson) {
          return new Response(fallbackJson, {
            status: 503,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          });
        }
        return caches.match('./index.html');
      })
    );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  const isDoc = req.mode === 'navigate' || path.endsWith('/') || path.endsWith('/index.html');

  /* 📻 회차 목록·📝 대본: 온라인이면 항상 새 JSON, 오프라인일 때만 캐시 */
  if (path.endsWith('/radio_episodes.json')) {
    event.respondWith(networkFirst(req, '{"programs":[]}'));
    return;
  }
  if (path.endsWith('/radio_transcripts.json')) {
    event.respondWith(networkFirst(req, '{}'));
    return;
  }
  /* 📰 시사·교양 최신 회차 목록: 온라인일 때만 새 JSON, 오프라인일 때만 캐시 */
  if (path.endsWith('/docs_episodes.json')) {
    event.respondWith(networkFirst(req, '{"episodes":[]}'));
    return;
  }
  /* 📰 매경·한경 신문보기(지면+실시간): 온라인일 때 항상 새 JSON */
  if (path.endsWith('/economy_papers.json')) {
    event.respondWith(networkFirst(req, '{"days":[]}'));
    return;
  }
  /* 🗞 강원일보·강원도민일보 지면(v96): 온라인일 때 항상 새 JSON */
  if (path.endsWith('/local_papers.json')) {
    event.respondWith(networkFirst(req, '{"papers":[]}'));
    return;
  }
  /* 💼🏠 뿌듯·행복핫초 데이터: 온라인일 때 항상 새 JSON, 오프라인일 때만 캐시 */
  if (path.endsWith('/hotcho_news.json') || path.endsWith('/hotcho_hub.json') || path.endsWith('/hotcho_family.json')
      || path.endsWith('/hotcho_monitor.json') || path.endsWith('/hotcho_briefings.json')) {
    event.respondWith(networkFirst(req, '{}'));
    return;
  }
  /* 🎬 내 기사 목록: 고칠 때 바로 반영되게 온라인 우선, 오프라인이면 캐시 */
  if (path.endsWith('/my_articles.json')) {
    event.respondWith(networkFirst(req, '{"items":[]}'));
    return;
  }
  /* 📄 지면 이미지(papers/날짜/…webp): 날짜별로 주소가 고정이라 캐시 먼저 — 두 번부터는 안 받음 */
  if (path.indexOf('/papers/') !== -1 || path.indexOf('/papers_kw/') !== -1) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fresh(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
      }).catch(() => caches.match('./index.html')))
    );
    return;
  }
  /* 🍳 냉파 레시피 데이터: 잘 안 바뀌는 큰 파일(전송 47KB)이라 캐시 먼저 — 새 판(v34+)에서 캐시 이름을 올리면 갱신됨 */
  if (path.endsWith('/recipes.json')) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fresh(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
      }).catch(() => new Response('[]', { status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8' } })))
    );
    return;
  }
  /* 앱 화면(HTML): 네트워크 우선 + HTTP 캐시 무시 */
  if (isDoc) {
    event.respondWith(networkFirst(req));
    return;
  }
  event.respondWith(networkFirst(req));
});
