import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/hooks/useAuth";
import { notificationsQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Check, Trash2, Search, Bell, BellRing } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{ title: "Notifications — CrimeWatch Pro" }] }),
  component: NotificationsPage,
});

type Notif = { id: string; message: string; area: string; is_read: boolean; created_at: string };

function NotificationsPage() {
  const { user } = useAuthUser();
  const qc = useQueryClient();
  const { data = [] } = useQuery({ ...notificationsQuery(user?.id ?? ""), enabled: !!user });
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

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

  const filtered = useMemo(() => {
    return (data as Notif[]).filter((n) => {
      if (filter === "unread" && n.is_read) return false;
      if (filter === "read" && !n.is_read) return false;
      if (q && !`${n.message} ${n.area}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [data, filter, q]);

  const unread = (data as Notif[]).filter((n) => !n.is_read);

  return (
    <div className="space-y-6">
      <Card className="glass-card border-white/10">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-rose-500 text-white shadow-lg shadow-primary/30">
              {unread.length > 0 ? <BellRing className="h-5 w-5 animate-bell-ring" /> : <Bell className="h-5 w-5" />}
            </div>
            <div>
              <h1 className="text-2xl font-bold">Notification Center</h1>
              <p className="text-sm text-muted-foreground">{unread.length} unread · {data.length} total</p>
            </div>
          </div>
          {unread.length > 0 && <Button onClick={markAll}><Check className="mr-2 h-4 w-4" /> Mark all read</Button>}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search notifications…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="flex gap-2">
              {(["all", "unread", "read"] as const).map((f) => (
                <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">
                  {f}
                </Button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-muted-foreground">
              No notifications match your filters.
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((n, i) => (
                <div
                  key={n.id}
                  className={`group flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/10 animate-slide-in-right ${!n.is_read ? "ring-1 ring-primary/30" : ""}`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <Badge variant={n.is_read ? "secondary" : "default"} className="mt-0.5 shrink-0">{n.area}</Badge>
                  <div className="flex-1">
                    <p className="text-sm">{n.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                  {!n.is_read && (
                    <Button size="icon" variant="ghost" onClick={() => markRead(n.id)} title="Mark read">
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button size="icon" variant="ghost" onClick={() => remove(n.id)} title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
