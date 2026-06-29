import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — CrimeWatch Pro" }, { name: "description", content: "Sign in or register for CrimeWatch Pro." }] }),
  component: AuthPage,
});

// Cinematic public-safety themed slideshow (Unsplash, no auth)
const SLIDES = [
  "https://images.unsplash.com/photo-1453873531674-2151bcd01707?auto=format&fit=crop&w=2000&q=70", // police car at night
  "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=2000&q=70", // CCTV camera
  "https://images.unsplash.com/photo-1573497019418-b400bb3ab074?auto=format&fit=crop&w=2000&q=70", // city street night
  "https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=2000&q=70", // emergency lights
  "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&w=2000&q=70", // urban surveillance
];

function AuthPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/" }); });
  }, [navigate]);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative flex min-h-screen w-full overflow-hidden">
      {/* Cinematic slideshow background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {SLIDES.map((src, i) => (
          <div
            key={src}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-[1800ms] ease-in-out"
            style={{
              backgroundImage: `url(${src})`,
              opacity: i === slide ? 1 : 0,
              transform: i === slide ? "scale(1.05)" : "scale(1)",
              transition: "opacity 1800ms ease-in-out, transform 7000ms ease-out",
            }}
          />
        ))}
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/75 to-background/95" />
        {/* Glow blobs */}
        <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,oklch(0.72_0.18_55/0.35),transparent_70%)] blur-3xl animate-float-slow" />
        <div className="absolute -bottom-40 -right-20 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,oklch(0.55_0.22_260/0.35),transparent_70%)] blur-3xl animate-float-fast" />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.05]" style={{
          backgroundImage: "linear-gradient(oklch(1 0 0 / 0.6) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }} />
        {/* Floating particles */}
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} className="absolute h-1 w-1 rounded-full bg-primary/60 animate-float-slow" style={{
            top: `${(i * 53) % 100}%`, left: `${(i * 37) % 100}%`,
            animationDelay: `${i * 0.4}s`, opacity: 0.4 + (i % 5) * 0.1,
            boxShadow: "0 0 12px oklch(0.72 0.18 55 / 0.8)",
          }} />
        ))}
      </div>


      {/* Hero panel */}
      <div className="relative hidden flex-1 flex-col justify-between p-10 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-amber-500 to-rose-500 text-primary-foreground shadow-2xl shadow-primary/40 animate-pulse-glow">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight gradient-text">CrimeWatch Pro</h1>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">National Community Safety Network</p>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-success">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" /> Live · Realtime channel
            </span>
            <h2 className="text-5xl font-extrabold leading-tight">
              Your neighborhood,<br />
              <span className="gradient-text">always watching out.</span>
            </h2>
            <p className="mt-4 max-w-md text-base text-muted-foreground">
              Report incidents, receive area-based alerts, and help build a verified, real-time safety map for every street.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md">
            {[
              { v: "12,540", l: "Citizens" },
              { v: "3,210", l: "Reports" },
              { v: "1,845", l: "Alerts" },
              { v: "250", l: "Safe zones" },
            ].map((s) => (
              <div key={s.l} className="glass-card rounded-xl p-3">
                <div className="text-2xl font-extrabold gradient-text">{s.v}</div>
                <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">© CrimeWatch Pro · Encrypted · Operated by community stewards.</p>
      </div>

      {/* Auth card */}
      <div className="relative flex w-full flex-1 items-center justify-center p-4 lg:max-w-md lg:p-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-rose-500 text-primary-foreground shadow-lg">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold gradient-text">CrimeWatch Pro</h1>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Neighborhood safety network</p>
            </div>
          </div>
          <Card className="glass-card border-white/10 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>Sign in to your secure operations console.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList className="grid w-full grid-cols-3 bg-white/5">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                  <TabsTrigger value="forgot">Reset</TabsTrigger>
                </TabsList>
                <TabsContent value="login"><LoginForm /></TabsContent>
                <TabsContent value="register"><RegisterForm /></TabsContent>
                <TabsContent value="forgot"><ForgotForm /></TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function LoginForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const pwd = password.length >= 6 ? password : (password + "demo!!").slice(0, 12);
    let { error } = await supabase.auth.signInWithPassword({ email, password: pwd });
    if (error) {
      // Demo mode: auto-create the account on first login attempt
      const { error: signUpErr } = await supabase.auth.signUp({
        email,
        password: pwd,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            full_name: email.split("@")[0],
            area: "Demo Area",
            city: "Demo City",
            state: "Demo State",
          },
        },
      });
      if (signUpErr && !/registered|already/i.test(signUpErr.message)) {
        setLoading(false);
        return toast.error(signUpErr.message);
      }
      ({ error } = await supabase.auth.signInWithPassword({ email, password: pwd }));
    }
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Signed in");
    navigate({ to: "/" });
  };

  const googleSignIn = async () => {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) return toast.error(result.error.message);
    if (result.redirected) return;
    navigate({ to: "/" });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3 pt-4">
      <div><Label htmlFor="le">Email</Label><Input id="le" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <div><Label htmlFor="lp">Password</Label><Input id="lp" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Sign in
      </Button>
      <div className="relative my-2"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div><div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">or</span></div></div>
      <Button type="button" variant="outline" className="w-full" onClick={googleSignIn}>Continue with Google</Button>
    </form>
  );
}

function RegisterForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "", phone: "", email: "", address: "", area: "", city: "", state: "", password: "",
  });
  const upd = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          full_name: form.full_name, phone: form.phone, address: form.address,
          area: form.area, city: form.city, state: form.state,
        },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created", { description: "You can now sign in." });
    navigate({ to: "/" });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3 pt-4">
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Full name</Label><Input value={form.full_name} onChange={upd("full_name")} required /></div>
        <div><Label>Phone</Label><Input value={form.phone} onChange={upd("phone")} required /></div>
      </div>
      <div><Label>Email</Label><Input type="email" value={form.email} onChange={upd("email")} required /></div>
      <div><Label>House address</Label><Input value={form.address} onChange={upd("address")} required /></div>
      <div className="grid grid-cols-3 gap-3">
        <div><Label>Area</Label><Input value={form.area} onChange={upd("area")} placeholder="e.g. Anna Nagar" required /></div>
        <div><Label>City</Label><Input value={form.city} onChange={upd("city")} required /></div>
        <div><Label>State</Label><Input value={form.state} onChange={upd("state")} required /></div>
      </div>
      <div><Label>Password</Label><Input type="password" value={form.password} onChange={upd("password")} required minLength={6} /></div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create account
      </Button>
    </form>
  );
}

function ForgotForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Reset email sent");
  };
  return (
    <form onSubmit={onSubmit} className="space-y-3 pt-4">
      <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Send reset link
      </Button>
    </form>
  );
}
