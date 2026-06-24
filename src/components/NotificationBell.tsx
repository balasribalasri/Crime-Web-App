import { useEffect } from "react";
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

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`notif-${user.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, (payload) => {
        const n = payload.new as { message: string };
        toast.warning("New Crime Alert", { description: n.message });
        qc.invalidateQueries({ queryKey: ["notifications", user.id] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, qc]);

  return (
    <Link to="/notifications" className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent">
      <Bell className="h-5 w-5" />
      {unread > 0 && (
        <Badge variant="destructive" className="absolute -right-1 -top-1 h-5 min-w-5 rounded-full px-1 text-[10px]">
          {unread > 9 ? "9+" : unread}
        </Badge>
      )}
    </Link>
  );
}
