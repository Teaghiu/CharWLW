-- TeaGhiu · char_comments: BÌNH LUẬN NHÂN VẬT (tim + trả lời như mạng xã hội)
-- ═══════════════════════════════════════════════════════════════
-- CÁCH DÙNG: mở Supabase Dashboard → SQL Editor → dán TOÀN BỘ file này → Run.
-- Chỉ cần chạy MỘT LẦN. Làm lại không hại gì (create if not exists).
-- ═══════════════════════════════════════════════════════════════

create table if not exists public.char_comments (
  id         bigint generated always as identity primary key,
  char_name  text not null,                       -- tên nhân vật được bình luận
  parent_id  bigint references public.char_comments(id) on delete cascade,  -- trả lời cmt nào (null = cmt gốc)
  author     text not null default 'Khách',       -- tên hiển thị (tự đặt, lưu trên từng máy)
  device     text not null default '',            -- mã thiết bị (để tim 1 lần + xoá cmt của mình)
  body       text not null,                       -- nội dung bình luận
  hearts     integer not null default 0,          -- số tim
  created_at timestamptz not null default now()
);

create index if not exists char_comments_char_idx on public.char_comments (char_name, created_at);
create index if not exists char_comments_parent_idx on public.char_comments (parent_id);

alter table public.char_comments enable row level security;

create policy "cmt_select" on public.char_comments for select using (true);
create policy "cmt_insert" on public.char_comments for insert with check (true);
create policy "cmt_update" on public.char_comments for update using (true) with check (true);
create policy "cmt_delete" on public.char_comments for delete using (true);

-- Thêm bình luận / trả lời → trả về id mới
create or replace function public.cmt_add(p_char text, p_body text, p_author text, p_device text, p_parent bigint default null)
returns bigint language plpgsql security definer set search_path = public as $$
declare nid bigint;
begin
  if length(trim(p_body)) = 0 or length(p_body) > 800 then
    raise exception 'noi dung khong hop le';
  end if;
  insert into public.char_comments (char_name, parent_id, author, device, body)
  values (p_char, p_parent, coalesce(nullif(trim(p_author), ''), 'Khách'), coalesce(p_device, ''), trim(p_body))
  returning id into nid;
  return nid;
end $$;

-- Tim / bỏ tim bình luận (tăng giảm an toàn, không âm)
create or replace function public.cmt_heart(cid bigint, d integer default 1)
returns void language sql security definer set search_path = public as $$
  update public.char_comments set hearts = greatest(0, hearts + d) where id = cid;
$$;

-- Xoá bình luận CỦA CHÍNH MÁY ĐÓ (so khớp mã thiết bị)
create or replace function public.cmt_del(cid bigint, p_device text)
returns void language sql security definer set search_path = public as $$
  delete from public.char_comments where id = cid and device = p_device;
$$;

grant execute on function public.cmt_add(text, text, text, text, bigint) to anon;
grant execute on function public.cmt_heart(bigint, integer) to anon;
grant execute on function public.cmt_del(bigint, text) to anon;
