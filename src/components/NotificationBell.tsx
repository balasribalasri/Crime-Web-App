import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/hooks/useAuth";
import { notificationsQuery } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export function NotificationBell() {
  const { user } = useAuthUser();
  const qc = useQueryClient();
  const { data } = useQuery({ ...notificationsQuery(user?.id ?? ""), enabled: !!user });
  const unread = (data ?? []).filter((n) => !n.is_read).length;
  const [ring, setRing] = useState(false);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`notif-${user.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, (payload) => {
        const n = payload.new as { message: string };
        toast.warning("⚠ New Crime Alert", { description: n.message });
        setRing(true);
        setTimeout(() => setRing(false), 1500);
        qc.invalidateQueries({ queryKey: ["notifications", user.id] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, qc]);

  return (
    <Link
      to="/notifications"
      className="group relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-all hover:border-primary/40 hover:bg-primary/10 hover:shadow-[0_0_24px_-6px_oklch(0.72_0.18_55/0.6)]"
    >
      <Bell className={`h-[18px] w-[18px] transition-transform group-hover:scale-110 ${ring ? "animate-bell-ring" : ""}`} />
      {unread > 0 && (
        <>
          <span className="absolute -right-1 -top-1 inline-flex h-5 w-5 animate-ping rounded-full bg-destructive/60" />
          <Badge variant="destructive" className="absolute -right-1 -top-1 h-5 min-w-5 rounded-full px-1 text-[10px] shadow-lg shadow-destructive/40">
            {unread > 9 ? "9+" : unread}
          </Badge>
        </>
      )}
    </Link>
  );
}
