import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Copy, Gift, Share2, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { PrizeCelebration } from "@/components/hyOffers/PrizeCelebration";
import {
  OFFER_AMOUNTS,
  addReferralSubmission,
  getCustomerByCode,
  getSubmissionsForCode,
  markLinkClicked,
} from "@/lib/hyOffers/store";
import type { HyOfferCustomer, ReferralSubmission } from "@/lib/hyOffers/types";
import logo from "@/assets/zentroverse-logo.jpg";

const ReferralLandingPage = () => {
  const { code = "" } = useParams<{ code: string }>();
  const [customer, setCustomer] = useState<HyOfferCustomer | undefined>();
  const [submissions, setSubmissions] = useState<ReferralSubmission[]>([]);
  const [friendName, setFriendName] = useState("");
  const [friendMobile, setFriendMobile] = useState("");
  const [friendEmail, setFriendEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<ReferralSubmission | null>(null);

  useEffect(() => {
    const c = getCustomerByCode(code);
    setCustomer(c);
    if (c) {
      markLinkClicked(c.referralCode);
      setCustomer(getCustomerByCode(c.referralCode));
      setSubmissions(getSubmissionsForCode(c.referralCode));
    }
  }, [code]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return `/pulsar/${code}`;
    return `${window.location.origin}/pulsar/${code}`;
  }, [code]);

  const onShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${customer?.customerName} invited you — HY Offers`,
          text: `Join via my referral and we both get rewards!`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast({ title: "Link copied", description: shareUrl });
      }
    } catch {
      /* user cancelled share */
    }
  };

  const onCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    toast({ title: "Referral link copied", description: shareUrl });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    const mobile = friendMobile.replace(/\D/g, "");
    if (mobile.length < 10) {
      toast({ title: "Enter a valid mobile number", variant: "destructive" });
      return;
    }
    if (mobile === customer.mobileNo) {
      toast({
        title: "Use a friend's number",
        description: "The referrer cannot claim their own shared link.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const sub = addReferralSubmission({
        referrerCode: customer.referralCode,
        referrerName: customer.customerName,
        referrerMobile: customer.mobileNo,
        friendName,
        friendMobile: mobile,
        friendEmail: friendEmail || undefined,
      });
      setSuccess(sub);
      setSubmissions(getSubmissionsForCode(customer.referralCode));
      setCustomer(getCustomerByCode(customer.referralCode));
      setFriendName("");
      setFriendMobile("");
      setFriendEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  if (!customer) {
    return (
      <main className="min-h-screen bg-gradient-mesh flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card shadow-card p-8 text-center space-y-3">
          <img src={logo} alt="" className="h-12 w-12 rounded-xl mx-auto object-cover" />
          <h1 className="text-xl font-extrabold">Referral not found</h1>
          <p className="text-sm text-muted-foreground">
            Code <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{code || "—"}</code> is not
            in this campaign yet. Import the Excel in HY Offers first.
          </p>
          <Button asChild variant="outline">
            <Link to="/hy_offers/login">Go to HY Offers</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-mesh relative overflow-hidden">
      <PrizeCelebration
        open={!!success}
        submission={success}
        promoCode={customer.referralCode}
        onClose={() => setSuccess(null)}
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 15% 0%, hsl(197 100% 58% / 0.2), transparent 42%), radial-gradient(ellipse at 90% 80%, hsl(268 75% 52% / 0.14), transparent 40%)",
        }}
      />

      <div className="relative max-w-lg mx-auto px-4 py-10 space-y-6">
        <div className="flex items-center gap-3">
          <img src={logo} alt="" className="h-10 w-10 rounded-xl object-cover shadow-soft" />
          <div>
            <div className="brand-wordmark text-[0.62rem] text-foreground">Zentroverse</div>
            <div className="text-sm font-bold flex items-center gap-1.5">
              <Gift className="h-3.5 w-3.5 text-primary" />
              HY Offers
            </div>
          </div>
        </div>

        <motion.section
          className="rounded-2xl border border-border bg-card/95 backdrop-blur shadow-card p-6 space-y-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Personal referral prize
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight leading-tight">
            You&apos;re invited by{" "}
            <span className="gradient-text">{customer.customerName}</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Fill the form below to unlock your ₹{OFFER_AMOUNTS.friend} prize. Your friend gets ₹
            {OFFER_AMOUNTS.referrer} when you claim!
          </p>

          <div className="rounded-xl bg-muted/60 border border-border p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-primary shrink-0" />
              <span className="text-muted-foreground w-20 shrink-0">Name</span>
              <span className="font-semibold">{customer.customerName}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="h-4 w-4 shrink-0" />
              <span className="text-muted-foreground w-20 shrink-0">Mobile</span>
              <span className="font-semibold">{customer.mobileNo}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="h-4 w-4 shrink-0" />
              <span className="text-muted-foreground w-20 shrink-0">Dealer</span>
              <span className="font-semibold">{customer.dealerName}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="h-4 w-4 shrink-0" />
              <span className="text-muted-foreground w-20 shrink-0">Promo</span>
              <code className="text-xs bg-background px-1.5 py-0.5 rounded border border-border font-semibold text-primary">
                {customer.referralCode}
              </code>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-center">
              <div className="text-xs text-muted-foreground">Referrer gets</div>
              <div className="text-xl font-extrabold text-primary">₹{OFFER_AMOUNTS.referrer}</div>
            </div>
            <div className="rounded-xl border border-accent/20 bg-accent/5 p-3 text-center">
              <div className="text-xs text-muted-foreground">You get</div>
              <div className="text-xl font-extrabold text-accent">₹{OFFER_AMOUNTS.friend}</div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline-brand" className="flex-1" onClick={onShare}>
              <Share2 className="h-4 w-4" />
              Share
            </Button>
            <Button variant="outline" className="flex-1" onClick={onCopyLink}>
              <Copy className="h-4 w-4" />
              Copy link
            </Button>
          </div>

          <div className="rounded-lg bg-muted/50 border border-border px-3 py-2 text-[11px] text-muted-foreground break-all">
            {shareUrl}
          </div>
        </motion.section>

        <motion.section
          className="rounded-2xl border border-border bg-card/95 backdrop-blur shadow-card p-6 space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          <div>
            <h2 className="text-lg font-bold">Claim your prize</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Enter your details to apply promo <strong>{customer.referralCode}</strong>
            </p>
          </div>
          <form onSubmit={onSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="friend-name">Your name</Label>
              <Input
                id="friend-name"
                required
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="Full name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="friend-mobile">Your mobile</Label>
              <Input
                id="friend-mobile"
                required
                inputMode="numeric"
                value={friendMobile}
                onChange={(e) => setFriendMobile(e.target.value)}
                placeholder="10-digit mobile"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="friend-email">Email (optional)</Label>
              <Input
                id="friend-email"
                type="email"
                value={friendEmail}
                onChange={(e) => setFriendEmail(e.target.value)}
                placeholder="you@email.com"
              />
            </div>
            <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
              <Gift className="h-4 w-4" />
              {submitting ? "Applying promo…" : `Apply promo & claim ₹${OFFER_AMOUNTS.friend}`}
            </Button>
          </form>
        </motion.section>

        {submissions.length > 0 && (
          <section className="rounded-2xl border border-border bg-card/90 p-5 space-y-3">
            <h3 className="text-sm font-bold">Friends who claimed this prize</h3>
            <ul className="space-y-2">
              {submissions.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 text-sm rounded-lg bg-muted/50 px-3 py-2"
                >
                  <div>
                    <div className="font-medium">{s.friendName}</div>
                    <div className="text-xs text-muted-foreground">{s.friendMobile}</div>
                  </div>
                  <div className="text-xs font-semibold text-primary">₹{s.friendOffer}</div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-center text-[11px] text-muted-foreground pb-6">
          Powered by Zentroverse · Demo frontend only
        </p>
      </div>
    </main>
  );
};

export default ReferralLandingPage;
