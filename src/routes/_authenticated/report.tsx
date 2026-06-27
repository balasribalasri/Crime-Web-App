import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/hooks/useAuth";
import { profileQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/report")({
  head: () => ({ meta: [{ title: "Report a crime — CrimeWatch Pro" }] }),
  component: ReportPage,
});

const CRIME_TYPES = ["Theft", "Burglary", "Assault", "Vandalism", "Suspicious Activity", "Vehicle Theft", "Harassment", "Fraud", "Other"];

function ReportPage() {
  const navigate = useNavigate();
  const { user } = useAuthUser();
  const { data: profile } = useQuery({ ...profileQuery(user?.id ?? ""), enabled: !!user });

  const [form, setForm] = useState({
    title: "", crime_type: "", description: "", location: "", area: "", city: "",
    date_time: new Date().toISOString().slice(0, 16), contact_number: "",
  });
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) setForm((f) => ({ ...f, area: f.area || profile.area, city: f.city || profile.city, contact_number: f.contact_number || profile.phone || "" }));
  }, [profile]);

  const upload = async (file: File, kind: "image" | "video") => {
    const ext = file.name.split(".").pop();
    const path = `${user!.id}/${kind}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("crime-evidence").upload(path, file);
    if (error) throw error;
    const { data } = await supabase.storage.from("crime-evidence").createSignedUrl(path, 60 * 60 * 24 * 365);
    return data?.signedUrl ?? null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setLoading(true);
    try {
      let image_url: string | null = null, video_url: string | null = null;
      if (image) image_url = await upload(image, "image");
      if (video) video_url = await upload(video, "video");
      const { data: inserted, error } = await supabase.from("crime_reports").insert({
        user_id: user.id,
        reporter_name: profile.full_name,
        title: form.title,
        crime_type: form.crime_type,
        description: form.description,
        location: form.location,
        area: form.area,
        city: form.city,
        date_time: new Date(form.date_time).toISOString(),
        image_url, video_url,
        status: "pending",
      }).select("id").single();
      if (error) throw error;
      if (form.contact_number && inserted?.id) {
        await supabase.from("crime_report_contacts").insert({
          report_id: inserted.id,
          user_id: user.id,
          contact_number: form.contact_number,
        });
      }
      toast.success("Report submitted", { description: "Awaiting admin verification." });
      navigate({ to: "/my-reports" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-3xl">
      <CardHeader>
        <CardTitle>Report a crime</CardTitle>
        <CardDescription>Your report goes to admin verification before alerting your area.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Reporter name</Label><Input value={profile?.full_name ?? ""} disabled /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Crime title</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div>
              <Label>Crime type</Label>
              <Select value={form.crime_type} onValueChange={(v) => setForm({ ...form, crime_type: v })} required>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{CRIME_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Description</Label><Textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><Label>Crime location</Label><Input required placeholder="Street, landmark" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><Label>Area</Label><Input required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} /></div>
            <div><Label>City</Label><Input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            <div><Label>Date &amp; time</Label><Input type="datetime-local" required value={form.date_time} onChange={(e) => setForm({ ...form, date_time: e.target.value })} /></div>
          </div>
          <div><Label>Contact number</Label><Input value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Photo evidence</Label><Input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] ?? null)} /></div>
            <div><Label>Video evidence</Label><Input type="file" accept="video/*" onChange={(e) => setVideo(e.target.files?.[0] ?? null)} /></div>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Submit report
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
