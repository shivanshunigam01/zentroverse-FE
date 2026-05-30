<<<<<<< HEAD
"use client";

=======
>>>>>>> aec0f38 (template: vite_react_shadcn_ts_2026-03-20)
import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/lib/utils";

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
<<<<<<< HEAD
    className={cn("relative h-2 w-full overflow-hidden rounded-full bg-primary/20", className)}
=======
    className={cn("relative h-4 w-full overflow-hidden rounded-full bg-secondary", className)}
>>>>>>> aec0f38 (template: vite_react_shadcn_ts_2026-03-20)
    {...props}
  >
    <ProgressPrimitive.Indicator
      className="h-full w-full flex-1 bg-primary transition-all"
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
));
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
