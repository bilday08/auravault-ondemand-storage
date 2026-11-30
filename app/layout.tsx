import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-sans",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Aura Vault – Kho riêng trong điện thoại",
    template: "%s · Aura Vault",
  },
  description:
    "Dịch vụ lưu trữ đồ cá nhân theo thùng tại TP.HCM: nhân viên đến tận nhà lấy, đóng gói, cất kho chống ẩm và giao lại khi bạn cần. Giá minh bạch, không phí ẩn.",
};

export const viewport: Viewport = {
  themeColor: "#0f5e5b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster theme="light" position="top-center" richColors />
      </body>
    </html>
  );
}
