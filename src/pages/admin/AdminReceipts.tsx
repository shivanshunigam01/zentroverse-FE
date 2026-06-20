import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, FileSpreadsheet, FileText, Search } from "lucide-react";
import { loadList, loadObj } from "@/lib/admin/store";
import { seedCustomers, seedInvoices, seedReceipts, seedSettings } from "@/lib/admin/seed";
import type { Customer, Invoice, Receipt, CompanySettings } from "@/lib/admin/types";
import { downloadDocumentPdf } from "@/lib/admin/documentPdf";
import { exportListToPdf, exportToExcel } from "@/lib/admin/exporters";

const AdminReceipts = () => {
  const settings = loadObj<CompanySettings>("settings", seedSettings);
  const customers = loadList<Customer>("customers", seedCustomers);
  const invoices = loadList<Invoice>("invoices", seedInvoices);
  const receipts = loadList<Receipt>("receipts", seedReceipts);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return receipts.filter((r) => {
      if (!s) return true;
      const c = customers.find((x) => x.id === r.customerId);
      return [r.number, c?.name, c?.company].filter(Boolean).some((v) => v!.toLowerCase().includes(s));
    });
  }, [receipts, q, customers]);

  const download = async (r: Receipt) => {
    const inv = invoices.find((i) => i.id === r.invoiceId);
    const c = customers.find((x) => x.id === r.customerId);
    if (!inv) return;
    await downloadDocumentPdf({ kind: "RECEIPT", settings, customer: c, doc: inv, receipt: r });
  };

  const rows = filtered.map((r) => {
    const c = customers.find((x) => x.id === r.customerId);
    return { Number: r.number, Customer: c?.company ?? "—", Amount: r.amount, Mode: r.mode, Date: r.date };
  });

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">Receipts</h1>
          <p className="text-sm text-muted-foreground">Generated when invoices are marked as paid.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => exportToExcel(rows, "receipts")}><FileSpreadsheet className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportListToPdf("Receipts", Object.keys(rows[0] ?? { Number: "" }), rows.map((r) => Object.values(r) as (string | number)[]), "receipts")}><FileText className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-sm">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>{["Number", "Customer", "Amount", "Mode", "Date", ""].map((h) => <th key={h} className="px-4 py-3 text-xs uppercase font-semibold text-muted-foreground">{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const c = customers.find((x) => x.id === r.customerId);
                return (
                  <tr key={r.id} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3 font-semibold">{r.number}</td>
                    <td className="px-4 py-3 text-xs">{c?.company ?? "—"}</td>
                    <td className="px-4 py-3 font-semibold">₹{r.amount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-xs">{r.mode}</td>
                    <td className="px-4 py-3 text-xs">{new Date(r.date).toLocaleDateString("en-IN")}</td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => download(r)}><Download className="h-4 w-4" /> PDF</Button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-muted-foreground text-sm">No receipts yet — mark an invoice as paid.</td></tr>}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminReceipts;
