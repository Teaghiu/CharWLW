-- ════════════════════════════════════════════════════════════════════
-- REQ SLOT — "MÈO GOM XU" · BẢN THỬ ĐẦU TIÊN CHƯA DÙNG FILE NÀY
-- Khi bạn duyệt bản test (req-slot-test.html) và muốn ghép vào req.html
-- thật, MỚI chạy file này 1 lần duy nhất trong Supabase → SQL Editor → Run.
-- (Cùng kiểu RPC với req-1-core.sql hiện có — người ngoài chỉ gọi hàm,
--  không đọc được bảng; mở slot vẫn cần mật khẩu quản trị của req.html.)
-- ════════════════════════════════════════════════════════════════════

-- 1) Bảng ghi "lượt muốn thêm slot" — mỗi thiết bị tối đa 1 lượt/tháng
create table if not exists req_wish (
  period     text not null,                 -- VD: 2027-01
  device     text not null,                 -- mã thiết bị (không phải tài khoản)
  created_at timestamptz not null default now(),
  primary key (period, device)
);

alter table req_wish enable row level security;

create policy "req_wish_select_all" on req_wish
  for select to anon using (true);

create policy "req_wish_insert_own" on req_wish
  for insert to anon with check (true);

-- 2) Hàm cộng 1 lượt muốn — trả về TỔNG LƯỢT MUỐN tháng đó (số trần trụi XX)
create or replace function req_wish_add(p_period text, p_device text)
returns int language sql security definer set search_path = public as $$
  insert into req_wish (period, device) values (p_period, p_device)
  on conflict (period, device) do nothing;
  select count(*)::int from req_wish where period = p_period;
$$;

grant execute on function req_wish_add(text, text) to anon;

-- 3) Hàm đếm tổng (cho #ADMIN hiển thị số XX)
create or replace function req_wish_count(p_period text)
returns int language sql security definer set search_path = public as $$
  select count(*)::int from req_wish where period = p_period;
$$;

grant execute on function req_wish_count(text) to anon;

-- 4) Bật realtime: khi ADMIN mở slot / khi có lượt muốn mới,
--    mọi máy đang mở web sẽ tự cập nhật KHÔNG cần tải lại trang
alter publication supabase_realtime add table req_wish;

-- ═══════════════ HẾT — chạy MỘT lần là xong ═══════════════
