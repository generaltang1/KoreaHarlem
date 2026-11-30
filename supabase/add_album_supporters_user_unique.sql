-- 동일 유저가 같은 앨범 Supported by에 중복 등록되지 않도록
-- (결제 자동 등록 + Admin 수동 등록 공용)
-- Supabase SQL Editor에서 실행

create unique index if not exists album_supporters_album_user_uidx
  on public.album_supporters (album_id, user_id)
  where user_id is not null;
