-- Project Supabase mới không còn tự cấp quyền trên bảng trong schema public cho các role API.
-- Quy ước của app: người dùng đăng nhập chỉ ĐỌC (RLS lọc từng dòng); mọi thao tác GHI đi qua
-- Server Actions dùng secret key (service_role) sau khi đã kiểm tra quyền (requireUser/requireAdmin).

grant usage on schema public to anon, authenticated, service_role;

-- Server (secret key)
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Người dùng đăng nhập: chỉ đọc, RLS quyết định dòng nào được thấy (cũng cần cho Realtime)
grant select on all tables in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Bảng/sequence tạo sau này cũng theo cùng quy ước
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
alter default privileges in schema public grant select on tables to authenticated;
