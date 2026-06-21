import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const WA = import.meta.env.VITE_WHATSAPP_NUMBER ?? "919999999999";

export const WhatsAppButton = () => {
  const href = `https://wa.me/${WA}?text=${encodeURIComponent("Hi Zentroverse, I'd like to learn more about your business growth solutions.")}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.5, type: "spring" }}
      onClick={() => trackEvent("WhatsApp Click", { source: "floating-button" })}
      className="fixed bottom-6 right-6 z-40 group"
      aria-label="Chat on WhatsApp"
    >
      <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-25" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-brand hover:scale-110 transition-transform">
        <MessageCircle className="h-6 w-6 text-primary-foreground fill-primary-foreground" />
      </span>
      <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-foreground text-background text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        Chat with us
      </span>
    </motion.a>
  );
};
