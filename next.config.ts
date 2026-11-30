import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tắt Cache Components: app chủ yếu là trang động theo phiên đăng nhập (Supabase),
  // render động cổ điển đơn giản và ít bẫy hơn cho prototype.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
