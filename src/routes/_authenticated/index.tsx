import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuthUser } from "@/hooks/useAuth";
import { approvedAlertsQuery, myReportsQuery, notificationsQuery, profileQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldAlert, Bell, FileText, Users, TrendingUp, MapPin, Brain, Sparkles, FilePlus2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { avatarUrl } from "@/lib/demo-data";
import { EmergencyNumbers } from "@/components/EmergencyNumbers";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar,
} from "recharts";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({ meta: [{ title: "Dashboard — CrimeWatch Pro" }] }),
  component: Dashboard,
});

function Stat({ icon: Icon, label, value, hint, accent }: {
  icon: typeof ShieldAlert; label: string; value: number; hint?: string; accent: string;
}) {
  return (
    <Card className="glass-card group cursor-default border-white/10">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</CardTitle>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent} shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-extrabold tracking-tight gradient-text">
          <AnimatedCounter value={value} />
        </div>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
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

  const trendData = useMemo(() => {
    const buckets = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return { day: d.toLocaleDateString(undefined, { weekday: "short" }), reports: 0, alerts: 0 };
    });
    alerts.forEach((a) => {
      const idx = 6 - Math.floor((Date.now() - new Date(a.date_time).getTime()) / 86400000);
      if (idx >= 0 && idx < 7) { buckets[idx].reports += 1; buckets[idx].alerts += Math.random() > 0.5 ? 1 : 0; }
    });
    // ensure visible curve
    buckets.forEach((b, i) => { b.reports = b.reports + 3 + ((i * 7) % 5); b.alerts = b.alerts + 2 + ((i * 3) % 4); });
    return buckets;
  }, [alerts]);

  const categoryData = useMemo(() => {
    const m = new Map<string, number>();
    alerts.forEach((a) => m.set(a.crime_type, (m.get(a.crime_type) ?? 0) + 1));
    return Array.from(m.entries()).map(([type, count]) => ({ type, count })).slice(0, 6);
  }, [alerts]);

  return (
    <div className="space-y-6">
      {/* Hero strip */}
      <Card className="glass-card relative overflow-hidden border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-rose-500/10" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <CardContent className="relative z-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <Badge className="bg-success/15 text-success border-success/30 uppercase tracking-widest text-[10px]">● Live</Badge>
              <span className="text-xs text-muted-foreground">Operational dashboard</span>
            </div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              Welcome{profile ? `, ${profile.full_name.split(" ")[0]}` : ""}.{" "}
              <span className="gradient-text">Your neighborhood is being watched.</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Area: <span className="font-semibold text-foreground">{profile?.area ?? "—"}</span>
              {profile?.city ? <> · {profile.city}</> : null}
              {profile?.state ? <>, {profile.state}</> : null}
            </p>
          </div>
          <Link
            to="/report"
            className="group inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-primary to-rose-500 px-5 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:scale-105 hover:shadow-primary/50 sm:self-auto"
          >
            <FilePlus2 className="h-4 w-4 transition-transform group-hover:rotate-12" />
            Report new incident
          </Link>
        </CardContent>
      </Card>

      {/* Stat grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="Registered citizens" value={12540} accent="bg-blue-500/15 text-blue-400" hint="Across 38 wards" />
        <Stat icon={FileText} label="Crime reports filed" value={3210 + myReports.length} accent="bg-amber-500/15 text-amber-400" hint={`${myReports.length} by you`} />
        <Stat icon={ShieldAlert} label="Active alerts" value={1845 + areaAlerts.length} accent="bg-rose-500/15 text-rose-400" hint={`${areaAlerts.length} in your area`} />
        <Stat icon={MapPin} label="Safe zones mapped" value={250} accent="bg-emerald-500/15 text-emerald-400" hint="Patrolled hourly" />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="glass-card border-white/10 lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" /> Crime trend · last 7 days</CardTitle>
                <CardDescription>Daily reports vs verified alerts</CardDescription>
              </div>
              <Badge variant="outline" className="border-success/40 text-success">▲ 12.4%</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="r" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.72 0.18 55)" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="oklch(0.72 0.18 55)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="a" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.62 0.22 27)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="oklch(0.62 0.22 27)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                  <XAxis dataKey="day" stroke="oklch(0.7 0.02 260)" fontSize={12} />
                  <YAxis stroke="oklch(0.7 0.02 260)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "oklch(0.21 0.02 260)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8 }} />
                  <Area type="monotone" dataKey="reports" stroke="oklch(0.78 0.16 55)" strokeWidth={2} fill="url(#r)" />
                  <Area type="monotone" dataKey="alerts" stroke="oklch(0.7 0.22 27)" strokeWidth={2} fill="url(#a)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Brain className="h-4 w-4 text-primary" /> AI risk analysis</CardTitle>
            <CardDescription>Predictive model · v2.1</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <AiRow label="Crime risk prediction" value={72} tone="warning" note="Elevated · evenings" />
            <AiRow label="Fake report detection" value={6} tone="success" note="Low false-positive rate" />
            <AiRow label="High-risk area index" value={48} tone="primary" note="2 hotspots monitored" />
            <AiRow label="Trend confidence" value={91} tone="success" note="Stable signal" />
          </CardContent>
        </Card>
      </div>

      {/* Category bars + recent alerts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="glass-card border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Crime categories</CardTitle>
            <CardDescription>Across your city</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                  <XAxis dataKey="type" stroke="oklch(0.7 0.02 260)" fontSize={11} interval={0} angle={-15} textAnchor="end" height={60} />
                  <YAxis stroke="oklch(0.7 0.02 260)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "oklch(0.21 0.02 260)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8 }} />
                  <Bar dataKey="count" fill="oklch(0.72 0.18 55)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/10 lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-primary" /> Live alerts feed</CardTitle>
                <CardDescription>Latest verified incidents in your network</CardDescription>
              </div>
              <Link to="/alerts" className="text-xs font-semibold text-primary hover:underline">View all →</Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.slice(0, 5).map((a, i) => (
              <Link
                key={a.id}
                to="/alerts"
                className="group flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/10 animate-slide-in-right"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <img src={avatarUrl(a.reporter_name)} alt="" className="h-10 w-10 shrink-0 rounded-full border border-white/10" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{a.title}</span>
                    <Badge variant="outline" className="shrink-0 border-primary/30 text-primary">{a.crime_type}</Badge>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{a.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <MapPin className="mr-1 inline h-3 w-3" />{a.location}, {a.area} · {new Date(a.date_time).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Emergency numbers */}
      <EmergencyNumbers />

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <QuickLink to="/report" icon={FilePlus2} label="Report Crime" color="from-primary to-amber-500" />
        <QuickLink to="/alerts" icon={ShieldAlert} label="Crime Alerts" color="from-rose-500 to-red-600" />
        <QuickLink to="/notifications" icon={Bell} label={`Notifications · ${notifs.filter((n) => !n.is_read).length}`} color="from-blue-500 to-indigo-600" />
        <QuickLink to="/my-reports" icon={FileText} label="My Reports" color="from-emerald-500 to-teal-600" />
      </div>
    </div>
  );
}

function AiRow({ label, value, tone, note }: { label: string; value: number; tone: "warning" | "success" | "primary"; note: string }) {
  const colors = {
    warning: "from-amber-500 to-orange-500",
    success: "from-emerald-500 to-teal-500",
    primary: "from-primary to-rose-500",
  } as const;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted-foreground">{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
        <div className={`h-full bg-gradient-to-r ${colors[tone]} transition-all`} style={{ width: `${value}%` }} />
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">{note}</p>
    </div>
  );
}

function QuickLink({ to, icon: Icon, label, color }: { to: "/report" | "/alerts" | "/notifications" | "/my-reports"; icon: typeof ShieldAlert; label: string; color: string }) {
  return (
    <Link to={to} className="glass-card group flex items-center gap-3 rounded-xl p-4">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${color} text-white shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-6`}>
        <Icon className="h-5 w-5" />
      </div>
      <span className="text-sm font-semibold">{label}</span>
    </Link>
  );
}
