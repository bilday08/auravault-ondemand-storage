@AGENTS.md

# Aura Vault – quy ước dự án

- Next.js 16 (App Router): dùng `proxy.ts` (không phải middleware), `cookies()`/`params` là async.
- Giá: **chỉ** đọc/tính qua `lib/pricing` (`config.ts` = bảng giá PDF, `engine.ts` = tính toán). Không hard-code giá ở UI. Thêm quy tắc mới phải kèm test trong `engine.test.ts`.
- Supabase: đọc qua `lib/supabase/server.ts` (session + RLS). Ghi qua Server Action sau `requireUser()/requireAdmin()` rồi dùng `createAdminClient()`; luôn tính lại giá ở server.
- Storage private (`box-photos`, `signatures`, `student-cards`, `claims`) — hiển thị bằng signed URL.
- UI tiếng Việt có dấu; tiền dùng `formatVnd()`.
- Env: template ở `env.example` → `.env.local` (không commit, không đọc/in secret).
- Kiểm tra trước khi commit: `npm run lint && npm run test && npm run build`.
