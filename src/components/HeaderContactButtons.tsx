import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteContact } from "@/hooks/useSiteContact";
import { telHref, whatsAppHref } from "@/lib/siteContact";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  size?: "sm" | "default";
  stack?: boolean;
};

export const HeaderContactButtons = ({ className, size = "sm", stack = false }: Props) => {
  const contact = useSiteContact();

  return (
    <div className={cn("flex gap-2", stack ? "flex-col w-full" : "flex-row items-center", className)}>
      <Button
        variant="outline"
        size={size}
        className={cn("border-primary/40 text-primary hover:bg-primary/10", stack && "w-full justify-center")}
        asChild
      >
        <a
          href={whatsAppHref(contact)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("WhatsApp Click", { source: "header" })}
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </Button>
      <Button
        variant="hero"
        size={size}
        className={cn(stack && "w-full justify-center")}
        asChild
      >
        <a
          href={telHref(contact)}
          onClick={() => trackEvent("Call Button Click", { source: "header" })}
        >
          <Phone className="h-4 w-4" />
          Contact
        </a>
      </Button>
    </div>
  );
};
