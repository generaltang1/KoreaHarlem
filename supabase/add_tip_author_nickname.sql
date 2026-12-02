-- 제보하기 별명 (메인 개선안 핀 8)
-- 익명 제보는 유지하되, 게시 시 작성자로 표시할 별명(2~12자)을 받는다.
alter table public.tip_reports
  add column if not exists author_nickname text;

comment on column public.tip_reports.author_nickname is '제보자 별명 (게시 시 작성자 표기 · 2~12자)';
