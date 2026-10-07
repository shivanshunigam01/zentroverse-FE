import { ExternalLink } from "lucide-react";
import { getGoogleMapsEmbedUrl, getGoogleMapsPlaceUrl } from "@/lib/googleBusiness";
import { useCompanySection } from "@/hooks/useCmsSections";

export const FooterGoogleMap = () => {
  const { company } = useCompanySection();
  const mapsUrl = getGoogleMapsPlaceUrl(company.googleBusinessUrl);
  const embedUrl = getGoogleMapsEmbedUrl(company.googleBusinessUrl);

  return (
    <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/20 aspect-square max-h-[280px] w-full">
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
