import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Copy, Gift, MapPin, Share2, ShieldCheck, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { PrizeCelebration } from "@/components/hyOffers/PrizeCelebration";
import {
  BRANCHES,
  branchFromReferralCode,
  parseBranchCode,
  type BranchCode,
} from "@/lib/hyOffers/branches";
import {
  OFFER_AMOUNTS,
  addReferralSubmission,
  getCustomerByCode,
  getSubmissionsForCode,
  markLinkClicked,
  publicReferralPath,
} from "@/lib/hyOffers/store";
import type { HyOfferCustomer, ReferralSubmission } from "@/lib/hyOffers/types";

const HERO = "/images/pulsar/hero.jpg";
const BAJAJ_LOGO = "/images/pulsar/bajaj-logo.png";
const DETAIL = "/images/pulsar/detail.jpg";

const ReferralLandingPage = () => {
  const { branch: branchParam = "", code = "" } = useParams<{ branch?: string; code: string }>();
  const [customer, setCustomer] = useState<HyOfferCustomer | undefined>();
  const [submissions, setSubmissions] = useState<ReferralSubmission[]>([]);
  const [friendName, setFriendName] = useState("");
  const [friendMobile, setFriendMobile] = useState("");
  const [friendEmail, setFriendEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<ReferralSubmission | null>(null);

  const resolvedCode = useMemo(() => {
    // Support both /pulsar/:branch/:code and legacy /pulsar/:code
    if (code) return code;
    return branchParam;
  }, [branchParam, code]);

  const branch: BranchCode = useMemo(() => {
    const fromParam = parseBranchCode(code ? branchParam : undefined);
    const fromCode = branchFromReferralCode(resolvedCode);
    return fromParam || fromCode || "BR";
  }, [branchParam, code, resolvedCode]);

  const branchInfo = BRANCHES[branch];

  useEffect(() => {
    const c = getCustomerByCode(resolvedCode);
    setCustomer(c);
    if (c) {
      markLinkClicked(c.referralCode);
      setCustomer(getCustomerByCode(c.referralCode));
      setSubmissions(getSubmissionsForCode(c.referralCode));
    }
  }, [resolvedCode]);

  const shareUrl = useMemo(() => {
    const path = publicReferralPath(resolvedCode, branch);
    if (typeof window === "undefined") return path;
    return `${window.location.origin}${path}`;
  }, [resolvedCode, branch]);

  const onShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${customer?.customerName} invited you — Pulsar ₹${OFFER_AMOUNTS.friend} offer`,
          text: `Claim your ₹${OFFER_AMOUNTS.friend} Bajaj Pulsar referral reward!`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast({ title: "Link copied", description: shareUrl });
      }
    } catch {
      /* cancelled */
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
      <main className="min-h-screen bg-[#0a0a0c] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-white/10 bg-white/5 p-8 text-center space-y-3 backdrop-blur">
          <img
            src={BAJAJ_LOGO}
            alt="Bajaj"
            className="h-16 w-16 mx-auto rounded-2xl object-contain bg-white p-2 shadow-lg"
          />
          <h1 className="text-xl font-extrabold">Referral not found</h1>
          <p className="text-sm text-white/60">
            Code <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs">{resolvedCode || "—"}</code>{" "}
            is not in this campaign.
          </p>
          <Button asChild variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10">
            <Link to="/hy_offers/login">Go to HY Offers</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07070a] text-white overflow-x-hidden">
      <PrizeCelebration
        open={!!success}
        submission={success}
        promoCode={customer.referralCode}
        onClose={() => setSuccess(null)}
      />

      {/* Full-bleed hero */}
      <section className="relative min-h-[72vh] sm:min-h-[78vh] flex flex-col">
        <img
          src={HERO}
          alt="Bajaj Pulsar motorcycle"
          className="absolute inset-0 h-full w-full object-cover object-[60%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-[#07070a]" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background: `radial-gradient(ellipse at 70% 30%, ${branchInfo.accent}55, transparent 50%)`,
          }}
        />

        <header className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 pt-5 max-w-5xl mx-auto w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-white p-1.5 shadow-lg ring-1 ring-white/40 shrink-0 flex items-center justify-center">
              <img src={BAJAJ_LOGO} alt="Bajaj" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] sm:text-xs uppercase tracking-[0.22em] text-white/70 font-semibold">
                Bajaj Pulsar
              </div>
              <div className="text-sm sm:text-base font-bold truncate">Referral Reward</div>
            </div>
          </div>
          <div
            className="shrink-0 rounded-full px-3 py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white border border-white/20"
            style={{ background: `${branchInfo.accent}cc` }}
          >
            {branchInfo.shortLabel}
          </div>
        </header>

        <div className="relative z-10 flex-1 flex flex-col justify-end px-4 sm:px-6 pb-10 sm:pb-14 max-w-5xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-xl space-y-4"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Limited dealer offer
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1]">
              Unlock ₹{OFFER_AMOUNTS.friend}
              <span className="block text-white/90">Pulsar cash reward</span>
            </h1>
            <p className="text-sm sm:text-base text-white/75 max-w-md leading-relaxed">
              Invited by <strong className="text-white">{customer.customerName}</strong> via{" "}
              <strong className="text-white">{branchInfo.name}</strong>. Submit the form & both of you
              get ₹{OFFER_AMOUNTS.friend}.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-lg bg-white text-[#07070a] px-3 py-1.5 text-sm font-extrabold">
                ₹{OFFER_AMOUNTS.friend} each
              </span>
              <span className="rounded-lg bg-white/10 border border-white/15 px-3 py-1.5 text-sm font-medium text-white/90 inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {branchInfo.name}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 -mt-6 sm:-mt-8 pb-16 space-y-5 sm:space-y-6">
        <div className="grid lg:grid-cols-2 gap-5 sm:gap-6">
          {/* Referrer card */}
          <motion.section
            className="rounded-2xl border border-white/10 bg-[#121218]/95 backdrop-blur-xl p-5 sm:p-6 space-y-4 shadow-2xl"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex gap-3 items-start">
              <img
                src={DETAIL}
                alt=""
                className="h-20 w-28 sm:h-24 sm:w-32 rounded-xl object-cover shrink-0 border border-white/10"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-8 w-8 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
                    <img src={BAJAJ_LOGO} alt="" className="h-full w-full object-contain" />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">
                    Your invite
                  </div>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold truncate">{customer.customerName}</h2>
                <p className="text-xs text-white/55 mt-0.5">{branchInfo.cityHint}</p>
              </div>
            </div>

            <div className="rounded-xl bg-black/40 border border-white/8 p-3.5 space-y-2.5">
              <InfoRow icon={<User className="h-4 w-4" />} label="Name" value={customer.customerName} />
              <InfoRow icon={<span className="text-[10px] font-bold">IN</span>} label="Mobile" value={customer.mobileNo} />
              <InfoRow
                icon={<MapPin className="h-4 w-4" />}
                label="Dealer"
                value={customer.dealerName}
              />
              <InfoRow
                icon={<ShieldCheck className="h-4 w-4" />}
                label="Promo"
                value={customer.referralCode}
                mono
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <PrizeTile label="You get" amount={OFFER_AMOUNTS.friend} accent={branchInfo.accent} />
              <PrizeTile label="Friend gets" amount={OFFER_AMOUNTS.referrer} accent="#f59e0b" />
            </div>

            <div className="flex gap-2">
              <Button
                className="flex-1 text-white border-0"
                style={{ background: branchInfo.accent }}
                onClick={onShare}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-white/20 bg-transparent text-white hover:bg-white/10"
                onClick={onCopyLink}
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
            </div>
            <p className="text-[10px] sm:text-[11px] text-white/40 break-all leading-relaxed">{shareUrl}</p>
          </motion.section>

          {/* Claim form */}
          <motion.section
            id="claim"
            className="rounded-2xl border border-white/10 bg-white text-[#0a0a0c] p-5 sm:p-6 space-y-4 shadow-2xl"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-600">
                <Gift className="h-3.5 w-3.5" />
                Claim ₹{OFFER_AMOUNTS.friend}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-1 tracking-tight">
                Friend claim form
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Apply promo <strong className="text-slate-800">{customer.referralCode}</strong> and unlock
                your reward. Saved locally for now.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="friend-name" className="text-slate-700">
                  Your name
                </Label>
                <Input
                  id="friend-name"
                  required
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  placeholder="Full name"
                  className="h-11 border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="friend-mobile" className="text-slate-700">
                  Your mobile
                </Label>
                <Input
                  id="friend-mobile"
                  required
                  inputMode="numeric"
                  value={friendMobile}
                  onChange={(e) => setFriendMobile(e.target.value)}
                  placeholder="10-digit mobile"
                  className="h-11 border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="friend-email" className="text-slate-700">
                  Email (optional)
                </Label>
                <Input
                  id="friend-email"
                  type="email"
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="h-11 border-slate-200"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full h-12 text-base font-bold text-white border-0"
                style={{ background: branchInfo.accent }}
                disabled={submitting}
              >
                <Gift className="h-4 w-4" />
                {submitting ? "Applying…" : `Apply promo · Get ₹${OFFER_AMOUNTS.friend}`}
              </Button>
            </form>
          </motion.section>
        </div>

        {submissions.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-[#121218] p-5 space-y-3">
            <h3 className="text-sm font-bold text-white/90">Friends who claimed this offer</h3>
            <ul className="space-y-2">
              {submissions.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 text-sm rounded-xl bg-white/5 border border-white/8 px-3 py-2.5"
                >
                  <div>
                    <div className="font-medium text-white">{s.friendName}</div>
                    <div className="text-xs text-white/45">{s.friendMobile}</div>
                  </div>
                  <div className="text-xs font-bold text-amber-300">₹{s.friendOffer}</div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className="text-center text-[11px] text-white/35 pt-2 pb-4 space-y-1">
          <p>Authorized Bajaj dealer campaign · {branchInfo.name} ({branch})</p>
          <p>Powered by Zentroverse</p>
        </footer>
      </div>
    </main>
  );
};

function InfoRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/70 shrink-0">
        {icon}
      </span>
      <span className="text-white/45 w-[4.5rem] shrink-0 text-xs">{label}</span>
      <span className={`font-semibold text-white truncate ${mono ? "font-mono text-xs tracking-wide" : ""}`}>
        {value}
      </span>
    </div>
  );
}

function PrizeTile({ label, amount, accent }: { label: string; amount: number; accent: string }) {
  return (
    <div className="rounded-xl border border-white/10 p-3 text-center" style={{ background: `${accent}22` }}>
      <div className="text-[10px] uppercase tracking-wider text-white/55">{label}</div>
      <div className="text-xl font-extrabold" style={{ color: accent === "#f59e0b" ? "#fbbf24" : "#fff" }}>
        ₹{amount}
      </div>
    </div>
  );
}

export default ReferralLandingPage;
