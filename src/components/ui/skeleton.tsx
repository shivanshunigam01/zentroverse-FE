import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
<<<<<<< HEAD
  return <div className={cn("animate-pulse rounded-md bg-primary/10", className)} {...props} />;
=======
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />;
>>>>>>> aec0f38 (template: vite_react_shadcn_ts_2026-03-20)
}

export { Skeleton };
