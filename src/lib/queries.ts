import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_REPORTS } from "@/lib/demo-data";

export const profileQuery = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const isAdminQuery = (userId: string) =>
  queryOptions({
    queryKey: ["isAdmin", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });

export const notificationsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["notifications", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

export const myReportsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["myReports", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("crime_reports").select("*").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

export const approvedAlertsQuery = queryOptions({
  queryKey: ["approvedAlerts"],
  queryFn: async () => {
    const { data, error } = await supabase.from("crime_reports").select("*").eq("status", "approved").order("date_time", { ascending: false });
    if (error) throw error;
    // Merge realistic demo reports so the platform always looks active.
    const demo = DEMO_REPORTS.map((d) => ({
      ...d, user_id: null, video_url: null, created_at: d.date_time, updated_at: d.date_time,
      reviewed_by: null, reviewed_at: d.date_time, rejection_reason: null,
    })) as unknown as typeof data;
    return [...(data ?? []), ...(demo ?? [])];
  },
});

export const adminReportsQuery = (status: "pending" | "approved" | "rejected") =>
  queryOptions({
    queryKey: ["adminReports", status],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("crime_reports")
        .select("*, crime_report_contacts(contact_number)")
        .eq("status", status)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
