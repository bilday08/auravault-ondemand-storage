import { AppShell } from "@/components/app/app-shell";
import { RealtimeListener } from "@/components/app/realtime";
import { requireUser } from "@/lib/auth";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, supabase } = await requireUser("/app/kho");
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .is("read_at", null);

  return (
    <AppShell name={profile.full_name} phone={profile.phone} unread={count ?? 0} isAdmin={profile.role === "admin"}>
      <RealtimeListener userId={user.id} />
      {children}
    </AppShell>
  );
}
