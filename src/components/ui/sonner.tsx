<<<<<<< HEAD
import { Toaster as Sonner } from "sonner";
=======
import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";
>>>>>>> aec0f38 (template: vite_react_shadcn_ts_2026-03-20)

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
<<<<<<< HEAD
  return (
    <Sonner
=======
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
>>>>>>> aec0f38 (template: vite_react_shadcn_ts_2026-03-20)
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

<<<<<<< HEAD
export { Toaster };
=======
export { Toaster, toast };
>>>>>>> aec0f38 (template: vite_react_shadcn_ts_2026-03-20)
