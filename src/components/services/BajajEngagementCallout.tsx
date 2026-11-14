import { BAJAJ_PARTNERSHIP } from "@/data/bajajPartnershipContent";
import { Shield } from "lucide-react";

export function BajajEngagementCallout() {
  return (
    <section
      id={BAJAJ_PARTNERSHIP.servicePageAnchorId}
      className="scroll-mt-28 py-10 md:py-12 border-y border-border/60 bg-muted/20"
      aria-labelledby="bajaj-engagement-title"
    >
      <div className="container max-w-4xl">
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-card">
          <div className="flex items-start gap-3 mb-3">
            <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden />
            <h2 id="bajaj-engagement-title" className="text-lg md:text-xl font-extrabold">
              Bajaj Auto Limited — contracted channel expansion scope
            </h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            {BAJAJ_PARTNERSHIP.paragraph} Scope includes prospective dealer and sub-dealer identification,
            preliminary discussions, capability assessments, screening against agreed criteria, documentation and
            recommendations, and coordination during evaluation and onboarding.
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-4">
            {BAJAJ_PARTNERSHIP.disclaimer} Other Zentroverse network expansion work for automotive or EV brands is
            separate unless covered by a specific client agreement.
          </p>
        </div>
      </div>
    </section>
  );
}