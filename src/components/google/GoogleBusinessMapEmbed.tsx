import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { getGoogleMapsEmbedUrl, getGoogleMapsPlaceUrl } from "@/lib/googleBusiness";
import { useCompanySection } from "@/hooks/useCmsSections";

type GoogleBusinessMapEmbedProps = {
  /** Footer: compact square. Contact page: wide banner. */
  variant?: "footer" | "contact";
  className?: string;
};

export const GoogleBusinessMapEmbed = ({
  variant = "footer",
  className,
}: GoogleBusinessMapEmbedProps) => {
  const { company } = useCompanySection();
  const mapsUrl = getGoogleMapsPlaceUrl(company.googleBusinessUrl);
  const embedUrl = getGoogleMapsEmbedUrl();

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        variant === "footer" &&
          "rounded-xl border border-white/10 bg-black/20 aspect-square max-h-[280px] w-full",
        variant === "contact" &&
          "rounded-2xl border border-border bg-card shadow-card w-full h-64 sm:h-80 md:h-96",
        className,
      )}
    >
      <iframe
        title="Zentroverse on Google Maps"
        src={embedUrl}
        className="absolute inset-0 h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-gray-800 shadow hover:bg-white"
      >
        Open in Maps
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
};
