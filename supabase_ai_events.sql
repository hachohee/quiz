-- 🤖 AI협업 — 발주 · 실시간 토론 말풍선 · 🙋‍♀️ 대장님 중간 끼어들기
-- Supabase 프로젝트: dolhmwtbafytvxwfqiny (https://dolhmwtbafytvxwfqiny.supabase.co)
-- 대시보드 → SQL Editor 에 이 파일 전체를 붙여넣고 RUN 한 번이면 끝납니다.
-- 기존 테이블(hotcho_gratitude · kids_study_* · 냉파 앱 등)은 건드리지 않고
-- ai_collab_events 하나만 새로 만듭니다.
--
-- 앱 쪽(핫초웹앱 🤖 AI협업 탭):
--   · 📝 새 발주 넣기 → 이 표에 kind='order' 로 올라가고, 아래에서 5초마다 다시 읽어요.
--   · 🙋‍♀️ 대장님 중간 끼어들기 → kind='boss' 로 올라가 토론방 말풍선에 바로 떠요.
--   · 피클(비서 준혁)이 토론 말풍선을 넣을 때 → kind='bubble', author='pickle'|'dots'|'claude',
--     speaker · round_no · headline · body(문단 배열) 를 넣으면 토론방 아래 '실시간 토론'에 말풍선으로 보여요.
--   · 발주를 처리했으면 status 를 'picked' 또는 'done' 으로 바꿔 주면 화면 배지가 따라 바뀝니다.
--
-- ⚠️ 이 표는 앱에 들어 있는 공개(anon) 키로 읽고 씁니다. 주민번호·계좌·병명 같은
--    아주 사적인 내용은 적지 않는 편이 안전합니다.

create table if not exists public.ai_collab_events (
  id           bigint generated always as identity primary key,
  client_id    text unique,                              -- 브라우저 중복 방지 키 (다른 기기에서 넣은 행은 비어도 됨)
  kind         text        not null default 'bubble',   -- order(발주) | boss(대장님 한마디) | bubble(토론 말풍선)
  author       text        not null default 'boss',     -- boss | dots | claude | pickle
  speaker      text        not null default '',         -- 화면에 보일 이름 (예: 비서 준혁 (Pickle))
  round_no     text        not null default '',         -- 라운드 배지 (예: 1라운드 · 발제 · 추가 토론)
  headline     text        not null default '',         -- 말풍선 제목 (발주는 출력 성격)
  body         jsonb       not null default '[]'::jsonb, -- 문단 배열 ["...", "..."]
  output_type  text        not null default '',         -- 발주 성격 (예: 실용·업무 기획 & 이행)
  status       text        not null default 'open',     -- open(접수) | picked(진행 중) | done(완료)
  created_at   timestamptz not null default now()
);

create index if not exists ai_collab_events_created_idx
  on public.ai_collab_events (created_at asc);

-- 접근 권한: 앱은 anon(공개) 키로 접속합니다.
alter table public.ai_collab_events enable row level security;

grant select, insert, update, delete on public.ai_collab_events to anon, authenticated;

drop policy if exists ai_collab_events_rw on public.ai_collab_events;

create policy ai_collab_events_rw on public.ai_collab_events
  for all to anon, authenticated using (true) with check (true);

-- Realtime 등록(선택): 앱은 5초 폴링을 쓰지만, 나중에 구독형으로 바꿀 때 쓰입니다.
do $$
begin
  begin
    alter publication supabase_realtime add table public.ai_collab_events;
  exception when duplicate_object then null;
  end;
end $$;

-- 확인: 0 이 나오면 정상(아직 쓴 기록이 없다는 뜻)
select 'ai_collab_events' as table_name, count(*) as rows from public.ai_collab_events;
