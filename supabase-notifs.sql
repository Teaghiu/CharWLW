-- TeaGhiu · SQL v2 — BÌNH LUẬN + THÔNG BÁO (chạy MỘT LẦN, không hại nếu chạy lại)
-- ═══════════════════════════════════════════════════════════════
-- Mở Supabase Dashboard → SQL Editor → dán TOÀN BỘ file → Run → Success.
-- File này gồm: bảng char_comments (nếu chưa có) + bảng char_notifs (THÔNG BÁO)
-- + các hàm RPC mới: tự tạo thông báo khi có người TRẢ LỜI / TIM bình luận của bạn.
-- ═══════════════════════════════════════════════════════════════

-- ── 1) BẢNG BÌNH LUẬN (giữ nguyên nếu đã có từ lần trước) ──
create table if not exists public.char_comments (
  id         bigint generated always as identity primary key,
  char_name  text not null,
  parent_id  bigint references public.char_comments(id) on delete cascade,
  author     text not null default 'Khách',
  device     text not null default '',
  body       text not null,
  hearts     integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists char_comments_char_idx on public.char_comments (char_name, created_at);
create index if not exists char_comments_parent_idx on public.char_comments (parent_id);

alter table public.char_comments enable row level security;
drop policy if exists "cmt_select" on public.char_comments;
drop policy if exists "cmt_insert" on public.char_comments;
drop policy if exists "cmt_update" on public.char_comments;
drop policy if exists "cmt_delete" on public.char_comments;
create policy "cmt_select" on public.char_comments for select using (true);
create policy "cmt_insert" on public.char_comments for insert with check (true);
create policy "cmt_update" on public.char_comments for update using (true) with check (true);
create policy "cmt_delete" on public.char_comments for delete using (true);

-- ── 2) BẢNG THÔNG BÁO (MỚI) ──
-- target_device = mã máy nhận thông báo; '*' = thông báo hệ thống cho MỌI máy
create table if not exists public.char_notifs (
  id           bigint generated always as identity primary key,
  target_device text not null default '*',
  actor        text not null default '',          -- người tạo hành động (tên hiển thị)
  actor_device text not null default '',          -- máy của người đó (để khỏi tự báo mình)
  kind         text not null default 'system',    -- 'reply' | 'heart' | 'char' | 'system'
  char_name    text not null default '',
  cmt_id       bigint,
  body         text not null default '',
  created_at   timestamptz not null default now()
);
create index if not exists char_notifs_target_idx on public.char_notifs (target_device, created_at);

alter table public.char_notifs enable row level security;
drop policy if exists "notf_select" on public.char_notifs;
drop policy if exists "notf_insert" on public.char_notifs;
create policy "notf_select" on public.char_notifs for select using (true);
create policy "notf_insert" on public.char_notifs for insert with check (true);

-- ── 3) HÀM THÊM BÌNH LUẬN → tự tạo thông báo TRẢ LỜI cho chủ bình luận gốc ──
create or replace function public.cmt_add(p_char text, p_body text, p_author text, p_device text, p_parent bigint default null)
returns bigint language plpgsql security definer set search_path = public as $$
declare nid bigint; powner text; pchar text;
begin
  if length(trim(p_body)) = 0 or length(p_body) > 800 then
    raise exception 'noi dung khong hop le';
  end if;
  insert into public.char_comments (char_name, parent_id, author, device, body)
  values (p_char, p_parent, coalesce(nullif(trim(p_author), ''), 'Khách'), coalesce(p_device, ''), trim(p_body))
  returning id into nid;
  -- 🔔 thông báo cho chủ bình luận đang được trả lời (trừ khi tự trả lời chính mình)
  if p_parent is not null then
    select device, char_name into powner, pchar from public.char_comments where id = p_parent;
    if powner is not null and powner <> coalesce(p_device, '') and powner <> '' then
      insert into public.char_notifs (target_device, actor, actor_device, kind, char_name, cmt_id, body)
      values (powner, coalesce(nullif(trim(p_author), ''), 'Khách'), coalesce(p_device, ''), 'reply',
              coalesce(pchar, p_char), p_parent, left(trim(p_body), 120));
    end if;
  end if;
  return nid;
end $$;

-- ── 4) HÀM TIM → tự tạo thông báo TIM cho chủ bình luận (chỉ tim đầu tiên, khỏi spam) ──
-- Gọi 2 tham (cid, d) cũ vẫn chạy được nhờ giá trị mặc định.
create or replace function public.cmt_heart(cid bigint, d integer default 1, p_device text default '', p_actor text default '')
returns void language plpgsql security definer set search_path = public as $$
declare powner text; pchar text; prevhearts integer;
begin
  select device, char_name, hearts into powner, pchar, prevhearts from public.char_comments where id = cid;
  update public.char_comments set hearts = greatest(0, hearts + d) where id = cid;
  if d > 0 and powner is not null and powner <> '' and powner <> coalesce(p_device, '') and coalesce(prevhearts, 0) = 0 then
    insert into public.char_notifs (target_device, actor, actor_device, kind, char_name, cmt_id, body)
    values (powner, coalesce(nullif(trim(p_actor), ''), 'Khách'), coalesce(p_device, ''), 'heart', pchar, cid, '');
  end if;
end $$;

-- ── 5) XOÁ BÌNH LUẬN CỦA MÌNH (giữ nguyên) ──
create or replace function public.cmt_del(cid bigint, p_device text)
returns void language sql security definer set search_path = public as $$
  delete from public.char_comments where id = cid and device = p_device;
$$;

grant execute on function public.cmt_add(text, text, text, text, bigint) to anon;
grant execute on function public.cmt_heart(bigint, integer) to anon;
grant execute on function public.cmt_heart(bigint, integer, text, text) to anon;
grant execute on function public.cmt_del(bigint, text) to anon;

-- ── 6) THÔNG BÁO HỆ THỐNG / CẬP NHẬT CHAR — TeaGhiu tự đăng bằng 1 dòng SQL như mẫu dưới ──
-- Mở SQL Editor, dán dòng rồi Run (đổi chữ tuỳ ý):
-- insert into public.char_notifs (target_device, kind, body, actor) values ('*','char','Đã thêm nhân vật mới vào thư viện — ghé xem nhé! ♥','TeaGhiu');
insert into public.char_notifs (target_device, kind, body, actor)
select '*','system','Trung tâm Thông báo đã bật — bạn sẽ nhận báo khi có người tim/trả lời bình luận của bạn.','TeaGhiu'
where not exists (select 1 from public.char_notifs where kind = 'system' and actor = 'TeaGhiu');
