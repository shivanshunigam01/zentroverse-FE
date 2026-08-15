import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Inbox, Users, FileText, IndianRupee, Bike } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchLeads, type Lead } from "@/lib/admin/leadsApi";
import { fetchBajajAsdApplications } from "@/lib/admin/bajajAsdApi";
import { loadList } from "@/lib/admin/store";
import { seedCustomers, seedInvoices } from "@/lib/admin/seed";
import type { Customer, Invoice } from "@/lib/admin/types";
import { Skeleton } from "@/components/ui/skeleton";

const monthly = [
  { m: "Jan", revenue: 120000 },
  { m: "Feb", revenue: 168000 },
  { m: "Mar", revenue: 142000 },
  { m: "Apr", revenue: 198000 },
  { m: "May", revenue: 245000 },
  { m: "Jun", revenue: 312000 },
];

const AdminDashboard = () => {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [asdCount, setAsdCount] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const customers = loadList<Customer>("customers", seedCustomers);
  const invoices = loadList<Invoice>("invoices", seedInvoices);

  useEffect(() => {
    fetchLeads().then(setLeads).catch((e) => setErr(e.message));
    fetchBajajAsdApplications()
      .then((apps) => setAsdCount(apps.length))
      .catch(() => setAsdCount(null));
  }, []);

  const weekAgo = Date.now() - 7 * 86400000;
  const newThisWeek = (leads ?? []).filter((l) => new Date(l.created_at).getTime() > weekAgo).length;
  const bajajAsdLeads = (leads ?? []).filter((l) => l.form_type === "bajaj_asd").length;
  const pendingInv = invoices.filter((i) => i.status !== "paid").length;
  const revenue = invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.items.reduce((a, b) => a + b.qty * b.rate, 0) * (1 + i.gstPercent / 100), 0);

  const stats = [
    { label: "Total Leads", value: leads?.length ?? "—", icon: Inbox, sub: `${newThisWeek} new this week` },
    { label: "Customers", value: customers.length, icon: Users, sub: "Active accounts" },
    { label: "Pending Invoices", value: pendingInv, icon: FileText, sub: `${invoices.length} total` },
    { label: "Revenue (paid)", value: "₹" + Math.round(revenue).toLocaleString("en-IN"), icon: IndianRupee, sub: "All time" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of leads, customers and revenue.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 md:p-5">
              <div className="flex items-start justify-between">
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="text-xl md:text-2xl font-extrabold mt-2">{s.value}</div>
              <div className="text-[11px] text-muted-foreground mt-1">{s.sub}</div>
            </CardContent>
          </Card>
        ))}
        <Card>
          <CardContent className="p-4 md:p-5">
            <div className="flex items-start justify-between">
              <div className="text-xs text-muted-foreground">Bajaj ASD</div>
              <Bike className="h-4 w-4 text-[#0054A6]" />
            </div>
            <div className="text-xl md:text-2xl font-extrabold mt-2">{asdCount ?? bajajAsdLeads}</div>
            <Link to="/admin/bajaj-asd" className="text-[11px] text-[#0054A6] hover:underline mt-1 inline-block">
              Manage applications →
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Revenue (last 6 months)</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Recent Leads</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {leads === null && !err && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            {err && <p className="text-xs text-destructive">{err}</p>}
            {leads?.slice(0, 5).map((l) => (
              <div key={l.id} className="flex items-center justify-between border rounded-lg p-2.5">
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{l.name}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{l.email}</div>
                </div>
                <span className="text-[10px] uppercase font-bold text-primary">{l.status}</span>
              </div>
            ))}
            {leads?.length === 0 && <p className="text-xs text-muted-foreground">No leads yet.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
