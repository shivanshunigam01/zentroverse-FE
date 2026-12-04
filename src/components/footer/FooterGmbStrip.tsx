import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, Linkedin, Instagram, Twitter, Facebook, Youtube } from "lucide-react";
import { FooterGoogleMap } from "./FooterGoogleMap";
import { FooterGoogleReviews } from "./FooterGoogleReviews";
import { FOOTER_SERVICE_AREAS } from "@/data/footerLocations";
import { useCompanySection } from "@/hooks/useCmsSections";
import { useSiteContact } from "@/hooks/useSiteContact";
import { telHref } from "@/lib/siteContact";

const socialIcons = {
  linkedin: Linkedin,
  instagram: Instagram,
  twitter: Twitter,
  facebook: Facebook,
  youtube: Youtube,
} as const;

export const FooterGmbStrip = () => {
  const { company } = useCompanySection();
  const contact = useSiteContact();
  const socialWithUrl = company.social.filter((s) => s.url);

  return (
    <div className="border-b border-white/10 pb-12 mb-12">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-8">
        <div>
          <FooterGoogleMap />
        </div>

        <div>
          <h3 className="font-serif text-xl text-secondary-foreground mb-4">Contact Us</h3>
          <ul className="space-y-3 text-sm text-secondary-foreground/75">
            <li className="flex gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
              <span className="whitespace-pre-line">{company.address}</span>
            </li>
            {company.hours ? (
              <li className="text-secondary-foreground/65 pl-6 text-xs leading-relaxed">{company.hours}</li>
            ) : null}
            <li>
              <a href={telHref(contact)} className="inline-flex items-center gap-2.5 hover:text-primary transition-colors">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                {company.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`} className="inline-flex items-center gap-2.5 hover:text-primary transition-colors">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                {company.email}
              </a>
            </li>
          </ul>
          {socialWithUrl.length > 0 && (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary-foreground mt-5 mb-2">Follow us</p>
              <div className="flex flex-wrap gap-2">
              {socialWithUrl.map((s) => {
                const Icon = socialIcons[s.platform];
                return (
                  <a
                    key={s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 w-9 rounded-full bg-white/10 hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
                    aria-label={s.platform}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
              </div>
            </>
          )}
        </div>

        <div>
          <FooterGoogleReviews />
        </div>

        <div>
          <h3 className="font-serif text-xl text-secondary-foreground mb-4">Our Locations</h3>
          <p className="text-sm text-secondary-foreground/75 leading-relaxed">{FOOTER_SERVICE_AREAS}</p>
          <Link
            to="/locations"
            className="inline-block mt-4 text-sm font-semibold text-primary hover:underline"
          >
            View all locations →
          </Link>
        </div>
      </div>
    </div>
  );
};
