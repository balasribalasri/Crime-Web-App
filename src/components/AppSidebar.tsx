import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";
import { LayoutDashboard, FilePlus2, ShieldAlert, Bell, Map, FileText, User as UserIcon, LogOut, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/hooks/useAuth";
import { isAdminQuery } from "@/lib/queries";
import { toast } from "sonner";

const items = [
  { title: "Dashboard", url: "/" as const, icon: LayoutDashboard },
  { title: "Report Crime", url: "/report" as const, icon: FilePlus2 },
  { title: "Crime Alerts", url: "/alerts" as const, icon: ShieldAlert },
  { title: "Notifications", url: "/notifications" as const, icon: Bell },
  { title: "Crime Map", url: "/map" as const, icon: Map },
  { title: "My Reports", url: "/my-reports" as const, icon: FileText },
  { title: "Profile", url: "/profile" as const, icon: UserIcon },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { user } = useAuthUser();
  const { data: isAdmin } = useQuery({ ...isAdminQuery(user?.id ?? ""), enabled: !!user });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/auth", replace: true });
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-white/5 bg-sidebar/80 backdrop-blur-xl">
      <SidebarHeader className="px-3 py-4">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-amber-500 to-rose-500 text-primary-foreground shadow-lg shadow-primary/30 animate-pulse-glow">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight gradient-text">CrimeWatch</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Pro · Secure Net</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/80">Operations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={active} className="group relative my-0.5 h-10 overflow-hidden rounded-lg transition-all hover:translate-x-0.5">
                      <Link to={item.url} className="flex items-center gap-3">
                        <span className={`absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary to-rose-500 transition-all ${active ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`} />
                        <item.icon className={`h-4 w-4 transition-all ${active ? "text-primary drop-shadow-[0_0_6px_oklch(0.72_0.18_55/0.8)]" : "group-hover:text-primary group-hover:scale-110"}`} />
                        <span className="text-sm font-medium">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              {isAdmin && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === "/admin"} className="group relative my-0.5 h-10 overflow-hidden rounded-lg hover:translate-x-0.5">
                    <Link to="/admin" className="flex items-center gap-3">
                      <ShieldCheck className="h-4 w-4 text-success group-hover:scale-110" />
                      <span className="text-sm font-medium">Admin Console</span>
                      <span className="ml-auto rounded-full bg-success/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-success">Live</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="mx-2 mb-2 rounded-lg border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-3 text-xs">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-success" /></span>
            Network status
          </div>
          <p className="mt-1 text-muted-foreground">Realtime channel active · 0 incidents disrupted</p>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} className="group transition-all hover:bg-destructive/10 hover:text-destructive">
              <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
