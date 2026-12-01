/** Shared border/focus styles for text inputs site-wide (marketing + admin). */
export const formControlRingClass =
  "border border-input bg-background shadow-sm transition-colors hover:border-foreground/30 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50";

/** Prevents horizontal overflow on narrow viewports (grid min-width:auto, long CTAs, etc.). */
export const siteFormClass = "site-form w-full min-w-0 max-w-full";

export const siteFormCardClass =
  "site-form w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-card shadow-card";

export const siteFormGridClass =
  "site-form-grid grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 [&>div]:min-w-0";

export const siteFormGrid3Class =
  "site-form-grid grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>div]:min-w-0";

export const siteFormFieldClass = "w-full min-w-0 max-w-full";

export const siteFormSubmitClass =
  "w-full min-h-12 h-auto py-3 px-4 whitespace-normal text-center leading-snug text-sm sm:text-base [&_svg]:shrink-0";