-- 공개 목록·마이페이지·어드민 파이프라인용 인덱스
-- Supabase SQL Editor에서 실행

create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);

create index if not exists orders_status_created_at_idx
  on public.orders (status, created_at desc);

create index if not exists albums_is_published_created_at_idx
  on public.albums (is_published, created_at desc);

create index if not exists products_is_published_created_at_idx
  on public.products (is_published, created_at desc);

create index if not exists artists_created_at_idx
  on public.artists (created_at desc);

create index if not exists artists_name_idx
  on public.artists (name);

create index if not exists think_posts_created_at_idx
  on public.think_posts (created_at desc);

create index if not exists think_posts_is_hidden_created_at_idx
  on public.think_posts (is_hidden, created_at desc);

create index if not exists think_comments_post_created_idx
  on public.think_comments (post_id, created_at);
