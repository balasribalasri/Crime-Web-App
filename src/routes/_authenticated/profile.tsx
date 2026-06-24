import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/hooks/useAuth";
import { profileQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — CrimeWatch Pro" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuthUser();
  const qc = useQueryClient();
  const { data: profile } = useQuery({ ...profileQuery(user?.id ?? ""), enabled: !!user });
  const [f, setF] = useState({ full_name: "", phone: "", address: "", area: "", city: "", state: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) setF({ full_name: profile.full_name, phone: profile.phone ?? "", address: profile.address ?? "", area: profile.area, city: profile.city, state: profile.state });
  }, [profile]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("profiles").update(f).eq("id", user!.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Profile updated");
    qc.invalidateQueries({ queryKey: ["profile", user!.id] });
  };

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader><CardTitle>My profile</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-4">
          <div><Label>Email</Label><Input value={profile?.email ?? ""} disabled /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label>Full name</Label><Input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} required /></div>
            <div><Label>Phone</Label><Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div><Label>House address</Label><Input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><Label>Area</Label><Input value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} required /></div>
            <div><Label>City</Label><Input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} required /></div>
            <div><Label>State</Label><Input value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })} required /></div>
          </div>
          <Button type="submit" disabled={saving}>Save changes</Button>
        </form>
      </CardContent>
    </Card>
  );
}
