-- TeaGhiu · ADMIN BÌNH LUẬN — xem/xoá bình luận của MỌI NGƯỜI, MỌI CHAR (kiểu mục REQ)
-- ═══════════════════════════════════════════════════════════════
-- Chạy MỘT LẦN duy nhất: Supabase → SQL Editor → dán toàn bộ → Run.
--
-- ⚠️ TRƯỚC KHI BẤM RUN: kéo xuống CUỐI file, sửa dòng cuối cùng
--    'DOI-MAT-KHAU-O-DAY'  →  thành mật khẩu bạn muốn.
--    (Muốn đổi mật khẩu sau này: chạy lại toàn bộ file này, hoặc chỉ chạy dòng cuối.)
--
-- Trang quản trị:  …/admin-cmt.html  (ghi dấu bookmark — không có link công khai)
-- ═══════════════════════════════════════════════════════════════

-- Bảng cấu hình: KHÔNG cấp quyền đọc/ghi cho khách (RLS không có policy nào)
create table if not exists public.app_config (
  key   text primary key,
  value text
);
alter table public.app_config enable row level security;

-- Cổng kiểm tra mật khẩu + chống dò (sai 5 lần → khoá 15 phút)
create or replace function public._cmt_gate(p_pass text)
returns text language plpgsql security definer set search_path = public as $$
declare
  real_pass text; fails int; lock_until text;
begin
  select value into real_pass from public.app_config where key = 'cmt_admin_pass';
  if real_pass is null or length(real_pass) = 0 then
    return 'NO_PASS_SET';
  end if;
  select value into lock_until from public.app_config where key = 'cmt_admin_lock_until';
  if lock_until is not null and now() < lock_until::timestamptz then
    return 'LOCKED';
  end if;
  if p_pass is null or p_pass <> real_pass then
    select coalesce((select value from public.app_config where key = 'cmt_admin_fails'), '0')::int into fails;
    fails := coalesce(fails, 0) + 1;
    if fails >= 5 then
      insert into public.app_config(key, value) values ('cmt_admin_lock_until', (now() + interval '15 minutes')::text)
        on conflict (key) do update set value = excluded.value;
      delete from public.app_config where key = 'cmt_admin_fails';
      return 'LOCKED';
    end if;
    insert into public.app_config(key, value) values ('cmt_admin_fails', fails::text)
      on conflict (key) do update set value = excluded.value;
    return 'WRONG';
  end if;
  delete from public.app_config where key = 'cmt_admin_fails';
  delete from public.app_config where key = 'cmt_admin_lock_until';
  return 'OK';
end $$;

revoke execute on function public._cmt_gate(text) from public;
revoke execute on function public._cmt_gate(text) from anon;

-- Lấy bình luận MỚI NHẤT của mọi người + char nào + thống kê
create or replace function public.cmt_admin_list(p_pass text, p_limit int default 300)
returns json language plpgsql security definer set search_path = public as $$
declare gate text; out_rows json; total bigint; today bigint; top json;
begin
  gate := public._cmt_gate(p_pass);
  if gate <> 'OK' then return json_build_object('ok', false, 'error', gate); end if;
  select coalesce(json_agg(t), '[]'::json) into out_rows from (
    select c.id, c.char_name, c.parent_id, c.author, c.device, c.body, c.hearts, c.created_at,
           p.author as parent_author, left(coalesce(p.body, ''), 80) as parent_body
    from public.char_comments c
    left join public.char_comments p on p.id = c.parent_id
    order by c.created_at desc
    limit greatest(10, least(coalesce(p_limit, 300), 500))
  ) t;
  select count(*) into total from public.char_comments;
  select count(*) into today from public.char_comments
    where (created_at at time zone 'Asia/Ho_Chi_Minh') >= date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh');
  select coalesce(json_agg(t), '[]'::json) into top from (
    select char_name, count(*) as n from public.char_comments group by char_name order by n desc limit 10
  ) t;
  return json_build_object('ok', true, 'rows', out_rows, 'total', total, 'today', today, 'top', top);
end $$;

-- Xoá BẤT KỲ bình luận nào (con của nó tự xoá theo)
create or replace function public.cmt_admin_del(p_pass text, cid bigint)
returns json language plpgsql security definer set search_path = public as $$
declare gate text;
begin
  gate := public._cmt_gate(p_pass);
  if gate <> 'OK' then return json_build_object('ok', false, 'error', gate); end if;
  delete from public.char_comments where id = cid;
  return json_build_object('ok', true);
end $$;

grant execute on function public.cmt_admin_list(text, int) to anon;
grant execute on function public.cmt_admin_del(text, bigint) to anon;


-- ═══════════════════════════════════════════════════════════════
-- BƯỚC CUỐI — ĐẶT MẬT KHẨU QUẢN TRỊ
-- Sửa 'DOI-MAT-KHAU-O-DAY' thành mật khẩu bạn muốn RỒI mới bấm Run!
-- (Dòng này nằm cuối file nên nếu quên sửa, mật khẩu tạm sẽ là
--  DOI-MAT-KHAU-O-DAY — đăng nhập được, nhưng nên đổi lại sớm.)
-- ═══════════════════════════════════════════════════════════════
insert into public.app_config(key,value) values ('cmt_admin_pass','DOI-MAT-KHAU-O-DAY')
  on conflict (key) do update set value = excluded.value;
