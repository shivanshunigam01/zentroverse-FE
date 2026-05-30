import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { pricingPlans, type PricingPlanId } from "@/data/pricingPlans";

type PostRegisterPlanPickerProps = {
  onSelectPlan: (planId: PricingPlanId, planName: string) => void | Promise<void>;
  onSkip: () => void;
  /** True while Razorpay checkout is opening or processing */
  isProcessing?: boolean;
  /** Which plan button is in a loading state (others stay enabled until click) */
  processingPlanId?: PricingPlanId | null;
};

export const PostRegisterPlanPicker = ({
  onSelectPlan,
  onSkip,
  isProcessing = false,
  processingPlanId = null,
}: PostRegisterPlanPickerProps) => {
  return (
    <div className="p-4 text-card-foreground sm:p-6 md:p-8">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <h2 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">Choose your plan</h2>
        <p className="mt-2 text-sm text-muted-foreground md:text-base">
          Pick the Zentroverse Automation tier that fits your team. You can change this later with sales.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {pricingPlans.map((p) => (
          <div
            key={p.id}
            className={cn(
              "flex flex-col rounded-2xl border bg-card/90 p-5 backdrop-blur-sm",
              p.highlighted
                ? "border-primary shadow-[0_0_0_1px_hsl(var(--primary)/0.35)] shadow-elegant xl:-translate-y-0.5"
                : "border-border/80",
            )}
          >
            <div className="mb-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{p.name}</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">{p.price}</span>
                {p.period ? <span className="text-sm text-muted-foreground">{p.period}</span> : null}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{p.blurb}</p>
            </div>
            <Button
              type="button"
              variant={p.highlighted ? "hero" : "outline"}
              className={cn("mb-4 w-full rounded-xl border-border/80 font-semibold", !p.highlighted && "bg-background text-foreground hover:bg-muted")}
              disabled={!!isProcessing && !!processingPlanId}
              onClick={() => void onSelectPlan(p.id, p.name)}
            >
              {isProcessing && processingPlanId === p.id ? "Opening checkout…" : p.cta}
            </Button>
            <ul className="flex-1 space-y-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <button
          type="button"
          disabled={!!isProcessing && !!processingPlanId}
          className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
          onClick={onSkip}
        >
          I&apos;ll decide later
        </button>
      </div>
    </div>
  );
};
