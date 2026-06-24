import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/hooks/useAuth";
import { notificationsQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{ title: "Notifications — CrimeWatch Pro" }] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { user } = useAuthUser();
  const qc = useQueryClient();
  const { data = [] } = useQuery({ ...notificationsQuery(user?.id ?? ""), enabled: !!user });

  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel(`notif-page-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, () => {
        qc.invalidateQueries({ queryKey: ["notifications", user.id] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, qc]);

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["notifications", user!.id] });
  };
  const markAll = async () => {
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user!.id).eq("is_read", false);
    qc.invalidateQueries({ queryKey: ["notifications", user!.id] });
    toast.success("All marked read");
  };
  const remove = async (id: string) => {
    await supabase.from("notifications").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["notifications", user!.id] });
  };

  const unread = data.filter((n) => !n.is_read);
  const read = data.filter((n) => n.is_read);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-muted-foreground">{unread.length} unread · {read.length} read</p>
        </div>
        {unread.length > 0 && <Button variant="outline" onClick={markAll}>Mark all read</Button>}
      </div>

      <Section title="Unread" items={unread} onRead={markRead} onRemove={remove} />
      <Section title="Read" items={read} onRead={markRead} onRemove={remove} />
    </div>
  );
}

function Section({ title, items, onRead, onRemove }: { title: string; items: Array<{ id: string; message: string; area: string; is_read: boolean; created_at: string }>; onRead: (id: string) => void; onRemove: (id: string) => void }) {
  if (items.length === 0) return null;
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {items.map((n) => (
          <div key={n.id} className={`flex items-start gap-3 rounded-md border border-border/60 p-3 ${!n.is_read ? "bg-accent/40" : ""}`}>
            <Badge variant={n.is_read ? "secondary" : "default"} className="mt-0.5">{n.area}</Badge>
            <div className="flex-1">
              <p className="text-sm">{n.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p>
            </div>
            {!n.is_read && <Button size="icon" variant="ghost" onClick={() => onRead(n.id)} title="Mark read"><Check className="h-4 w-4" /></Button>}
            <Button size="icon" variant="ghost" onClick={() => onRemove(n.id)} title="Delete"><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
