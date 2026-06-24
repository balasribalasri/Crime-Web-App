import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuthUser } from "@/hooks/useAuth";
import { myReportsQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/my-reports")({
  head: () => ({ meta: [{ title: "My reports — CrimeWatch Pro" }] }),
  component: MyReports,
});

const STATUS_COLORS = { pending: "secondary", approved: "default", rejected: "destructive" } as const;

function MyReports() {
  const { user } = useAuthUser();
  const { data = [] } = useQuery({ ...myReportsQuery(user?.id ?? ""), enabled: !!user });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>My reports</CardTitle>
        <Button asChild><Link to="/report">New report</Link></Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.title}</TableCell>
                <TableCell>{r.area}</TableCell>
                <TableCell>{new Date(r.date_time).toLocaleDateString()}</TableCell>
                <TableCell><Badge variant={STATUS_COLORS[r.status as keyof typeof STATUS_COLORS] ?? "secondary"}>{r.status}</Badge></TableCell>
              </TableRow>
            ))}
            {data.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-6">No reports yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
