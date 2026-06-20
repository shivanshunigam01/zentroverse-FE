import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logoFallback from "@/assets/zentroverse-logo.jpg";
import type { CompanySettings, Customer, DocBase, Invoice, Receipt } from "./types";

const fmtINR = (n: number) =>
  "INR " + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const loadImage = (src: string): Promise<{ data: string; w: number; h: number }> =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext("2d")!.drawImage(img, 0, 0);
      resolve({ data: c.toDataURL("image/png"), w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => resolve({ data: "", w: 0, h: 0 });
    img.src = src;
  });

interface BuildArgs {
  kind: "INVOICE" | "QUOTATION" | "RECEIPT";
  settings: CompanySettings;
  customer: Customer | undefined;
  doc: DocBase | Invoice;
  receipt?: Receipt;
}

export const downloadDocumentPdf = async ({ kind, settings, customer, doc, receipt }: BuildArgs) => {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const margin = 40;

  // Logo top-right
  const logoSrc = settings.logoDataUrl || logoFallback;
  const img = await loadImage(logoSrc);
  if (img.data) {
    const ratio = img.w / img.h;
    const h = 60;
    const w = h * ratio;
    pdf.addImage(img.data, "PNG", pageW - margin - w, margin, w, h);
  }

  // Company block top-left
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.setTextColor(20, 30, 60);
  pdf.text(settings.name, margin, margin + 16);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(80);
  const companyLines = [settings.address, `GSTIN: ${settings.gstin}`, `${settings.phone}  |  ${settings.email}`];
  companyLines.forEach((l, i) => pdf.text(l, margin, margin + 34 + i * 12));

  // Title
  pdf.setDrawColor(220);
  pdf.line(margin, margin + 90, pageW - margin, margin + 90);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.setTextColor(33, 94, 196);
  pdf.text(kind, margin, margin + 120);

  // Meta
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(40);
  pdf.text(`No: ${doc.number}`, margin, margin + 142);
  pdf.text(`Date: ${new Date(doc.date).toLocaleDateString("en-IN")}`, margin + 180, margin + 142);
  if (doc.dueDate) pdf.text(`Due: ${new Date(doc.dueDate).toLocaleDateString("en-IN")}`, margin + 360, margin + 142);

  // Bill To
  pdf.setFont("helvetica", "bold");
  pdf.text("Bill To", margin, margin + 170);
  pdf.setFont("helvetica", "normal");
  if (customer) {
    pdf.text(customer.company, margin, margin + 186);
    pdf.text(customer.name, margin, margin + 200);
    pdf.text(customer.address, margin, margin + 214);
    pdf.text(`GSTIN: ${customer.gstin}`, margin, margin + 228);
    pdf.text(`${customer.phone}  |  ${customer.email}`, margin, margin + 242);
  }

  // Line items
  const subtotal = doc.items.reduce((s, i) => s + i.qty * i.rate, 0);
  const gst = (subtotal * doc.gstPercent) / 100;
  const total = subtotal + gst;

  autoTable(pdf, {
    startY: margin + 260,
    head: [["#", "Description", "Qty", "Rate", "Amount"]],
    body: doc.items.map((it, i) => [
      String(i + 1),
      it.description,
      String(it.qty),
      fmtINR(it.rate),
      fmtINR(it.qty * it.rate),
    ]),
    styles: { fontSize: 10, cellPadding: 8 },
    headStyles: { fillColor: [33, 94, 196] },
    columnStyles: { 0: { cellWidth: 28 }, 2: { halign: "right", cellWidth: 50 }, 3: { halign: "right", cellWidth: 90 }, 4: { halign: "right", cellWidth: 110 } },
    margin: { left: margin, right: margin },
  });

  // Totals
  // @ts-expect-error - autoTable injects lastAutoTable
  const afterY = (pdf.lastAutoTable?.finalY ?? margin + 320) + 16;
  const rightX = pageW - margin;
  const labelX = rightX - 200;
  pdf.setFont("helvetica", "normal");
  pdf.text("Subtotal", labelX, afterY);
  pdf.text(fmtINR(subtotal), rightX, afterY, { align: "right" });
  pdf.text(`GST (${doc.gstPercent}%)`, labelX, afterY + 16);
  pdf.text(fmtINR(gst), rightX, afterY + 16, { align: "right" });
  pdf.setDrawColor(180);
  pdf.line(labelX, afterY + 24, rightX, afterY + 24);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.text("Total", labelX, afterY + 42);
  pdf.text(fmtINR(total), rightX, afterY + 42, { align: "right" });

  if (kind === "RECEIPT" && receipt) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(`Payment received via ${receipt.mode} on ${new Date(receipt.date).toLocaleDateString("en-IN")}.`, margin, afterY + 70);
  }

  // Footer
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(40);
  pdf.text("Bank Details", margin, afterY + 90);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(80);
  pdf.text(settings.bankDetails, margin, afterY + 104, { maxWidth: pageW - margin * 2 });

  pdf.setTextColor(120);
  pdf.setFontSize(9);
  pdf.text(settings.footerNote, pageW / 2, pdf.internal.pageSize.getHeight() - 30, { align: "center" });

  pdf.save(`${kind.toLowerCase()}-${doc.number}.pdf`);
};
