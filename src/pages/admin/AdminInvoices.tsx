import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Download, FileSpreadsheet, FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { loadList, loadObj, newId, saveList } from "@/lib/admin/store";
import { seedCustomers, seedInvoices, seedReceipts, seedSettings } from "@/lib/admin/seed";
import type { Customer, DocStatus, Invoice, Receipt, CompanySettings } from "@/lib/admin/types";
import { DocumentEditor, computeTotal } from "./DocumentEditor";
import { downloadDocumentPdf } from "@/lib/admin/documentPdf";
import { exportListToPdf, exportToExcel } from "@/lib/admin/exporters";
import { toast } from "@/hooks/use-toast";

const STATUSES: DocStatus[] = ["draft", "sent", "paid", "overdue"];

const empty = (gst: number): Invoice => ({
  id: newId(), number: "INV-" + Math.floor(Math.random() * 9000 + 1000), customerId: "", date: new Date().toISOString().slice(0, 10),
  items: [{ id: newId(), description: "", qty: 1, rate: 0 }], gstPercent: gst, status: "draft",
});

const AdminInvoices = () => {
  const settings = loadObj<CompanySettings>("settings", seedSettings);
  const customers = loadList<Customer>("customers", seedCustomers);
  const [list, setList] = useState<Invoice[]>(() => loadList("invoices", seedInvoices));
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<Invoice | null>(null);

  const persist = (next: Invoice[]) => { setList(next); saveList("invoices", next); };

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return list.filter((d) => {
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (!s) return true;
      const c = customers.find((x) => x.id === d.customerId);
      return [d.number, c?.name, c?.company].filter(Boolean).some((v) => v!.toLowerCase().includes(s));
    });
  }, [list, q, statusFilter, customers]);

  const save = (d: Invoice) => {
    const idx = list.findIndex((x) => x.id === d.id);
    persist(idx >= 0 ? list.map((x) => x.id === d.id ? d : x) : [d, ...list]);
    setEditing(null);
    toast({ title: "Invoice saved" });
  };

  const remove = (id: string) => { persist(list.filter((d) => d.id !== id)); toast({ title: "Deleted" }); };

  const markPaid = (inv: Invoice) => {
    const updated: Invoice = { ...inv, status: "paid", paidAt: new Date().toISOString().slice(0, 10) };
    persist(list.map((x) => x.id === inv.id ? updated : x));
    // Create receipt
    const receipts = loadList<Receipt>("receipts", seedReceipts);
    const r: Receipt = {
      id: newId(), number: "RC-" + Math.floor(Math.random() * 9000 + 1000), invoiceId: inv.id,
      customerId: inv.customerId, amount: Math.round(computeTotal(inv)), date: updated.paidAt!, mode: "Bank Transfer",
    };
    saveList("receipts", [r, ...receipts]);
    toast({ title: "Marked as paid", description: "Receipt " + r.number + " generated." });
  };

  const download = async (d: Invoice) => {
    const c = customers.find((x) => x.id === d.customerId);
    await downloadDocumentPdf({ kind: "INVOICE", settings, customer: c, doc: d });
  };

  const rows = filtered.map((d) => {
    const c = customers.find((x) => x.id === d.customerId);
    return { Number: d.number, Customer: c?.company ?? "—", Date: d.date, Due: d.dueDate ?? "", Status: d.status, "Total (₹)": Math.round(computeTotal(d)) };
  });

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">Invoices</h1>
          <p className="text-sm text-muted-foreground">Create, send and collect on invoices.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => exportToExcel(rows, "invoices")}><FileSpreadsheet className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportListToPdf("Invoices", Object.keys(rows[0] ?? { Number: "" }), rows.map((r) => Object.values(r) as (string | number)[]), "invoices")}><FileText className="h-4 w-4" /> PDF</Button>
          <Button size="sm" onClick={() => setEditing(empty(settings.defaultGstPercent))}><Plus className="h-4 w-4" /> New invoice</Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 grid sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>{["Number", "Customer", "Date", "Status", "Total", ""].map((h) => <th key={h} className="px-4 py-3 text-xs uppercase font-semibold text-muted-foreground">{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((d) => {
                const c = customers.find((x) => x.id === d.customerId);
                return (
                  <tr key={d.id} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3 font-semibold">{d.number}</td>
                    <td className="px-4 py-3 text-xs">{c?.company ?? "—"}</td>
                    <td className="px-4 py-3 text-xs">{new Date(d.date).toLocaleDateString("en-IN")}</td>
                    <td className="px-4 py-3"><span className="text-[10px] font-bold uppercase bg-muted px-2 py-1 rounded">{d.status}</span></td>
                    <td className="px-4 py-3 font-semibold">₹{Math.round(computeTotal(d)).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 flex gap-1 justify-end">
                      <Button size="icon" variant="ghost" onClick={() => download(d)} title="Download PDF"><Download className="h-4 w-4" /></Button>
                      {d.status !== "paid" && <Button size="icon" variant="ghost" onClick={() => markPaid(d)} title="Mark paid"><CheckCircle2 className="h-4 w-4" /></Button>}
                      <Button size="icon" variant="ghost" onClick={() => setEditing(d)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(d.id)}><Trash2 className="h-4 w-4" /></Button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-muted-foreground text-sm">No invoices</td></tr>}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing && list.some((x) => x.id === editing.id) ? "Edit invoice" : "New invoice"}</DialogTitle></DialogHeader>
          {editing && <DocumentEditor value={editing} customers={customers} statuses={STATUSES} onChange={(v) => setEditing(v as Invoice)} />}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={() => editing && save(editing)}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminInvoices;
