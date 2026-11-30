/**
 * Áp dụng migration trong supabase/migrations lên project Supabase.
 * Đọc SUPABASE_DB_URL từ .env.local; mọi output đều được che mật khẩu.
 *   npm run db:push            (áp dụng)
 *   npm run db:push -- --dry-run
 */
import { config } from "dotenv";
import { spawn } from "node:child_process";

config({ path: ".env.local", quiet: true });

const dbUrl = process.env.SUPABASE_DB_URL;
if (!dbUrl) {
  console.error("Thiếu SUPABASE_DB_URL trong .env.local (Supabase → Connect → Session pooler).");
  process.exit(1);
}

const secrets = [dbUrl];
try {
  const pw = decodeURIComponent(new URL(dbUrl).password);
  if (pw) secrets.push(pw, encodeURIComponent(pw));
} catch {
  /* URL không hợp lệ — CLI sẽ báo lỗi */
}
const redact = (s: string) => secrets.reduce((acc, x) => (x ? acc.split(x).join("***") : acc), s);

const child = spawn(
  "npx",
  ["supabase", "db", "push", `--remote=${dbUrl}`, "--include-all", "--yes", ...process.argv.slice(2)],
  { env: { ...process.env, SUPABASE_YES: "1" } },
);
child.stdout.on("data", (d) => process.stdout.write(redact(String(d))));
child.stderr.on("data", (d) => process.stderr.write(redact(String(d))));
child.on("close", (code) => process.exit(code ?? 1));
