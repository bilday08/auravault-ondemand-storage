import { Ban, Calendar, RotateCcw, ShieldCheck, TriangleAlert, Wallet, type LucideIcon } from "lucide-react";

/** Icon cho từng nhóm câu hỏi (khóa `icon` trong FAQ_GROUPS). */
export const FAQ_ICONS: Record<string, LucideIcon> = {
  ban: Ban,
  rotate: RotateCcw,
  calendar: Calendar,
  alert: TriangleAlert,
  shield: ShieldCheck,
  wallet: Wallet,
};
