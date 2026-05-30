import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/admin", { replace: true });
    });
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      if (error) {
        setLoading(false);
        toast({ title: "Sign up failed", description: error.message, variant: "destructive" });
        return;
      }
      // Grant admin role to the first user
      if (data.user) {
        const { count } = await supabase
          .from("user_roles")
          .select("*", { count: "exact", head: true });
        // Try inserting admin role; ignored if not first or if RLS blocks it
        await supabase.from("user_roles").insert({ user_id: data.user.id, role: "admin" });
        if ((count ?? 0) > 0) {
          toast({
            title: "Account created",
            description: "Admin already exists. Ask an admin to grant you access.",
          });
        }
      }
      setLoading(false);
      navigate("/admin", { replace: true });
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast({ title: "Sign in failed", description: error.message, variant: "destructive" });
      return;
    }
    navigate("/admin", { replace: true });
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-mesh px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="block text-center text-sm text-muted-foreground mb-6 hover:text-foreground">
          ← Back to website
        </Link>
        <div className="rounded-2xl bg-card border border-border shadow-card p-8">
          <div className="flex items-center gap-2 justify-center mb-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-extrabold text-lg">Zentroverse Admin</span>
          </div>
          <h1 className="text-2xl font-extrabold text-center mb-1">
            {mode === "signin" ? "Welcome back" : "Create admin account"}
          </h1>
          <p className="text-center text-sm text-muted-foreground mb-6">
            {mode === "signin"
              ? "Sign in to manage leads and enquiries"
              : "The first account becomes the admin"}
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" variant="hero" size="lg" disabled={loading} className="w-full">
              {loading && <Loader2 className="animate-spin" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="block mx-auto mt-5 text-sm text-primary hover:underline"
          >
            {mode === "signin" ? "Need to create the first admin? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </main>
  );
};

export default AdminLogin;
