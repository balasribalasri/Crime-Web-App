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

function AuthPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/" }); });
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold">CrimeWatch Pro</h1>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Neighborhood safety network</p>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
            <CardDescription>Sign in to report and receive area-based crime alerts.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="grid w-full grid-cols-3">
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
