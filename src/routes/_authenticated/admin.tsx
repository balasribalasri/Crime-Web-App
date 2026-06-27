import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/hooks/useAuth";
import { adminReportsQuery, isAdminQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — CrimeWatch Pro" }] }),
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const { user } = useAuthUser();
  const { data: isAdmin, isLoading } = useQuery({ ...isAdminQuery(user?.id ?? ""), enabled: !!user });

  useEffect(() => {
    if (!isLoading && user && !isAdmin) navigate({ to: "/" });
  }, [isAdmin, isLoading, user, navigate]);

  if (!isAdmin) return <p className="text-sm text-muted-foreground">Checking access…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin verification</h1>
        <p className="text-sm text-muted-foreground">Approve or reject incoming crime reports. Approval notifies everyone in the report's area.</p>
      </div>
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        <TabsContent value="pending"><ReportsList status="pending" /></TabsContent>
        <TabsContent value="approved"><ReportsList status="approved" /></TabsContent>
        <TabsContent value="rejected"><ReportsList status="rejected" /></TabsContent>
      </Tabs>
    </div>
  );
}

function ReportsList({ status }: { status: "pending" | "approved" | "rejected" }) {
  const qc = useQueryClient();
  const { data = [] } = useQuery(adminReportsQuery(status));

  const setStatus = async (id: string, next: "approved" | "rejected") => {
    const { error } = await supabase.from("crime_reports").update({ status: next }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`Report ${next}`);
    qc.invalidateQueries({ queryKey: ["adminReports"] });
    qc.invalidateQueries({ queryKey: ["approvedAlerts"] });
  };

  if (data.length === 0) return <p className="mt-4 text-sm text-muted-foreground">No {status} reports.</p>;

  return (
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      {data.map((r) => (
        <Card key={r.id}>
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base">{r.title}</CardTitle>
              <Badge>{r.crime_type}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">{r.reporter_name} · {new Date(r.created_at).toLocaleString()}</p>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>{r.description}</p>
            {r.image_url && <img src={r.image_url} alt="" className="rounded-md border border-border/60" />}
            <p className="text-xs text-muted-foreground">📍 {r.location}, {r.area}, {r.city} · {new Date(r.date_time).toLocaleString()}</p>
            {r.crime_report_contacts?.contact_number && <p className="text-xs text-muted-foreground">☎ {r.crime_report_contacts.contact_number}</p>}
            {status === "pending" && (
              <div className="flex gap-2 pt-2">
                <Button size="sm" onClick={() => setStatus(r.id, "approved")}>Approve</Button>
                <Button size="sm" variant="destructive" onClick={() => setStatus(r.id, "rejected")}>Reject</Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
