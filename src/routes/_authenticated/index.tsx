import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuthUser } from "@/hooks/useAuth";
import { approvedAlertsQuery, myReportsQuery, notificationsQuery, profileQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldAlert, Bell, FileText, PhoneCall } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({ meta: [{ title: "Dashboard — CrimeWatch Pro" }] }),
  component: Dashboard,
});

function Stat({ icon: Icon, label, value, hint }: { icon: typeof ShieldAlert; label: string; value: string | number; hint?: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tabular-nums">{value}</div>
        {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { user } = useAuthUser();
  const uid = user?.id ?? "";
  const { data: profile } = useQuery({ ...profileQuery(uid), enabled: !!uid });
  const { data: notifs = [] } = useQuery({ ...notificationsQuery(uid), enabled: !!uid });
  const { data: myReports = [] } = useQuery({ ...myReportsQuery(uid), enabled: !!uid });
  const { data: alerts = [] } = useQuery(approvedAlertsQuery);

  const areaAlerts = alerts.filter((a) => a.area === profile?.area);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome{profile ? `, ${profile.full_name.split(" ")[0]}` : ""}</h1>
          <p className="text-sm text-muted-foreground">
            Area: <span className="text-foreground font-medium">{profile?.area ?? "—"}</span> · {profile?.city ?? ""}{profile?.state ? `, ${profile.state}` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={ShieldAlert} label="Active alerts in your area" value={areaAlerts.length} hint="Approved & current" />
        <Stat icon={Bell} label="Total notifications" value={notifs.length} hint={`${notifs.filter((n) => !n.is_read).length} unread`} />
        <Stat icon={FileText} label="My crime reports" value={myReports.length} />
        <Stat icon={PhoneCall} label="Emergency" value="100" hint="Police helpline" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent alerts in {profile?.area ?? "your area"}</CardTitle>
          <CardDescription>Approved reports from neighbors</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {areaAlerts.length === 0 && <p className="text-sm text-muted-foreground">No active alerts. Stay safe.</p>}
          {areaAlerts.slice(0, 5).map((a) => (
            <Link key={a.id} to="/alerts" className="flex items-start gap-3 rounded-md border border-border/60 p-3 hover:bg-accent">
              <ShieldAlert className="mt-0.5 h-4 w-4 text-primary" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{a.title}</span>
                  <Badge variant="outline">{a.crime_type}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{a.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">{a.location} · {new Date(a.date_time).toLocaleString()}</p>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
