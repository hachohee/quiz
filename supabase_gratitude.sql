-- 🙏 행복핫초 감사일기 — 하루 세 줄을 담는 테이블
-- Supabase 프로젝트: dolhmwtbafytvxwfqiny (https://dolhmwtbafytvxwfqiny.supabase.co)
-- 대시보드 → SQL Editor 에 이 파일 전체를 붙여넣고 RUN 한 번이면 끝납니다.
-- 기존 테이블(kids_study_* · 냉파 앱 등)은 건드리지 않고 hotcho_gratitude 하나만 새로 만듭니다.
--
-- 앱 쪽: 🏠 행복핫초 → 🙏 감사일기 에서 [오늘 감사 저장]을 누르면
--        ① 이 폰(localStorage hotcho_gratitude_v1)에 먼저 저장되고
--        ② 이 테이블에 upsert 됩니다(entry_date 가 열쇠 — 같은 날 다시 저장하면 덮어씀).
-- 노션 쪽: 밤 23:50 1분 일지 자동화가 scripts/fetch_gratitude.py 로 이 표를 읽어
--         '2장 오늘'과 '📔 행복과 함께한 매일의 기록'에 감사일기를 함께 적습니다.

create table if not exists public.hotcho_gratitude (
  entry_date date        primary key,                 -- KST 기준 하루 (예: 2026-12-02)
  items      jsonb       not null default '[]'::jsonb, -- ["감사1", "감사2", "감사3"] (빈 줄은 "")
  updated_at timestamptz not null default now()
);

create index if not exists hotcho_gratitude_updated_idx
  on public.hotcho_gratitude (updated_at desc);

-- 접근 권한: 앱은 anon(공개) 키로 접속합니다. 감사일기는 앱에 들어 있는 공개 키로
-- 읽고 쓸 수 있으니, 주민번호·계좌·병명 같은 아주 사적인 내용은 적지 않는 편이 안전합니다.
alter table public.hotcho_gratitude enable row level security;

grant select, insert, update, delete on public.hotcho_gratitude to anon, authenticated;

drop policy if exists hotcho_gratitude_rw on public.hotcho_gratitude;

create policy hotcho_gratitude_rw on public.hotcho_gratitude
  for all to anon, authenticated using (true) with check (true);

-- 확인: 0 이 나오면 정상(아직 쓴 날이 없다는 뜻)
select 'hotcho_gratitude' as table_name, count(*) as rows from public.hotcho_gratitude;
