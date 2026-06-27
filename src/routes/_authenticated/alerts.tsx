import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { approvedAlertsQuery } from "@/lib/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Clock, Eye, MessageSquare, Share2 } from "lucide-react";
import { avatarUrl } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/alerts")({
  head: () => ({ meta: [{ title: "Crime alerts — CrimeWatch Pro" }] }),
  component: AlertsPage,
});

function timeAgo(d: string) {
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function AlertsPage() {
  const { data: alerts = [], isLoading } = useQuery(approvedAlertsQuery);
  const [q, setQ] = useState("");
  const [area, setArea] = useState("all");
  const [type, setType] = useState("all");

  const areas = useMemo(() => Array.from(new Set(alerts.map((a) => a.area))), [alerts]);
  const types = useMemo(() => Array.from(new Set(alerts.map((a) => a.crime_type))), [alerts]);

  const filtered = alerts.filter((a) =>
    (area === "all" || a.area === area) &&
    (type === "all" || a.crime_type === type) &&
    (!q || [a.title, a.description, a.location].some((t) => (t ?? "").toLowerCase().includes(q.toLowerCase())))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">Crime <span className="gradient-text">alerts feed</span></h1>
          <p className="text-sm text-muted-foreground">Verified incidents shared across your community network.</p>
        </div>
        <Badge variant="outline" className="self-start border-success/40 text-success">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
          {filtered.length} live alerts
        </Badge>
      </div>

      <Card className="glass-card border-white/10">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
          <div className="relative sm:col-span-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="border-white/10 bg-white/5 pl-9" placeholder="Search incidents…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={area} onValueChange={setArea}>
            <SelectTrigger className="border-white/10 bg-white/5"><SelectValue placeholder="Filter by area" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All areas</SelectItem>
              {areas.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="border-white/10 bg-white/5"><SelectValue placeholder="Filter by type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((a, i) => (
          <Card
            key={a.id}
            className="glass-card group overflow-hidden border-white/10 animate-slide-in-right"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            {a.image_url && (
              <div className="relative h-52 w-full overflow-hidden">
                <img src={a.image_url} alt={a.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                <Badge className="absolute right-3 top-3 border-primary/30 bg-primary/90 text-primary-foreground shadow-lg">
                  {a.crime_type}
                </Badge>
                <Badge className="absolute left-3 top-3 border-success/30 bg-success/90 text-success-foreground shadow-lg">
                  ✓ Verified
                </Badge>
              </div>
            )}
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center gap-3">
                <img src={avatarUrl(a.reporter_name)} alt="" className="h-10 w-10 rounded-full border border-white/10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.reporter_name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> {timeAgo(a.date_time)} · <MapPin className="h-3 w-3" /> {a.area}
                  </p>
                </div>
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight">{a.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
              </div>
              <p className="text-xs text-muted-foreground">📍 {a.location}, {a.city}</p>
              <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs text-muted-foreground">
                <button className="flex items-center gap-1.5 transition-colors hover:text-primary"><Eye className="h-4 w-4" /> {120 + (i * 17) % 380}</button>
                <button className="flex items-center gap-1.5 transition-colors hover:text-primary"><MessageSquare className="h-4 w-4" /> {3 + i % 12}</button>
                <button className="flex items-center gap-1.5 transition-colors hover:text-primary"><Share2 className="h-4 w-4" /> Share</button>
                <Badge variant="outline" className="border-white/10">{a.status}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
        {!isLoading && filtered.length === 0 && <p className="text-sm text-muted-foreground">No alerts match your filters.</p>}
      </div>
    </div>
  );
}
