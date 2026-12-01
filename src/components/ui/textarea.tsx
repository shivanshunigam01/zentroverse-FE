import * as React from "react";

import { cn } from "@/lib/utils";
import { formControlRingClass } from "@/lib/formControlStyles";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full min-w-0 max-w-full rounded-md px-3 py-2 text-sm placeholder:text-muted-foreground",
        formControlRingClass,
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
