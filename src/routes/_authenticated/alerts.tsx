import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { approvedAlertsQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/alerts")({
  head: () => ({ meta: [{ title: "Crime alerts — CrimeWatch Pro" }] }),
  component: AlertsPage,
});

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
    (!q || [a.title, a.description, a.location].some((t) => t.toLowerCase().includes(q.toLowerCase())))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Crime alerts</h1>
        <p className="text-sm text-muted-foreground">All approved reports across areas.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative sm:col-span-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search title, description, location" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={area} onValueChange={setArea}>
          <SelectTrigger><SelectValue placeholder="Filter by area" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All areas</SelectItem>
            {areas.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue placeholder="Filter by type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((a) => (
          <Card key={a.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{a.title}</CardTitle>
                <Badge>{a.crime_type}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">Reported by {a.reporter_name}</p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>{a.description}</p>
              {a.image_url && <img src={a.image_url} alt="" className="rounded-md border border-border/60 object-cover" />}
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>📍 {a.location}, {a.area}</span>
                <span>· {new Date(a.date_time).toLocaleString()}</span>
                <Badge variant="outline" className="ml-auto">{a.status}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
        {!isLoading && filtered.length === 0 && <p className="text-sm text-muted-foreground">No alerts match your filters.</p>}
      </div>
    </div>
  );
}
