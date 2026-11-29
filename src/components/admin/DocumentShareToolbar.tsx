import { useState, type ReactNode } from "react";
import { Download, Mail, MessageCircle, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import type { BuildArgs } from "@/lib/admin/documentPdf";
import { downloadDocumentPdf, printDocumentPdf } from "@/lib/admin/documentPdf";
import {
  buildDocumentShareText,
  openEmailDocumentShare,
  openWhatsAppDocumentShare,
  sendDocumentEmailViaApi,
  tryNativeSharePdf,
} from "@/lib/admin/documentShare";
import type { CompanySettings, Customer } from "@/lib/admin/types";

type Props = {
  args: BuildArgs;
  customer: Customer | undefined;
  settings: CompanySettings;
  size?: "sm" | "default" | "icon";
  layout?: "inline" | "wrap";
  /** Icon-only row actions (quotations / invoices table). */
  compact?: boolean;
};

export function DocumentShareToolbar({
  args,
  customer,
  settings,
  size = "sm",
  layout = "wrap",
  compact = false,
}: Props) {
  const [busy, setBusy] = useState(false);

  const ensureCustomer = (): customer is Customer => {
    if (!customer) {
      toast({
        title: "Customer required",
        description: "Assign a customer before download, print, or share.",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const subject =
    args.kind === "QUOTATION"
      ? `Quotation ${args.doc.number} — ${settings.name || "Zentroverse"}`
      : args.kind === "INVOICE"
        ? `Invoice ${args.doc.number} — ${settings.name || "Zentroverse"}`
        : `Receipt — ${settings.name || "Zentroverse"}`;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      toast({ title: "Action failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const className = layout === "inline" ? "flex gap-1" : "flex flex-wrap gap-2";

  const btnSize = compact ? "icon" : size;
  const lbl = (icon: ReactNode, text: string) => (compact ? icon : (<>{icon} {text}</>));

  return (
    <div className={className}>
      <Button
        type="button"
        size={btnSize}
        variant="ghost"
        disabled={busy}
        title="Download PDF"
        onClick={() =>
          run(async () => {
            if (!ensureCustomer()) return;
            await downloadDocumentPdf(args);
            toast({ title: "PDF downloaded" });
          })
        }
      >
        {lbl(<Download className="h-4 w-4" />, "PDF")}
      </Button>
      <Button
        type="button"
        size={btnSize}
        variant="ghost"
        disabled={busy}
        title="Print"
        onClick={() =>
          run(async () => {
            if (!ensureCustomer()) return;
            await printDocumentPdf(args);
          })
        }
      >
        {lbl(<Printer className="h-4 w-4" />, "Print")}
      </Button>
      <Button
        type="button"
        size={btnSize}
        variant="ghost"
        disabled={busy}
        title="Share via WhatsApp"
        onClick={() =>
          run(async () => {
            if (!ensureCustomer()) return;
            const shared = await tryNativeSharePdf(args, customer, settings);
            if (shared) {
              toast({ title: "Shared" });
              return;
            }
            const text = buildDocumentShareText(args.kind, args.doc, customer, settings);
            openWhatsAppDocumentShare(customer, `${text}\n\n(Attach the PDF from Download if needed.)`);
          })
        }
      >
        {lbl(<MessageCircle className="h-4 w-4" />, "WhatsApp")}
      </Button>
      <Button
        type="button"
        size={btnSize}
        variant="ghost"
        disabled={busy}
        title="Share via email"
        onClick={() =>
          run(async () => {
            if (!ensureCustomer()) return;
            const body = buildDocumentShareText(args.kind, args.doc, customer, settings);
            const api = await sendDocumentEmailViaApi({
              to: customer.email,
              subject,
              body,
              kind: args.kind,
              documentId: args.doc.id,
            });
            if (api.ok) {
              toast({ title: "Email sent from server" });
              return;
            }
            openEmailDocumentShare(customer, subject, `${body}\n\nPlease attach the PDF (use Download PDF first).`);
            toast({
              title: "Opening your email app",
              description: api.message ?? "Attach the PDF after it downloads.",
            });
          })
        }
      >
        {lbl(<Mail className="h-4 w-4" />, "Email")}
      </Button>
      {!compact ? (
        <Button
          type="button"
          size={btnSize}
          variant="ghost"
          disabled={busy}
          title="System share (mobile / supported browsers)"
          onClick={() =>
            run(async () => {
              if (!ensureCustomer()) return;
              const ok = await tryNativeSharePdf(args, customer, settings);
              if (!ok) {
                toast({
                  title: "Share not available",
                  description: "Use WhatsApp or Email, or download the PDF.",
                });
              }
            })
          }
        >
          <Share2 className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}