-- 프로필 사진 (헤더·마이페이지)
alter table public.profiles
  add column if not exists avatar_url text;

comment on column public.profiles.avatar_url is '프로필 사진 공개 URL (원형 표시)';
