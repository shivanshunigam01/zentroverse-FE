import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LogOut, Search, ShieldCheck, Mail, Phone, MapPin, Building2,
  Package, Calendar, Loader2, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string | null;
  business_type: string | null;
  product_interest: string | null;
  message: string | null;
  source: string | null;
  status: "new" | "contacted" | "qualified" | "won" | "lost";
  admin_notes: string | null;
  created_at: string;
};

const STATUS_COLORS: Record<Lead["status"], string> = {
  new: "bg-sky-500/15 text-sky-600 border-sky-500/30",
  contacted: "bg-amber-500/15 text-amber-600 border-amber-500/30",
  qualified: "bg-violet-500/15 text-violet-600 border-violet-500/30",
  won: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
  lost: "bg-rose-500/15 text-rose-600 border-rose-500/30",
};

const AdminLeads = () => {
  const navigate = useNavigate();
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Lead["status"]>("all");
  const [selected, setSelected] = useState<Lead | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate("/admin/login", { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/admin/login", { replace: true });
        return;
      }
      setUserEmail(user.email ?? null);
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const admin = !!roles?.some((r) => r.role === "admin");
      setIsAdmin(admin);
      setAuthReady(true);
      if (admin) await fetchLeads();
      else setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    setLoading(false);
    if (error) {
      toast({ title: "Failed to load leads", description: error.message, variant: "destructive" });
      return;
    }
    setLeads((data ?? []) as Lead[]);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login", { replace: true });
  };

  const updateLead = async (id: string, patch: Partial<Lead>) => {
    const { error } = await supabase.from("leads").update(patch).eq("id", id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    if (selected?.id === id) setSelected({ ...selected, ...patch } as Lead);
  };

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (!s) return true;
      return [l.name, l.email, l.phone, l.city, l.business_type, l.product_interest]
        .filter(Boolean).join(" ").toLowerCase().includes(s);
    });
  }, [leads, search, statusFilter]);

  const counts = useMemo(() => {
    const c = { total: leads.length, new: 0, contacted: 0, qualified: 0, won: 0, lost: 0 } as Record<string, number>;
    leads.forEach((l) => { c[l.status] = (c[l.status] ?? 0) + 1; });
    return c;
  }, [leads]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md text-center rounded-2xl bg-card border border-border p-8 shadow-card">
          <ShieldCheck className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <h1 className="text-xl font-extrabold mb-2">No admin access</h1>
          <p className="text-sm text-muted-foreground mb-5">
            Signed in as <span className="font-semibold">{userEmail}</span>, but this account doesn't have admin privileges.
          </p>
          <Button onClick={signOut} variant="outline" className="w-full">
            <LogOut /> Sign out
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <header className="bg-card border-b border-border sticky top-0 z-30">
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <ShieldCheck className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-extrabold">Zentroverse Admin</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs text-muted-foreground">{userEmail}</span>
            <Button size="sm" variant="outline" onClick={fetchLeads}><RefreshCw /> Refresh</Button>
            <Button size="sm" variant="ghost" onClick={signOut}><LogOut /> Sign out</Button>
          </div>
        </div>
      </header>

      <div className="container py-8">
        <h1 className="text-2xl md:text-3xl font-extrabold mb-1">Leads & Enquiries</h1>
        <p className="text-sm text-muted-foreground mb-6">Manage incoming enquiries from the website.</p>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
          {[
            { label: "Total", value: counts.total, color: "text-foreground" },
            { label: "New", value: counts.new ?? 0, color: "text-sky-600" },
            { label: "Contacted", value: counts.contacted ?? 0, color: "text-amber-600" },
            { label: "Qualified", value: counts.qualified ?? 0, color: "text-violet-600" },
            { label: "Won", value: counts.won ?? 0, color: "text-emerald-600" },
            { label: "Lost", value: counts.lost ?? 0, color: "text-rose-600" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-card border border-border p-4">
              <div className="text-xs text-muted-foreground">{s.label}</div>
              <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, phone, city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="won">Won</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-2xl bg-card border border-border overflow-hidden">
          {loading ? (
            <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No leads yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr className="text-left">
                    <th className="p-3 font-semibold">Lead</th>
                    <th className="p-3 font-semibold hidden md:table-cell">Contact</th>
                    <th className="p-3 font-semibold hidden lg:table-cell">Type</th>
                    <th className="p-3 font-semibold hidden lg:table-cell">Product</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold hidden md:table-cell">When</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((l) => (
                    <tr
                      key={l.id}
                      onClick={() => setSelected(l)}
                      className="border-t border-border hover:bg-muted/30 cursor-pointer transition-colors"
                    >
                      <td className="p-3">
                        <div className="font-semibold">{l.name}</div>
                        <div className="text-xs text-muted-foreground md:hidden">{l.email}</div>
                      </td>
                      <td className="p-3 hidden md:table-cell">
                        <div>{l.email}</div>
                        <div className="text-xs text-muted-foreground">{l.phone}</div>
                      </td>
                      <td className="p-3 hidden lg:table-cell">{l.business_type ?? "—"}</td>
                      <td className="p-3 hidden lg:table-cell">{l.product_interest ?? "—"}</td>
                      <td className="p-3">
                        <Badge variant="outline" className={STATUS_COLORS[l.status]}>{l.status}</Badge>
                      </td>
                      <td className="p-3 hidden md:table-cell text-muted-foreground text-xs">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between gap-3">
                  <span>{selected.name}</span>
                  <Badge variant="outline" className={STATUS_COLORS[selected.status]}>{selected.status}</Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <Row icon={Mail} label="Email" value={<a className="text-primary hover:underline" href={`mailto:${selected.email}`}>{selected.email}</a>} />
                <Row icon={Phone} label="Phone" value={<a className="text-primary hover:underline" href={`tel:${selected.phone}`}>{selected.phone}</a>} />
                {selected.city && <Row icon={MapPin} label="City" value={selected.city} />}
                {selected.business_type && <Row icon={Building2} label="Business" value={selected.business_type} />}
                {selected.product_interest && <Row icon={Package} label="Product" value={selected.product_interest} />}
                <Row icon={Calendar} label="Submitted" value={new Date(selected.created_at).toLocaleString()} />
                {selected.message && (
                  <div className="rounded-lg bg-muted/50 p-3 text-sm">
                    <div className="text-xs font-semibold text-muted-foreground mb-1">Message</div>
                    {selected.message}
                  </div>
                )}

                <div className="space-y-1.5 pt-2">
                  <div className="text-xs font-semibold">Status</div>
                  <Select value={selected.status} onValueChange={(v: Lead["status"]) => updateLead(selected.id, { status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="qualified">Qualified</SelectItem>
                      <SelectItem value="won">Won</SelectItem>
                      <SelectItem value="lost">Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold">Internal notes</div>
                  <Textarea
                    rows={3}
                    defaultValue={selected.admin_notes ?? ""}
                    onBlur={(e) => {
                      const val = e.target.value;
                      if (val !== (selected.admin_notes ?? "")) {
                        updateLead(selected.id, { admin_notes: val });
                        toast({ title: "Notes saved" });
                      }
                    }}
                    placeholder="Add private notes about this lead…"
                  />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
};

const Row = ({ icon: Icon, label, value }: { icon: any; label: string; value: React.ReactNode }) => (
  <div className="flex items-start gap-3">
    <Icon className="h-4 w-4 text-muted-foreground mt-0.5" />
    <div className="flex-1 min-w-0">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-medium truncate">{value}</div>
    </div>
  </div>
);

export default AdminLeads;
