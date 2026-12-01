import { Link } from "react-router-dom";
import {
  CHANNEL_EXPANSION_CANONICAL,
  CHANNEL_EXPANSION_HERO_DESKTOP,
  CHANNEL_EXPANSION_HERO_MOBILE,
} from "@/data/channelExpansionContent";

const PARTNER_REGISTER_HREF = `${CHANNEL_EXPANSION_CANONICAL}#partner-register`;

export function ChannelExpansionHomeSection() {
  return (
    <section id="channel-expansion" className="bg-background border-b border-border/60">
      <Link
        to={PARTNER_REGISTER_HREF}
        className="group block w-full max-w-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label="Start your channel expansion journey — register or discuss requirements"
      >
        <img
          src={CHANNEL_EXPANSION_HERO_DESKTOP}
          alt="Channel expansion and dealer network development across India"
          className="hidden lg:block w-full h-auto object-contain"
          width={1920}
          height={1080}
          loading="lazy"
          decoding="async"
        />
        <img
          src={CHANNEL_EXPANSION_HERO_MOBILE}
          alt="Channel expansion and dealer network development across India"
          className="block lg:hidden w-full h-auto object-contain"
          width={720}
          height={1280}
          loading="lazy"
          decoding="async"
        />
      </Link>
    </section>
  );
}